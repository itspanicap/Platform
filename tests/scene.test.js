import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { crates } from '../src/crates.js'
import { lawn, pond, gardens } from '../src/ground.js'
import { particleAlpha } from '../src/effects.js'
import { decorate } from '../src/scenery.js'

test('most of the walkable area is open pavement', () => {
  let total = 0,
    floor = 0
  for (let x = -11; x < 11; x += 0.125)
    for (let z = -10; z < 10; z += 0.125) {
      total++
      if (lawn(x, z) < -0.082 && pond(x, z) > 1.09) floor++
    }
  assert.ok(floor / total > 0.65)
  for (const [x, z] of gardens) assert.ok(lawn(x, z) > 0)
})
test('occluding tree fades in both directions without changing its size', () => {
  const scene = new Scene(),
    update = decorate(scene),
    [x, z] = gardens[0]
  const tree = scene.children.find((m) => m.name === 'Orchard tree 0')
  update(x, z - 2, 1 / 60)
  assert.ok(tree.material.opacity < 1 && tree.material.opacity > 0.5)
  for (let i = 0; i < 60; i++) update(x, z - 2, 1 / 60)
  assert.ok(tree.material.opacity > 0.1 && tree.material.opacity < 0.25)
  assert.deepEqual(tree.scale.toArray(), [1, 1, 1])
  for (let i = 0; i < 60; i++) update(x, z + 2, 1 / 60)
  assert.ok(tree.material.opacity > 0.999)
})
test('particles fade to zero before retirement', () => {
  assert.equal(particleAlpha(0), 0)
  assert.equal(particleAlpha(0.25), 1)
  assert.equal(particleAlpha(1), 0)
  for (let i = 40; i < 100; i++) assert.ok(particleAlpha(i / 100) > particleAlpha((i + 1) / 100))
})
test('the stack rests on the floor and topples when the player pushes it', () => {
  const simulation = crates(new Scene())
  const top = simulation.items[2].mesh
  for (let i = 0; i < 120; i++) simulation.update(1 / 60, 0, 0)
  assert.ok(Math.abs(top.position.y - 1.41) < 0.02)
  for (let i = 0; i <= 80; i++) simulation.update(1 / 60, (-4.55 * i) / 80, (3.64 * i) / 80)
  for (let i = 0; i < 180; i++) simulation.update(1 / 60, -4.55, 3.64)
  assert.ok(top.position.y < 0.9)
  for (const { mesh } of simulation.items) {
    assert.ok(mesh.position.y > 0.4)
    assert.ok(Math.abs(mesh.quaternion.length() - 1) < 0.0001)
  }
})
