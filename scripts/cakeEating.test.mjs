import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createCakeEating } from '../src/cakeEating.js'

test('cake portions are consumed once, held close, and finish before another bite starts', () => {
  const camera = new THREE.PerspectiveCamera(48, 1, .1, 100)
  const eating = createCakeEating(camera)
  const foods = [0, 1].map(() => {
    const group = new THREE.Group()
    group.add(new THREE.Mesh(new THREE.BoxGeometry(.4, .2, .4), new THREE.MeshBasicMaterial()))
    eating.attach(group)
    return group
  })
  foods[0].userData.activate()
  eating.update(.1)
  const held = camera.getObjectByName('held-cake-piece')
  assert.equal(foods[0].visible, false)
  assert.equal(held.visible, true)
  assert.ok(held.position.z > -1 && held.position.z < -.1)
  assert.equal(held.children[0].children[0].material.depthTest, false)
  foods[1].userData.activate()
  assert.equal(foods[1].visible, true, 'concurrent clicks do not consume extra cake')
  camera.updateMatrixWorld(true)
  assert.equal(new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, 0, -1)).intersectObject(held, true).length, 0)
  eating.update(1.3)
  assert.equal(held.visible, false)
  foods[0].userData.activate()
  assert.equal(held.visible, false, 'a consumed slice cannot be eaten twice')
  foods[1].userData.activate()
  assert.equal(foods[1].visible, false)
  eating.dispose()
  assert.equal(camera.children.length, 0)
  foods.forEach(food => food.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }))
})
