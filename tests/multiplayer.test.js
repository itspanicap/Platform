import test from 'node:test'
import assert from 'node:assert/strict'
import {
  encodePose,
  encodePeersPose,
  decodePeersPose,
  MSG_POSE,
  POSE_BYTES,
} from '../src/protocol.js'
import { validateNickname, validateChat } from '../server/moderation.js'

test('binary pose protocol round-trips player coordinates, yaw and jump state', () => {
  const pkt = encodePose(3.45, 0.82, -7.12, 1.2345, 0.75, 0.4, {
    height: 1.15,
    velocity: -2.5,
    compression: 0.5,
  })
  assert.equal(pkt.length, POSE_BYTES + 1)
  assert.equal(pkt[0], MSG_POSE)
  const batch = encodePeersPose([{ id: 42, raw: pkt.subarray(1) }])
  const decoded = decodePeersPose(batch)
  assert.equal(decoded.length, 1)
  assert.equal(decoded[0].id, 42)
  const s = decoded[0].state
  assert.ok(Math.abs(s.x - 3.45) < 0.02)
  assert.ok(Math.abs(s.y - 0.82) < 0.02)
  assert.ok(Math.abs(s.z - -7.12) < 0.02)
  assert.ok(Math.abs(s.yaw - 1.2345) < 0.002)
  assert.ok(Math.abs(s.speed - 0.75) < 0.01)
  assert.ok(Math.abs(s.swim - 0.4) < 0.01)
  assert.ok(Math.abs(s.height - 1.15) < 0.02)
  assert.ok(Math.abs(s.velocity - -2.5) < 0.1)
  assert.ok(Math.abs(s.compression - 0.5) < 0.01)
})

test('nickname and chat moderation allow normal text and block links, reserved names and profanity', () => {
  assert.deepEqual(validateNickname('Meowbo'), { error: 'reserved' })
  assert.deepEqual(validateNickname('  Котик_01  '), { value: 'Котик_01' })
  assert.deepEqual(validateNickname('Мандаринка'), { value: 'Мандаринка' })
  assert.equal(validateNickname('').error, 'length')
  assert.equal(validateNickname('Admin').error, 'reserved')
  assert.equal(validateNickname('t.me/test').error, 'contact')
  assert.equal(validateNickname('hello@world').error, 'symbols')
  assert.equal(validateChat('Привет! Пошли к озеру!').value, 'Привет! Пошли к озеру!')
  assert.equal(validateChat('https://example.com').error, 'contact')
  assert.equal(validateChat('fuck off').error, 'language')
  assert.equal(validateChat('б л я т ь').error, 'language')
})
