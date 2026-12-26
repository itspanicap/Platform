import test from 'node:test'
import assert from 'node:assert/strict'
import { huntMatch, CAPACITY, STEP, SEEK, DRAW, HIDE } from '../src/villa/match.js'
import {
  targets,
  nearestTarget,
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
  tick(m, DRAW + HIDE)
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

test('props time out, roles rotate and the hunter cannot see or move during setup', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  m.add(2)
  tick(m, DRAW + HIDE)
  assert.equal(m.state(2).left, 3)
  assert.ok(actor(m, 2).kind)
  m.input(2, { action: 'swap' })
  assert.equal(m.state(1).round, 1)
  assert.equal(m.state(1).time, 150)
  tick(m, SEEK)
  assert.equal(m.state(1).phase, 'props')
  assert.equal(m.state(1).won, false)
  assert.equal(m.state(2).won, true)
  tick(m, 5 + DRAW)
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

test('movement is normalized, stops on lost input and props can copy nearby scenery', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = solo()
  m.input(1, { x: 1e9, z: 0, jump: true })
  tick(m, 0.1)
  assert.ok(actor(m).x > 0 && actor(m).x < 0.6)
  assert.ok(actor(m).jump > 0)
  tick(m, 1.2)
  const x = actor(m).x
  tick(m, 0.8)
  assert.equal(actor(m).x, x)
  tick(m, m.state(1).time + 5 + DRAW)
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

test('radar is private, false checks have a cooldown, spawns fit a full room', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  for (let id = 2; id <= CAPACITY; id++) m.add(id)
  tick(m, DRAW + HIDE)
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
  const m = huntMatch()
  m.add(1)
  // Keep the three hiding players still while traversing both floors.
  for (const id of [2, 3, 4]) m.add(id)
  tick(m, DRAW + HIDE + 3)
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
    assert.equal(m.state(1).note, 'hit')
    assert.equal(actor(m).impact[2], 1)
    assert.equal(m.state(1).left, left + 1)
    tick(m, 1.3)
    m.input(1, { action: 'use' })
    assert.equal(actor(m).impact[2], 0)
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
  assert.equal(m.state(1).won, true)
  assert.equal(m.state(2).won, false)
})

test('three full-width lanes per floor stay clear without a dash', () => {
  for (const z of [0, -6, 6.9, -32, -38, -21.25]) {
    for (let n = -210; n <= 210; n++) assert.ok(clear(n / 10, z), JSON.stringify({ x: n / 10, z }))
  }
  for (const { kind, x, z } of props.flat()) {
    for (const [name, cx, cz, w, d] of furniture.flat())
      assert.ok(
        Math.abs(x - cx) >= w / 2 + 0.4 || Math.abs(z - cz) >= d / 2 + 0.4,
        JSON.stringify({ kind, x, z, name }),
      )
  }
})

test('outdoor disguises are reachable, copy the outlined model, and survive handover', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = solo()
  tick(m, m.state(1).time + 5 + DRAW)
  const player = m.players.get(1)
  for (const obj of targets[0].filter((t) => t.w)) {
    let found
    for (let i = 0; i < 32; i++) {
      const x = obj.x + Math.sin((i * Math.PI) / 16) * 1.8,
        z = obj.z + Math.cos((i * Math.PI) / 16) * 1.8
      if (clear(x, z) && nearestTarget({ x, z, f: 0 }) === obj) {
        found = { x, z }
        break
      }
    }
    assert.ok(found, JSON.stringify(obj))
    Object.assign(player, found, { cool: 0 })
    m.input(1, { action: 'use' })
    assert.equal(player.kind, obj.kind)
    const other = huntMatch()
    assert.ok(other.restore(m.snapshot(), () => false))
    assert.equal(actor(other).kind, obj.kind)
  }
})

test('first hit grants temporary protection and burst, second hit converts the player', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  m.add(2)
  tick(m, DRAW + HIDE)
  const p = m.players.get(2)
  Object.assign(p, { x: 0, z: 1 })
  m.input(1, { action: 'use' })
  assert.equal(p.hp, 1)
  assert.equal(p.boost, 1.65)
  assert.equal(p.shield, 1.25)
  tick(m, 0.5)
  m.input(1, { action: 'use' })
  assert.equal(p.hp, 1)
  assert.ok(p.kind)
  tick(m, 2)
  m.input(1, { action: 'use' })
  assert.equal(p.kind, '')
  assert.equal(p.hp, 0)
})

test('dash crosses small clutter smoothly but cannot cross stairs sideways or run into pool', () => {
  const p = { kind: 'cat', x: 2.96, z: 19, power: 10, f: 0 }
  walk(p, 0, 1, 1)
  assert.ok(Math.abs(p.z - 20) < 1e-5)
  p.power = 0
  walk(p, 0, 1, 0.05)
  assert.ok(Math.abs(p.z - 20.05) < 1e-5)
  p.boost = 1
  walk(p, 0, 5, 1)
  assert.ok(p.z < 21.5)
  p.x = 0
  p.z = -13
  walk(p, 8, 0, 1)
  assert.ok(p.x < 2.6)
})

test('first hunter is blind and cannot act or swap during preparation', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  tick(m, DRAW)
  const start = actor(m)
  assert.equal(m.state(1).time, 10)
  m.input(1, { action: 'swap' })
  m.input(1, { x: 1, z: 0, jump: true, action: 'use' })
  tick(m, 9.95)
  assert.deepEqual(m.state(1).actors, [start])
  tick(m, STEP)
  assert.equal(m.state(1).phase, 'seek')
  assert.equal(m.state(1).time, SEEK)
  assert.ok(m.state(1).actors.length > 1)
})

test('shared draw freezes players, allows bot winners and survives a checkpoint', (t) => {
  t.mock.method(Math, 'random', () => 0.99)
  const m = huntMatch()
  m.add(1)
  m.add(2)
  const start = m.state(1)
  assert.equal(start.phase, 'draw')
  assert.equal(start.time, DRAW)
  assert.deepEqual(start.draw, m.state(2).draw)
  assert.equal(start.draw.winner, -3)
  assert.deepEqual(start.draw.ids, [1, 2, -2, -3])
  m.input(1, { action: 'power', jump: true, x: 1, z: 0 })
  tick(m, 2)
  assert.deepEqual(m.state(1).actors, start.actors)
  const next = huntMatch()
  assert.ok(next.restore(m.snapshot(), () => false))
  assert.deepEqual(next.state(2).draw, start.draw)
  tick(next, DRAW - 2)
  assert.equal(next.state(1).phase, 'hide')
  assert.equal(next.state(1).time, HIDE)
  assert.equal(actor(next, -3).kind, '')
  assert.equal(next.state(1).draw, null)
})

test('bots travel to cover and rejoin as mobile hunters after capture', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  const bot = m.players.get(-1)
  const start = { ...bot }
  tick(m, DRAW + HIDE)
  assert.ok(distance(start, bot) > 1)
  Object.assign(bot, { x: 0, z: 1, f: 0, hp: 1 })
  m.input(1, { action: 'use' })
  assert.ok(bot.caught)
  assert.equal(actor(m, -1).kind, '')
  assert.equal(bot.z, 0.4)
  tick(m, 2.5)
  assert.equal(bot.respawn, 0)
  assert.ok(bot.speed > 0)
})

test('most props blend in beside matching objects and wait until exposed', (t) => {
  t.mock.method(Math, 'random', () => 0.37)
  const match = huntMatch({ networked: true, capacity: CAPACITY })
  const draw = { round: 1, winner: 1 }
  match.startNetworkRound(draw, [1])
  tick(match, DRAW + HIDE + 0.5)
  const bots = [...match.players.values()].filter((p) => p.id < 0)
  const checkpoint = match.snapshot()
  let runners = 0
  for (const bot of bots) {
    assert.ok(props[bot.f].some((item) => item.kind === bot.kind && distance(bot, item) < 2.6))
    assert.ok(clear(bot.x, bot.z))
    // Branch the same round once per bot to test transfer to a new owner, too.
    const next = huntMatch({ networked: true, capacity: CAPACITY })
    assert.ok(next.restore(checkpoint, () => false, draw))
    const hunter = next.players.get(1)
    const target = next.players.get(bot.id)
    Object.assign(hunter, { x: bot.x, z: bot.z, f: bot.f })
    tick(next, 1)
    if (target.power) {
      runners++
      assert.ok(distance(bot, target) > 1)
      continue
    }
    tick(next, 30)
    assert.ok(distance(bot, target) < 0.03)
    assert.equal(target.power, 0)
    next.input(1, { action: 'use' })
    assert.equal(target.hp, 1)
    tick(next, 0.7)
    assert.ok(distance(bot, target) > 1)
    Object.assign(hunter, { x: 0, z: 0.4, f: 0 })
    tick(next, 9)
    assert.equal(target.speed, 0)
  }
  assert.ok(runners > 0 && runners < bots.length / 2)
})

test('held input slides past a wall end and stays still when wedged against a plant', () => {
  for (const fps of [30, 60, 120]) {
    const p = { x: 14.56, z: -7.745 }
    for (let i = 0; i < fps / 2; i++) {
      walk(p, -1, -3, 1 / fps)
      assert.ok(clear(p.x, p.z))
    }
    assert.ok(p.z < -8.5)
    const wedged = { x: -21.16522, z: 4.46347 }
    assert.ok(clear(wedged.x, wedged.z))
    for (let i = 0; i < fps; i++) {
      const before = wedged.z
      walk(wedged, 0, -5, 1 / fps)
      assert.ok(wedged.z <= before)
      assert.ok(clear(wedged.x, wedged.z))
    }
  }
})

test('pantry aisle stays open both ways and each carton is a separate disguise', (t) => {
  for (const x of [-17.4, -17, -16.5]) {
    const p = { x, z: -6.9 }
    walk(p, 0, -6.1, 1)
    assert.ok(Math.abs(p.z + 13) < 1e-6)
    walk(p, 0, 6.1, 1)
    assert.ok(Math.abs(p.z + 6.9) < 1e-6)
    assert.equal(p.x, x)
  }
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  m.add(2)
  tick(m, DRAW + HIDE)
  const player = m.players.get(2)
  const cartons = props[0].filter((obj) => obj.kind.startsWith('carton'))
  assert.equal(new Set(cartons.map((obj) => obj.kind)).size, 6)
  for (const obj of cartons) {
    const back = obj.z < -14
    const x = obj.x + (back ? 0 : Math.sign(-17 - obj.x) * 0.9)
    const z = obj.z + (back ? 0.9 : 0)
    assert.ok(clear(x, z), obj.kind)
    Object.assign(player, { x, z, f: 0, cool: 0 })
    assert.equal(nearestTarget(player), obj)
    m.input(2, { action: 'use' })
    assert.equal(player.kind, obj.kind)
    const other = huntMatch()
    assert.ok(other.restore(m.snapshot(), () => false))
    assert.equal(actor(other, 2).kind, obj.kind)
  }
})

test('joining mid-round during hide or seek assigns the player as a seeker', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  tick(m, DRAW)
  assert.equal(m.state(1).phase, 'hide')
  m.add(2)
  assert.equal(actor(m, 2).kind, '')
  assert.equal(m.players.get(2).caught, true)
  // During hide, a late-joining seeker is also blind to hiders and cannot move.
  assert.ok(m.state(2).actors.every((a) => !a.kind))
  tick(m, HIDE)
  assert.equal(m.state(1).phase, 'seek')
  m.add(3)
  assert.equal(actor(m, 3).kind, '')
  assert.equal(m.players.get(3).caught, true)
  assert.equal(m.players.get(3).x, 0)
  assert.equal(m.players.get(3).z, 0.4)
})

test('a patrolling bot can strike empty furniture and pays the usual miss cooldown', (t) => {
  t.mock.method(Math, 'random', () => 0.2)
  const m = huntMatch({ networked: true, capacity: 2 })
  m.startNetworkRound({ round: 1, winner: -1 }, [1])
  tick(m, DRAW + HIDE - STEP)
  const seeker = m.players.get(-1)
  const hider = m.players.get(1)
  Object.assign(hider, { x: 0, z: 30, f: 0 })
  const spot = props[0].flatMap(({ x, z }) =>
    [-1.5, 1.5].map((dx) => ({ x: x + dx, z, f: 0 })),
  ).find((p) => clear(p.x, p.z) && distance(p, hider) > 10 &&
    nearestTarget(p) && inReach(p, nearestTarget(p), 2.25))
  assert.ok(spot)
  Object.assign(seeker, spot)
  m.step()
  assert.equal(seeker.strike, 1)
  assert.equal(seeker.impact, null)
  assert.equal(seeker.cool, 1.75)
  assert.equal(hider.hp, 2)
  tick(m, 1)
  assert.equal(seeker.strike, 1)
})
