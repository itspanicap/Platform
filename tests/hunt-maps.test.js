import { bridges } from '../src/villa/terrain.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { mapOrder, nextMap } from '../server/hunt-maps.js'
import { getPlan } from '../src/villa/layouts.js'
import { huntMatch, CAPACITY, DRAW, HIDE, STEP, RANGE } from '../src/villa/match.js'
import { disguise } from '../src/villa/models.js'
import { clientRoom } from '../src/villa/room.js'

test('the room randomizes only its first map and then cycles in order', () => {
  for (const start of mapOrder.keys()) {
    let calls = 0
    let current
    for (let i = 0; i < 10; i++) {
      current = nextMap(current, (length) => {
        calls++
        assert.equal(length, mapOrder.length)
        return start
      })
      assert.equal(current, mapOrder[(i + start) % mapOrder.length])
    }
    assert.equal(calls, 1)
  }
})

test('each map has exclusive disguise models and scenery', () => {
  const seen = new Set()
  for (const map of mapOrder) {
    const { targets, furniture } = getPlan(map)
    const kinds = new Set(targets.flat().map((p) => p.kind))
    assert.ok(kinds.size >= 10)
    for (const kind of kinds) {
      assert.ok(!seen.has(kind), kind)
      if (map !== 'villa') {
        const bounds = new Box3().setFromObject(disguise(kind))
        assert.ok(!bounds.isEmpty() && Number.isFinite(bounds.max.y), kind)
      }
    }
    for (const [name] of furniture.flat()) assert.ok(!seen.has(name), name)
    for (const [name] of furniture.flat()) seen.add(name)
    for (const kind of kinds) seen.add(kind)
  }
})

for (const map of ['orbit', 'roofs']) {
  test(map + ': every spawn and disguise can be reached from the hunter start', () => {
    const plan = getPlan(map)
    const queue = [[0, 0]]
    const seen = new Set(['0,0'])
    const usable = new Set()
    for (const [x, z] of queue) {
      const player = { x, z, f: Number(z < -13) }
      const item = plan.nearestTarget(player)
      if (item && plan.inReach(player, item, RANGE)) usable.add(item)
      for (const [dx, dz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const next = [x + dx, z + dz]
        if (seen.has(String(next)) || !plan.clear(...next) || !plan.clear(x + dx / 2, z + dz / 2))
          continue
        seen.add(String(next))
        queue.push(next)
      }
    }
    for (const site of plan.spawns.flat()) assert.ok(seen.has(String(site)), String(site))
    for (const item of plan.targets.flat()) assert.ok(usable.has(item), JSON.stringify(item))
  })

  test(map + ': bots hide, copying works, and checkpoints cannot switch maps', (t) => {
    t.mock.method(Math, 'random', () => 0.36)
    const m = huntMatch({ networked: true, capacity: CAPACITY })
    const draw = { round: 3, winner: 1, map }
    m.startNetworkRound(draw, [1, 2])
    const start = m.state(2)
    assert.equal(start.map, map)
    const plan = getPlan(map)
    for (let i = 0; i < (DRAW + HIDE) / STEP; i++) m.step()
    const hider = m.players.get(2)
    const item = plan.targets[0][0]
    Object.assign(hider, { x: item.x, z: item.z, f: 0 })
    m.input(2, { action: 'use' })
    assert.equal(hider.kind, item.kind)
    const bots = m.state(1).actors.filter((a) => a.id < 0)
    assert.equal(bots.length, 6)
    for (const bot of bots) {
      assert.ok(plan.targets.flat().some((target) => target.kind === bot.kind))
      assert.ok(plan.clear(bot.x, bot.z))
    }
    const remote = huntMatch({ networked: true, capacity: CAPACITY })
    assert.equal(
      remote.restore({ ...m.snapshot(), map: 'villa' }, () => false, draw),
      false,
    )
    assert.ok(remote.restore(m.snapshot(), () => false, draw))
    assert.equal(remote.state(2).map, map)
  })
}

test('map changes propagate to both clients and a stale checkpoint is ignored', () => {
  const draw = { map: 'orbit', round: 1, winner: 1 }
  const packets = []
  const host = clientRoom(1, [], (packet) => packets.push(packet), draw)
  host.join(2)
  const guest = clientRoom(2, [{ id: 1 }], () => {}, draw)
  const input = { x: 0, z: 0 }
  host.update(STEP, input)
  const stale = packets.at(-1)
  guest.receive(1, stale)
  assert.equal(guest.update(STEP, input).map, 'orbit')
  const next = { draw: { map: 'roofs', round: 2, winner: 2 } }
  for (const client of [host, guest]) client.receive(0, next)
  assert.equal(host.update(STEP, input).map, 'roofs')
  guest.receive(1, packets.at(-1))
  guest.receive(1, stale)
  assert.equal(guest.update(STEP, input).map, 'roofs')
})

test('all rooftop staircases connect flush to both landings in either direction', () => {
  const { clear, walk, elevation } = getPlan('roofs')
  for (const b of bridges) {
    const point = (t) => (b.horizontal ? [t, b.center] : [b.center, t])
    for (const dir of [-1, 1]) {
      const start = dir > 0 ? b.start - 0.55 : b.end + 0.55
      const [x, z] = point(start)
      const p = { x, z }
      assert.ok(clear(x, z), String([x, z]))
      for (let i = 1; i <= 50; i++) {
        const dt = (b.run + 1.1) / 50
        walk(p, b.horizontal ? dir : 0, b.horizontal ? 0 : dir, dt)
        const t = start + dir * i * dt
        const [a, c] = point(t)
        assert.ok(Math.hypot(p.x - a, p.z - c) < 1e-6, String([x, z, t]))
        const y = b.y + b.rise * Math.max(0, Math.min(1, (t - b.start) / b.run))
        assert.ok(Math.abs(y - elevation(p.x, p.z)) < 1e-6)
      }
    }
  }
})

test('invisible edges stop a dash and prevent hits across the street or the engine bays', () => {
  for (const [map, x, z, to] of [
    ['roofs', 7, -1, 13],
    ['orbit', 4, 27, 10],
  ]) {
    const plan = getPlan(map)
    assert.ok(plan.clear(x, z, true) && plan.clear(to, z, true))
    assert.equal(plan.inReach({ x, z }, { x: to, z }, 8), false)
    const p = { x, z, boost: 1 }
    plan.walk(p, 14, 0, 0.5)
    assert.ok(p.x < x + 1 && p.x >= x)
  }
  const orbit = getPlan('orbit')
  assert.ok(!orbit.clear(10, -43) && !orbit.clear(-10, -43))
  assert.ok(orbit.clear(20, 10, true) && orbit.clear(-20, 10, true))
})
