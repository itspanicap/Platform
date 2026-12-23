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
import {
  LANDING_FLOOR_Y,
  PULLUP_BAR_1,
  RUNWAY_START_Z,
  STAND_Z,
  STARTING_STRENGTH,
  THROW_LINE_HALF_W,
  THROW_LINE_Z,
  TREAT_1,
  computeFlightLuck,
  computeThrowDistance,
  createGroundCollider,
  getRunwayDistanceFromZ,
  getXpForNextLevel,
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
const lerp = (a, b, u) => a + (b - a) * u
const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep = (v) => {
  const u = clamp01(v)
  return u * u * (3 - 2 * u)
}
const easeInOutQuad = (v) => {
  const u = clamp01(v)
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
}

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

// Multiplayer peers (isolated Throw Treats rooms using Meowbo's 20Hz pose protocol)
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

  function update(time, dt, hideOthers, ...localArgs) {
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
      moveShadow(pShadow, sm.x, sm.z, animHeight, 1, hideOthers ? 0 : peer.fade)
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
      body.visible = !hideOthers
      pShadow.visible = !hideOthers
      peer.label.style.opacity = hideOthers ? '0' : peer.fade.toFixed(2)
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
        if (offscreen) bubble.style.opacity = '0'
        else {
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

// ==================== EXACT THROW TIMELINE & PHYSICS CONSTANTS (from throwController.ts) ====================
const TIMELINE = {
  T_LOCK_HOLD: 0.44,
  T_FRONT_ARRIVE: 0.9,
  T_HOP_START: 1.24,
  T_RELEASE: 1.5,
  T_RECOVER: 2.15,
}
const T_HIDE_UI = 0.78
const T_CHASE_START = 1.72
const STOPPED_CUTSCENE_DELAY = 0.45
const CUT_FADE_DURATION = 0.26
const CUTSCENE_APPROACH_DURATION = 3.4
const CUTSCENE_REVEAL_PULLBACK_DURATION = 1.85
const POWER_SPEED = 1.15
const MAX_POWER_BONUS = 20
const RAINBOW_POWER_THRESHOLD = 19
const INTRO_DELAY = 0.22

// Player & economy state
let x = 0,
  y = 0,
  z = 2.4,
  yaw = Math.PI,
  vx = 0,
  vz = 0,
  camX = 0,
  camZ = 2.4,
  camTilt = 1,
  camTiltTarget = 1,
  t = 0

let strength = STARTING_STRENGTH
let strengthLevel = 1
let strengthXp = 0
let cash = 0
let cashAccum = 0

// Interactive mode: 'free' | 'workout' | 'arena'
let mode = 'free'
let activeBar = null
let workoutPull = 0
let activePrompt = null
let lineCooldown = 0

// Arena & Throw state machine (1:1 port of lineStand.ts + throwController.ts)
let arenaSub = 'entering' // 'entering' | 'idle' | 'animating' | 'fade_to_approach' | 'cutscene_approach' | 'fade_to_reveal' | 'cutscene_reveal' | 'exiting'
let fadeTimer = 0
let introTimer = 0
let powerTime = 0
let powerNorm = 0
let caughtPowerBonus = 1
let isMaxPowerThrow = false
let animTime = 0
let hidPowerMeter = false
let firedChaseStart = false
let firedRelease = false
let firedLandBurst = false
let stoppedTimer = 0
let cutsceneTime = 0

// Flying cookie physics state (exact 3D ballistic + quaternion tumble + flat landing)
const cookiePos = new T.Vector3()
const cookieVel = new T.Vector3()
const cookieQuat = new T.Quaternion()
const cookieAngVel = new T.Vector3()
const tmpAxis = new T.Vector3()
const tmpQuat = new T.Quaternion()
const tmpUp = new T.Vector3()
const worldUp = new T.Vector3(0, 1, 0)
let activeGravity = 28
let cookieActive = false

// Cutscene camera & creature rig
const arenaCamPos = new T.Vector3()
const arenaCamLook = new T.Vector3()
const idleCamPos = new T.Vector3(0.68, 1.95, STAND_Z + 3.15)
const idleCamLook = new T.Vector3(0.68, 1.1, STAND_Z - 10.0)
const startCamPos = new T.Vector3()
const startCamLook = new T.Vector3()
const approachStartPos = new T.Vector3()
const creatureStandPos = new T.Vector3()
let approachDirX = 0.57
let approachDirZ = -0.82
let revealSideSign = 1
let activeCreatureDef = null
let revealRig = null

const pivot = vec()

function computePowerBonus(norm) {
  return Math.max(1, Math.min(MAX_POWER_BONUS, Math.round(1 + clamp01(norm) * (MAX_POWER_BONUS - 1))))
}

function clearRevealRig() {
  if (revealRig) {
    scene.remove(revealRig.root)
    revealRig = null
  }
}

function cleanupThrowObjects() {
  cookieActive = false
  worldData.flyingCookie.visible = false
  worldData.trail.clear()
  worldData.landParticles.clear()
  clearRevealRig()
}

function enterArena() {
  if (mode !== 'free' || hud.isIndexOpen) return
  mode = 'arena'
  arenaSub = 'entering'
  fadeTimer = 0
  vx = vz = 0
  canvas.dispatchEvent(new Event('suspendinput'))
  hud.setPrompt('')
  hud.setArenaActive(true)
  hud.setTapCatcherActive(false)
  hud.setPowerMeterVisible(false, false, false, true)
  hud.setScreenFade(true)
}

function startExitArena() {
  if (mode !== 'arena' || arenaSub === 'exiting') return
  arenaSub = 'exiting'
  fadeTimer = 0
  hud.setTapCatcherActive(false)
  hud.setPowerMeterVisible(false, false, false, true)
  hud.setPowerResult(false)
  hud.setCinemaBarsVisible(false)
  hud.setVignetteVisible(false)
  hud.setFlightHudVisible(false)
  hud.setSkipHintVisible(false)
  hud.hideRevealSequence()
  hud.setScreenFade(true)
}

function finishExitArena() {
  cleanupThrowObjects()
  hero.body.visible = true
  shadow.visible = true
  x = 0
  y = 0
  z = THROW_LINE_Z + 2.6
  yaw = 0
  vx = vz = 0
  camX = x
  camZ = z
  lineCooldown = 0.75
  mode = 'free'
  hud.setArenaActive(false)
  hud.setScreenFade(false)
}

function startThrow() {
  if (mode !== 'arena' || arenaSub !== 'idle' || introTimer > 0) return
  caughtPowerBonus = computePowerBonus(powerNorm)
  isMaxPowerThrow = caughtPowerBonus >= RAINBOW_POWER_THRESHOLD

  arenaSub = 'animating'
  animTime = 0
  hidPowerMeter = false
  firedChaseStart = false
  firedRelease = false
  firedLandBurst = false
  stoppedTimer = 0
  cookieActive = false

  startCamPos.copy(idleCamPos)
  startCamLook.copy(idleCamLook)
  arenaCamPos.copy(idleCamPos)
  arenaCamLook.copy(idleCamLook)

  hud.setCinemaBarsVisible(true)
  hud.setFlightHudVisible(false)
  hud.setSkipHintVisible(false)
  hud.hideRevealSequence()
  hud.setPowerResult(true, caughtPowerBonus)
  hud.setPowerMeterVisible(true, false, false, false)
}

function releaseCookie() {
  cookiePos.set(0.35, 1.45, STAND_Z - 0.65)
  const totalPower = Math.max(1, strength + caughtPowerBonus)
  const targetDist = computeThrowDistance(totalPower)
  const flightTime = Math.min(13.5, 0.78 + Math.pow(targetDist, 0.54) * 0.22)
  const targetLandZ = RUNWAY_START_Z - targetDist
  const landY = LANDING_FLOOR_Y + TREAT_1.landingHalfHeight
  const arcHeight = Math.min(26.0, 3.2 + Math.sqrt(targetDist) * 1.15)
  const peakY = Math.max(cookiePos.y, landY) + arcHeight
  const hUp = Math.max(0.5, peakY - cookiePos.y)
  const hDown = Math.max(0.5, peakY - landY)
  const rootSum = Math.sqrt(hUp) + Math.sqrt(hDown)

  activeGravity = (2 * rootSum * rootSum) / (flightTime * flightTime)
  cookieVel.set(
    (Math.random() - 0.5) * 0.9,
    Math.sqrt(2 * activeGravity * hUp),
    (targetLandZ - cookiePos.z) / flightTime,
  )
  cookieQuat.identity()
  cookieAngVel.set(
    13.5 + (Math.random() - 0.5) * 3.0,
    -5.5 + (Math.random() - 0.5) * 3.0,
    3.5 + (Math.random() - 0.5) * 3.0,
  )

  worldData.flyingCookie.visible = true
  worldData.flyingCookie.scale.setScalar(1.08)
  worldData.flyingCookie.position.copy(cookiePos)
  worldData.flyingCookie.quaternion.copy(cookieQuat)
  worldData.trail.reset(cookiePos.x, cookiePos.y, cookiePos.z, TREAT_1.trailColor)

  cookieActive = true
  stoppedTimer = 0
  firedLandBurst = false
}

function updateCookiePhysics(dt) {
  if (!cookieActive) return
  cookieVel.y -= activeGravity * dt
  cookiePos.addScaledVector(cookieVel, dt)

  const angSpeed = cookieAngVel.length()
  if (angSpeed > 1e-4) {
    tmpAxis.copy(cookieAngVel).divideScalar(angSpeed)
    tmpQuat.setFromAxisAngle(tmpAxis, angSpeed * dt)
    cookieQuat.premultiply(tmpQuat).normalize()
  }

  // Clamp inside tunnel walls
  cookiePos.x = clamp(cookiePos.x, -8.2, 8.2)
  const groundY = cookiePos.z < RUNWAY_START_Z ? LANDING_FLOOR_Y : 0
  const floorContactY = groundY + TREAT_1.landingHalfHeight
  let grounded = false

  if (cookiePos.y <= floorContactY) {
    grounded = true
    if (!firedLandBurst) {
      firedLandBurst = true
      const impact = Math.abs(cookieVel.y) + Math.hypot(cookieVel.x, cookieVel.z) * 0.25
      worldData.landParticles.spawn(cookiePos.x, groundY, cookiePos.z, impact)
    }
    cookieVel.set(0, 0, 0)
    cookiePos.y = floorContactY

    // Strongly settle flat onto topUp face (exact Chocolate Cookie landingMode: "topUp")
    tmpUp.set(0, 1, 0).applyQuaternion(cookieQuat)
    tmpQuat.setFromUnitVectors(tmpUp, worldUp)
    const targetFlat = tmpQuat.multiply(cookieQuat).normalize()
    const alignAlpha = 1 - Math.exp(-22 * TREAT_1.flatMagnetStrength * dt)
    cookieQuat.slerp(targetFlat, alignAlpha).normalize()
    cookieAngVel.multiplyScalar(Math.pow(0.01, dt))

    if (tmpUp.y > 0.98) {
      cookieAngVel.set(0, 0, 0)
      stoppedTimer += dt
    }
  }

  if (!grounded) {
    cookieAngVel.multiplyScalar(Math.pow(0.84, dt))
    const heightAbove = cookiePos.y - floorContactY
    if (cookieVel.y < 0 && heightAbove < 6.5) {
      tmpUp.set(0, 1, 0).applyQuaternion(cookieQuat)
      tmpQuat.setFromUnitVectors(tmpUp, worldUp)
      const targetFlat = tmpQuat.multiply(cookieQuat).normalize()
      const prox = clamp01(1 - heightAbove / 6.5)
      cookieQuat.slerp(targetFlat, 1 - Math.exp(-(4.5 + prox * 9.5) * dt)).normalize()
      cookieAngVel.x *= Math.pow(0.18, dt)
      cookieAngVel.z *= Math.pow(0.18, dt)
    }
  }

  worldData.flyingCookie.position.copy(cookiePos)
  worldData.flyingCookie.quaternion.copy(cookieQuat)
  worldData.trail.update(
    cookiePos.x,
    cookiePos.y,
    cookiePos.z,
    cookieVel.lengthSq(),
    isMaxPowerThrow ? 0.24 : 0.21,
    isMaxPowerThrow ? animTime * 0.55 : null,
  )
}

function fastForwardCookieToLanding() {
  const targetY = LANDING_FLOOR_Y + TREAT_1.landingHalfHeight
  if (cookiePos.y > targetY && activeGravity > 0) {
    const dy = cookiePos.y - targetY
    const disc = cookieVel.y * cookieVel.y + 2 * activeGravity * dy
    const rem = (cookieVel.y + Math.sqrt(Math.max(0, disc))) / activeGravity
    if (rem > 0 && Number.isFinite(rem)) {
      cookiePos.x = clamp(cookiePos.x + cookieVel.x * rem, -7.5, 7.5)
      cookiePos.z = Math.max(RUNWAY_START_Z - 57, cookiePos.z + cookieVel.z * rem)
      cookiePos.y = targetY
    }
  }
  cookieQuat.identity()
  cookieVel.set(0, 0, 0)
  cookieAngVel.set(0, 0, 0)
  stoppedTimer = STOPPED_CUTSCENE_DELAY
  firedLandBurst = true
  animTime = Math.max(animTime, TIMELINE.T_RECOVER)
  worldData.flyingCookie.position.copy(cookiePos)
  worldData.flyingCookie.quaternion.copy(cookieQuat)
  worldData.trail.clear()
}

function startApproachCutscene() {
  worldData.trail.clear()
  const dist = getRunwayDistanceFromZ(cookiePos.z)
  const luck = computeFlightLuck(dist) * TREAT_1.luckMult
  activeCreatureDef = rollTestCreature(luck)

  const side = cookiePos.x > 0 ? -1 : 1
  approachDirX = side * 0.52
  approachDirZ = -0.85
  revealSideSign = -side

  const standDist = 1.5
  const startDist = 9.2
  approachStartPos.set(
    clamp(cookiePos.x + approachDirX * startDist, -8.5, 8.5),
    LANDING_FLOOR_Y,
    cookiePos.z + approachDirZ * startDist,
  )
  creatureStandPos.set(
    cookiePos.x + approachDirX * standDist,
    LANDING_FLOOR_Y,
    cookiePos.z + approachDirZ * standDist,
  )

  arenaSub = 'cutscene_approach'
  cutsceneTime = 0
  hud.setCinemaBarsVisible(false)
  hud.setFlightHudVisible(false)
  hud.setVignetteVisible(true)
  hud.setSkipHintVisible(true)
  hud.setScreenFade(false)
}

function startRevealCutscene() {
  arenaSub = 'cutscene_reveal'
  cutsceneTime = 0
  hud.setVignetteVisible(false)
  hud.setCinemaBarsVisible(false)
  hud.setFlightHudVisible(false)

  clearRevealRig()
  revealRig = createCreatureById(activeCreatureDef.id)
  revealRig.root.position.copy(creatureStandPos)
  revealRig.root.rotation.y = Math.atan2(
    cookiePos.x - creatureStandPos.x,
    cookiePos.z - creatureStandPos.z,
  )
  scene.add(revealRig.root)

  hud.startRevealSequence(activeCreatureDef)
  hud.setSkipHintVisible(true)
  hud.setScreenFade(false)
}

function handleArenaTap() {
  if (mode !== 'arena') return
  if (arenaSub === 'idle' && introTimer <= 0) {
    startThrow()
  } else if (arenaSub === 'animating' && firedChaseStart && cookieActive && stoppedTimer < STOPPED_CUTSCENE_DELAY) {
    fastForwardCookieToLanding()
    arenaSub = 'fade_to_approach'
    cutsceneTime = 0
    hud.setFlightHudVisible(false)
    hud.setSkipHintVisible(false)
    hud.setScreenFade(true)
  } else if (arenaSub === 'cutscene_approach' && cutsceneTime >= 0.08) {
    arenaSub = 'fade_to_reveal'
    cutsceneTime = 0
    hud.setSkipHintVisible(false)
    hud.setScreenFade(true)
  } else if (arenaSub === 'cutscene_reveal') {
    if (!hud.isRevealFinished()) {
      hud.skipRevealSequence()
    } else if (hud.isRevealReadyToContinue()) {
      startExitArena()
    }
  }
}

// ==================== PULL-UP BAR WORKOUT ====================
function enterWorkout(bar) {
  activeBar = bar
  mode = 'workout'
  workoutPull = 0
  x = bar.x
  z = bar.z
  y = 0.62
  yaw = bar.yaw
  vx = vz = 0
  canvas.dispatchEvent(new Event('suspendinput'))
  hud.setPrompt('')
  hud.setPullupState(true, strengthLevel, strengthXp)
}

function exitWorkout() {
  if (mode !== 'workout') return false
  if (activeBar) {
    x = activeBar.x + Math.sin(activeBar.yaw) * 1.55
    z = activeBar.z - Math.cos(activeBar.yaw) * 1.55
  }
  y = 0
  vx = vz = 0
  activeBar = null
  mode = 'free'
  hud.setPullupState(false)
  return true
}

function doPullupRep() {
  if (mode !== 'workout') return
  workoutPull = 1
  strength += PULLUP_BAR_1.xpPerRep
  strengthXp += PULLUP_BAR_1.xpPerRep
  while (strengthXp >= getXpForNextLevel(strengthLevel)) {
    strengthXp -= getXpForNextLevel(strengthLevel)
    strengthLevel++
  }
  hud.setStats(strength, cash)
  hud.setPullupState(true, strengthLevel, strengthXp)
}

const hud = createTreatsHud(renderer, {
  onPrompt() {
    if (activePrompt?.type === 'bar' && mode === 'free') enterWorkout(activePrompt.bar)
  },
  onArenaTap: handleArenaTap,
  onExitArena: () => {
    if (mode === 'arena' && arenaSub === 'idle') startExitArena()
  },
  onExitPullup: exitWorkout,
})

function isTyping() {
  const el = document.activeElement
  return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
}

addEventListener('keydown', (e) => {
  if (!running || e.defaultPrevented || isTyping()) return
  if (e.code === 'KeyR' && mode === 'free') {
    e.preventDefault()
    hud.toggleIndex()
  } else if (e.code === 'KeyE' && mode === 'free' && !hud.isIndexOpen && activePrompt?.type === 'bar') {
    e.preventDefault()
    enterWorkout(activePrompt.bar)
  } else if (e.code === 'KeyQ') {
    if (mode === 'workout') {
      e.preventDefault()
      exitWorkout()
    } else if (mode === 'arena' && arenaSub === 'idle') {
      e.preventDefault()
      startExitArena()
    }
  } else if (e.code === 'Space') {
    if (mode === 'workout') {
      e.preventDefault()
      doPullupRep()
    } else if (mode === 'arena') {
      e.preventDefault()
      handleArenaTap()
    }
  } else if (e.code >= 'Digit1' && e.code <= 'Digit5' && mode === 'free' && !hud.isIndexOpen) {
    hud.selectSlot(Number(e.code.slice(5)) - 1)
  }
})

canvas.addEventListener('pointerdown', (e) => {
  if (running && mode === 'workout' && e.button === 0) {
    doPullupRep()
  }
})

function updateArena(dt) {
  if (arenaSub === 'entering') {
    fadeTimer += dt
    if (fadeTimer >= 0.26) {
      x = 0
      y = 0
      z = STAND_Z
      yaw = Math.PI
      hero.body.position.set(x, y, z)
      hero.body.rotation.y = yaw
      moveShadow(shadow, x, z, 0, 1)
      arenaCamPos.copy(idleCamPos)
      arenaCamLook.copy(idleCamLook)
      arenaSub = 'idle'
      introTimer = INTRO_DELAY
      powerTime = 0
      powerNorm = 0
      hud.setTapCatcherActive(true)
      hud.setScreenFade(false)
    }
    return
  }

  if (arenaSub === 'exiting') {
    fadeTimer += dt
    if (fadeTimer >= 0.28) finishExitArena()
    return
  }

  if (arenaSub === 'idle') {
    if (introTimer > 0) {
      introTimer = Math.max(0, introTimer - dt)
      if (introTimer === 0) hud.setPowerMeterVisible(true, true, true, false)
    } else {
      powerTime += dt
      const linear = 1 - Math.abs(((powerTime * POWER_SPEED) % 2) - 1)
      // Exact Throw a cookie curve: slower near bottom (0), accelerating faster toward top (1)
      powerNorm = 0.25 * linear + 0.75 * linear * linear
      hud.updatePowerMeter(powerNorm, computePowerBonus(powerNorm), dt)
    }
    // Hold cookie visibly in front of right hand during ready stance
    worldData.flyingCookie.visible = true
    worldData.flyingCookie.scale.setScalar(0.65)
    worldData.flyingCookie.position.set(0.36, 0.92 + Math.sin(t * 2.4) * 0.03, STAND_Z - 0.35)
    worldData.flyingCookie.rotation.set(0.35, t * 0.8, 0.2)
    arenaCamPos.copy(idleCamPos)
    arenaCamLook.copy(idleCamLook)
    hero.animate(t, dt, 0, false, 0, 0, 0, 0, { height: 0, velocity: 0, compression: 0, ground: 1 })
    return
  }

  if (arenaSub === 'animating') {
    animTime += dt
    if (!hidPowerMeter && animTime >= T_HIDE_UI) {
      hidPowerMeter = true
      hud.setPowerResult(false)
      hud.setPowerMeterVisible(false, false, false, false)
    }
    if (!firedRelease && animTime >= TIMELINE.T_RELEASE) {
      firedRelease = true
      releaseCookie()
    }
    if (!firedChaseStart && animTime >= T_CHASE_START) {
      firedChaseStart = true
      hero.body.visible = false
      shadow.visible = false
      hud.setCinemaBarsVisible(false)
      hud.setFlightHudVisible(true)
      hud.setSkipHintVisible(true)
    }

    // Wind-up hop during pre-release
    if (!firedRelease) {
      const hop = animTime >= TIMELINE.T_HOP_START
        ? Math.sin(clamp01((animTime - TIMELINE.T_HOP_START) / (TIMELINE.T_RELEASE - TIMELINE.T_HOP_START)) * Math.PI) * 0.45
        : 0
      hero.body.position.set(0, hop, STAND_Z)
      worldData.flyingCookie.position.set(0.36, 1.05 + hop + Math.min(0.4, animTime * 0.35), STAND_Z - 0.4)
    }

    updateCookiePhysics(dt)

    // Exact Throw a cookie camera choreography (start -> front orbit -> launch -> 43° chase)
    if (animTime < TIMELINE.T_LOCK_HOLD) {
      const u = smoothstep(animTime / TIMELINE.T_LOCK_HOLD)
      arenaCamPos.lerp(vec(startCamPos.x, startCamPos.y - 0.08 * u, startCamPos.z - 0.18 * u), 1 - Math.exp(-10 * dt))
      arenaCamLook.lerp(startCamLook, 1 - Math.exp(-10 * dt))
    } else if (animTime < TIMELINE.T_FRONT_ARRIVE) {
      const u = easeInOutQuad((animTime - TIMELINE.T_LOCK_HOLD) / (TIMELINE.T_FRONT_ARRIVE - TIMELINE.T_LOCK_HOLD))
      const theta = lerp(0.2, Math.PI + 0.16, u)
      const dist = lerp(3.1, 3.45, u)
      const h = lerp(1.85, 1.65, u)
      arenaCamPos.lerp(vec(Math.sin(theta) * dist, h, STAND_Z + Math.cos(theta) * dist), 1 - Math.exp(-15 * dt))
      arenaCamLook.lerp(vec(0, 1.05, STAND_Z), 1 - Math.exp(-15 * dt))
    } else if (animTime < T_CHASE_START) {
      const u = easeInOutQuad((animTime - TIMELINE.T_FRONT_ARRIVE) / (T_CHASE_START - TIMELINE.T_FRONT_ARRIVE))
      const theta = lerp(Math.PI + 0.16, Math.PI * 1.68, u)
      const dist = lerp(3.45, 4.4, u)
      const h = lerp(1.65, 2.05, u)
      arenaCamPos.lerp(vec(Math.sin(theta) * dist, h, STAND_Z - 0.7 * u + Math.cos(theta) * dist), 1 - Math.exp(-14 * dt))
      if (cookieActive) arenaCamLook.lerp(cookiePos, 1 - Math.exp(-14 * dt))
      else arenaCamLook.lerp(vec(0, 1.25, STAND_Z - 1.1 * u), 1 - Math.exp(-14 * dt))
    } else {
      const spd = cookieVel.length()
      const spdRatio = clamp01(spd / 26)
      const back = 4.6 + spdRatio * 1.1
      const up = 4.2 + spdRatio * 1.0
      arenaCamPos.lerp(
        vec(cookiePos.x, Math.max(LANDING_FLOOR_Y + 3.6, cookiePos.y + up), cookiePos.z + back),
        1 - Math.exp(-11 * dt),
      )
      arenaCamLook.lerp(vec(cookiePos.x, cookiePos.y, cookiePos.z - 0.6), 1 - Math.exp(-14 * dt))
    }

    if (firedChaseStart && cookieActive) {
      const dist = getRunwayDistanceFromZ(cookiePos.z)
      hud.updateFlightHud(computeFlightLuck(dist) * TREAT_1.luckMult)
    }

    if (animTime >= TIMELINE.T_RECOVER && cookieActive && stoppedTimer >= STOPPED_CUTSCENE_DELAY) {
      arenaSub = 'fade_to_approach'
      cutsceneTime = 0
      hud.setFlightHudVisible(false)
      hud.setSkipHintVisible(false)
      hud.setScreenFade(true)
    }
    return
  }

  if (arenaSub === 'fade_to_approach') {
    cutsceneTime += dt
    updateCookiePhysics(dt)
    if (cutsceneTime >= CUT_FADE_DURATION) startApproachCutscene()
    return
  }

  if (arenaSub === 'cutscene_approach') {
    cutsceneTime += dt
    const u = clamp01(cutsceneTime / CUTSCENE_APPROACH_DURATION)
    const travel = 1 - Math.pow(1 - u, 1.85)
    const bobFade = 1 - smoothstep((u - 0.78) / 0.22)
    const isPenguin = activeCreatureDef.animType === 'penguin'
    const cycle = cutsceneTime * (isPenguin ? 8.2 : 10.5)
    const bobY = (isPenguin ? Math.abs(Math.sin(cycle)) * 0.16 : Math.max(0, Math.sin(cycle)) * 0.28) * bobFade
    const sway = (isPenguin ? Math.sin(cycle) * 0.2 : Math.cos(cycle * 0.5) * 0.08) * bobFade
    const rightX = -approachDirZ
    const rightZ = approachDirX

    arenaCamPos.set(
      lerp(approachStartPos.x, creatureStandPos.x, travel) + rightX * sway,
      LANDING_FLOOR_Y + activeCreatureDef.povEyeHeight + bobY,
      lerp(approachStartPos.z, creatureStandPos.z, travel) + rightZ * sway,
    )
    arenaCamLook.set(cookiePos.x, cookiePos.y + 0.12, cookiePos.z)

    if (cutsceneTime >= CUTSCENE_APPROACH_DURATION) {
      arenaSub = 'fade_to_reveal'
      cutsceneTime = 0
      hud.setSkipHintVisible(false)
      hud.setScreenFade(true)
    }
    return
  }

  if (arenaSub === 'fade_to_reveal') {
    cutsceneTime += dt
    if (cutsceneTime >= CUT_FADE_DURATION) startRevealCutscene()
    return
  }

  if (arenaSub === 'cutscene_reveal') {
    cutsceneTime += dt
    const rawU = clamp01(cutsceneTime / CUTSCENE_REVEAL_PULLBACK_DURATION)
    const u = 1 - Math.pow(1 - rawU, 2.35)
    const burst = hud.getRevealBurstProgress()
    const burstEase = 1 - Math.pow(1 - burst, 3)
    const fovPull = burst > 0 ? burstEase * 0.52 + Math.sin(burst * Math.PI) * 0.14 : 0

    const bodyMidY = Math.max(0.55, (activeCreatureDef.labelOffsetY ?? 1.8) * 0.38)
    const focusBlend = lerp(0.1, 0.55, u)
    const fx = lerp(cookiePos.x, creatureStandPos.x, focusBlend)
    const fy = LANDING_FLOOR_Y + lerp(0.42, bodyMidY, u)
    const fz = lerp(cookiePos.z, creatureStandPos.z, focusBlend)

    const toCookieX = -approachDirX
    const toCookieZ = -approachDirZ
    const sideX = revealSideSign * toCookieZ
    const sideZ = revealSideSign * -toCookieX
    const orbit = lerp(0.16, 0.36, u)
    const dx = Math.cos(orbit) * sideX + Math.sin(orbit) * toCookieX
    const dz = Math.cos(orbit) * sideZ + Math.sin(orbit) * toCookieZ
    const dist = lerp(1.45, 3.25, u) + fovPull

    arenaCamLook.set(fx, fy, fz)
    arenaCamPos.set(fx + dx * dist, LANDING_FLOOR_Y + lerp(0.84, bodyMidY + 0.78, u) + burstEase * 0.14, fz + dz * dist)

    if (revealRig) {
      animateCreature(revealRig, t, 0)
      if (burst > 0 && burst < 1) {
        const b = Math.sin(burst * Math.PI) * 0.12 * (1 - burst * 0.35)
        revealRig.root.scale.set(1 - b * 0.4, 1 + b, 1 - b * 0.4)
      } else {
        revealRig.root.scale.setScalar(1)
      }
    }
  }
}

function frame(dt) {
  t += dt
  clock.value = t
  hud.tick(dt)
  if (lineCooldown > 0) lineCooldown = Math.max(0, lineCooldown - dt)

  // Passive cash income from starter pets on Plot 2 ($6/s)
  cashAccum += dt * 6
  if (cashAccum >= 6) {
    const whole = Math.floor(cashAccum)
    cashAccum -= whole
    cash += whole
    hud.setStats(strength, cash)
  }

  let speed = 0
  let flight = { height: 0, velocity: 0, compression: 0, ground: 1 }

  if (mode === 'free') {
    const [dx, dz, jumpNow] = !hud.isIndexOpen ? input() : [0, 0, false]
    const td = !hud.isIndexOpen ? input.tiltDelta() : 0
    if (td) camTiltTarget = clamp(camTiltTarget + td, 0, 1)
    camTilt = dt > 0 ? damp(camTilt, camTiltTarget, 11, dt) : camTiltTarget

    if (dx || dz || jumpNow) sdk.playing()
    const beforeX = x,
      beforeZ = z,
      oldYaw = yaw
    const motion = { x, z, vx, vz, yaw }
    moveAvatar(motion, dx, dz, dt, walkGround, 6.4)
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

    // Auto-enter Throw Arena when crossing the glowing Throw Line (exact lineStand.ts behavior!)
    if (lineCooldown <= 0 && z <= THROW_LINE_Z + 0.15 && Math.abs(x) <= THROW_LINE_HALF_W) {
      enterArena()
    } else {
      // Check nearest Pull-up Bar proximity prompt
      let nearest = null
      let bestD = 2.5
      for (const bar of worldData.pullupBars) {
        const d = Math.hypot(x - bar.x, z - bar.z)
        if (d < bestD) {
          bestD = d
          nearest = bar
        }
      }
      if (nearest) {
        activePrompt = { type: 'bar', bar: nearest }
        hud.setPrompt('PULL UP (+5)')
      } else {
        activePrompt = null
        hud.setPrompt('')
      }
    }
  } else if (mode === 'workout' && activeBar) {
    workoutPull = Math.max(0, workoutPull - dt * 3.1)
    y = 0.62 + Math.sin(workoutPull * Math.PI) * 0.56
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
  } else if (mode === 'arena') {
    updateArena(dt)
  }

  worldData.update(t, dt, camera.position.x, camera.position.y, camera.position.z)
  peers.update(t, dt, mode === 'arena', x, y, z, yaw, speed, 0, flight)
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
    const dist = (mode === 'workout' ? distance * 0.7 : distance) * (0.39 + 0.61 * u ** 0.85)
    const pivotY = (mode === 'workout' ? 1.55 : 1.08) - 0.36 * u
    pivot.set(camX, pivotY, camZ)
    camera.position.set(camX, pivotY + dist * sin(pitch), camZ + dist * cos(pitch))
    camera.lookAt(pivot)
  } else {
    if (Math.abs(camera.fov - 50) > 0.05) {
      camera.fov = 50
      camera.updateProjectionMatrix()
    }
    camera.position.copy(arenaCamPos)
    camera.lookAt(arenaCamLook)
  }

  renderer.render(scene, camera)
  peers.projectLabels(dt)
  if (!speech.hidden && mode !== 'arena') {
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
  if (mode === 'workout') return exitWorkout()
  if (mode === 'arena' && arenaSub === 'idle') {
    startExitArena()
    return true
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
  cleanupThrowObjects()
  hero.body.visible = true
  shadow.visible = true
  mode = 'free'
  activeBar = null
  activePrompt = null
  lineCooldown = 0
  x = 0
  y = 0
  z = 2.4
  vx = vz = 0
  camX = 0
  camZ = 2.4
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
