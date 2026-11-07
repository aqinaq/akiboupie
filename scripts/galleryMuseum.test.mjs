import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { buildGalleryMuseum } from '../src/galleryMuseum.js'
test('all 34 framed posters can be selected from their viewing position without wall or furnishing occlusion',()=>{
 const previous=globalThis.document,load=THREE.TextureLoader.prototype.load
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillText(){}})})}
 THREE.TextureLoader.prototype.load=function(src,ready){const png=readFileSync('public'+src);const map=new THREE.Texture({width:png.readUInt32BE(16),height:png.readUInt32BE(20)});ready(map);return map}
 const scene=new THREE.Scene(),textures=[],targets=[]
 try{
  const museum=buildGalleryMuseum(scene,{textures,targets,isDisposed:()=>false,invalidate(){}})
  museum.setRoom(0);scene.updateMatrixWorld(true);assert.equal(targets.length,34)
  for(const target of targets){
   const art=target.children.find(o=>o.material?.map?.image?.width && o.material?.toneMapped===false)
   const matting=target.children[1],frame=target.children[0]
   const artW=art.geometry.parameters.width,artH=art.geometry.parameters.height
   assert.ok(Math.abs(artW/artH-art.material.map.image.width/art.material.map.image.height)<1e-8,'original artwork ratio is preserved')
   assert.ok(Math.abs((matting.geometry.parameters.width-artW)-(matting.geometry.parameters.height-artH))<1e-8,'mat is even on all sides')
   frame.geometry.computeBoundingBox()
   const size=frame.geometry.boundingBox.getSize(new THREE.Vector3())
   assert.ok(Math.abs((size.x-artW)-(size.y-artH))<1e-5,'outer border is balanced')
   const center=target.getWorldPosition(new THREE.Vector3()),normal=new THREE.Vector3(0,0,1).applyQuaternion(target.getWorldQuaternion(new THREE.Quaternion()))
   const ray=new THREE.Raycaster(center.clone().addScaledVector(normal,2.5),normal.negate())
   let hit=ray.intersectObjects(scene.children,true)[0]?.object
   while(hit&&hit.userData.work===undefined)hit=hit.parent
   assert.equal(hit?.userData.work,target.userData.work,`poster ${target.userData.work} remains unobstructed`)
  }
  museum.setRoom(2)
  const lights=[];scene.traverse(o=>{if(o.isLight&&o.visible)lights.push(o)})
  assert.equal(lights.filter(o=>o.castShadow).length,1,'one room shadow map at a time')
 }finally{globalThis.document=previous;THREE.TextureLoader.prototype.load=load;scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose()});textures.forEach(t=>t.dispose())}
})
