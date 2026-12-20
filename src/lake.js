import { jumpMotion } from './jump.js'
import { sound } from './sound.js'
import { toonSun } from './shadows.js'
import * as T from 'three'
import { batchDisks, clock, vec, disk, cos, sin, smooth } from './mesh.js'
import { ground, pond, swimmer } from './ground.js'
import { readOutfit, watchOutfit } from './wardrobe.js'
import { createChibi } from './chibi.js'
import { decorate, trees } from './scenery.js'
import { effects } from './effects.js'
import { controls } from './controls.js'
import { platform } from './platform.js'
import { viewport } from './display.js'
import { encodePose, TICK_HZ } from './protocol.js'
import { catBadge, connectLake, disconnectLake, reconnectLake, sendPose } from './net.js'
import { pushSpeechBubble } from './chat.js'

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
renderer.shadowMap.enabled = true
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.type = T.PCFShadowMap

const scene = new T.Scene()
scene.background = new T.Color(0xadd771)
const skyLoader = new T.TextureLoader().setPath('./skybox/')
const skyFaces = [
  'Right.webp',
  'Left.webp',
  'Top.webp',
  'Bottom.webp',
  'Back.webp',
  'Front.webp',
].map((name) => {
  const tex = skyLoader.load(name)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = T.ClampToEdgeWrapping
  tex.wrapT = T.ClampToEdgeWrapping
  tex.generateMipmaps = false
  tex.minFilter = T.LinearFilter
  tex.magFilter = T.LinearFilter
  return new T.MeshBasicMaterial({
    map: tex,
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  })
})
const skybox = new T.Mesh(new T.BoxGeometry(100, 100, 100), skyFaces)
skybox.frustumCulled = false
skybox.renderOrder = -1
scene.add(skybox)

const baseFov = 38
const camera = new T.PerspectiveCamera(baseFov, 1, 0.18, 140)
const sun = toonSun()
sun.castShadow = true
// The camera can tilt past the horizon. Fit the whole island once so
// shadows stay anchored as the player zooms or walks.
sun.position.multiplyScalar(32)
Object.assign(sun.shadow.camera, {
  left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 60,
})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.intensity = 0.65
sun.shadow.normalBias = 0.021
sun.shadow.bias = -0.00022
sun.shadow.radius = 1.1

scene.add(
  sun,
  sun.target,
  ground(),
)

const fadeTrees = decorate(scene)
const anchor = vec()
const hero = createChibi()
watchOutfit(hero.dress)
scene.add(hero.body)

const shadow = disk(scene, 0, 0.011, 0, 0.69, 0.482, 0.55)
shadow.material = shadow.material.clone()
const BASE_SHADOW_ALPHA = 0.55
const shadowAlpha = (height, fade = 1) =>
  BASE_SHADOW_ALPHA * Math.max(0.12, 1 - 0.72 * height) * fade

const fx = effects(scene)
const input = controls(canvas)
const jump = jumpMotion()
const obstacles = trees.map(([tx, tz, s]) => [tx, tz, 0.52 * s + 0.24])
const updateDisks = batchDisks(scene, shadow)
updateDisks()
const { damp, clamp } = T.MathUtils

function easeOutBack(x) {
  const t = clamp(x, 0, 1) - 1
  return 1 + 2.15 * t * t * t + 1.15 * t * t
}

const bubbleProj = vec()
function updateBubble(container, state, targetPos, dt) {
  const tx = targetPos.x
  const ty = targetPos.y + 2.5 + 0.15 * camTilt
  const tz = targetPos.z - 0.54 * camTilt
  if (!state.world || dt <= 0) {
    state.world = { x: tx, y: ty, z: tz }
    state.tilt = 0
  } else {
    state.world.x = damp(state.world.x, tx, 10.5, dt)
    state.world.y = damp(state.world.y, ty, 12.5, dt)
    state.world.z = damp(state.world.z, tz, 10.5, dt)
    const lagX = tx - state.world.x
    const targetTilt = clamp(-lagX * 14, -8.5, 8.5)
    state.tilt = damp(state.tilt, targetTilt, 10, dt)
  }
  bubbleProj.set(state.world.x, state.world.y, state.world.z).project(camera)
  const sx = ((bubbleProj.x + 1) * 50).toFixed(2)
  const sy = ((1 - bubbleProj.y) * 50).toFixed(2)
  const tilt = Math.abs(state.tilt) < 0.08 ? '0' : state.tilt.toFixed(2)
  container.style.setProperty('--sx', sx + 'cqw')
  container.style.setProperty('--sy', sy + 'cqh')
  container.style.setProperty('--tilt', tilt + 'deg')
}

function setPeerLabel(label, name, verified) {
  label.replaceChildren(document.createTextNode(name))
  if (verified) label.append(catBadge())
}

// Remote peer manager with adaptive jitter buffer, Catmull-Rom + damped smoothing,
// altitude-faded shadows, and smooth join/leave animations.
function createPeers() {
  const peers = new Map()
  const pool = []
  const proj = vec()
  let lastSend = 0
  let lastPacket = null

  function destroyPeer(id) {
    const peer = peers.get(id)
    if (!peer) return
    scene.remove(peer.hero.body, peer.shadow)
    peer.shadow.material.dispose()
    peer.label.remove()
    peer.bubble.replaceChildren()
    peer.bubble.remove()
    peer.hero.body.scale.setScalar(1)
    pool.push(peer.hero)
    peers.delete(id)
  }

  function startLeave(id) {
    const peer = peers.get(id)
    if (!peer) return
    if (!peer.spawned) {
      destroyPeer(id)
      return
    }
    peer.leaving = true
  }

  const handlers = {
    ready() {
      lastPacket = null
      document.querySelector('#messages')?.replaceChildren()
    },
    leave: startLeave,
    clear() {
      for (const id of [...peers.keys()]) destroyPeer(id)
      lastPacket = null
    },
    enter(id, name, outfit, verified = false) {
      if (peers.has(id)) destroyPeer(id)
      const chibi = pool.pop() || createChibi()
      chibi.dress(readOutfit(outfit))
      chibi.body.visible = false
      chibi.body.scale.setScalar(0.01)
      scene.add(chibi.body)

      const label = document.createElement('span')
      label.className = 'peer'
      setPeerLabel(label, name, verified)
      label.hidden = true
      label.style.opacity = '0'
      world.append(label)

      const bubble = document.createElement('div')
      bubble.className = 'peer-speech'
      bubble.hidden = true
      bubble.setAttribute('aria-hidden', 'true')
      world.append(bubble)

      const pShadow = disk(scene, 0, 0.014, 0, 0.69, 0.55, BASE_SHADOW_ALPHA)
      pShadow.material = pShadow.material.clone()
      pShadow.material.uniforms.alpha.value = 0
      pShadow.visible = false
      peers.set(id, {
        hero: chibi,
        label,
        bubble,
        bubbleState: { world: null, tilt: 0 },
        shadow: pShadow,
        rippleAt: 0,
        lastX: '',
        lastY: '',
        fade: 0,
        leaving: false,
        spawned: false,
        delayMs: 120,
        smoothed: null,
        samples: [],
      })
    },
    outfit(id, outfit) {
      const peer = peers.get(id)
      if (peer && !peer.leaving) peer.hero.dress(readOutfit(outfit))
    },
    rename(id, name, verified = false) {
      const peer = peers.get(id)
      if (peer && !peer.leaving) setPeerLabel(peer.label, name, verified)
    },
    speech(id, text) {
      const peer = peers.get(id)
      if (!peer || peer.leaving) return
      pushSpeechBubble(peer.bubble, text)
    },
    pose(id, state) {
      const peer = peers.get(id)
      if (!peer || peer.leaving) return
      const now = performance.now()
      const prev = peer.samples.at(-1)
      if (prev) {
        const gap = now - prev.time
        if (gap > 220) {
          peer.samples.push({ ...prev, time: now - 1000 / TICK_HZ })
        } else if (gap > 10) {
          const desired = clamp(gap * 1.9 + 28, 95, 175)
          peer.delayMs += (desired - peer.delayMs) * 0.14
        }
      }
      peer.samples.push({ ...state, time: now })
      if (peer.samples.length > 14) peer.samples.shift()
    },
  }

  function catmull(p0, p1, p2, p3, t) {
    const t2 = t * t
    const t3 = t2 * t
    const v =
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
    const lo = Math.min(p1, p2) - 0.12
    const hi = Math.max(p1, p2) + 0.12
    return clamp(v, lo, hi)
  }

  function update(time, dt, ...localArgs) {
    const now = performance.now()
    if (now - lastSend >= 1000 / TICK_HZ) {
      lastSend = now
      const packet = encodePose(...localArgs)
      if (!lastPacket || packet.some((b, i) => b !== lastPacket[i])) {
        if (sendPose(packet)) lastPacket = packet
      }
    }
    const toDestroy = []
    for (const [id, peer] of peers.entries()) {
      const { hero: chibi, shadow: pShadow, samples } = peer
      if (!samples.length && !peer.leaving) continue

      // Smooth fade-in on join, smooth fade-out on leave
      if (peer.leaving) {
        peer.fade = Math.max(0, peer.fade - dt / 0.24)
        if (peer.fade <= 0.001) {
          toDestroy.push(id)
          continue
        }
      } else {
        peer.fade = Math.min(1, peer.fade + dt / 0.28)
      }

      if (samples.length) {
        const targetTime = now - peer.delayMs
        while (samples.length > 2 && samples[2].time <= targetTime)
          samples.shift()
        let idx = 0
        while (idx + 1 < samples.length && samples[idx + 1].time <= targetTime)
          idx++
        const s0 = samples[idx]
        const s1 = samples[idx + 1] || s0
        const sPrev = samples[Math.max(0, idx - 1)]
        const sNext = samples[Math.min(samples.length - 1, idx + 2)]

        let tx, ty, tz, tyaw, tspeed, tswim, theight, tvel, tcomp
        if (s1 !== s0) {
          const alpha = clamp(
            (targetTime - s0.time) / Math.max(1, s1.time - s0.time),
            0,
            1,
          )
          const lerp = (k) => s0[k] + (s1[k] - s0[k]) * alpha
          tx = catmull(sPrev.x, s0.x, s1.x, sNext.x, alpha)
          tz = catmull(sPrev.z, s0.z, s1.z, sNext.z, alpha)
          ty = lerp('y')
          const dYaw = s1.yaw - s0.yaw
          tyaw = s0.yaw + Math.atan2(Math.sin(dYaw), Math.cos(dYaw)) * alpha
          tspeed = lerp('speed')
          tswim = lerp('swim')
          theight = lerp('height')
          tvel = lerp('velocity')
          tcomp = lerp('compression')
        } else {
          // Gentle short extrapolation when a packet is slightly late to prevent micro-freezes
          const lateSec = clamp((targetTime - s0.time) / 1000, 0, 0.12)
          const decay = Math.exp(-lateSec * 7)
          let vxEst = 0,
            vzEst = 0
          if (idx > 0) {
            const dtPrev = (s0.time - sPrev.time) / 1000
            if (dtPrev > 0.01 && dtPrev < 0.25) {
              vxEst = clamp((s0.x - sPrev.x) / dtPrev, -6, 6)
              vzEst = clamp((s0.z - sPrev.z) / dtPrev, -6, 6)
            }
          }
          tx = clamp(s0.x + vxEst * lateSec * decay, -11, 11)
          tz = clamp(s0.z + vzEst * lateSec * decay, -10, 10)
          ty = s0.y
          tyaw = s0.yaw
          tspeed = targetTime - s0.time > 260 ? 0 : s0.speed * decay
          tswim = s0.swim
          theight = s0.height
          tvel = s0.velocity
          tcomp = s0.compression
        }

        if (!peer.smoothed) {
          peer.smoothed = {
            x: tx,
            y: ty,
            z: tz,
            yaw: tyaw,
            speed: tspeed,
            swim: tswim,
            height: theight,
            velocity: tvel,
            compression: tcomp,
          }
          if (!peer.spawned) {
            peer.spawned = true
            fx.footstep(tx, tz, pond(tx, tz) < 1)
          }
        } else {
          const sm = peer.smoothed
          const jumpDist = Math.hypot(tx - sm.x, tz - sm.z)
          if (jumpDist > 3.5) {
            sm.x = tx
            sm.y = ty
            sm.z = tz
            sm.yaw = tyaw
          } else {
            sm.x = damp(sm.x, tx, 24, dt)
            sm.y = damp(sm.y, ty, 28, dt)
            sm.z = damp(sm.z, tz, 24, dt)
            const yd = tyaw - sm.yaw
            sm.yaw += Math.atan2(Math.sin(yd), Math.cos(yd)) * (1 - Math.exp(-dt * 22))
          }
          sm.speed = damp(sm.speed, tspeed, 16, dt)
          sm.swim = damp(sm.swim, tswim, 16, dt)
          sm.height = damp(sm.height, theight, 28, dt)
          if (sm.height < 0.015 && theight < 0.015) sm.height = 0
          sm.velocity = damp(sm.velocity, tvel, 22, dt)
          sm.compression = damp(sm.compression, tcomp, 22, dt)
          if (sm.compression < 0.005 && tcomp < 0.005) sm.compression = 0
        }
      }

      const sm = peer.smoothed
      if (!sm) continue
      const body = chibi.body
      const pos = body.position
      const invDt = body.visible && dt ? 1 / dt : 0
      const moveVx = (sm.x - pos.x) * invDt
      const moveVz = (sm.z - pos.z) * invDt
      const moveSpeed = Math.min(1, Math.hypot(moveVx, moveVz) / 5.93)
      const animSpeed = Math.max(sm.speed, moveSpeed)
      const animHeight = sm.height > 0.015 ? sm.height : 0
      const yawDelta = sm.yaw - body.rotation.y
      const wet = pond(sm.x, sm.z)
      pShadow.visible = wet >= 0.98
      pShadow.position.set(sm.x, 0.014, sm.z)
      pShadow.material.uniforms.alpha.value = shadowAlpha(animHeight, peer.fade)
      if (!peer.leaving && !animHeight && wet < 0.97 && time >= peer.rippleAt) {
        fx.ripple(sm.x, sm.z)
        peer.rippleAt = time + 1.01
      }
      chibi.animate(
        time,
        dt,
        animSpeed,
        false,
        sm.swim,
        Math.atan2(Math.sin(yawDelta), Math.cos(yawDelta)) * invDt,
        moveVx,
        moveVz,
        {
          height: animHeight,
          velocity: sm.velocity,
          compression: sm.compression,
          ground: animHeight > 0 ? 0 : 1,
        },
      )
      const popScale = peer.leaving
        ? 0.25 + 0.75 * peer.fade * peer.fade
        : Math.max(0.01, easeOutBack(peer.fade))
      const popLift = (1 - peer.fade) * -0.14
      body.scale.setScalar(popScale)
      pos.set(sm.x, sm.y + popLift, sm.z)
      body.rotation.y = sm.yaw
      body.visible = true
      peer.label.style.opacity = peer.fade.toFixed(2)
    }
    for (const id of toDestroy) destroyPeer(id)
  }

  function projectLabels(dt = 0) {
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
          updateBubble(bubble, peer.bubbleState, chibi.body.position, dt)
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
let running = false
const pixelBudget = 2450000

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
  if (running) render()
}
resize()
addEventListener('resize', resize)

const CAM_MAX_PITCH = Math.atan2(0.74, 0.673)
const CAM_MIN_PITCH = 0.4
let x = 0,
  z = 0,
  yaw = -0.47,
  vx = 0,
  vz = 0,
  camX = 0,
  camZ = 0,
  camTilt = 1,
  camTiltTarget = 1,
  t = 0,
  stepIndex = 0,
  strokeIndex = -1,
  rippleTimer = 0
const pivot = vec()

function frame(dt) {
  t += dt
  clock.value = t
  const [dx, dz, jumpNow] = input()
  const td = input.tiltDelta()
  if (td) camTiltTarget = clamp(camTiltTarget + td, 0, 1)
  camTilt = dt > 0 ? damp(camTilt, camTiltTarget, 11, dt) : camTiltTarget
  const depth = swimmer(x, z)
  if (dx || dz || jumpNow) sdk.playing()
  const maxSpeed = (4.56 - depth * 1.93) * 1.3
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
  shadow.material.uniforms.alpha.value = shadowAlpha(flight.height)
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
  } else {
    if (flight.landed) {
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
      fx.footstep(
        x + side * cos(yaw) - 0.18 * sin(yaw),
        z - side * sin(yaw) - 0.18 * cos(yaw),
        wet < 1,
      )
    }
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
  render(dt)
}

const heroBubbleState = { world: null, tilt: 0 }

function render(dt = 0) {
  const u = clamp(camTilt, 0, 1)
  const fov = baseFov + 16 * (1 - u)
  if (Math.abs(camera.fov - fov) > 0.01) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  const pitch = CAM_MIN_PITCH + (CAM_MAX_PITCH - CAM_MIN_PITCH) * u
  const dist = distance * (0.39 + 0.61 * u ** 0.85)
  const pivotY = 1.08 - 0.36 * u
  pivot.set(camX, pivotY, camZ)
  camera.position.set(
    camX,
    pivotY + dist * sin(pitch),
    camZ + dist * cos(pitch),
  )
  camera.lookAt(pivot)
  skybox.position.copy(camera.position)
  if (resized || t - lastShadow >= 0.032) {
    renderer.shadowMap.needsUpdate = true
    lastShadow = t
  }
  resized = false
  renderer.render(scene, camera)
  peers.projectLabels(dt)
  if (!speech.hidden) {
    updateBubble(speech, heroBubbleState, hero.body.position, dt)
  } else {
    heroBubbleState.world = null
    heroBubbleState.tilt = 0
  }
}

let prev = performance.now()
let pausedModal = false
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
      render()
      loopId = requestAnimationFrame(loop)
      return
    }
    frame(dt)
  }
  loopId = requestAnimationFrame(loop)
}

function resetWorld() {
  speech.replaceChildren()
  speech.hidden = true
  document.querySelector('#messages')?.replaceChildren()
  x = z = vx = vz = camX = camZ = stepIndex = rippleTimer = 0
  camTilt = camTiltTarget = 1
  t = 0
  yaw = -0.47
  strokeIndex = -1
  heroBubbleState.world = null
  heroBubbleState.tilt = 0
  jump.reset()
  fx.reset()
}
resetWorld()

export function setPlaying(active, { silentConnect = false } = {}) {
  pausedModal = false
  canvas.dispatchEvent(new Event('suspendinput'))
  audio.restorePreference()
  sdk.pause(!active)
  if (!active) audio.stopAll()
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
