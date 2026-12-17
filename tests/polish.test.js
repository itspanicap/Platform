import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { joystick } from '../src/controls.js'
import { createHero } from '../src/hero.js'
import { neighbor, neighborSite } from '../src/neighbor.js'
import { sunTracker } from '../src/shadows.js'
import { lengths, synthesize, rate } from '../src/timbres.js'
import { lifecycle } from '../src/platform.js'
import { crates } from '../src/crates.js'

const load = () =>
  createHero(Uint8Array.from(readFileSync('src/body.bin')).buffer)

test('knob center reaches the rim in every direction', () => {
  for (const [width, height, r] of [
    [300, 650, 46],
    [2048, 1536, 88],
    [1200, 600, 52],
  ]) {
    for (let angle = 0; angle < 6.28; angle += 0.26) {
      const track = joystick(0, 0, r, width, height)
      const origin = track(0, 0)
      assert.equal(origin.x, 0)
      assert.equal(origin.z, 0)
      const x = Math.cos(angle),
        z = Math.sin(angle)
      let a = track(300 * x, 300 * z)
      assert.ok(Math.abs(a.x - x) + Math.abs(a.z - z) < 1e-6)
      const travel = Math.hypot(a.knobX, a.knobY) / r
      assert.ok(Math.abs(travel - 1) < 1e-6)
      assert.ok(
        a.left >= r && a.top >= r && a.left <= width - r && a.top <= height - r,
      )
      a = track((300 - r * 1.25) * x, (300 - r * 1.25) * z)
      assert.ok(Math.hypot(a.x, a.z) < 1e-6)
    }
  }
})

test('base follows only beyond the extra quarter radius', () => {
  const track = joystick(200, 200, 40, 500, 500)
  assert.equal(track(248, 200).left, 200)
  assert.equal(track(250, 200).knobX, 40)
  assert.equal(track(260, 200).left, 210)
})

test('palms, thumbs and fingertips stay rigid relative to their own forearm', () => {
  const { body } = load(),
    a = body.geometry.attributes
  let palms = 0
  for (let i = 0; i < a.position.count; i++) {
    const x = a.position.getX(i),
      y = a.position.getY(i)
    if (Math.abs(x) < 0.36 || y > 0.878 || y < 0.51) continue
    assert.equal(a.skinIndex.getX(i), x < 0 ? 4 : 9)
    assert.equal(a.skinWeight.getX(i), 1)
    palms++
  }
  assert.ok(palms > 300)
})
test('stocking trails movement, with the head always underneath its fixed seat', () => {
  const { body, animate } = load()
  const pom = body.getObjectByName('Pom'),
    hat = body.getObjectByName('Stocking')
  const pos = new T.Vector3(),
    origin = new T.Vector3()
  for (const [x, z] of [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ]) {
    body.rotation.y = Math.atan2(x, z)
    for (let i = 0; i < 90; i++) {
      animate(i / 60, 1 / 60, 1, false, 0, 0, x * 4.56, z * 4.56)
      body.updateMatrixWorld(true)
      if (i < 40) continue
      const offset = pom.getWorldPosition(pos).sub(hat.getWorldPosition(origin))
      assert.ok(offset.x * x + offset.z * z < -0.28)
    }
  }
  const brim = hat.parent
  for (let i = 0; i < body.geometry.attributes.position.count; i++) {
    if (body.geometry.attributes.position.getY(i) < 1.8) continue
    body.getVertexPosition(i, pos)
    brim.worldToLocal(body.localToWorld(pos))
    assert.ok(pos.y < 0.295)
  }
})

test('shadow camera covers page corners in portrait, landscape and ultrawide', () => {
  const sun = new T.DirectionalLight()
  const camera = new T.PerspectiveCamera(38, 1, 0.18, 84)
  const track = sunTracker(sun, camera)
  for (const aspect of [0.43, 1, 1.7778, 2.54]) {
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    const d =
      13.3 *
      Math.max(
        1,
        Math.min(1.83, 0.707 / aspect),
        Math.min(1.54, (1.19 / aspect) ** 0.58),
      )
    for (const x of [0, -10.4, 9.9]) {
      camera.position.set(x, 0.72 + 0.74 * d, 3 + 0.673 * d)
      camera.lookAt(x, 0.72, 3)
      camera.updateMatrixWorld()
      track(x === 0)
      sun.updateMatrixWorld()
      sun.target.updateMatrixWorld()
      sun.shadow.updateMatrices(sun)
      for (const u of [-1, 1])
        for (const v of [-1, 1])
          for (const h of [0, 4.6]) {
            const p = new T.Vector3(u, v, 0)
              .unproject(camera)
              .sub(camera.position)
            p.multiplyScalar((h - camera.position.y) / p.y)
              .add(camera.position)
              .project(sun.shadow.camera)
            assert.ok(p.toArray().every((n) => Math.abs(n) < 1))
          }
    }
  }
})

test('all synthesized buffers have faded endpoints and headroom', () => {
  for (const [name, length] of Object.entries(lengths)) {
    const pcm = synthesize(name)
    assert.equal(pcm.length, Math.ceil(length * rate))
    assert.ok(Math.abs(pcm[0]) + Math.abs(pcm.at(-1)) < 0.00001)
    const max = pcm.reduce((n, s) => Math.max(n, Math.abs(s)), 0)
    assert.ok(max > 0.4 && max < 0.93)
  }
  assert.notDeepEqual(synthesize('splash', 1), synthesize('splash', 2))
})

test('crate impacts are silent at rest and audible during a push', () => {
  const hits = [],
    sim = crates(new T.Scene(), (force) => hits.push(force))
  for (let i = 0; i < 90; i++) sim.update(1 / 60, 0, 0)
  assert.equal(hits.length, 0)
  for (let i = 1; i <= 80; i++)
    sim.update(1 / 60, (-4.55 * i) / 80, (3.64 * i) / 80)
  assert.ok(Math.max(...hits) > 2)
})

test('portal mute persists on refocus and pause overrides portal unmute', () => {
  let audible
  const game = lifecycle((v) => (audible = v))
  game.audio(false)
  game.focus(false)
  game.focus(true)
  assert.equal(audible, false)
  game.pause(true)
  game.audio(true)
  assert.equal(audible, false)
  game.pause(false)
  assert.equal(audible, true)
})

test('raising either arm leaves the ribs and waist in place', () => {
  const { body } = load()
  const { position } = body.geometry.attributes
  body.updateMatrixWorld(true)
  for (const bone of body.skeleton.bones) {
    if (bone.name.startsWith('UpperArm'))
      bone.rotation.set(-1.3, 0.27, bone.name.endsWith('R') ? -1 : 1)
  }
  body.updateMatrixWorld(true)
  const rest = new T.Vector3(),
    posed = new T.Vector3()
  let n = 0
  for (let i = 0; i < position.count; i++) {
    rest.fromBufferAttribute(position, i)
    if (
      rest.y < 0.58 ||
      rest.y > 1.07 ||
      Math.abs(rest.x) > 0.305 ||
      Math.abs(rest.x) < 0.2
    )
      continue
    assert.ok(body.getVertexPosition(i, posed).distanceTo(rest) < 1e-6)
    n++
  }
  assert.ok(n > 100)
})

test('idle keeps both feet planted and keeps the last direction of the hat', () => {
  const { body, animate } = load()
  const hat = body.getObjectByName('Stocking')
  for (let i = 0; i < 150; i++) animate(i / 60, 1 / 60, 1, false, 0, 0, 0, 4.56)
  const heading = hat.rotation.y
  assert.ok(Math.abs(heading) > 1)
  for (let i = 0; i < 100; i++) animate(i / 60, 1 / 60, 0, false, 0, 0, 0, 0)
  const feet = ['Foot.L', 'Foot.R'].map((n) => body.getObjectByName(n))
  const positions = feet.map((b) => b.getWorldPosition(new T.Vector3()))
  for (let i = 100; i < 360; i++) {
    animate(i / 60, 1 / 60, 0, false, 0, 0, 0, 0)
    feet.forEach((b, j) =>
      assert.ok(
        b.getWorldPosition(new T.Vector3()).distanceTo(positions[j]) < 0.0001,
      ),
    )
    assert.ok(Math.abs(hat.rotation.y - heading) < 0.08)
  }
})

test('swimmer reaches forward, sweeps out and folds both arms smoothly', () => {
  const { body, animate } = load()
  const elbows = ['Elbow.L', 'Elbow.R'].map((n) => body.getObjectByName(n))
  let previous,
    wide = 0,
    forward = 0,
    narrow = 1
  for (let i = 0; i < 140; i++) {
    animate(i / 60, 1 / 60, 1, false, 1, 0, 0, 2.63)
    if (i < 55) continue
    const [left, right] = elbows.map((bone, j) =>
      bone.localToWorld(new T.Vector3(j ? -0.147 : 0.147, -0.232, 0.088)),
    )
    assert.ok(
      Math.abs(left.x + right.x) +
        Math.abs(left.y - right.y) +
        Math.abs(left.z - right.z) <
        1e-5,
    )
    if (previous) assert.ok(previous.distanceTo(left) < 0.102)
    previous = left
    wide = Math.max(wide, left.x)
    narrow = Math.min(narrow, left.x)
    forward = Math.max(forward, left.z)
  }
  assert.ok(wide > 0.7 && narrow < 0.33 && forward > 0.85)
})

test('neighbor lifts and waves a mitten and turns toward a passing player', () => {
  const { body, animate } = neighbor(
    new T.Scene(),
    Uint8Array.from(readFileSync('src/body.bin')).buffer,
  )
  const { x, z } = neighborSite
  const elbow = body.getObjectByName('Elbow.R'),
    head = body.getObjectByName('Head')
  function pose(t, dx) {
    animate(t, 1 / 60, x + dx, z + 1)
    return elbow.localToWorld(new T.Vector3(-0.147, -0.232, 0.088))
  }
  pose(0, 1)
  const raised = pose(0.65, 1)
  assert.ok(raised.distanceTo(pose(1.04, 1)) > 0.17)
  assert.ok(raised.y - pose(2.85, 1).y > 0.5)
  for (let i = 0; i < 65; i++) pose(3 + i / 60, -2)
  const left = head.rotation.y
  for (let i = 0; i < 65; i++) pose(4.1 + i / 60, 2)
  assert.ok(left < -0.25 && head.rotation.y > 0.25)
})

test('neighbor tracks a full circle at player height without snapping at the rear', () => {
  const { body, animate } = neighbor(
    new T.Scene(),
    Uint8Array.from(readFileSync('src/body.bin')).buffer,
  )
  const head = body.getObjectByName('Head')
  const { x, z } = neighborSite
  let prev
  for (let i = 0; i < 540; i++) {
    const angle = (2 * Math.PI * Math.max(0, i - 60)) / 480
    animate(i / 60, 1 / 60, x + 2 * Math.sin(angle), z + 2 * Math.cos(angle))
    const view = head.getWorldDirection(new T.Vector3())
    if (i >= 60) {
      assert.ok(view.y < 0 && view.y > -0.13)
      assert.ok(view.x * Math.sin(angle) + view.z * Math.cos(angle) > 0.98)
      assert.ok(prev.angleTo(view) < 0.06)
    }
    prev = view
  }
})

test('greeting opens and closes with hysteresis, stays still between waves and never waves from afar', () => {
  const { body, animate } = neighbor(
    new T.Scene(),
    Uint8Array.from(readFileSync('src/body.bin')).buffer,
  )
  const elbow = body.getObjectByName('Elbow.R')
  const { x, z } = neighborSite
  let t = 0,
    last = 0
  function sample(distance, n) {
    for (let i = 0; i < n; i++) {
      const progress = animate(t, 1 / 60, x, z + distance)
      assert.ok(Math.abs(last - progress) < 0.15)
      last = progress
      if ((t > 2.55 && t < 13) || distance > 5)
        assert.ok(Math.abs(elbow.rotation.z) < 0.001)
      t += 1 / 60
    }
    return last
  }
  assert.ok(sample(2, 720) > 0.99)
  assert.equal(sample(3.95, 45), 1)
  assert.equal(sample(4.4, 15), 0)
  assert.equal(sample(3.95, 45), 0)
  assert.ok(sample(6, 900) < 0.001)
  assert.ok(sample(2, 45) > 0.99)
  assert.ok(Math.abs(elbow.rotation.z) > 0.7)
})

test('the greeting hand stays in front of the chest throughout the wave', () => {
  const { body, animate } = neighbor(
    new T.Scene(),
    Uint8Array.from(readFileSync('src/body.bin')).buffer,
  )
  const elbow = body.getObjectByName('Elbow.R')
  const chest = body.getObjectByName('Chest')
  for (let i = 0; i <= 155; i++) {
    const t = i / 60
    animate(t, 1 / 60, Math.sin(t * 2) * 2, 0)
    const hand = chest.worldToLocal(
      elbow.localToWorld(new T.Vector3(-0.147, -0.232, 0.088)),
    )
    assert.ok(hand.z > 0.12)
    if (t >= 0.5 && t <= 1.9) {
      assert.ok(hand.z > 0.22)
      assert.ok(
        hand.z > chest.worldToLocal(elbow.getWorldPosition(new T.Vector3())).z,
      )
    }
  }
})

test('touch coordinates follow the rotated landscape field', async () => {
  const { gamePoint } = await import('../src/display.js')
  const view = { width: 844, height: 390, rotated: true }
  const event = { clientX: 100, clientY: 140 }
  assert.deepEqual(gamePoint(event, view), [140, 290])
  assert.deepEqual(gamePoint({ clientX: 180, clientY: 560 }, view), [560, 210])
  assert.deepEqual(gamePoint(event, { ...view, rotated: false }), [100, 140])
})

test('fixed touch pad stays at first contact even after long opposite drags', () => {
  const track = joystick(22, 361, 40, 844, 390, false)
  for (const [x, y] of [
    [404, 19],
    [0, 0],
    [22, 361],
  ]) {
    const pad = track(x, y)
    assert.equal(pad.left, 22)
    assert.equal(pad.top, 361)
    assert.ok(Math.hypot(pad.knobX, pad.knobY) <= 40.001)
  }
  assert.equal(track(22, 361).x, 0)
})
