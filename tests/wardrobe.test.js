import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { createChibi } from '../src/chibi.js'
import { readOutfit, items } from '../src/wardrobe.js'

const full = readOutfit({
  shirt: 'white',
  pants: 'jeans',
  eyes: 'shades',
  neck: 'scarf',
  hair: 'wave',
  skin: '673a2a',
  hairColor: '5967ef',
})

test('saved choices survive reload, including a removed default hat', () => {
  const saved = { ...full, hat: null }
  assert.deepEqual(readOutfit(JSON.parse(JSON.stringify(saved))), saved)
  assert.deepEqual(
    readOutfit({ skin: 'x', hairColor: '#333', shirt: 'jeans', hat: false }),
    readOutfit(),
  )
})

test('each item has a distinct 512px WebP preview', () => {
  const cards = new Set()
  for (const { id } of items) {
    const data = readFileSync(
      new URL('../src/previews/' + id + '.webp', import.meta.url),
    )
    assert.equal(data.toString('ascii', 8, 16), 'WEBPVP8X')
    assert.equal(data.readUIntLE(24, 3) + 1, 512)
    assert.equal(data.readUIntLE(27, 3) + 1, 512)
    cards.add(data.toString('base64'))
  }
  assert.equal(cards.size, items.length)
})

test('independent layers recolor and reuse meshes without changing another player', () => {
  const { body, dress, parts } = createChibi()
  const second = createChibi()
  const item = (name) => body.getObjectByName(name)
  assert.equal(item('shirt'), undefined)
  dress(full)
  const tee = item('shirt')
  const hair = item('hair')
  const white = tee.material.color.getHex()
  for (const name of ['eyes', 'neck', 'SantaHat', 'hair', 'pants', 'shirt'])
    assert.ok(item(name).visible)
  for (const part of Object.values(parts))
    assert.equal(part.material.color.getHexString(), full.skin)
  assert.equal(hair.material.color.getHexString(), full.hairColor)
  assert.equal(second.parts.HeadShell.material.color.getHexString(), 'ffbe09')
  const height = hair.scale.y
  dress({ ...full, shirt: 'black', hat: null, neck: null })
  assert.equal(item('shirt'), tee)
  assert.notEqual(tee.material.color.getHex(), white)
  assert.ok(
    !item('SantaHat').visible && !item('neck').visible && item('eyes').visible,
  )
  assert.ok(hair.scale.y > height)
  dress(readOutfit())
  for (const part of Object.values(parts)) {
    assert.ok(part.visible)
    assert.equal(part.geometry.drawRange.count, Infinity)
  }
  for (const name of ['eyes', 'neck', 'hair', 'pants', 'shirt'])
    assert.equal(item(name).visible, false)
})

test('equipping mid-dance shares the original limb bindings through locomotion', () => {
  const { body, parts, dress, preview, animate } = createChibi()
  preview(15.3, 0.02)
  body.updateMatrixWorld(true)
  dress(full)
  const clothes = []
  for (const part of Object.values(parts)) {
    if (!part.isSkinnedMesh) continue
    const mesh = part.parent.children.find((m) => m.isSkinnedMesh && m !== part)
    assert.equal(mesh.skeleton, part.skeleton)
    assert.ok(mesh.bindMatrix.equals(part.bindMatrix))
    assert.ok(part.geometry.drawRange.count < part.geometry.index.count)
    clothes.push(mesh)
  }
  assert.equal(clothes.length, 4)
  for (let i = 0; i < 90; i++) {
    body.position.set(i / 4, 0, -i / 3)
    body.rotation.y = i / 8
    animate(i / 30, 1 / 30, 1, i > 60, i >= 30 && i < 60 ? 1 : 0, 1, 0.6, 0.2)
    body.updateMatrixWorld(true)
    for (const mesh of clothes) {
      const p = mesh
        .getVertexPosition(i, new Vector3())
        .applyMatrix4(mesh.matrixWorld)
      assert.ok(p.distanceTo(body.position) < 1.6)
    }
  }
})
