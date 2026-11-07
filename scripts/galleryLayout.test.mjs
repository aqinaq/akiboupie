import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { graphicWorks } from '../src/collections.js'
import { galleryGroups, artworkPlacement, constrainGalleryMove } from '../src/galleryLayout.js'
test('every original poster has exactly one physical exhibition slot',()=>{
 const works=galleryGroups.flatMap(g=>g.works)
 assert.ok(!works.some(w=>w.src==='/graphic-design/image.png'));
 assert.equal(works.length,34);assert.equal(new Set(works.map(w=>w.id)).size,graphicWorks.length)
 assert.deepEqual(galleryGroups.map(g=>g.works.length),[8,9,9,8])
 for(const group of galleryGroups){const slots=new Set();for(const [i,w] of group.works.entries()){assert.ok(existsSync('public'+w.src));const slot=artworkPlacement(i);slots.add(JSON.stringify(slot));assert.ok(Math.abs(slot.x)>2)}assert.equal(slots.size,group.works.length)}
})
test('partitions allow passage only through doorways in both directions',()=>{
 for(const z of [-12,-36,-60]){
  assert.equal(constrainGalleryMove({x:0,z:z+1},0,z-1).z,z-1)
  assert.equal(constrainGalleryMove({x:0,z:z-1},0,z+1).z,z+1)
  assert.equal(constrainGalleryMove({x:6,z:z+1},6,z-1).z,z+1)
  assert.equal(constrainGalleryMove({x:6,z:z-1},6,z+1).z,z-1)
 }
})
test('museum perimeter and furniture cannot be crossed',()=>{
 assert.equal(constrainGalleryMove({x:0,z:0},15,0).x,9.9)
 assert.equal(constrainGalleryMove({x:0,z:-82},0,-90).z,-82.7)
 assert.deepEqual(constrainGalleryMove({x:2,z:0},3,0),{x:2,z:0})
})
