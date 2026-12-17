import { jumpMotion } from './jump.js'
import { sound } from './sound.js'
import { sunTracker } from './shadows.js'
import * as T from 'three'
import { batchDisks, clock, vec, disk, cos, sin, smooth } from './mesh.js'
import { ground, pond, swimmer, lawn } from './ground.js'
import { watchOutfit } from './wardrobe.js'
import { createChibi } from './chibi.js'
import { decorate, trees } from './scenery.js'
import { effects } from './effects.js'
import { controls } from './controls.js'
import { platform } from './platform.js'
import { viewport } from './display.js'
import { encodePose, TICK_HZ } from './protocol.js'
import { connectLake, disconnectLake, reconnectLake, sendPose } from './net.js'
import { shapeSpeechBubble } from './chat.js'

import './game.css'

const canvas = document.querySelector('#world canvas')
const world = document.querySelector('#world')
const speech = document.querySelector('#speech')
const audio = sound(canvas)
const sdk = platform(audio.enable)

const renderer = new T.WebGLRenderer({
  canvas,
  alpha: false,
  antialias: true,
  powerPreference: 'high-performance',
})
const SHADOWS_ENABLED = false
renderer.shadowMap.enabled = SHADOWS_ENABLED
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
sun.shadow.normalBias = 0.021
sun.shadow.bias = -0.00022
sun.shadow.radius = 1.1
const trackSun = sunTracker(sun, camera)

scene.add(
  sun,
  sun.target,
  new T.HemisphereLight(0xffedf9, 0xff94be, 1.92),
  new T.DirectionalLight(0xeac5ff, 0.59),
  ground(),
)

const fadeTrees = decorate(scene)
const anchor = vec()
const hero = createChibi()
watchOutfit(hero.dress)
scene.add(hero.body)

const shadow = disk(scene, 0, 0.011, 0, 0.69, 0.482, 0.55)
const fx = effects(scene)
const input = controls(canvas)
const jump = jumpMotion()
const obstacles = trees.map(([tx, tz, s]) => [tx, tz, 0.52 * s + 0.24])
const updateDisks = batchDisks(scene, shadow)
updateDisks()
const { damp, clamp } = T.MathUtils

// Remote peer manager with 120ms buffered interpolation, live outfits, name tags and speech bubbles.
function createPeers() {
  const peers = new Map()
  const pool = []
  const proj = vec()
  let nextSend = 0
  let lastPacket = null

  function removePeer(id) {
    const peer = peers.get(id)
    if (!peer) return
    scene.remove(peer.hero.body, peer.shadow)
    peer.label.remove()
    peer.bubbleAnim?.cancel()
    peer.bubble.remove()
    pool.push(peer.hero)
    peers.delete(id)
  }

  const handlers = {
    ready() {
      lastPacket = null
    },
    leave: removePeer,
    clear() {
      for (const id of [...peers.keys()]) removePeer(id)
      lastPacket = null
    },
    enter(id, name, outfit) {
      if (peers.has(id)) removePeer(id)
      const chibi = pool.pop() || createChibi()
      chibi.dress(outfit)
      chibi.body.visible = false
      scene.add(chibi.body)

      const label = document.createElement('span')
      label.className = 'peer'
      label.textContent = name
      label.hidden = true
      world.append(label)

      const bubble = document.createElement('div')
      bubble.className = 'peer-speech'
      bubble.hidden = true
      bubble.setAttribute('aria-hidden', 'true')
      bubble.innerHTML = '<div><svg><path/></svg><span></span></div>'
      world.append(bubble)

      const pShadow = disk(scene, 0, 0.014, 0, 0.69, 0.55, 0.55)
      pShadow.visible = false
      peers.set(id, {
        hero: chibi,
        label,
        bubble,
        bubbleAnim: null,
        shadow: pShadow,
        rippleAt: 0,
        lastX: '',
        lastY: '',
        samples: [],
      })
    },
    outfit(id, outfit) {
      const peer = peers.get(id)
      if (peer) peer.hero.dress(outfit)
    },
    rename(id, name) {
      const peer = peers.get(id)
      if (peer) peer.label.textContent = name
    },
    speech(id, text) {
      const peer = peers.get(id)
      if (!peer) return
      peer.bubbleAnim?.cancel()
      peer.bubble.hidden = false
      peer.bubble.querySelector('span').textContent = text
      requestAnimationFrame(() => shapeSpeechBubble(peer.bubble))
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      peer.bubbleAnim = peer.bubble.firstElementChild.animate(
        [
          { opacity: 0, offset: 0, transform: 'translateY(.4em) scale(.94)' },
          { opacity: 1, offset: reduced ? 0 : 0.04, transform: 'none' },
          { opacity: 1, offset: reduced ? 1 : 0.93, transform: 'none' },
          { opacity: 0, offset: 1, transform: 'none' },
        ],
        { duration: 8000 },
      )
      peer.bubbleAnim.onfinish = () => {
        peer.bubble.hidden = true
      }
    },
    pose(id, state) {
      const peer = peers.get(id)
      if (!peer) return
      const now = performance.now()
      const prev = peer.samples.at(-1)
      if (prev && now - prev.time > 200) {
        peer.samples.push({ ...prev, time: now - 1000 / TICK_HZ })
      }
      peer.samples.push({ ...state, time: now })
      if (peer.samples.length > 10) peer.samples.shift()
    },
  }

  function update(time, dt, ...localArgs) {
    const now = performance.now()
    if (now >= nextSend) {
      nextSend = Math.max(nextSend + 1000 / TICK_HZ, now + 500 / TICK_HZ)
      const packet = encodePose(...localArgs)
      if (!lastPacket || packet.some((b, i) => b !== lastPacket[i])) {
        if (sendPose(packet)) lastPacket = packet
      }
    }
    for (const peer of peers.values()) {
      const { hero: chibi, shadow: pShadow, samples } = peer
      if (!samples.length) continue
      const targetTime = now - 120
      while (samples.length > 1 && samples[1].time <= targetTime) samples.shift()
      const s0 = samples[0]
      const s1 = samples[1] || s0
      const alpha = Math.max(
        0,
        Math.min(1, (targetTime - s0.time) / Math.max(1, s1.time - s0.time)),
      )
      const lerp = (k) => s0[k] + (s1[k] - s0[k]) * alpha
      const dYaw = s1.yaw - s0.yaw
      const yaw = s0.yaw + Math.atan2(Math.sin(dYaw), Math.cos(dYaw)) * alpha
      const body = chibi.body
      const pos = body.position
      const invDt = body.visible && dt ? 1 / dt : 0
      const px = lerp('x')
      const pz = lerp('z')
      const yawDelta = yaw - body.rotation.y
      const height = lerp('height')
      const sz = 1 - 0.27 * height
      const wet = pond(px, pz)
      pShadow.visible = wet >= 0.98
      pShadow.position.set(px, 0.014, pz)
      pShadow.scale.set(0.69 * sz, 1, 0.55 * sz)
      if (!height && wet < 0.97 && time >= peer.rippleAt) {
        fx.ripple(px, pz)
        peer.rippleAt = time + 1.01
      }
      chibi.animate(
        time,
        dt,
        targetTime - s1.time > 300 ? 0 : lerp('speed'),
        false,
        lerp('swim'),
        Math.atan2(Math.sin(yawDelta), Math.cos(yawDelta)) * invDt,
        (px - pos.x) * invDt,
        (pz - pos.z) * invDt,
        {
          height,
          velocity: lerp('velocity'),
          compression: lerp('compression'),
          ground: height ? 0 : 1,
        },
      )
      pos.set(px, lerp('y'), pz)
      body.rotation.y = yaw
      body.visible = true
    }
  }

  function projectLabels() {
    for (const peer of peers.values()) {
      const { hero: chibi, label, bubble } = peer
      proj.copy(chibi.body.position)
      proj.y += 2.45
      proj.project(camera)
      const offscreen = !chibi.body.visible || Math.abs(proj.z) > 1
      label.hidden = offscreen
      if (!offscreen) {
        const px = ((proj.x + 1) * 50).toFixed(2) + 'cqw'
        const py = ((1 - proj.y) * 50).toFixed(2) + 'cqh'
        if (px !== peer.lastX) {
          peer.lastX = px
          label.style.setProperty('--px', px)
        }
        if (py !== peer.lastY) {
          peer.lastY = py
          label.style.setProperty('--py', py)
        }
      }
      if (!bubble.hidden) {
        if (offscreen) {
          bubble.style.opacity = '0'
        } else {
          bubble.style.opacity = ''
          proj.copy(chibi.body.position)
          proj.y += 2.65
          proj.z -= 0.54
          proj.project(camera)
          bubble.style.setProperty('--sx', 50 + 50 * proj.x + 'cqw')
          bubble.style.setProperty('--sy', 50 - 50 * proj.y + 'cqh')
        }
      }
    }
  }

  return {
    start: (silent = false) => connectLake(handlers, { silent }),
    stop: () => disconnectLake(true),
    reconnect: () => reconnectLake(),
    update,
    projectLabels,
  }
}

const peers = createPeers()

let resized = true
let lastShadow = -Infinity
let distance = 13.3
let pixelBudget = 1800000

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
  rippleTimer = 0
const pivot = vec()

function frame(dt) {
  t += dt
  clock.value = t
  const [dx, dz, jumpNow] = input()
  const depth = swimmer(x, z)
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
  const wet = pond(x, z)
  const water = swimmer(x, z)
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
    false,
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
    for (const side of [-1, 1]) {
      fx.footstep(
        x + 0.16 * side * cos(yaw),
        z - 0.16 * side * sin(yaw),
        wet < 1,
      )
    }
  } else if (swim > 0.48) {
    const stroke = Math.floor((pose.stroke - 0.65) / (2 * Math.PI))
    if (stroke !== strokeIndex && speed > 0.14) {
      audio.foot('splash', speed, 0)
      for (const s of [-1, 1]) {
        fx.footstep(
          x + 0.625 * sin(yaw) + s * 0.582 * cos(yaw),
          z + 0.625 * cos(yaw) - s * 0.582 * sin(yaw),
          true,
        )
      }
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
  peers.update(t, dt, x, y, z, yaw, speed, swim, flight)
  fadeTrees(x, z, dt)
  fx.update(t, dt, [])
  camX = damp(camX, x + 0.114 * vx, 7.4, dt)
  camZ = damp(camZ, z + 0.114 * vz, 7.4, dt)
  render()
}

function render() {
  pivot.set(camX, 0.72, camZ)
  camera.position.set(camX, 0.72 + distance * 0.74, camZ + distance * 0.673)
  camera.lookAt(pivot)
  if (
    SHADOWS_ENABLED &&
    (resized || Math.hypot(vx, vz) > 0.05 || t - lastShadow >= 0.032)
  ) {
    trackSun(resized)
    renderer.shadowMap.needsUpdate = true
    lastShadow = t
  }
  resized = false
  renderer.render(scene, camera)
  peers.projectLabels()
  if (!speech.hidden) {
    anchor.copy(hero.body.position)
    anchor.y += 2.65
    anchor.z -= 0.54
    anchor.project(camera)
    speech.style.setProperty('--sx', 50 + 50 * anchor.x + 'cqw')
    speech.style.setProperty('--sy', 50 - 50 * anchor.y + 'cqh')
  }
}

let prev = performance.now()
let samples = 0
let elapsed = 0
let pausedModal = false
let running = false
let loopId

export function refreshSound() {
  audio.restorePreference()
}

export function confirmExit() {
  canvas.dispatchEvent(new Event('suspendinput'))
  pausedModal = true
}

export function reconnect() {
  pausedModal = false
  if (running) peers.reconnect()
}

function loop(now) {
  if (!running) return
  const dt = Math.max(0, Math.min(0.06, (now - prev) * 0.001))
  prev = now
  if (!document.hidden && !sdk.suspended) {
    if (pausedModal) {
      if (resized) render()
      loopId = requestAnimationFrame(loop)
      return
    }
    frame(dt)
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

function resetWorld() {
  speech.hidden = true
  x = z = vx = vz = camX = camZ = stepIndex = rippleTimer = 0
  samples = elapsed = t = 0
  yaw = -0.47
  strokeIndex = -1
  jump.reset()
  fx.reset()
}
resetWorld()

export function setPlaying(active, { silentConnect = false } = {}) {
  pausedModal = false
  canvas.dispatchEvent(new Event('suspendinput'))
  audio.restorePreference()
  sdk.pause(!active)
  if (running === active) return Promise.resolve(true)
  if (active) input.configure('jump')
  running = active
  if (!active) {
    peers.stop()
    cancelAnimationFrame(loopId)
    resetWorld()
    return Promise.resolve(true)
  }
  const ready = peers.start(silentConnect)
  resize()
  frame(0)
  sdk.ready()
  prev = performance.now()
  loopId = requestAnimationFrame(loop)
  return ready
}

sdk.pause(true)
