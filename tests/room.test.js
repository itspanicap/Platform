import test from 'node:test'
import assert from 'node:assert/strict'
import { clientRoom, distribute } from '../src/villa/room.js'
import { huntMatch, STEP, DRAW, HIDE } from '../src/villa/match.js'
import { walk, clear } from '../src/villa/villa.js'
import { moveAvatar, interpolatePose } from '../src/movement.js'

test('villa uses Lake ground response per render frame, independently of 20Hz ticks', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch({ frameDriven: true })
  m.add(1)
  for (let i = 0; i < (HIDE + DRAW) / STEP; i++) m.step()
  m.input(1, { x: 0, z: -1 })
  const ref = { x: 0, z: 0.4, vx: 0, vz: 0, yaw: -0.35 }
  for (let i = 0; i < 60; i++) {
    if (i % 3 === 0) {
      m.input(1, { x: 0, z: -1 })
      m.step()
    }
    const previous = ref.z
    moveAvatar(ref, 0, -1, 1 / 60, walk)
    m.frame(1, 1 / 60)
    const p = m.state(1).actors[0]
    assert.ok(p.z < previous)
    assert.ok(Math.abs(ref.z - p.z) < 1e-9)
    assert.equal(p.yaw, ref.yaw)
  }
  assert.ok(Math.abs(ref.vz + 5.928) < 1e-5)
})
test('remote poses cross the angle seam and preserve villa coordinates', () => {
  const a = {
    time: 100,
    x: 18,
    z: -39,
    y: 0,
    yaw: 3.1,
    speed: 1,
    swim: 0,
    height: 0,
    velocity: 0,
    compression: 0,
  }
  const track = { samples: [a, { ...a, time: 150, x: 18.3, yaw: -3.1 }], delayMs: 100 }
  const pose = interpolatePose(track, 225, 0.016, [-22, 22, -48, 34])
  assert.ok(Math.abs(pose.yaw - Math.PI) < 0.001)
  assert.ok(Math.abs(pose.x - 18.15) < 0.0001)
  assert.ok(interpolatePose(track, 270, 0.016, [-22, 22, -48, 34]).x > 18.15)
})
test('silence timer resets on a voluntary signal, is visible to other hiders, and always rings after 60 seconds', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch()
  m.add(1)
  m.add(2)
  m.add(3)
  for (let i = 0; i < (HIDE + DRAW) / STEP; i++) m.step()
  m.input(2, { action: 'signal' })
  assert.equal(m.state(1).signals.length, 1)
  assert.equal(m.state(3).signals.length, 1)
  assert.equal(m.state(2).signalling, true)
  assert.equal(m.state(3).signalling, false)
  assert.equal(m.state(2).silence, 60)
  for (let i = 0; i < 59.95 / STEP; i++) m.step()
  assert.equal(m.state(2).signalling, false)
  m.step()
  assert.equal(m.state(2).signalling, true)
  assert.ok(m.state(2).signals.length >= 1)
})
test('straight runs get past the loose props and through the lounge and hall', () => {
  const p = { x: 2.96, z: 18 }
  walk(p, 0, 3.1, 1)
  assert.ok(p.z > 20.5)
  assert.ok(clear(p.x, p.z))
  for (let x = -9; x < 10; x += 0.1) assert.ok(clear(x, -6.25), String(x))
})
test('distributed bots favor the lower RTT and split evenly at equal RTT', () => {
  const ids = [-1, -2, -3, -4, -5, -6]
  const count = (ms) =>
    [
      ...distribute(ids, [
        [1, 25],
        [2, ms],
      ]).values(),
    ].filter((id) => id === 1).length
  assert.equal(count(25), 3)
  assert.ok(count(170) > 3)
})
test('client handover, sender isolation, signals and round ownership across three browsers', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const rooms = new Map(),
    last = new Map()
  function join(id) {
    const peers = [...rooms.keys()].map((id) => ({ id }))
    for (const room of rooms.values()) room.join(id)
    rooms.set(
      id,
      clientRoom(
        id,
        peers,
        (msg) => {
          const wire = JSON.stringify(msg)
          assert.ok(wire.length < 4000)
          if (msg.sync) last.set(id, msg)
          for (const [other, room] of rooms) if (other !== id) room.receive(id, JSON.parse(wire))
        },
        { round: 1, winner: 1 },
      ),
    )
  }
  const frame = (id, input = {}) => rooms.get(id).update(0.05, { x: 0, z: 0, ...input })
  join(1)
  join(2)
  join(3)
  const first = frame(1)
  assert.equal(first.actors.length, 1)
  assert.deepEqual(frame(2).draw, first.draw)
  assert.deepEqual(frame(3).draw, first.draw)
  for (let i = 0; i < (HIDE + DRAW) / STEP; i++) {
    frame(1)
    frame(2)
    frame(3)
  }
  assert.equal(frame(1).actors.length, 8)
  const second = frame(2)
  assert.equal(second.actors.length, 8)
  frame(3)
  assert.equal(new Set(last.get(1).owners.map((pair) => pair[1])).size, 3)
  const before = second.actors.find((a) => a.id === 2)
  rooms.get(2).receive(3, { round: 1, poses: [[2, 18, 22, 0, 0, 0, 0]], sync: {}, owners: [] })
  assert.equal(frame(2).actors.find((a) => a.id === 2).x, before.x)
  frame(2, { action: 'signal' })
  assert.equal(frame(1).signals.length, 1)
  rooms.get(1).away(true)
  frame(2)
  assert.ok(last.has(2))
  assert.ok(last.get(2).owners.every((pair) => pair[1] !== 1))
  rooms.delete(1)
  for (const room of rooms.values()) room.leave(1)
  for (const room of rooms.values()) room.receive(0, { draw: { round: 2, winner: 3 } })
  const a = frame(2),
    b = frame(3)
  assert.equal(a.round, b.round)
  assert.equal(a.phase, b.phase)
  assert.equal(a.round, 2)
  assert.equal(a.draw.winner, 3)
  assert.equal(a.phase, 'draw')
  assert.deepEqual(a.draw, b.draw)
})

test('new players can occupy caught bot slots without overflowing a relay checkpoint', (t) => {
  t.mock.method(Math, 'random', () => 0)
  const m = huntMatch({ frameDriven: true, capacity: 8 })
  m.add(1)
  const bot = m.players.get(-1)
  bot.caught = true
  bot.kind = ''
  for (let id = 2; id <= 8; id++) m.add(id)
  const rows = m.snapshot().rows
  assert.equal(rows.length, 8)
  assert.ok(rows.every((row) => row[0] > 0))
  m.remove(3)
  assert.equal(m.players.size, 8)
  assert.ok([...m.players.values()].some((p) => p.id < 0 && p.kind))
  assert.ok(JSON.stringify(m.snapshot()).length < 3000)
})

test('only server draws can change the hunter, including between rounds', () => {
  const packets = []
  const draw = { round: 1, winner: 1 }
  const room = clientRoom(1, [], (packet) => packets.push(packet), draw)
  const input = { x: 0, z: 0 }
  room.receive(2, { draw: { round: 2, winner: 2 } })
  assert.equal(room.update(0, input).draw.winner, 1)
  let state
  for (let i = 0; i < 3500; i++) state = room.update(STEP, input)
  assert.equal(state.round, 1)
  assert.equal(state.time, 0)
  assert.equal(packets.at(-1).nextRound, 1)
  room.receive(0, { draw: { round: 2, winner: -5 } })
  room.receive(0, { draw: { round: 1, winner: 1 } })
  state = room.update(0, input)
  assert.equal(state.draw.winner, -5)
  assert.equal(state.time, DRAW)
  assert.equal(state.round, 2)
})

test('a coordinator snapshot cannot override the server-selected role', () => {
  const draw = { round: 1, winner: 2 }
  const room = clientRoom(2, [{ id: 1 }], () => {}, draw)
  const match = huntMatch({ networked: true, capacity: 8 })
  match.startNetworkRound({ round: 1, winner: 1 }, [1, 2])
  const sync = () => room.receive(1, { sync: match.snapshot(), owners: [], poses: [], round: 1 })
  sync()
  assert.equal(room.update(0, {}), null)
  match.startNetworkRound(draw, [1, 2])
  sync()
  assert.equal(room.update(0, {}).draw.winner, 2)
})
