import test from 'node:test'
import assert from 'node:assert/strict'
import { huntMatch, CAPACITY, STEP } from '../server/hunt.js'
import { clear, walk, inReach, distance, props } from '../server/villa.js'

function tick(match, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) match.step()
}
function solo() {
  const m = huntMatch()
  m.add(1)
  return m
}
const actor = (m, id = 1) => m.state(id).actors.find((p) => p.id === id)

test('both staircases are reachable from spawn and do not bounce between floors', () => {
  for (const sign of [-1, 1]) {
    const p = { x: 0, z: 0.4, f: 0 }
    walk(p, sign * 10, 0, 1)
    assert.equal(p.f, 1)
    walk(p, 0, 0, 0.5)
    assert.equal(p.f, 1)
    walk(p, sign * 2, 0, 1)
    walk(p, -sign * 2, 0, 1)
    assert.equal(p.f, 0)
  }
  assert.equal(inReach({ x: -6, z: -5, f: 0 }, { x: -5, z: -5, f: 0 }, 2), false)
  assert.equal(inReach({ x: 0, z: 0, f: 0 }, { x: 0, z: 0, f: 1 }, 2), false)
  assert.equal(inReach({ x: 0, z: 0, f: 0 }, { x: 1, z: 0, f: 0 }, 2), true)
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
  move(-1, 0, 21)
  assert.equal(actor(m).f, 1)
  move(0, -1, 12)
  check(1)
  move(0, 1, 13)
  assert.equal(actor(m).f, 0)
  move(-1, 0, 5)
  move(0, 1, 20)
  check(0)
  assert.equal(m.state(1).phase, 'hunters')
})
