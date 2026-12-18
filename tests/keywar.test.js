import test from 'node:test'
import assert from 'node:assert/strict'
import {
  decodeKwDiff,
  decodeKwSnapshot,
  encodeKwDiff,
  encodeKwSnapshot,
} from '../src/protocol.js'
import {
  cellToWorld,
  createKeywarRoom,
  KW_GRID_SIZE,
  KW_TOTAL_CELLS,
} from '../server/keywar-room.js'

test('binary RLE snapshot round-trips 15625 cells compactly', () => {
  const owners = new Uint16Array(KW_TOTAL_CELLS)
  owners.fill(1, 500, 525)
  owners.fill(2, 1200, 1260)
  const packet = encodeKwSnapshot(owners, KW_GRID_SIZE)
  assert.ok(packet.byteLength < 100, `expected compact RLE, got ${packet.byteLength}`)
  const decoded = decodeKwSnapshot(packet)
  assert.equal(decoded.gridSize, KW_GRID_SIZE)
  assert.deepEqual(decoded.owners, owners)
})

test('binary grid diff round-trips cells, wave flag, and trail flag', () => {
  const cells = [
    [10, 20, 1],
    [11, 20, 1],
    [124, 124, 65000],
  ]
  const packet = encodeKwDiff(cells, 3, 10, 20)
  const decoded = decodeKwDiff(packet)
  assert.equal(decoded.wave, true)
  assert.equal(decoded.isTrail, true)
  assert.equal(decoded.ox, 10)
  assert.equal(decoded.oz, 20)
  assert.deepEqual(decoded.cells, cells)
})

test('keywar room handles player spawn, trail capture, and bomb explosion', () => {
  const jsonEvents = []
  const binEvents = []
  const room = createKeywarRoom('test-kw', {
    broadcastBinary: (p) => binEvents.push(p),
    broadcastJson: (m) => jsonEvents.push(m),
    sendBinaryTo: (_id, p) => binEvents.push(p),
    sendJsonTo: (_id, m) => jsonEvents.push(m),
  })

  room.addPlayer(1, 'Tester')
  const initMsg = jsonEvents.find((m) => m.type === 'kw_init')
  assert.ok(initMsg, 'kw_init should be sent on join')
  assert.equal(initMsg.chars.length, 8, 'should fill room with 8 entities')
  assert.equal(room._state.territoryCounts.get(1), 13, '13-cell star territory')

  // Step outside territory and return to capture a loop
  const p = room._state.chars.get(1)
  const sgx = p.gx
  const sgz = p.gz
  // Move out 3 cells right, 2 cells down, 3 cells left, 2 cells up back into territory
  const path = [
    [sgx + 3, sgz],
    [sgx + 3, sgz + 1],
    [sgx + 3, sgz + 2],
    [sgx + 2, sgz + 2],
    [sgx + 1, sgz + 2],
    [sgx, sgz + 2], // inside star territory (|0| + |2| <= 2)
  ]
  for (const [gx, gz] of path) {
    const [wx, wz] = cellToWorld(gx, gz)
    room.onPose(1, { x: wx, z: wz, yaw: 0, speed: 1 })
  }
  assert.ok(
    room._state.territoryCounts.get(1) > 13,
    'territory should grow after closing trail loop',
  )
  assert.ok(
    jsonEvents.some((m) => m.type === 'kw_money' && m.add > 0),
    'player should earn money for captured cells',
  )

  // Drop bomb and advance time past 3s countdown
  room.onBomb(1, 'Bomb')
  assert.ok(jsonEvents.some((m) => m.type === 'kw_bomb' && m.kind === 'Bomb'))
  room.tick(0.05, Date.now() + 3500)
  assert.equal(room._state.bombs.length, 0, 'bomb should explode after countdown')
})
