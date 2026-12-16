import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rubber, spring } from '../src/scroll.js'

test('Pulling on either boundary gives diminishing travel', () => {
  for (const d of [1, -1]) {
    const pull = (n) => rubber(d * n, 390) * d
    assert.ok(pull(150) > 55)
    assert.ok(pull(300) < 2 * pull(150))
    assert.ok(pull(5000) < 390)
  }
})
test('Recoil is continuous and independent of refresh rate', () => {
  function run(hz) {
    let state = [75, 0]
    for (let i = 0; i < hz; i++) {
      const next = spring(...state, 1000 / hz)
      assert.ok(next[0] < state[0] && next[0] > 0)
      state = next
    }
    return state[0]
  }
  assert.ok(run(60) < 0.01)
  assert.ok(Math.abs(run(60) - run(120)) < 1e-10)
})
