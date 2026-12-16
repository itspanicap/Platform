import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { createChibi } from '../src/chibi.js'
const load = () =>
  createChibi(Uint8Array.from(readFileSync('src/body.bin')).buffer)
test('Lobby uses the original indexed skin with fixed leg tips during breathing and emotes', () => {
  const { body, preview } = load()
  assert.ok(body.isSkinnedMesh)
  const geometry = body.geometry
  assert.equal(
    geometry.attributes.position.count,
    readFileSync('src/body.bin').readUInt16LE(),
  )
  const samples = []
  for (let i = 0; i < geometry.attributes.position.count; i++)
    if (geometry.attributes.position.getY(i) < 0.035) samples.push(i)
  assert.ok(samples.length > 2)
  let ground
  const head = body.getObjectByName('Head'),
    heights = []
  for (let i = 0; i < 240; i++) {
    preview(i / 10, 0.1)
    body.updateMatrixWorld(true)
    ground ??= samples.map((i) => body.getVertexPosition(i, new Vector3()))
    samples.forEach((n, j) =>
      assert.ok(
        body.getVertexPosition(n, new Vector3()).distanceTo(ground[j]) < 1e-5,
      ),
    )
    if (i < 100) heights.push(head.getWorldPosition(new Vector3()).y)
  }
  assert.ok(Math.max(...heights) - Math.min(...heights) > 0.04)
})
test('Short emote blends back into an idle pose', () => {
  const { body, preview } = load()
  const arm = body.getObjectByName('UpperArm.L')
  let raised = false
  for (let i = 0; i < 230; i++) {
    preview(i / 10, 0.1)
    if (i < 140 || i > 175) assert.ok(arm.rotation.z < -0.3)
    else if (arm.rotation.z > 0) raised = true
  }
  assert.ok(raised)
})
