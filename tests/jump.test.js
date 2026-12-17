import test from 'node:test'
import assert from 'node:assert/strict'
import { jumpMotion } from '../src/jump.js'
import { createChibi } from '../src/chibi.js'

test('single ballistic jump has the same apex, no double jump and one landing at different frame rates', () => {
  for (const fps of [20, 30, 60, 120]) {
    const flight = jumpMotion()
    let peak = 0,
      landings = 0,
      compression = 0
    for (let i = 0; i < fps; i++) {
      const s = flight.step(1 / fps, i === 0 || i === Math.floor(0.4 * fps))
      peak = Math.max(peak, s.height)
      compression = Math.max(compression, s.compression)
      assert.ok(s.height >= 0)
      if (s.landed) landings++
    }
    assert.ok(Math.abs(peak - 7 / 6) < 0.005)
    assert.equal(landings, 1)
    assert.ok(compression > 0.9)
    assert.equal(flight.step(0.01, true, true).height, 0)
    flight.step(0.01, true)
    flight.reset()
    assert.equal(flight.step(0.01, false).height, 0)
  }
})
test('airborne poses unfold on descent and leave loaded arms steady', () => {
  function pose(velocity, loaded = false) {
    const hero = createChibi()
    hero.animate(1, 0.033, 0, loaded, 0, 0, 0, 0, {
      height: 1,
      velocity,
      compression: 0,
    })
    const bones = {}
    hero.body.traverse((o) => {
      if (o.name) bones[o.name] = o.rotation.toArray().slice(0, 3)
    })
    return bones
  }
  const rising = pose(4),
    falling = pose(-4),
    loaded = pose(4, true),
    landing = pose(-4, true)
  const arm = Object.keys(rising).find((k) => k.startsWith('UpperArm'))
  const knee = Object.keys(rising).find((k) => k.startsWith('Knee'))
  assert.ok(rising[knee][0] > falling[knee][0])
  assert.notDeepEqual(rising[arm], falling[arm])
  assert.deepEqual(loaded[arm], landing[arm])
})

test('flight holds the stride and suppresses torso bob until the landing settles', () => {
  const jump = jumpMotion(),
    hero = createChibi()
  const dt = 1 / 60
  const tick = (frame, flight) =>
    hero.animate(frame * dt, dt, 1, false, 0, 0, 1, 0, flight)
  const start = tick(0).step
  const hips = hero.body.getObjectByName('Hips')
  let y
  for (let i = 1; i <= 40; i++) {
    const flight = jump.step(dt, i === 1)
    const pose = tick(i, flight)
    assert.equal(pose.step, start)
    if (i >= 7 && i < 32) {
      assert.equal(pose.wave, 0)
      y ??= hips.position.y
      assert.equal(hips.position.y, y)
    }
  }
  for (let i = 41; i <= 53; i++) tick(i, jump.step(dt, false))
  assert.ok(tick(54, jump.step(dt, false)).step > start)
})

test('the falling pose flows into bent knees and does not snap upright at contact', () => {
  for (const fps of [20, 30, 60, 120]) {
    const hero = createChibi(),
      jump = jumpMotion()
    const knees = [],
      arms = []
    hero.body.traverse((o) => {
      if (o.name.startsWith('Knee')) knees.push(o)
      if (o.name.startsWith('UpperArm')) arms.push(o)
    })
    let sawLanding = false
    for (let i = 1; i <= fps; i++) {
      const s = jump.step(1 / fps, i === 1)
      hero.animate(i / fps, 1 / fps, 0, false, 0, 0, 0, 0, s)
      if (!s.landed) continue
      sawLanding = true
      assert.ok(knees.every((k) => k.rotation.x > 0.45))
      assert.ok(arms.every((a) => Math.abs(a.rotation.z) > 0.1))
      const before = { ...s }
      const next = jump.step(0, true)
      for (const field of ['ground', 'air', 'reach', 'fall', 'compression'])
        assert.equal(next[field], before[field])
      break
    }
    assert.ok(sawLanding)
  }
})

test('holding jump chains consecutive jumps immediately on landing and stops on release', () => {
  const flight = jumpMotion()
  let landings = 0
  for (let i = 0; i < 130; i++) {
    const s = flight.step(1 / 60, true)
    if (s.landed) landings++
  }
  assert.equal(landings, 3)
  for (let i = 0; i < 60; i++) flight.step(1 / 60, false)
  assert.equal(flight.step(1 / 60, false).height, 0)
})
