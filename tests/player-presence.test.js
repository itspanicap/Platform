import test from 'node:test'
import assert from 'node:assert/strict'
import { advancePresence, presenceScale, presenceLift } from '../src/player-presence.js'

test('Lake Park entrance and exit use elapsed time and preserve the natural model size', () => {
  const peer = { fade: 0, leaving: false }
  assert.equal(presenceScale(peer), 0.01)
  assert.equal(presenceLift(peer), -0.14)
  advancePresence(peer, 0.2)
  assert.ok(presenceScale(peer) > 1)
  advancePresence(peer, 0.081)
  assert.equal(presenceScale(peer), 1)
  assert.equal(presenceLift(peer), 0)
  peer.leaving = true
  assert.ok(advancePresence(peer, 0.12))
  assert.equal(presenceScale(peer), 0.4375)
  assert.equal(advancePresence(peer, 0.12), false)
})
