import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { graphicWorks } from '../src/collections.js'
import { galleryGroups, artworkPlacement, constrainGalleryMove, facedWall, wallView, HALL } from '../src/galleryLayout.js'
test('every original poster has exactly one slot on its series wall',()=>{
 const works=galleryGroups.flatMap(g=>g.works)
 assert.ok(!works.some(w=>w.src==='/graphic-design/image.png'));
 assert.equal(works.length,34);assert.equal(new Set(works.map(w=>w.id)).size,graphicWorks.length)
 assert.deepEqual(galleryGroups.map(g=>g.works.length),[8,9,9,8])
 assert.deepEqual(galleryGroups.map(g=>g.wall),['back','left','right','front'])
 for(const [ri,group] of galleryGroups.entries()){
  const slots=group.works.map((w,i)=>{assert.ok(existsSync('public'+w.src));assert.ok(existsSync('public'+w.thumb));assert.ok(existsSync('public'+w.medium));return artworkPlacement(ri,i,group.works.length).x})
  assert.equal(new Set(slots).size,group.works.length)
  for(const [i,x] of slots.entries()){assert.ok(Math.abs(x)<HALL-1.5,'poster fits on its wall');if(i)assert.ok(x-slots[i-1]>2.3,'posters read left to right without overlapping')}
  if(group.wall==='front')assert.ok(slots.every(x=>Math.abs(x)>=3.3),'the return door stays clear')
 }
})
test('each wall has a viewpoint facing it, and the facing wall is detected from the view',()=>{
 for(const ri of galleryGroups.keys()){const v=wallView(ri);assert.equal(facedWall(v.yaw),ri);assert.deepEqual(constrainGalleryMove({x:v.x,z:v.z},v.x,v.z),{x:v.x,z:v.z},'viewpoint is walkable')}
 assert.equal(facedWall(.3),0);assert.equal(facedWall(Math.PI*2+.2),0);assert.equal(facedWall(-Math.PI/2),2)
})
test('hall perimeter and benches cannot be crossed',()=>{
 assert.equal(constrainGalleryMove({x:0,z:5},20,5).x,HALL-1.6)
 assert.equal(constrainGalleryMove({x:5,z:0},5,-20).z,-(HALL-1.6))
 assert.deepEqual(constrainGalleryMove({x:0,z:10},0,8.8),{x:0,z:10},'bench is solid')
 assert.deepEqual(constrainGalleryMove({x:5,z:5},5.5,5.5),{x:5.5,z:5.5},'open floor is walkable')
})
