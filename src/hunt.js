import { advancePresence, presenceScale, presenceLift } from './player-presence.js'
import { bats } from '../server/hunt-economy.js'
import { createBatStore } from './villa/store.js'
import { roulette } from './villa/roulette.js'
import * as T from 'three'
import { audio, canvas, input, renderer, sdk, speech } from './game-runtime.js'
import { connectLake, disconnectLake, sendHunt } from './net.js'
import { viewport, gamePoint } from './display.js'
import { createChibi } from './chibi.js'
import { readOutfit, shop } from './wardrobe.js'
import { clock } from './mesh.js'
import { jumpMotion } from './jump.js'
import { playerShadow, moveShadow } from './spring.js'

import { getPlan } from './villa/layouts.js'
import { buildVilla, propShadow } from './villa/scene.js'
import { huntHud } from './villa/hud.js'
import { roundRewards, RANGE } from './villa/match.js'
import { clientRoom } from './villa/room.js'
import { disguiseExit, hunterRise, respawnTime } from './villa/transform.js'
import { equip, particles } from './villa/club.js'
import { stairs, slope, distance } from './villa/villa.js'

const game = document.querySelector('#game')
const scene = new T.Scene()
scene.matrixAutoUpdate = false
const camera = new T.PerspectiveCamera(38, 1, 0.18, 95)
const fx = particles(scene)
const worlds = new Map()
let world
function loadMap(id) {
  if (world?.plan.id === id) return
  for (const key of actors.keys()) release(key)
  if (world) {
    world.highlight(null, 0)
    world.updateJolts(1)
    scene.remove(world.root)
  }
  if (!worlds.has(id)) {
    const plan = getPlan(id)
    const root = new T.Group()
    worlds.set(id, { root, plan, ...buildVilla(root, plan) })
  }
  world = worlds.get(id)
  scene.background = world.root.background
  scene.add(world.root)
}
const actors = new Map(),
  looks = new Map(),
  pool = []
const hud = huntHud(action)
export const store = createBatStore(hud.root, renderer)
const peerBats = new Map()
let room, reward, lastBat
shop.watch(() => {
  if (room && lastBat !== shop.hunt.bat) sendHunt({ bat: shop.hunt.bat })
  lastBat = shop.hunt.bat
})
const names = new Map()
const botOutfit = readOutfit()
const roll = roulette(hud.root, renderer, audio, (id) => ({
  name: names.get(id),
  outfit: id === self ? shop.outfit : id < 0 ? botOutfit : readOutfit(looks.get(id)),
}))
const { damp, clamp } = T.MathUtils
const temp = new T.Vector3()
const tmpPoint = new T.Vector3()
let pixelBudget = 2450000,
  perfSamples = 0,
  perfElapsed = 0
let state,
  self,
  loopId,
  running = false,
  session = 0,
  last,
  elapsed
let cameraX,
  cameraZ,
  zoom,
  targetZoom,
  lastRound,
  previousNote,
  previousNoteEnd = 0,
  previousPhase
const actions = []

function ring(color, r, thickness) {
  const mesh = new T.Mesh(
    new T.RingGeometry(r - thickness, r, 64).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false }),
  )
  scene.add(mesh)
  return mesh
}
const marker = ring(0xffffff, 0.87, 0.065)
const pulse = ring(0x64ffe6, 1, 0.055)

let ripple = 0,
  previousSignals = 0
function action(key) {
  if (!running || game.inert || store.isOpen || sdk.suspended || !state) return
  if (game.classList.contains('huntWaiting')) return
  if (!actions.includes(key)) actions.push(key)
  sdk.playing()
}
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input')) return
  if (
    e.code === 'KeyG' &&
    !game.classList.contains('huntWaiting') &&
    running &&
    !game.inert &&
    !store.isOpen &&
    !sdk.suspended
  )
    hud.toggleMap()
  if (e.code === 'KeyF') action('signal')
  if (e.code === 'KeyE') action('use')
  if (e.code === 'KeyQ') action('power')
})
const presses = new Map()
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && gamePoint(e, viewport())[0] < viewport().width / 2) return
  if (e.button === 0) presses.set(e.pointerId, [e.clientX, e.clientY, e.pointerId])
})
canvas.addEventListener('pointercancel', (e) => presses.delete(e.pointerId))
canvas.addEventListener('pointerup', (e) => {
  const press = presses.get(e.pointerId)
  presses.delete(e.pointerId)
  if (
    press &&
    press[2] === e.pointerId &&
    Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 7
  )
    action('use')
})
function release(id) {
  const actor = actors.get(id)
  if (!actor) return
  actor.object.removeFromParent()
  scene.remove(actor.shadow)
  if (actor.chibi) {
    actor.object.scale.copy(actor.baseScale)
    pool.push(actor)
  }
  actors.delete(id)
}
function spawn(p) {
  let actor
  if (p.kind) {
    const object = world.copies[p.kind].clone()
    if (p.kind !== 'grill') object.getObjectByName('contact')?.removeFromParent()
    if (p.kind === 'cat') object.getObjectByName('catModel').rotation.y = 0
    const shadow = new T.Group()
    propShadow(shadow, p.kind)
    scene.add(shadow)
    object.rotation.y = p.yaw
    actor = { object, shadow, kind: p.kind, jump: jumpMotion() }
  } else {
    actor = pool.pop()
    if (!actor) {
      const chibi = createChibi()
      actor = {
        club: equip(chibi.body),
        chibi,
        head: chibi.body.getObjectByName('Head'),
        object: chibi.body,
        shadow: playerShadow(scene, chibi.body),
        jump: jumpMotion(),
      }
    }
    actor.appearing = false
    actor.swing = 1
    actor.strike = p.strike
    actor.jump.reset()
    actor.object.rotation.y = p.yaw
    actor.chibi.dress(p.id === self ? shop.outfit : readOutfit(looks.get(p.id)))
    scene.add(actor.shadow)
  }
  actor.object.position.set(p.x, 0, p.z)
  // Revealing the hiding team with an entrance animation would give away their spots.
  actor.fade = p.id === self || (p.kind && state.phase === 'seek') ? 1 : 0
  actor.leaving = false
  actor.floor = p.f
  actor.object.visible = true
  actor.wasJumping = false
  scene.add(actor.object)
  actor.baseScale = actor.object.scale.clone()
  actors.set(p.id, actor)
  return actor
}
function animate(p, me, dt, reset, end) {
  const { elevation, onStairs, ramp } = world.plan
  let a = actors.get(p.id)
  const fade = a?.fade
  const remaining = respawnTime(reset ? 0 : a?.remaining, p.respawn, dt)
  if (a?.kind && remaining > 1 && !reset) {
    a.remaining = remaining
    const exit = disguiseExit(remaining)
    a.object.scale.copy(a.baseScale).multiplyScalar(exit.scale)
    a.object.rotation.y += dt * 10
    a.object.position.y = elevation(a.object.position.x, a.object.position.z) + exit.height
    a.shadow.scale.setScalar(exit.shadow)
    return
  }
  if (a && (a.kind || '') !== p.kind) {
    release(p.id)
    a = null
  }
  if (!a) {
    a = spawn(p)
    if (fade != null) a.fade = fade
  }
  a.leaving = false
  advancePresence(a, dt)
  a.remaining = remaining
  const { object, chibi } = a,
    pos = object.position
  object.visible = true
  const snap = reset || distance(p, pos) > 2.6
  const { x, z } = p
  const oldYaw = object.rotation.y
  let height,
    impact = false
  const diff = p.yaw - oldYaw
  const turn = Math.atan2(Math.sin(diff), Math.cos(diff))
  object.rotation.y += turn
  const flight = a.jump.step(dt, p.jump > 0 && (!a.wasJumping || p.jump > a.wasJumping), false)
  a.wasJumping = p.jump
  if (chibi) {
    const rise = hunterRise(remaining)
    object.scale
      .copy(a.baseScale)
      .multiplyScalar(0.001 + 0.999 * rise + 0.16 * Math.sin(Math.PI * rise))
    if (p.respawn && rise > 0.1 && !a.appearing) fx.burst(pos, [0xffda41, 0xffffff], 22, 2)
    a.appearing = !!p.respawn && rise > 0.1
    const inv = dt && !snap ? 1 / dt : 0
    const moveSpeed = end ? 0 : p.speed
    chibi.animate(
      elapsed,
      dt,
      moveSpeed,
      false,
      0,
      end ? 0 : turn * inv,
      end ? 0 : (x - pos.x) * inv,
      end ? 0 : (z - pos.z) * inv,
      flight,
    )
    a.head.rotation.x -= 0.33 * (1 - moveSpeed)
    if (reset) {
      a.strike = p.strike
      a.swing = 1
      a.jump.reset()
    }
    if (a.strike !== p.strike) {
      a.strike = p.strike
      a.swing = 0
    }
    const before = a.swing
    a.swing += dt
    a.club.select(p.id === self ? shop.hunt.bat : peerBats.get(p.id))
    a.club(a.swing)
    impact = before < 0.245 && a.swing >= 0.245
    if (flight.landed) fx.burst(pos, [0xfff1ce, 0xffffff], 8, 1.9)
    height = flight.height
    moveShadow(a.shadow, x, z, height, 1, rise)
  } else {
    if (reset) a.recoil = 0
    else if (a.hp > p.hp) a.recoil = 0.65
    a.hp = p.hp
    a.recoil = Math.max(0, (a.recoil || 0) - dt)
    const bounce = Math.min(1, a.recoil / 0.44)
    height = flight.height + 3.2 * bounce * (1 - bounce)
    a.shadow.position.set(x, 0.007, z)
    a.shadow.scale.setScalar(1 - 0.21 * height)
    a.shadow.rotation.y = object.rotation.y
    if (p.boost && p.speed > 0.2 && elapsed > (a.trail || 0)) {
      a.trail = elapsed + 0.04
      fx.streak(pos, p.yaw)
    }
  }
  a.floor = p.f
  // Blend across each nosing while the camera follows the continuous slope.
  let lift = elevation(x, z)
  const bridge = ramp?.(x, z)
  if (bridge) {
    const step = ((lift - bridge.y) * bridge.count) / bridge.rise
    const edge = Math.round(step)
    lift =
      bridge.y +
      ((edge - 0.5 + T.MathUtils.smoothstep(step - edge, -0.46, 0.46)) * bridge.rise) / bridge.count
    lift = T.MathUtils.clamp(
      lift,
      Math.min(bridge.y, bridge.y + bridge.rise),
      Math.max(bridge.y, bridge.y + bridge.rise),
    )
  } else if (onStairs(x, z)) {
    const rise = stairs.height / stairs.count
    const step = lift / rise
    const edge = Math.round(step)
    const blend = T.MathUtils.smoothstep(step - edge, edge === 0 ? 0 : -0.39, 0.35)
    lift = Math.min(stairs.height, (edge + blend) * rise)
  }
  if (!chibi) object.scale.copy(a.baseScale)
  object.scale.multiplyScalar(presenceScale(a))
  a.shadow.scale.multiplyScalar(a.fade)
  pos.set(x, height + lift + presenceLift(a), z)
  a.shadow.position.y += lift
  tiltOnSteps(a.shadow, x, z)
  if (impact) {
    if (Array.isArray(p.impact) && p.impact.length === 3 && p.impact.every(Number.isFinite)) {
      const [hx, hz, hp] = p.impact
      tmpPoint.set(hx, elevation(hx, hz) + 0.8, hz)
      temp.copy(tmpPoint).project(camera)
      if (temp.z < 1 && temp.z > -1) hud.damage((temp.x + 1) * 50, (1 - temp.y) * 50, hp)
      fx.burst(tmpPoint, [0xff2450, 0xffee45, 0xffffff], hp ? 32 : 56, 4.6)
    } else {
      const item = world.plan.nearestTarget(p)
      a.club.tip.getWorldPosition(tmpPoint)
      if (item && world.plan.inReach(p, item, RANGE)) {
        world.nudge(item)
        tmpPoint.set(item.x, elevation(item.x, item.z) + 0.56, item.z)
      }
      fx.burst(tmpPoint, [0xffac20, 0xffee89, 0xffffff], 20, 3.95)
    }
    if (p === me) audio.huntCue('wood')
  }
}
const handlers = {
  ready(msg) {
    self = msg.id
    if (msg.hunt?.relay === 1 && msg.hunt.draw) {
      room = clientRoom(self, msg.peers, sendHunt, msg.hunt.draw)
      state = room.update(0, { x: 0, z: 0 })
      sendHunt({ bat: shop.hunt.bat })
    }
  },
  hunt({ from, packet }) {
    if (packet?.bat && bats.some(({ id }) => id === packet.bat)) peerBats.set(from, packet.bat)
    room?.receive(from, packet)
  },
  latency(ms) {
    room?.latency(ms)
  },
  clear() {
    names.clear()
    looks.clear()
    peerBats.clear()
  },
  enter(id, name, outfit) {
    names.set(id, name)
    looks.set(id, outfit)
    room?.join(id)
    if (room && shop.hunt.bat !== 'classic') sendHunt({ bat: shop.hunt.bat })
  },
  outfit(id, outfit) {
    looks.set(id, outfit)
    actors.get(id)?.chibi?.dress(readOutfit(outfit))
  },
  leave(id) {
    room?.leave(id)
    names.delete(id)
    looks.delete(id)
    peerBats.delete(id)
  },
}
function simulate(dt) {
  const [x, z, jump] = input()
  if (x || z || jump) sdk.playing()
  targetZoom = clamp(targetZoom + input.tiltDelta(), 0, 1)
  zoom = damp(zoom, targetZoom, 11, dt)
  const packet = { x, z, jump, action: actions.shift() ?? null }
  if (room) {
    state = room.update(dt, packet) || state
  }
}
function tiltOnSteps(mesh, x, z) {
  const b = world.plan.ramp?.(x, z)
  const angle = b ? Math.atan(b.rise / b.run) : 0
  mesh.rotation.x = b
    ? b.horizontal
      ? 0
      : -angle
    : world.plan.onStairs(x, z)
      ? Math.atan(slope)
      : 0
  mesh.rotation.z = b?.horizontal ? angle : 0
}
function render(dt) {
  const me = state?.actors.find((a) => a.id === self)
  if (!me) return
  loadMap(state.map)
  const { elevation, onStairs } = world.plan
  const { updateWater, viewer, highlight, updateJolts, cullFloors } = world
  const reset = lastRound !== state.round
  game.classList.toggle('huntRolling', !!state.draw)
  if (state.draw) {
    game.classList.add('huntWaiting')
    roll(state, self, dt)
    if (!reset && !needsFrame) return
  } else if (previousPhase === 'draw') roll(state, self, dt)
  needsFrame = false

  const end = state.phase === 'hunters' || state.phase === 'props'
  for (const [id, actor] of actors) {
    if (state.actors.some((p) => p.id === id)) continue
    actor.leaving = true
    const lift = presenceLift(actor)
    if (reset || !advancePresence(actor, dt)) {
      release(id)
      continue
    }
    actor.object.scale.copy(actor.baseScale).multiplyScalar(presenceScale(actor))
    actor.object.position.y += presenceLift(actor) - lift
    actor.shadow.scale.setScalar(actor.fade)
  }
  updateJolts(reset ? 1 : dt)
  for (const p of state.actors) animate(p, me, dt, reset, end)
  const pos = actors.get(self).object.position
  marker.visible = !me.kind && !me.respawn
  marker.position.set(
    pos.x,
    (onStairs(pos.x, pos.z) ? stairs.height / stairs.count + 0.07 : 0.036) +
      elevation(pos.x, pos.z),
    pos.z,
  )
  tiltOnSteps(marker, pos.x, pos.z)
  highlight(me.kind ? world.plan.nearestTarget(me) : null, elapsed)
  const signals = state.signals?.length || 0
  if (signals > previousSignals) audio.huntCue('shout')
  previousSignals = signals
  // Both countdowns move together on a clock correction. Only a new action
  // changes the expiry within a phase.
  const noteEnd = Math.round((state.time - state.noteTime) * 100)
  const freshNote =
    state.note &&
    (state.note !== previousNote ||
      (!end && previousPhase === state.phase && noteEnd < previousNoteEnd))
  if (freshNote) {
    if (['copy', 'scan'].includes(state.note)) {
      tmpPoint.set(pos.x, pos.y + 0.8, pos.z)
      fx.burst(
        tmpPoint,
        state.note === 'scan' ? [0x42ffdb, 0x32ddff] : [0xff449d, 0xffcc00, 0x94ff27, 0x7482ff],
        24,
        4,
      )
    }
    ripple = ['miss', 'found', 'hit', 'hurt', 'copy', 'near', 'dash'].includes(state.note)
      ? 0
      : 0.56
    pulse.position.set(me.x, elevation(me.x, me.z) + 0.052, me.z)
    pulse.material.color.setHex(0x5effee)
    if (!['miss', 'hit', 'found'].includes(state.note))
      audio.huntCue(state.note === 'copy' ? 'pickup' : 'send')
  }
  if (previousPhase !== state.phase && ['hunters', 'props'].includes(state.phase))
    audio.huntCue('chime')
  previousPhase = state.phase
  previousNote = state.note
  previousNoteEnd = noteEnd
  ripple = Math.max(0, ripple - dt)
  pulse.visible = ripple > 0
  pulse.material.opacity = ripple * 1.6
  pulse.scale.setScalar((state.scan ? 7 : 2.25) * (1 - (ripple / 0.56) ** 2))
  const follow = me.respawn > 1.15 ? 0 : me.respawn ? 4.8 : 7.4
  const lead = (end ? 0 : me.speed) * 0.55
  cameraX = reset ? me.x : damp(cameraX, me.x + lead * Math.sin(me.yaw), follow, dt)
  cameraZ = reset ? me.z : damp(cameraZ, me.z + lead * Math.cos(me.yaw), follow, dt)
  lastRound = state.round
  const pitch = 0.675 + zoom * 0.225
  viewer.copy(pos)
  cullFloors(cameraZ, pitch)
  if (cameraZ > 8) updateWater(elapsed)
  world.animate?.(elapsed)
  fx.update(dt)
  const base = (world.plan.ramp ? elevation(me.x, me.z) : elevation(cameraX, cameraZ)) + 0.68
  const d = (10.4 + zoom * 4.65) * Math.max(1, (1.52 / camera.aspect) ** 0.58)
  camera.position.set(cameraX, base + d * Math.sin(pitch), cameraZ + d * Math.cos(pitch))
  camera.lookAt(cameraX, base, cameraZ)
  renderer.render(scene, camera)
  const pins = state.scan ? [...state.signals, state.scan] : state.signals
  const beacons = pins.map((pin) => {
    temp.set(pin.x, elevation(pin.x, pin.z) + 2.18, pin.z).project(camera)
    const sign = temp.z > 1 ? -1 : 1
    const x = temp.x * sign,
      y = -temp.y * sign
    const k = Math.max(1, Math.abs(x) / 0.86, Math.abs(y) / 0.74)
    return [50 + (50 * x) / k, 50 + (50 * y) / k, k > 1 ? Math.atan2(y, x * camera.aspect) : null]
  })
  if (!state.draw) hud.update(state, me, elapsed, beacons, reward(state))
  if (!speech.hidden) {
    temp.copy(pos)
    temp.y += 2.6
    temp.project(camera)
    speech.style.setProperty('--sx', (temp.x + 1) * 50 + 'cqw')
    speech.style.setProperty('--sy', (1 - temp.y) * 50 + 'cqh')
  }
}
let needsFrame = true
function resize() {
  needsFrame = true
  if (!running) return
  const { width, height } = viewport()
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(pixelBudget / (width * height))))
  renderer.setSize(width, height, false)
}
addEventListener('resize', resize)
function loop(now) {
  if (!running) return
  const dt = clamp((now - last) / 1000, 0, 0.15)
  last = now
  if (!document.hidden && !sdk.suspended) {
    clock.value = elapsed += dt
    simulate(dt)
    render(dt)
    // Adaptively step down resolution on weak hardware after sustained slow frames.
    if (dt > 0 && elapsed > 2) {
      perfElapsed += dt
      if (++perfSamples === 80) {
        if (perfElapsed > 2.45 && canvas.width * canvas.height > 620000) {
          pixelBudget = Math.max(580000, Math.floor(canvas.width * canvas.height * 0.72))
          resize()
        }
        perfSamples = perfElapsed = 0
      }
    }
  }
  loopId = requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange', () => room?.away(document.hidden))
export function refreshSound() {
  audio.restorePreference()
}
export function confirmExit() {
  canvas.dispatchEvent(new Event('suspendinput'))
}
export async function setPlaying(active) {
  canvas.dispatchEvent(new Event('suspendinput'))
  refreshSound()
  sdk.pause(!active)
  if (running === active) {
    if (active) room?.away(false)
    return true
  }
  const ticket = ++session
  running = active
  if (!active) {
    store.closeAll?.()
    hud.resetResult?.()
    game.classList.remove('huntWaiting', 'huntRolling')
    roll({}, self, 0)
    cancelAnimationFrame(loopId)
    audio.stopAll()
    disconnectLake()
    for (const id of actors.keys()) release(id)
    room = state = null
    hud.collapseMap()
    hud.root.hidden = true
    speech.hidden = true
    speech.replaceChildren()
    document.querySelector('#messages').replaceChildren()
    return true
  }
  reward = roundRewards((r) => store.claimWin(r))
  input.configure('jump')
  perfSamples = perfElapsed = 0
  resize()
  // The welcome packet negotiates relay support without a separate HTTP probe.
  const connected = await connectLake(handlers, { silent: true })
  if (ticket !== session || !connected || !room) {
    if (ticket === session) {
      running = false
      disconnectLake()
    }
    return false
  }
  lastRound = previousPhase = previousNote = null
  previousNoteEnd = 0
  actions.length = 0
  presses.clear()
  zoom = targetZoom = 1
  elapsed = ripple = previousSignals = 0
  hud.root.hidden = false
  render(0)
  sdk.ready()
  last = performance.now()
  loopId = requestAnimationFrame(loop)
  return true
}
