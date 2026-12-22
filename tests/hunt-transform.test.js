import test from 'node:test'
import assert from 'node:assert/strict'
import { RESPAWN, disguiseExit, hunterRise, respawnTime } from '../src/villa/transform.js'
import { STEP } from '../src/villa/match.js'

test('the capture animation advances between simulation ticks at different refresh rates', () => {
  for (const hz of [30, 60, 120]) {
    let remaining = RESPAWN
    for (let i = 1; i <= Math.ceil(hz * RESPAWN); i++) {
      const clock = Math.max(0, RESPAWN - Math.floor(i / hz / STEP) * STEP)
      const next = respawnTime(remaining, clock, 1 / hz)
      assert.ok(next <= remaining)
      if (remaining > 1.02) assert.ok(disguiseExit(next).shadow < disguiseExit(remaining).shadow)
      if (remaining < 0.76 && remaining > 0.19) {
        assert.ok(hunterRise(next) > hunterRise(remaining))
        assert.ok(hunterRise(next) - hunterRise(remaining) < 3 / hz)
      }
      remaining = next
    }
    assert.equal(hunterRise(remaining), 1)
  }
})

test('a late sync cannot rewind an appearing hunter or make the disguise pop back in', () => {
  assert.equal(disguiseExit(RESPAWN).scale, 1)
  assert.ok(disguiseExit(1).scale < 0.001)
  assert.equal(hunterRise(1), 0)
  assert.ok(respawnTime(0.54, 1.35, 1 / 60) <= 0.54)
  assert.equal(respawnTime(0.1, 0, 1 / 60), 0)
})
