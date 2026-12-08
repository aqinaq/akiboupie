import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { validateMotionWork } from '../src/motionLibrary.js'
import { buildMysteryShack } from '../src/mysteryShack.js'
test('archive rejects empty content but accepts videos, literal source and notes',()=>{
  assert.equal(validateMotionWork({title:' ',type:'video',src:'/film.mp4'}),'title')
  assert.equal(validateMotionWork({title:'Film',type:'video'}),'video')
  assert.equal(validateMotionWork({title:'Film',type:'video',blob:new Blob(['video'])}),null)
  assert.equal(validateMotionWork({title:'Code',type:'code',code:'  '}),'code')
  assert.equal(validateMotionWork({title:'Code',type:'code',code:'<script>alert(1)</script>'}),null)
  assert.equal(validateMotionWork({title:'Notes',type:'text',text:'A field note'}),null)
})
test('TV and crystal specimen can be selected from their viewing positions and route to the correct archive',()=>{
  const previous=globalThis.document
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  const scene=new THREE.Scene(),textures=[],targets=[],opened=[]
  try{
    buildMysteryShack(scene,{textures,targets,onOpen:type=>opened.push(type)});scene.updateMatrixWorld(true)
    for(const [origin,destination,type] of [[new THREE.Vector3(4.8,2,2),new THREE.Vector3(4.6,2,-2),'video'],[new THREE.Vector3(-3.65,3,.2),new THREE.Vector3(-3.65,1.65,.2),'code']]){
      const ray=new THREE.Raycaster(origin,destination.clone().sub(origin).normalize())
      let object=ray.intersectObjects(scene.children,true)[0]?.object
      while(object&&!object.userData.activate)object=object.parent
      assert.ok(object,`${type} has a reachable selection target`);object.userData.activate();assert.equal(opened.at(-1),type)
    }
  }finally{globalThis.document=previous;textures.forEach(t=>t.dispose());scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
})

test('souvenirs map to individual projects, paginate, and replace stale selection targets',()=>{
  const previous=globalThis.document
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  const scene=new THREE.Scene(),textures=[],targets=[],opened=[],added=[]
  const works=Array.from({length:14},(_,i)=>({id:`project-${i}`,title:`Project ${i}`,type:['video','code','text'][i%3]}))
  try{
    const shack=buildMysteryShack(scene,{textures,targets,works,onProject:id=>opened.push(id),onAdd:type=>added.push(type)})
    scene.updateMatrixWorld(true)
    let gifts=targets.filter(t=>t.userData.action==='project-gift')
    assert.equal(gifts.length,12)
    for(const gift of gifts){
      // Check actual scene occlusion, not just the selectable objects.
      const point=gift.localToWorld(new THREE.Vector3(0,.48,.36))
      const origin=point.clone().add(new THREE.Vector3(2,0,0))
      let hit=new THREE.Raycaster(origin,point.clone().sub(origin).normalize()).intersectObjects(scene.children,true)[0]?.object
      while(hit&&!hit.userData.activate)hit=hit.parent
      assert.equal(hit?.userData.projectId,gift.userData.projectId,'gift is reachable from its aisle')
      gift.userData.activate()
    }
    assert.deepEqual(opened,works.slice(0,12).map(w=>w.id))
    targets.find(t=>t.userData.action==='gift-page').userData.activate()
    gifts=targets.filter(t=>t.userData.action==='project-gift')
    gifts[0].userData.activate();assert.equal(opened.at(-1),'project-12')
    gifts[2].userData.activate();assert.equal(added.at(-1),'text')
    const oldTargets=gifts.slice(),textureCount=textures.length
    shack.setWorks([works[5]])
    assert.ok(oldTargets.every(t=>!targets.includes(t)))
    assert.equal(targets.filter(t=>t.userData.action==='project-gift').length,12)
    assert.equal(targets.find(t=>t.userData.action==='gift-page').visible,false)
    assert.ok(textures.length<=textureCount,'refresh does not accumulate label textures')
    const refreshedCount=textures.length;shack.setWorks([works[5]]);assert.equal(textures.length,refreshedCount)
    targets.find(t=>t.userData.action==='project-gift').userData.activate()
    assert.equal(opened.at(-1),'project-5')
  }finally{globalThis.document=previous;textures.forEach(t=>t.dispose());scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
})
