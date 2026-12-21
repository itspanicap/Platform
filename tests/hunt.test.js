import test from 'node:test'
import assert from 'node:assert/strict'
import { huntMatch, CAPACITY, STEP } from '../src/villa/match.js'
import {
  furniture,
  walls,
  stairs,
  slope,
  elevation,
  clear,
  walk,
  inReach,
  distance,
  props,
} from '../src/villa/villa.js'

function tick(match, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) match.step()
}
function solo() {
  const m = huntMatch()
  m.add(1)
  return m
}
const actor = (m, id = 1) => m.state(id).actors.find((p) => p.id === id)

test('stairs connect both wings continuously and the yard is open', () => {
  const p = { x: 0, z: 0, f: 0 }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const before = p.z
      walk(p, 0, sign, 1)
      assert.ok(Math.abs(p.z - before - sign) < 1e-6)
      assert.ok(Math.abs(elevation(p.x, p.z) - elevation(p.x, before)) <= slope + 1e-6)
    }
    assert.equal(p.f, Number(sign === -1))
    assert.equal(elevation(p.x, p.z), p.f * stairs.height)
  }
  walk(p, 0, 19, 1)
  assert.ok(p.z > 19)
  assert.equal(inReach({ x: -6.6, z: -10 }, { x: -5.4, z: -10 }, 2), false)
})

test('rails prevent sideways climbs and hits across the flight', () => {
  const p = { x: 0, z: -13, f: 0 }
  walk(p, 8, 0, 1)
  assert.ok(p.x < 3)
  assert.equal(elevation(p.x, p.z), stairs.height / 2)
  assert.equal(elevation(4, p.z), 0)
  assert.equal(inReach(p, { x: 3.5, z: -13 }, 2.25), false)
  assert.ok(!clear(9, -16))
  assert.ok(clear(3, -9))
  assert.equal(elevation(0, -9), 0)
})

test('shelves stay inside wall runs and leave the office entrance and garden doors clear', () => {
  for (const [name, x, z, w, d] of furniture.flat()) {
    if (name !== 'shelf') continue
    assert.ok(
      walls.some(
        ([a, b, c, e]) =>
          e > c &&
          Math.abs(x - a) >= (w + c) / 2 - 0.001 &&
          Math.abs(x - a) < (w + c) / 2 + 0.2 &&
          Math.abs(z - b) + d / 2 <= e / 2,
      ),
      JSON.stringify({ x, z }),
    )
  }
  for (let x = 5; x < 11; x += 0.25) assert.ok(clear(x, -6.5), String(x))
  for (const x of [-17, 0, 17])
    for (let z = 14; z <= 18; z += 0.25) assert.ok(clear(x, z), JSON.stringify({ x, z }))
})

test('bot paths reach every disguise in the villa and garden', () => {
  const q = [{ x: 0, z: 0 }],
    visited = new Set([0])
  for (const p of q)
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = p.x + dx,
        z = p.z + dz,
        key = x * 100 + z
      if (visited.has(key) || !clear(x, z)) continue
      visited.add(key)
      q.push({ x, z })
    }
  for (const item of props.flat())
    assert.ok(
      q.some((n) => inReach(item, n, 2.25)),
      JSON.stringify(item),
    )
})

test('props time out, roles rotate and the hunter cannot see or move during setup', () => {
  const m = solo()
  m.add(2)
  assert.equal(m.state(2).left, 3)
  assert.ok(actor(m, 2).kind)
  m.input(2, { action: 'swap' })
  assert.equal(m.state(1).round, 1)
  tick(m, 75)
  assert.equal(m.state(1).phase, 'props')
  tick(m, 5)
  assert.equal(m.state(2).phase, 'hide')
  assert.equal(m.state(2).actors.length, 1)
  assert.equal(actor(m, 2).kind, '')
  m.input(2, { x: 1, z: 0, action: 'power' })
  tick(m, 1)
  assert.equal(actor(m, 2).x, 0)
  assert.equal(m.state(2).scan, null)
  tick(m, 9)
  assert.equal(m.state(2).actors.length, 4)
  m.remove(2)
  assert.equal(m.state(1).single, true)
  assert.ok(m.state(1).left > 0)
})

test('movement is normalized, stops on lost input and props can copy nearby scenery', () => {
  const m = solo()
  m.input(1, { x: 1e9, z: 0, jump: true })
  tick(m, 0.1)
  assert.ok(actor(m).x > 0 && actor(m).x < 0.6)
  assert.ok(actor(m).jump > 0)
  tick(m, 1.2)
  const x = actor(m).x
  tick(m, 0.8)
  assert.equal(actor(m).x, x)
  m.input(1, { action: 'swap' })
  const me = actor(m)
  assert.ok(me.kind)
  const near = props[me.f].slice().sort((a, b) => distance(me, a) - distance(me, b))[0]
  m.input(1, { action: 'use' })
  assert.equal(actor(m).kind, near.kind)
  assert.equal(m.state(1).note, 'copy')
  m.input(1, { action: 'power' })
  assert.equal(m.state(1).power, 10)
  tick(m, 1)
  m.input(1, { action: 'power' })
  assert.equal(m.state(1).power, 9)
})

test('radar is private, false checks have a cooldown, spawns fit a full room', () => {
  const m = solo()
  for (let id = 2; id <= CAPACITY; id++) m.add(id)
  const actors = m.state(1).actors
  assert.equal(actors.length, CAPACITY)
  assert.equal(m.state(1).left, CAPACITY - 1)
  for (const p of actors) assert.ok(clear(p.x, p.z, p.f))
  m.input(1, { action: 'power' })
  assert.ok(m.state(1).scan)
  assert.equal(m.state(2).scan, null)
  m.input(1, { action: 'use' })
  assert.equal(m.state(1).note, 'miss')
  tick(m, 0.5)
  m.input(1, { action: 'use' })
  assert.equal(m.state(1).cool, 1.25)
})

test('a hunter can find all three props on both floors', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = solo()
  function move(x, z, n) {
    for (let i = 0; i < n; i++) {
      m.input(1, { x, z })
      m.step()
    }
    m.input(1, { x: 0, z: 0 })
    tick(m, 0.45)
  }
  function check(left) {
    m.input(1, { action: 'use' })
    assert.equal(m.state(1).left, left, JSON.stringify(m.state(1)))
  }
  move(-1, 0, 13)
  check(2)
  move(1, 0, 13)
  move(0, 1, 63)
  check(1)
  move(0, -1, 63)
  move(0, -1, 62)
  assert.equal(actor(m).f, 1)
  check(0)
  assert.equal(m.state(1).phase, 'hunters')
})
