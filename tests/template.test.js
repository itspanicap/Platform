import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lifecycle } from '../src/platform.js'
import { pond, swimmer } from '../src/ground.js'
import { delivery, spawnPoints } from '../src/gifts.js'

test('web lifecycle handles late SDK, focus and pause without duplicate events', () => {
  const state = lifecycle(),
    events = []
  state.ready()
  state.playing()
  state.attach({
    ready: () => events.push('ready'),
    start: () => events.push('start'),
    stop: () => events.push('stop'),
  })
  state.playing()
  state.focus(false)
  state.pause(true)
  state.focus(true)
  assert.equal(state.suspended, true)
  state.pause(false)
  state.pause(false)
  assert.deepEqual(events, ['ready', 'start', 'stop', 'start'])
})
test('no item spawns inside the automatic drop zone', () => {
  for (const [x, z] of spawnPoints) assert.ok(Math.hypot(x - delivery.x, z - delivery.z) > delivery.r)
  assert.ok(pond(0, 0) > 1)
  assert.equal(swimmer(0, 0), 0)
  assert.equal(swimmer(6, 0), 1)
})
test('character is one connected closed oriented surface', () => {
  const data = readFileSync('src/body.bin'),
    n = data.readUInt16LE(0)
  const edges = new Map(),
    adj = Array.from({ length: n }, () => new Set())
  for (let i = 2 + n * 6; i < data.length; i += 6) {
    for (let j = 0; j < 3; j++) {
      const a = data.readUInt16LE(i + 2 * j),
        b = data.readUInt16LE(i + 2 * ((j + 1) % 3))
      assert.notEqual(a, b)
      assert.ok(!edges.has(a * n + b))
      edges.set(a * n + b, b * n + a)
      adj[a].add(b)
    }
  }
  for (const reverse of edges.values()) assert.ok(edges.has(reverse))
  const reached = new Set([0])
  for (const a of reached) for (const b of adj[a]) reached.add(b)
  assert.equal(reached.size, n)
  assert.ok(edges.size / 3 <= 5000)
})
