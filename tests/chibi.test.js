import test from 'node:test'
import assert from 'node:assert/strict'
import { createChibi } from '../src/chibi.js'

test('Chibi uses rounded tips and maintains a planted leg throughout the dance', () => {
  const { body, dance } = createChibi()
  const limbs = body.children.filter((o) => o.isMesh)
  assert.equal(limbs.length, 4)
  for (const suffix of ['.L', '.R']) {
    assert.ok(body.getObjectByName('ArmTip' + suffix))
    assert.ok(body.getObjectByName('LegTip' + suffix))
  }
  for (let i = 0; i < 256; i++) {
    dance(i / 14.4, 1 / 14.4, 0)
    let lowest = Infinity
    for (const mesh of limbs) {
      const a = mesh.geometry.attributes
      assert.ok(a.normal.array.every(Number.isFinite))
      for (let j = 0; j < a.position.count; j++)
        lowest = Math.min(lowest, a.position.getY(j))
    }
    assert.ok(Math.abs(lowest) < 0.006, 'floor contact: ' + lowest)
  }
})
test('Chibi sleeves remain finite through running, pickup, swimming and idle', () => {
  const { body, animate } = createChibi()
  for (let i = 0; i < 180; i++) {
    body.position.set(i / 40, 0, -i / 80)
    body.rotation.y = i / 28
    const pose = animate(
      i / 60,
      1 / 60,
      i < 140 ? 1 : 0,
      i > 40 && i < 90,
      i > 70 && i < 120 ? 1 : 0,
      2,
      1,
      -0.5,
    )
    assert.ok(Number.isFinite(pose.stroke + pose.lift + pose.step))
    for (const mesh of body.children.filter((o) => o.isMesh)) {
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    }
  }
})
