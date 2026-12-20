import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { createChibi } from '../src/chibi.js'
import { toonSun } from '../src/shadows.js'
import { moveShadow, playerShadow } from '../src/spring.js'
import { batchDisks } from '../src/mesh.js'
import { decorate, trees } from '../src/scenery.js'

test('shadow follows the feet and fades under a jump without changing other players', () => {
  const scene = new Scene()
  const { body } = createChibi()
  scene.add(body)
  const local = playerShadow(scene, body)
  const peer = playerShadow(scene, createChibi().body)
  assert.equal(local.geometry, peer.geometry)
  assert.equal(local.geometry.index.count, 6)
  assert.equal(toonSun().castShadow, false)
  body.position.set(2, 0, 3)
  moveShadow(local, 2, 3, 0, 2)
  moveShadow(peer, 5, 3, 0, 2)
  scene.updateMatrixWorld()
  local.onBeforeRender()
  const { leftFoot, rightFoot, alpha } = local.material.uniforms
  assert.ok(leftFoot.value.x > 0 && rightFoot.value.x < 0)
  const y = leftFoot.value.y
  body.getObjectByName('Foot.L').position.y += .2
  scene.updateMatrixWorld()
  local.onBeforeRender()
  assert.ok(leftFoot.value.y > y + .19)
  moveShadow(local, 2, 3, 1, 2)
  assert.equal(local.position.x, 2)
  assert.equal(local.position.z, 3)
  assert.ok(alpha.value < peer.material.uniforms.alpha.value)
  assert.ok(local.scale.x < peer.scale.x)
  moveShadow(peer, 1, 1, 0, .5)
  assert.equal(peer.visible, false)
  assert.equal(local.visible, true)
  moveShadow(peer, 1, 1, 0, 1, 0)
  assert.equal(peer.visible, false)
  moveShadow(peer, 1, 1, 0, 1, .6)
  assert.equal(peer.visible, true)
})

test('canopy shadows use geometry bounds and batch with the other ground decals', () => {
  const scene = new Scene()
  decorate(scene)
  const shadows = scene.children.filter(m => m.position.y === .006)
  assert.equal(shadows.length, trees.length)
  shadows.forEach((shadow, i) => {
    const tree = scene.getObjectByName('Orchard tree ' + i)
    assert.equal(shadow.position.x, tree.position.x)
    assert.equal(shadow.position.z, tree.position.z)
    const { min, max } = tree.geometry.boundingBox
    assert.ok(shadow.scale.x > (max.x - min.x) / 2)
  })
  batchDisks(scene)()
  const batch = scene.children.find(m => m.material === shadows[0].material)
  assert.ok(batch.isInstancedMesh && batch.count >= trees.length)
})
