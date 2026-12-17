import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { createChibi } from '../src/chibi.js'

function bounds(part) {
  const box = new Box3()
  const point = new Vector3()
  for (let i = 0; i < part.geometry.attributes.position.count; i++) {
    part.getVertexPosition(i, point).applyMatrix4(part.matrixWorld)
    box.expandByPoint(point)
  }
  return box
}

test('Rick has six separate meshes, a floating head and substantial limbs', () => {
  const { body, parts, preview } = createChibi()
  preview(0, 0)
  body.updateMatrixWorld(true)
  assert.equal(new Set(Object.values(parts)).size, 6)
  const width = (p) => bounds(parts[p]).getSize(new Vector3()).x
  assert.ok(width('HeadShell') > 1.8 * width('Torso'))
  assert.ok(bounds(parts.HeadShell).min.y > bounds(parts.Torso).max.y)
  for (const id of ['.L', '.R']) {
    assert.ok(width('Arm' + id) > 0.48 * width('Torso'))
    assert.ok(width('Leg' + id) > 0.51 * width('Torso'))
  }
})
test('Feet stay planted at rest and alternate during gestures', () => {
  const { body, parts, preview } = createChibi()
  const heights = []
  let raised = false
  for (let i = 0; i < 230; i++) {
    preview(i / 10, 0.1)
    body.updateMatrixWorld(true)
    const arm = body.getObjectByName('UpperArm.L')
    if (i < 140 || i > 175)
      assert.ok(Math.abs(arm.rotation.z + 0.432 - Math.PI / 30) < 0.091)
    else if (arm.rotation.z > 0) raised = true
    if (i < 100)
      heights.push(
        body.getObjectByName('Head').getWorldPosition(new Vector3()).y,
      )
    if (i % 10 === 0 && (i < 140 || i > 175))
      for (const leg of [parts['Leg.L'], parts['Leg.R']])
        assert.ok(Math.abs(bounds(leg).min.y) < 0.005)
  }
  assert.ok(raised)
  for (const t of [14.77, 15.3]) {
    preview(t, 0.016)
    body.updateMatrixWorld(true)
    const feet = [parts['Leg.L'], parts['Leg.R']].map((p) => bounds(p).min.y)
    assert.ok(Math.max(...feet) > 0.06)
    assert.ok(Math.abs(Math.min(...feet)) < 0.02)
  }
  assert.ok(Math.max(...heights) - Math.min(...heights) > 0.04)
})
test('Individual skinned parts follow the player through turns, swimming and carrying', () => {
  const { body, parts, animate } = createChibi()
  for (let i = 0; i < 100; i++) {
    body.position.set(i / 8, 0, -i / 6)
    body.rotation.y = i / 12
    animate(i / 60, 1 / 60, 1, i > 50, i > 25 && i < 75 ? 1 : 0, 1, 0.4, 0.7)
    body.updateMatrixWorld(true)
    for (const limb of Object.values(parts).filter((m) => m.isSkinnedMesh)) {
      const p = limb
        .getVertexPosition(i, new Vector3())
        .applyMatrix4(limb.matrixWorld)
      assert.ok(p.distanceTo(body.position) < 1.65)
    }
  }
})

test('eyes track the gaze, blink, smile during the dance and respect reduced motion', () => {
  const { parts, preview } = createChibi()
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
  parts.HeadShell.material.onBeforeCompile(shader)
  const eyes = shader.uniforms.expression.value
  preview(1, 0.033, -0.38)
  assert.ok(eyes.x < 0)
  assert.equal(eyes.y, 0)
  preview(2.8, 0.033, 0.38)
  assert.ok(eyes.x > 0)
  assert.equal(eyes.y, 1)
  preview(15.56, 0.033)
  assert.ok(eyes.z > 0.95)
  preview(2.8, 0.033, 0.38, true)
  assert.deepEqual(eyes.toArray(), [0, 0, 0])
})
