import { moveAvatar, pushPose, interpolatePose } from './movement.js'
import { jumpMotion } from './jump.js'
import { canvas, world, speech, audio, sdk, renderer, input } from './game-runtime.js'
import { playerShadow, moveShadow } from './spring.js'
import * as T from 'three'
import { clock, vec, cos, sin } from './mesh.js'
import { readOutfit, watchOutfit } from './wardrobe.js'
import { createChibi } from './chibi.js'
import { viewport } from './display.js'
import { encodePose, TICK_HZ } from './protocol.js'
import { catBadge, connectLake, disconnectLake, reconnectLake, sendPose } from './net.js'
import { pushSpeechBubble } from './chat.js'
import { language } from './i18n.js'
import {
  BIOME1_END_Z,
  PULLUP_BAR_1,
  RUNWAY_START_Z,
  THROW_LINE_HALF_W,
  THROW_LINE_Z,
  biome1PathCenterX,
  createGroundCollider,
  rollTestCreature,
} from './treats/catalog.js'
import { animateCreature, createCreatureById } from './treats/models.js'
import { buildTreatsWorld } from './treats/world.js'
import { createTreatsHud } from './treats/hud.js'

const scene = new T.Scene()
scene.matrixAutoUpdate = false

const baseFov = 38
const camera = new T.PerspectiveCamera(baseFov, 1, 0.2, 260)
const worldData = buildTreatsWorld(scene)
const walkGround = createGroundCollider(worldData.obstacles)

const hero = createChibi()
watchOutfit(hero.dress)
scene.add(hero.body)

const shadow = playerShadow(scene, hero.body)
const jump = jumpMotion()
const { damp, clamp } = T.MathUtils

function easeOutBack(u) {
  const k = clamp(u, 0, 1) - 1
  return 1 + 2.15 * k * k * k + 1.15 * k * k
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

// Multiplayer peers (same low-overhead 20Hz binary pose sync as Lake Park, isolated to Throw Treats rooms)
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
    game: 'treats',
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

      const pShadow = playerShadow(scene, chibi.body)
      pShadow.visible = false
      peers.set(id, {
        hero: chibi,
        label,
        bubble,
        bubbleState: { world: null, tilt: 0 },
        shadow: pShadow,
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
      pushPose(peer, state, TICK_HZ)
    },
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

      if (peer.leaving) {
        peer.fade = Math.max(0, peer.fade - dt / 0.24)
        if (peer.fade <= 0.001) {
          toDestroy.push(id)
          continue
        }
      } else {
        peer.fade = Math.min(1, peer.fade + dt / 0.28)
      }

      interpolatePose(peer, now, dt)
      const sm = peer.smoothed
      if (!sm) continue
      peer.spawned = true

      const body = chibi.body
      const pos = body.position
      const invDt = body.visible && dt ? 1 / dt : 0
      const moveVx = (sm.x - pos.x) * invDt
      const moveVz = (sm.z - pos.z) * invDt
      const moveSpeed = Math.min(1, Math.hypot(moveVx, moveVz) / 5.93)
      const animSpeed = Math.max(sm.speed, moveSpeed)
      const animHeight = sm.height > 0.015 ? sm.height : 0
      const yawDelta = sm.yaw - body.rotation.y
      moveShadow(pShadow, sm.x, sm.z, animHeight, 1, peer.fade)
      chibi.animate(
        time,
        dt,
        animSpeed,
        false,
        0,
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

let distance = 13.3
let running = false
let pixelBudget = 2450000
let slowFrames = 0

function resize() {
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
addEventListener('resize', () => {
  if (running) resize()
})

const CAM_MAX_PITCH = Math.atan2(0.74, 0.673)
const CAM_MIN_PITCH = 0.4

// Local player & vertical slice state
let x = 0,
  y = 0,
  z = 11.2,
  yaw = Math.PI,
  vx = 0,
  vz = 0,
  camX = 0,
  camZ = 11.2,
  camTilt = 1,
  camTiltTarget = 1,
  t = 0

let strength = 10
let cash = 0
let cashAccum = 0

// Interactive modes: 'free' | 'workout' | 'throwAim' | 'throwFlight' | 'throwReveal'
let mode = 'free'
let activePrompt = null
let activeBar = null
let workoutPull = 0
let powerPhase = 0
let throwState = null
let revealRig = null
let revealTimer = 0
let savedReturnPos = { x: 0, z: THROW_LINE_Z + 2.2 }

const pivot = vec()
const camTargetPos = vec()
const camTargetLook = vec()

const ru = () => language === 'ru'

function clearRevealRig() {
  if (revealRig) {
    scene.remove(revealRig.root)
    revealRig = null
  }
}

function exitActionMode() {
  if (mode === 'free') return false
  clearRevealRig()
  worldData.flyingCookie.visible = false
  if (mode === 'workout' && activeBar) {
    // Step cleanly in front of the birch bar
    x = activeBar.x + Math.sin(activeBar.yaw) * 1.65
    z = activeBar.z - Math.cos(activeBar.yaw) * 1.65
    y = 0
  } else if (mode !== 'free') {
    x = savedReturnPos.x
    z = savedReturnPos.z
    y = 0
  }
  vx = vz = 0
  activeBar = null
  throwState = null
  mode = 'free'
  hud.setModeOverlay(null)
  return true
}

function enterWorkout(bar) {
  activeBar = bar
  mode = 'workout'
  workoutPull = 0
  x = bar.x
  z = bar.z
  y = 0.65
  yaw = bar.yaw
  vx = vz = 0
  canvas.dispatchEvent(new Event('suspendinput'))
  hud.setPrompt('')
  hud.setModeOverlay('workout')
}

function doPullupRep() {
  if (mode !== 'workout') return
  workoutPull = 1
  strength += PULLUP_BAR_1.xpPerRep
  hud.setStats(strength, cash)
}

function enterThrowAim() {
  savedReturnPos = { x: clamp(x, -11, 11), z: THROW_LINE_Z + 2.2 }
  mode = 'throwAim'
  powerPhase = 0
  x = 0
  y = 0
  z = THROW_LINE_Z + 0.55
  yaw = Math.PI
  vx = vz = 0
  canvas.dispatchEvent(new Event('suspendinput'))
  hud.setPrompt('')
  hud.setModeOverlay('throwAim', 0.5)
}

function launchThrow() {
  if (mode !== 'throwAim') return
  const powerNorm = 0.5 + 0.5 * Math.sin(powerPhase)
  const reach = clamp(16 + strength * 0.65 + powerNorm * 34, 16, 56)
  const startZ = THROW_LINE_Z - 0.8
  const endZ = Math.max(BIOME1_END_Z + 6, startZ - reach)
  const startX = 0
  const endX = biome1PathCenterX(endZ)
  const duration = 1.05 + powerNorm * 0.55
  const peakY = 4.2 + powerNorm * 4.8

  throwState = {
    startX,
    startZ,
    endX,
    endZ,
    peakY,
    duration,
    elapsed: 0,
    powerNorm,
  }
  worldData.flyingCookie.visible = true
  worldData.flyingCookie.position.set(startX, 1.5, startZ)
  worldData.flyingCookie.scale.setScalar(1.05)
  mode = 'throwFlight'
  hud.setModeOverlay(null)
}

function triggerPrompt() {
  if (!activePrompt || mode !== 'free' || hud.isIndexOpen) return
  if (activePrompt.type === 'bar') {
    enterWorkout(activePrompt.bar)
  } else if (activePrompt.type === 'throw') {
    enterThrowAim()
  } else if (activePrompt.type === 'table') {
    // Quick treat snack boost on the Treats Table
    strength += 1
    hud.setStats(strength, cash)
  }
}

const hud = createTreatsHud(renderer, {
  onPrompt: triggerPrompt,
  onOverlayTap() {
    if (mode === 'workout') doPullupRep()
    else if (mode === 'throwAim') launchThrow()
  },
  onOverlayExit: exitActionMode,
})

function isTyping() {
  const el = document.activeElement
  return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
}

addEventListener('keydown', (e) => {
  if (!running || e.defaultPrevented || isTyping()) return
  if (e.code === 'KeyR') {
    e.preventDefault()
    hud.toggleIndex()
  } else if (e.code === 'KeyE') {
    if (activePrompt && mode === 'free' && !hud.isIndexOpen) {
      e.preventDefault()
      triggerPrompt()
    }
  } else if (e.code === 'KeyQ') {
    if (mode === 'workout' || mode === 'throwAim') {
      e.preventDefault()
      exitActionMode()
    }
  } else if (e.code === 'Space') {
    if (mode === 'workout') {
      e.preventDefault()
      doPullupRep()
    } else if (mode === 'throwAim') {
      e.preventDefault()
      launchThrow()
    }
  } else if (e.code >= 'Digit1' && e.code <= 'Digit5' && !hud.isIndexOpen) {
    hud.selectSlot(Number(e.code.slice(5)) - 1)
  }
})

function evaluateProximity() {
  if (mode !== 'free' || hud.isIndexOpen) {
    activePrompt = null
    hud.setPrompt('')
    return
  }

  // 1. Glowing Throw Line
  if (Math.abs(z - THROW_LINE_Z) < 2.6 && Math.abs(x) < THROW_LINE_HALF_W) {
    activePrompt = { type: 'throw' }
    hud.setPrompt(ru() ? 'Бросить печенье' : 'Throw Cookie')
    return
  }

  // 2. Nearest Pull-Up Bar
  let nearestBar = null
  let bestBarDist = 2.7
  for (const bar of worldData.pullupBars) {
    const d = Math.hypot(x - bar.x, z - bar.z)
    if (d < bestBarDist) {
      bestBarDist = d
      nearestBar = bar
    }
  }
  if (nearestBar) {
    activePrompt = { type: 'bar', bar: nearestBar }
    hud.setPrompt(
      ru()
        ? `Подтягиваться (+${PULLUP_BAR_1.xpPerRep})`
        : `Pull Up (+${PULLUP_BAR_1.xpPerRep})`,
    )
    return
  }

  // 3. Nearest Treats Table
  for (const tbl of worldData.tables) {
    if (Math.hypot(x - tbl.x, z - tbl.z) < 2.6) {
      activePrompt = { type: 'table', table: tbl }
      hud.setPrompt(ru() ? 'Шоколадное печенье' : 'Chocolate Cookie')
      return
    }
  }

  activePrompt = null
  hud.setPrompt('')
}

function frame(dt) {
  t += dt
  clock.value = t

  // Passive starter income from the 3 showcase pets on Plot 2 ($6/s)
  cashAccum += dt * 6
  if (cashAccum >= 6) {
    const whole = Math.floor(cashAccum)
    cashAccum -= whole
    cash += whole
    hud.setStats(strength, cash)
  }

  const [dx, dz, jumpNow] = mode === 'free' && !hud.isIndexOpen ? input() : [0, 0, false]
  const td = mode === 'free' && !hud.isIndexOpen ? input.tiltDelta() : 0
  if (td) camTiltTarget = clamp(camTiltTarget + td, 0, 1)
  camTilt = dt > 0 ? damp(camTilt, camTiltTarget, 11, dt) : camTiltTarget

  let speed = 0
  let flight = { height: 0, velocity: 0, compression: 0, ground: 1 }

  if (mode === 'free') {
    if (dx || dz || jumpNow) sdk.playing()
    const beforeX = x,
      beforeZ = z,
      oldYaw = yaw
    const motion = { x, z, vx, vz, yaw }
    moveAvatar(motion, dx, dz, dt, walkGround, 6.2)
    speed = motion.speed
    ;({ x, z, vx, vz, yaw } = motion)
    flight = jump.step(dt, jumpNow, false)
    y = flight.height
    hero.body.position.set(x, y, z)
    hero.body.rotation.y = yaw
    moveShadow(shadow, x, z, flight.height, 1)
    hero.animate(
      t,
      dt,
      speed,
      false,
      0,
      (yaw - oldYaw) / Math.max(0.001, dt),
      dt ? (x - beforeX) / dt : vx,
      dt ? (z - beforeZ) / dt : vz,
      flight,
    )
    camX = damp(camX, x + 0.114 * vx, 7.4, dt)
    camZ = damp(camZ, z + 0.114 * vz, 7.4, dt)
  } else if (mode === 'workout' && activeBar) {
    workoutPull = Math.max(0, workoutPull - dt * 3.1)
    const lift = Math.sin(workoutPull * Math.PI) * 0.56
    y = 0.62 + lift
    hero.body.position.set(x, y, z)
    hero.body.rotation.y = yaw
    moveShadow(shadow, x, z, y, 1)
    hero.animate(t, dt, 0, false, 0, 0, 0, 0, {
      height: y,
      velocity: workoutPull > 0.5 ? 2.8 : -1.5,
      compression: 0,
      ground: 0,
    })
    camX = damp(camX, x, 8, dt)
    camZ = damp(camZ, z, 8, dt)
  } else if (mode === 'throwAim') {
    powerPhase += dt * 3.4
    const powerNorm = 0.5 + 0.5 * Math.sin(powerPhase)
    hud.setModeOverlay('throwAim', powerNorm)
    hero.body.position.set(x, 0, z)
    hero.body.rotation.y = yaw
    moveShadow(shadow, x, z, 0, 1)
    hero.animate(t, dt, 0, false, 0, 0, 0, 0, flight)
  } else if (mode === 'throwFlight' && throwState) {
    throwState.elapsed += dt
    const u = clamp(throwState.elapsed / throwState.duration, 0, 1)
    const cz = throwState.startZ + (throwState.endZ - throwState.startZ) * u
    const cx = biome1PathCenterX(cz)
    const cy = 1.15 + Math.sin(u * Math.PI) * throwState.peakY
    worldData.flyingCookie.position.set(cx, cy, cz)
    worldData.flyingCookie.rotation.x += dt * 11
    worldData.flyingCookie.rotation.y += dt * 6
    hero.animate(t, dt, 0, false, 0, 0, 0, 0, flight)

    if (u >= 1) {
      worldData.flyingCookie.visible = false
      const rolled = rollTestCreature(throwState.powerNorm)
      clearRevealRig()
      revealRig = createCreatureById(rolled.id)
      revealRig.root.position.set(throwState.endX, 0, throwState.endZ)
      revealRig.root.rotation.y = 0 // face South (+Z) toward camera!
      revealRig.root.scale.setScalar(0.01)
      scene.add(revealRig.root)
      hud.showReveal(rolled)
      revealTimer = 0
      mode = 'throwReveal'
    }
  } else if (mode === 'throwReveal') {
    revealTimer += dt
    if (revealRig) {
      const pop = easeOutBack(Math.min(1, revealTimer / 0.36))
      revealRig.root.scale.setScalar(Math.max(0.01, pop * 1.25))
      animateCreature(revealRig, t, 0)
    }
    hero.animate(t, dt, 0, false, 0, 0, 0, 0, flight)
    if (revealTimer >= 2.15) {
      exitActionMode()
    }
  }

  evaluateProximity()
  hud.setBiomeBanner(z < RUNWAY_START_Z + 2 || mode === 'throwFlight' || mode === 'throwReveal')
  worldData.update(t, camera.position.x, camera.position.z)
  peers.update(t, dt, x, y, z, yaw, speed, 0, flight)
  render(dt)
}

const heroBubbleState = { world: null, tilt: 0 }

function render(dt = 0) {
  if (mode === 'free' || mode === 'workout') {
    const u = clamp(camTilt, 0, 1)
    const fov = baseFov + 16 * (1 - u)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const pitch = CAM_MIN_PITCH + (CAM_MAX_PITCH - CAM_MIN_PITCH) * u
    const dist = (mode === 'workout' ? distance * 0.72 : distance) * (0.39 + 0.61 * u ** 0.85)
    const pivotY = (mode === 'workout' ? 1.55 : 1.08) - 0.36 * u
    pivot.set(camX, pivotY, camZ)
    camera.position.set(
      camX,
      pivotY + dist * sin(pitch),
      camZ + dist * cos(pitch),
    )
    camera.lookAt(pivot)
  } else if (mode === 'throwAim') {
    if (Math.abs(camera.fov - 46) > 0.05) {
      camera.fov = damp(camera.fov, 46, 6, dt || 0.016)
      camera.updateProjectionMatrix()
    }
    camTargetPos.set(0, 5.2, THROW_LINE_Z + 8.5)
    camTargetLook.set(0, 2.2, THROW_LINE_Z - 26)
    camera.position.lerp(camTargetPos, 1 - Math.exp(-6 * (dt || 0.016)))
    camera.lookAt(camTargetLook)
  } else if (mode === 'throwFlight' && throwState) {
    const p = worldData.flyingCookie.position
    camTargetPos.set(p.x * 0.65, Math.max(3.6, p.y + 2.4), p.z + 9.2)
    camTargetLook.set(p.x, Math.max(1.2, p.y * 0.8), p.z - 4.5)
    camera.position.lerp(camTargetPos, 1 - Math.exp(-9 * (dt || 0.016)))
    camera.lookAt(camTargetLook)
  } else if (mode === 'throwReveal' && revealRig) {
    const p = revealRig.root.position
    camTargetPos.set(p.x + 1.4, 2.45, p.z + 4.8)
    camTargetLook.set(p.x, 0.95, p.z)
    camera.position.lerp(camTargetPos, 1 - Math.exp(-7 * (dt || 0.016)))
    camera.lookAt(camTargetLook)
  }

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
let loopId

export function refreshSound() {
  audio.restorePreference()
}

export function confirmExit() {
  canvas.dispatchEvent(new Event('suspendinput'))
}

export function handleEscape() {
  if (hud.isIndexOpen) {
    hud.closeIndex()
    return true
  }
  if (mode !== 'free') {
    return exitActionMode()
  }
  return false
}

export function reconnect() {
  if (running) {
    sdk.pause(false)
    peers.reconnect()
  }
}

function loop(now) {
  if (!running) return
  const rawMs = now - prev
  const dt = Math.max(0, Math.min(0.06, rawMs * 0.001))
  prev = now
  if (!document.hidden && !sdk.suspended) {
    if (rawMs > 30 && pixelBudget > 580000) {
      if (++slowFrames >= 80) {
        slowFrames = 0
        pixelBudget = Math.max(580000, Math.round(pixelBudget * 0.7))
        resize()
      }
    } else if (slowFrames > 0) {
      slowFrames = Math.max(0, slowFrames - 2)
    }
    frame(dt)
  }
  loopId = requestAnimationFrame(loop)
}

function resetWorld() {
  speech.replaceChildren()
  speech.hidden = true
  document.querySelector('#messages')?.replaceChildren()
  exitActionMode()
  x = 0
  y = 0
  z = 11.2
  vx = vz = 0
  camX = 0
  camZ = 11.2
  camTilt = camTiltTarget = 1
  t = 0
  yaw = Math.PI
  cashAccum = 0
  heroBubbleState.world = null
  heroBubbleState.tilt = 0
  jump.reset()
  hud.setStats(strength, cash)
}
resetWorld()

export function setPlaying(active, { silentConnect = false } = {}) {
  canvas.dispatchEvent(new Event('suspendinput'))
  audio.restorePreference()
  sdk.pause(!active)
  if (!active) audio.stopAll()
  if (running === active) return Promise.resolve(true)
  if (active) input.configure('jump')
  running = active
  if (!active) {
    hud.hide()
    peers.stop()
    cancelAnimationFrame(loopId)
    resetWorld()
    return Promise.resolve(true)
  }
  hud.show()
  const ready = peers.start(silentConnect)
  resize()
  frame(0)
  sdk.ready()
  prev = performance.now()
  loopId = requestAnimationFrame(loop)
  return ready
}

sdk.pause(true)
