import { jumpMotion } from './jump.js'
import { hud, greeting } from './hud.js'
import { neighbor, neighborSite } from './neighbor.js'
import { sound } from './sound.js'
import { sunTracker } from './shadows.js'
import { crates } from './crates.js'
import * as T from 'three'
import { batchDisks, clock, vec, disk, cos, sin, smooth } from './mesh.js'
import { ground, pond, swimmer, lawn } from './ground.js'
import { watchOutfit } from './wardrobe.js'
import { createChibi } from './chibi.js'
import { decorate, trees } from './scenery.js'
import { pad, packages, delivery } from './gifts.js'
import { effects } from './effects.js'
import { controls } from './controls.js'
import { platform } from './platform.js'
import { viewport } from './display.js'

import './game.css'
const canvas = document.querySelector('#world canvas')
const audio = sound(canvas)
const sdk = platform(audio.enable)
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: false,
  antialias: true,
  powerPreference: 'high-performance',
})
renderer.shadowMap.enabled = true
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.type = T.PCFShadowMap
const scene = new T.Scene()
scene.background = new T.Color(0xadd771)
const baseFov = 38
const camera = new T.PerspectiveCamera(baseFov, 1, 0.18, 84)
const sun = new T.DirectionalLight(0xffedbd, 2.46)
sun.position.set(-6, 10, 4)
sun.castShadow = true
sun.shadow.mapSize.set(512, 512)
const trackSun = sunTracker(sun, camera)
let resized = true,
  lastShadow = -Infinity
sun.shadow.normalBias = 0.021
sun.shadow.bias = -0.00022
sun.shadow.radius = 1.1
scene.add(
  sun,
  sun.target,
  new T.HemisphereLight(0xffedf9, 0xff94be, 1.92),
  new T.DirectionalLight(0xeac5ff, 0.59),
  ground(),
)
const fadeTrees = decorate(scene)
const speech = document.querySelector('#speech')
const anchor = vec()
const hero = createChibi()
watchOutfit(hero.dress)
const carriedScale = 0.78
const capacity = 5
const ui = hud(capacity)
scene.add(hero.body)
const shadow = disk(scene, 0, 0.011, 0, 0.69, 0.482, 0.55)
const gifts = packages(scene),
  stack = [],
  fx = effects(scene),
  depot = pad(scene),
  input = controls(canvas)
const jump = jumpMotion()
const friend = neighbor(scene)
const obstacles = trees.map(([x, z, s]) => [x, z, 0.52 * s + 0.24])
obstacles.push(
  [neighborSite.x, neighborSite.z, neighborSite.r],
  [delivery.x, delivery.z - 0.14, 0.92],
)
const physics = crates(scene, audio.impact)
const updateDisks = batchDisks(scene, shadow)
const { damp, clamp } = T.MathUtils
let greetingProgress,
  distance,
  pixelBudget = 2450000
function resize() {
  resized = true
  const { width: w, height: h } = viewport()
  camera.aspect = w / h
  distance =
    13.3 *
    Math.max(
      1,
      Math.min(1.83, 0.707 / camera.aspect),
      Math.min(1.54, (1.19 / camera.aspect) ** 0.58),
    )
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 2, Math.sqrt(pixelBudget / (w * h))),
  )
  renderer.setSize(w, h, false)
}
resize()
addEventListener('resize', resize)
let x = 0,
  z = 0,
  yaw = -0.47,
  vx = 0,
  vz = 0,
  camX = 0,
  camZ = 0,
  t = 0,
  stepIndex = 0,
  strokeIndex = -1,
  rippleTimer = 0,
  done = 0
const target = vec(),
  pivot = vec()
function frame(dt) {
  t += dt
  clock.value = t
  const [dx, dz, jumpNow] = input(),
    depth = swimmer(x, z)
  if (dx || dz || jumpNow) sdk.playing()
  const maxSpeed = 4.56 - depth * 1.93
  vx = damp(vx, maxSpeed * dx, 16, dt)
  vz = damp(vz, maxSpeed * dz, 16, dt)
  const beforeX = x,
    beforeZ = z
  x = clamp(x + vx * dt, -11, 11)
  z = clamp(z + vz * dt, -10, 10)
  for (const [tx, tz, radius] of obstacles) {
    const d = Math.hypot(tx - x, tz - z)
    if (d < radius) {
      const k = radius / Math.max(0.001, d)
      x = tx + (x - tx) * k
      z = tz + (z - tz) * k
    }
  }
  const speed =
    dt > 0
      ? Math.min(1, Math.hypot(x - beforeX, z - beforeZ) / (dt * maxSpeed))
      : Math.min(1, Math.hypot(vx, vz) / maxSpeed)
  const oldYaw = yaw
  if (speed > 0.08) {
    const diff = Math.atan2(vx, vz) - yaw
    yaw += Math.atan2(sin(diff), cos(diff)) * (1 - Math.exp(-dt * 17))
  }
  const padDist = Math.hypot(x - delivery.x, z - delivery.z)
  const wet = pond(x, z),
    water = swimmer(x, z)
  const flight = jump.step(dt, jumpNow, depth > 0.3)
  const swim = water * (1 - smooth(0, 0.5, flight.height))
  const y = flight.height - 0.23 * (1 - smooth(0.77, 1, wet)) - 0.76 * swim
  hero.body.position.set(x, y, z)
  hero.body.rotation.y = yaw
  shadow.position.set(x, 0.014, z)
  const size = 1 - 0.27 * flight.height
  shadow.scale.set(0.69 * size, 1, 0.55 * size)
  shadow.visible = wet >= 0.98
  const pose = hero.animate(
    t,
    dt,
    speed,
    stack.length > 0,
    swim,
    (yaw - oldYaw) / Math.max(0.001, dt),
    dt ? (x - beforeX) / dt : vx,
    dt ? (z - beforeZ) / dt : vz,
    flight,
  )
  if (flight.height > 0) {
    stepIndex = Math.floor(pose.step / Math.PI)
  } else if (flight.landed) {
    audio.foot(wet < 1 ? 'splash' : lawn(x, z) > 0 ? 'grass' : 'step', 1, 0)
    for (const side of [-1, 1])
      fx.footstep(
        x + 0.16 * side * cos(yaw),
        z - 0.16 * side * sin(yaw),
        wet < 1,
      )
  } else if (swim > 0.48) {
    const stroke = Math.floor((pose.stroke - 0.65) / (2 * Math.PI))
    if (stroke !== strokeIndex && speed > 0.14) {
      audio.foot('splash', speed, 0)
      for (const s of [-1, 1])
        fx.footstep(
          x + 0.625 * sin(yaw) + s * 0.582 * cos(yaw),
          z + 0.625 * cos(yaw) - s * 0.582 * sin(yaw),
          true,
        )
    }
    strokeIndex = stroke
  } else if (speed > 0.25 && Math.floor(pose.step / Math.PI) !== stepIndex) {
    stepIndex = Math.floor(pose.step / Math.PI)
    const side = stepIndex % 2 ? 0.164 : -0.164
    audio.foot(
      wet < 1 ? 'splash' : lawn(x, z) > 0 ? 'grass' : 'step',
      speed,
      side,
    )
    fx.footstep(
      x + side * cos(yaw) - 0.18 * sin(yaw),
      z - side * sin(yaw) - 0.18 * cos(yaw),
      wet < 1,
    )
  }
  rippleTimer -= dt
  if (flight.height === 0 && wet < 0.97 && rippleTimer < 0) {
    fx.ripple(x, z)
    rippleTimer = 1.01
  }
  for (const b of gifts) {
    b.timer += dt
    const m = b.mesh,
      d = Math.hypot(x - b.x, z - b.z)
    if (b.state === 'cooldown' && b.timer > 4 && d > 1.58) {
      b.state = 'free'
      b.timer = 0
    }
    b.shadow.visible = b.aura.visible = m.visible = b.state === 'free'
    if (b.state === 'free') {
      m.scale.setScalar(smooth(0, 0.32, b.timer + 0.001))
      m.position.set(b.x, 0.14 + 0.048 * sin(t * 2.77 + b.phase), b.z)
      m.rotation.set(
        0,
        ((b.phase % 1) - 0.5) * 1.04 + 0.098 * sin(t * 1.5 + b.phase),
        0,
      )
      if (
        flight.height < 0.46 &&
        d < 1.04 &&
        stack.length < capacity &&
        padDist > delivery.r
      ) {
        b.state = 'held'
        b.timer = 0
        stack.push(b)
        audio.pickup(stack.length)
        b.from = m.position.clone()
        b.shadow.visible = b.aura.visible = false
        fx.burst(b.x, 0.71, b.z)
      }
    } else if (b.state === 'sending') {
      m.visible = true
      const f = Math.min(1, b.timer / b.flight)
      target.copy(b.slot.mesh.position)
      m.position.lerpVectors(b.from, target, f)
      m.position.y += sin(Math.PI * f) * 1.1
      m.scale.setScalar(carriedScale + (b.slot.size - carriedScale) * f)
      m.rotation.y = b.initialYaw + (b.slot.mesh.rotation.y - b.initialYaw) * f
      if (f === 1) {
        b.state = 'cooldown'
        b.timer = 0
        m.visible = false
        depot.land(b.slot, b.id)
        audio.land(b.last)
        fx.burst(target.x, 0.39, target.z, b.last)
        done++
        ui.record(b.id)
      }
    }
  }
  stack.forEach((b, i) => {
    const m = b.mesh
    m.visible = true
    const wave =
      (0.018 + i * i * 0.009) * sin(t * 4.1 - i * 0.48) +
      pose.wave * i * 0.017 -
      pose.turn * (0.073 + i * 0.052)
    const f = smooth(0, 0.255, b.timer)
    // Rest the base on the forearms and clear the larger head above it.
    const reach = 0.615 + pose.reach + 0.16 * Math.min(i, 2) + 0.032 * i
    target.set(
      x + reach * sin(yaw) + wave * cos(yaw),
      y + 0.71 + pose.lift + i * 0.545 + 0.24 * swim,
      z + reach * cos(yaw) - wave * sin(yaw),
    )
    m.position.lerpVectors(b.from, target, f)
    m.position.y += sin(Math.PI * f) * 0.27
    m.rotation.set(0.015 * pose.wave, yaw, -wave * 0.45, 'YXZ')
    m.scale.setScalar(carriedScale)
  })
  if (stack.length && padDist < delivery.r) {
    for (const [i, b] of stack.entries()) {
      b.slot = depot.reserve()
      b.flight = 0.4 + 0.108 * i
      b.last = i === stack.length - 1
      b.initialYaw = b.mesh.rotation.y % (Math.PI * 2)
      b.state = 'sending'
      b.timer = 0
      b.from = b.mesh.position.clone()
    }
    audio.send()
    stack.length = 0
  }
  greetingProgress = friend.animate(t, dt, x, z, y)
  ui.update(stack, done)
  fadeTrees(x, z, dt)
  depot.update(t, dt)
  physics.update(dt, x, z, flight.height)
  updateDisks()
  fx.update(t, dt, gifts)
  camX = damp(camX, x + 0.114 * vx, 7.4, dt)
  camZ = damp(camZ, z + 0.114 * vz, 7.4, dt)
  render()
}
function render() {
  pivot.set(camX, 0.72, camZ)
  camera.position.set(camX, 0.72 + distance * 0.74, camZ + distance * 0.673)
  camera.lookAt(pivot)
  // Reuse the depth map and its light matrix together between idle updates.
  if (resized || Math.hypot(vx, vz) > 0.05 || t - lastShadow >= 0.032) {
    trackSun(resized)
    renderer.shadowMap.needsUpdate = true
    lastShadow = t
  }
  resized = false
  renderer.render(scene, camera)
  greeting(friend.project(camera), t, greetingProgress)
  if (!speech.hidden) {
    anchor.copy(hero.body.position)
    anchor.y += 2.65
    anchor.z -= 0.54
    anchor.project(camera)
    speech.style.setProperty('--sx', 50 + 50 * anchor.x + 'cqw')
    speech.style.setProperty('--sy', 50 - 50 * anchor.y + 'cqh')
  }
}
let prev = performance.now(),
  samples = 0,
  elapsed = 0
let confirmingExit = false
export function refreshSound() {
  audio.restorePreference()
}
export function confirmExit() {
  canvas.dispatchEvent(new Event('suspendinput'))
  confirmingExit = true
}
let running = false,
  loopId
function loop(now) {
  if (!running) return
  const dt = Math.max(0, Math.min(0.06, (now - prev) * 0.001))
  prev = now
  if (!document.hidden && !sdk.suspended) {
    if (ui.open || confirmingExit) {
      // Resizing the drawing buffer clears it, even while the scene is paused.
      if (resized) render()
      loopId = requestAnimationFrame(loop)
      return
    }
    frame(dt)
    // Step down only after sustained slow frames. Don't penalize tab switches.
    if (dt > 0 && t > 2) {
      elapsed += dt
      if (++samples === 80) {
        if (elapsed > 2.45 && canvas.width * canvas.height > 680000) {
          pixelBudget = Math.max(
            640000,
            Math.floor(canvas.width * canvas.height * 0.72),
          )
          resize()
        }
        samples = elapsed = 0
      }
    }
  }
  loopId = requestAnimationFrame(loop)
}
function resetRound() {
  speech.hidden = true
  x = z = vx = vz = camX = camZ = done = stepIndex = rippleTimer = 0
  samples = elapsed = t = 0
  yaw = -0.47
  strokeIndex = -1
  stack.length = 0
  for (const gift of gifts) {
    gift.state = 'free'
    gift.timer = 1
  }
  jump.reset()
  physics.reset()
  depot.reset()
  friend.reset()
  fx.reset()
  ui.reset()
}
resetRound()
export function setPlaying(active) {
  confirmingExit = false
  canvas.dispatchEvent(new Event('suspendinput'))
  audio.restorePreference()
  sdk.pause(!active)
  if (running === active) return
  if (active) input.configure('jump')
  running = active
  if (!active) {
    cancelAnimationFrame(loopId)
    resetRound()
    return
  }
  resize()
  frame(0)
  sdk.ready()
  prev = performance.now()
  loopId = requestAnimationFrame(loop)
}
sdk.pause(true)
if (import.meta.env.DEV)
  window.debugGame = {
    physics,
    friend,
    scene,
    renderer,
    camera,
    hero,
    gifts,
    stack,
    frame,
    stats: () => ({
      x,
      z,
      yaw,
      swim: swimmer(x, z),
      done,
      ...renderer.info.render,
    }),
  }
