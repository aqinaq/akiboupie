import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { buildGalleryMuseum } from '../src/galleryMuseum.js'
// A canvas stand-in that accepts any 2D drawing call.
const fakeContext=()=>new Proxy({},{get:(target,key)=>key in target?target[key]:()=>({addColorStop(){},width:400}),set:(target,key,value)=>{target[key]=value;return true}})
test('all 34 posters hang frameless at their true proportions and can be selected without occlusion',()=>{
 const previous=globalThis.document,load=THREE.TextureLoader.prototype.load
 globalThis.document={createElement:()=>({width:0,height:0,getContext:fakeContext})}
 // Walls use the WebP copies; read the size from the original PNG behind each one.
 THREE.TextureLoader.prototype.load=function(src,ready){const png=readFileSync('public'+src.replace('/medium/','/').replace(/\.webp$/,'.png'));const map=new THREE.Texture({width:png.readUInt32BE(16),height:png.readUInt32BE(20)});ready(map);return map}
 const scene=new THREE.Scene(),textures=[],targets=[]
 try{
  const museum=buildGalleryMuseum(scene,{textures,targets,isDisposed:()=>false,invalidate(){}})
  museum.setRoom(0);museum.update(.5);scene.updateMatrixWorld(true);assert.equal(targets.length,34)
  for(const target of targets){
   const art=target.children.find(o=>o.name==='poster')
   assert.ok(Math.abs(art.geometry.parameters.width/art.geometry.parameters.height-art.material.map.image.width/art.material.map.image.height)<1e-8,'original artwork ratio is preserved')
   assert.ok(!target.children.some(o=>o.geometry?.type?.includes('Box')),'no frame or mat around the poster')
   const center=art.getWorldPosition(new THREE.Vector3()),normal=new THREE.Vector3(0,0,1).applyQuaternion(target.getWorldQuaternion(new THREE.Quaternion()))
   const ray=new THREE.Raycaster(center.clone().addScaledVector(normal,2.5),normal.negate())
   let hit=ray.intersectObjects(scene.children,true)[0]?.object
   while(hit&&hit.userData.work===undefined)hit=hit.parent
   assert.equal(hit?.userData.work,target.userData.work,`poster ${target.userData.work} remains unobstructed`)
  }
  const lights=[];scene.traverse(o=>{if(o.isLight&&o.visible)lights.push(o)})
  assert.equal(lights.filter(o=>o.castShadow).length,1,'a single shadow map for the whole hall')
 }finally{globalThis.document=previous;THREE.TextureLoader.prototype.load=load;scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();o.shadow?.dispose()});textures.forEach(t=>t.dispose())}
})
