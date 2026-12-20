import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Scene, Vector3 } from 'three'
import { toonSun } from '../src/shadows.js'
import { moveShadow, orchardShadows, playerShadow } from '../src/spring.js'
import { gardens } from '../src/ground.js'

test('jump projects away from the key light without moving another player’s shadow', () => {
  const scene = new Scene()
  const local = playerShadow(scene)
  const peer = playerShadow(scene)
  assert.equal(local.geometry, peer.geometry)
  const sun = toonSun()
  assert.equal(sun.castShadow, false)
  const { x, y, z } = sun.position
  moveShadow(local, 2, 3, 1, 2)
  assert.ok(Math.abs(local.position.x - (2 - x / y)) < 1e-6)
  assert.ok(Math.abs(local.position.z - (3 - z / y)) < 1e-6)
  assert.ok(local.material.uniforms.alpha.value < peer.material.uniforms.alpha.value)
  moveShadow(peer, 1, 1, 0, .5)
  assert.equal(peer.visible, false)
  assert.equal(local.visible, true)
  moveShadow(peer, 1, 1, 0, 1, 0)
  assert.equal(peer.visible, false)
  moveShadow(peer, 1, 1, 0, 1, .6)
  assert.equal(peer.visible, true)
})

test('the orchard uses a single instanced quad batch on the ground', () => {
  const scene = new Scene()
  const batch = orchardShadows(scene, gardens)
  assert.equal(scene.children.length, 1)
  assert.ok(batch.isInstancedMesh)
  assert.equal(batch.count, gardens.length)
  assert.equal(batch.geometry.index.count, 6)
  const matrix = new Matrix4()
  gardens.forEach(([x, z], i) => {
    batch.getMatrixAt(i, matrix)
    const center = new Vector3().setFromMatrixPosition(matrix)
    assert.ok(center.x > x && center.z < z)
    assert.ok(center.y > 0 && center.y < .01)
  })
})
