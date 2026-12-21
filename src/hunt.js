import * as T from 'three'
import { audio, canvas, input, renderer, sdk, speech } from './game-runtime.js'
import { connectLake, disconnectLake, gameCounts, sendHunt } from './net.js'
import { viewport } from './display.js'
import { createChibi } from './chibi.js'
import { readOutfit, shop } from './wardrobe.js'
import { clock } from './mesh.js'
import { jumpMotion } from './jump.js'
import { playerShadow, moveShadow } from './spring.js'
import { buildVilla } from './villa/scene.js'
import { huntHud } from './villa/hud.js'
import { huntMatch, RANGE, STEP } from '../server/hunt.js'
import { equip, particles } from './villa/club.js'
import { stairs, slope, onStairs, elevation, props, inReach, distance } from '../server/villa.js'

const game = document.querySelector('#game')
const scene = new T.Scene()
scene.matrixAutoUpdate = false
const camera = new T.PerspectiveCamera(38, 1, 0.18, 95)
const fx = particles(scene)
const { copies, updateWater, viewer } = buildVilla(scene)
const actors = new Map(),
  looks = new Map(),
  pool = []
const hud = huntHud(action)
const { damp, clamp } = T.MathUtils
const temp = new T.Vector3()
let state,
  self,
  local,
  loopId,
  running = false,
  session = 0,
  last,
  elapsed,
  accumulated
let cameraX, cameraZ, zoom, targetZoom, lastRound, previousNote, previousPhase
let queuedAction, jumpPressed, previousX, previousZ, packetAge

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
const focus = ring(0xffda58, 0.75, 0.07)
let ripple = 0
function action(key) {
  if (!running || game.inert || sdk.suspended || !state) return
  if (key === 'swap') audio.huntCue('pickup')
  queuedAction = key
  sdk.playing()
}
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input')) return
  if (e.code === 'KeyG' && running && !game.inert && !sdk.suspended) hud.toggleMap()
  if (e.code === 'KeyE') action('use')
  if (e.code === 'KeyQ') action('power')
})
let press
canvas.addEventListener('pointerdown', (e) => {
  if (e.button === 0) press = [e.clientX, e.clientY, e.pointerId]
})
canvas.addEventListener('pointerup', (e) => {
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
  if (actor.chibi) {
    scene.remove(actor.shadow)
    pool.push(actor)
  }
  actors.delete(id)
}
function spawn(p) {
  let actor
  if (p.kind) {
    actor = { object: copies[p.kind].clone(), kind: p.kind }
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
    actor.swing = 1
    actor.strike = p.strike
    actor.jump.reset()
    actor.object.rotation.y = p.yaw
    actor.chibi.dress(
      p.id === self ? shop.outfit : readOutfit(looks.get(p.id) || { shirt: 'rush', hair: 'quiff' }),
    )
    scene.add(actor.shadow)
  }
  actor.object.position.set(p.x, 0, p.z)
  actor.floor = p.f
  actor.object.visible = true
  actor.wasJumping = false
  scene.add(actor.object)
  actors.set(p.id, actor)
  return actor
}
function animate(p, me, dt, reset) {
  let a = actors.get(p.id)
  if (a && (a.kind || '') !== p.kind) {
    release(p.id)
    a = null
  }
  a ||= spawn(p)
  const { object, chibi } = a,
    pos = object.position
  object.visible = true
  const factor = p === me ? 26 : 15
  const snap = reset || distance(p, pos) > 2.6
  const x = snap ? p.x : damp(pos.x, p.x, factor, dt),
    z = snap ? p.z : damp(pos.z, p.z, factor, dt)
  const oldYaw = object.rotation.y
  let height
  if (chibi) {
    const diff = p.yaw - oldYaw
    const turn = Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 17))
    object.rotation.y += turn
    const flight = a.jump.step(dt, p.jump > 0 && (!a.wasJumping || p.jump > a.wasJumping), false)
    a.wasJumping = p.jump
    const inv = dt && !snap ? 1 / dt : 0
    chibi.animate(
      elapsed,
      dt,
      p.speed,
      false,
      0,
      turn * inv,
      (x - pos.x) * inv,
      (z - pos.z) * inv,
      flight,
    )
    a.head.rotation.x -= 0.33 * (1 - p.speed)
    if (a.strike !== p.strike) {
      a.strike = p.strike
      a.swing = 0
    }
    const before = a.swing
    a.swing += dt
    a.club(a.swing)
    if (before < 0.28 && a.swing >= 0.28) {
      const hit = new T.Vector3(
        x + Math.sin(p.yaw) * 1.12,
        elevation(x, z) + 0.64,
        z + Math.cos(p.yaw) * 1.12,
      )
      fx.burst(hit, [0xffd323, 0xff9637, 0xffffff], 19, 3.8)
    }
    if (flight.landed) fx.burst(pos, [0xfff1ce, 0xffffff], 8, 1.9)
    height = flight.height
    moveShadow(a.shadow, x, z, height, 1)
  } else {
    height = Math.max(0, p.jump * (7 - 10.5 * p.jump))
    object.rotation.z = p.speed * 0.08 * Math.sin(elapsed * 13)
  }
  a.floor = p.f
  // Blend across each nosing while the camera follows the continuous slope.
  let lift = elevation(x, z)
  if (onStairs(x, z)) {
    const rise = stairs.height / stairs.count
    const step = lift / rise
    const edge = Math.round(step)
    const blend = T.MathUtils.smoothstep(step - edge, edge === 0 ? 0 : -0.39, 0.35)
    lift = Math.min(stairs.height, (edge + blend) * rise)
  }
  pos.set(x, height + lift, z)
  if (chibi) {
    a.shadow.position.y += lift
    a.shadow.rotation.x = onStairs(x, z) ? Math.atan(slope) : 0
  }
}
function receive(next) {
  state = next
}
const handlers = {
  ready(msg) {
    self = msg.id
    receive(msg.hunt)
  },
  hunt: receive,
  clear() {
    looks.clear()
  },
  enter(id, name, outfit) {
    looks.set(id, outfit)
  },
  outfit(id, outfit) {
    looks.set(id, outfit)
    actors.get(id)?.chibi?.dress(readOutfit(outfit))
  },
  leave(id) {
    looks.delete(id)
    release(id)
  },
}
function simulate(dt) {
  const [x, z, jump] = input()
  if (x || z || jump) sdk.playing()
  jumpPressed ||= jump
  targetZoom = clamp(targetZoom + input.tiltDelta(), 0, 1)
  zoom = damp(zoom, targetZoom, 11, dt)
  packetAge += dt
  if (x !== previousX || z !== previousZ || jumpPressed || queuedAction || packetAge >= 0.15) {
    const packet = { x, z, jump: jumpPressed, action: queuedAction }
    if (local) local.input(self, packet)
    else sendHunt(packet)
    previousX = x
    previousZ = z
    jumpPressed = false
    queuedAction = null
    packetAge = 0
  }
  if (local) {
    accumulated += dt
    while (accumulated >= STEP) {
      local.step()
      accumulated -= STEP
    }
    receive(local.state(self))
  }
}

function render(dt) {
  const me = state?.actors.find((a) => a.id === self)
  if (!me) return
  const reset = lastRound !== state.round

  for (const id of actors.keys()) if (!state.actors.some((p) => p.id === id)) release(id)
  for (const p of state.actors) animate(p, me, dt, reset)
  const pos = actors.get(self).object.position
  marker.position.set(
    pos.x,
    (onStairs(pos.x, pos.z) ? stairs.height / stairs.count + 0.07 : 0.036) +
      elevation(pos.x, pos.z),
    pos.z,
  )
  marker.rotation.x = onStairs(pos.x, pos.z) ? Math.atan(slope) : 0
  const near =
    me.kind &&
    props[me.f]
      .filter((p) => inReach(me, p, RANGE))
      .sort((a, b) => distance(a, me) - distance(b, me))[0]
  focus.visible = !!near
  if (near) focus.position.set(near.x, elevation(near.x, near.z) + 0.039, near.z)
  if (state.note && state.note !== previousNote) {
    if (state.note !== 'miss')
      fx.burst(
        pos.clone().add(new T.Vector3(0, 0.8, 0)),
        state.note === 'scan' ? [0x42ffdb, 0x32ddff] : [0xff449d, 0xffcc00, 0x94ff27, 0x7482ff],
        state.note === 'found' ? 68 : 24,
        4,
      )
    ripple = 0.56
    pulse.position.set(me.x, elevation(me.x, me.z) + 0.052, me.z)
    pulse.material.color.setHex(state.note === 'miss' ? 0xff8d7b : 0x5effee)
    audio.huntCue(
      ['found', 'copy'].includes(state.note) ? 'pickup' : state.note === 'miss' ? 'wood' : 'send',
    )
  }
  if (previousPhase !== state.phase && ['hunters', 'props'].includes(state.phase))
    audio.huntCue('chime')
  previousPhase = state.phase
  previousNote = state.note
  ripple = Math.max(0, ripple - dt)
  pulse.visible = ripple > 0
  pulse.material.opacity = ripple * 1.6
  pulse.scale.setScalar((state.scan ? 7 : RANGE) * (1 - (ripple / 0.56) ** 2))
  const lead = me.speed * 0.55
  cameraX = reset ? me.x : damp(cameraX, me.x + lead * Math.sin(me.yaw), 7.4, dt)
  cameraZ = reset ? me.z : damp(cameraZ, me.z + lead * Math.cos(me.yaw), 7.4, dt)
  lastRound = state.round
  const pitch = 0.675 + zoom * 0.225
  viewer.copy(pos)
  if (cameraZ > 0) updateWater(elapsed)
  fx.update(dt)
  const base = elevation(cameraX, cameraZ) + 0.68
  const d = (10.4 + zoom * 4.65) * Math.max(1, (1.52 / camera.aspect) ** 0.58)
  camera.position.set(cameraX, base + d * Math.sin(pitch), cameraZ + d * Math.cos(pitch))
  camera.lookAt(cameraX, base, cameraZ)
  renderer.render(scene, camera)
  hud.update(state, me, elapsed)
  if (!speech.hidden) {
    temp.copy(pos)
    temp.y += 2.6
    temp.project(camera)
    speech.style.setProperty('--sx', (temp.x + 1) * 50 + 'cqw')
    speech.style.setProperty('--sy', (1 - temp.y) * 50 + 'cqh')
  }
}
function resize() {
  if (!running) return
  const { width, height } = viewport()
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(2450000 / (width * height))))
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
  }
  loopId = requestAnimationFrame(loop)
}
export function refreshSound() {
  audio.restorePreference()
}
export function confirmExit() {
  canvas.dispatchEvent(new Event('suspendinput'))
  if (!local) sendHunt({ x: 0, z: 0 })
  sdk.pause(true)
}
export async function setPlaying(active, { solo = false } = {}) {
  canvas.dispatchEvent(new Event('suspendinput'))
  refreshSound()
  sdk.pause(!active)
  if (running === active) return true
  const ticket = ++session
  running = active
  if (!active) {
    cancelAnimationFrame(loopId)
    audio.stopAll()
    if (!local) disconnectLake()
    for (const id of actors.keys()) release(id)
    local = state = null
    hud.collapseMap()
    hud.root.hidden = true
    game.classList.remove('solo')
    speech.hidden = true
    speech.replaceChildren()
    document.querySelector('#messages').replaceChildren()
    return true
  }
  input.configure('jump')
  resize()
  if (!solo) {
    const games = await gameCounts().catch(() => null)
    if (ticket !== session) return false
    if (games?.hunt != null) {
      const connected = await connectLake(handlers, { silent: true })
      if (ticket !== session || !connected) return false
      if (!state) disconnectLake()
    }
  }
  if (!state) {
    self = 1
    local = huntMatch()
    local.add(self)
    receive(local.state(self))
    game.classList.add('solo')
  }
  lastRound = previousPhase = previousNote = queuedAction = null
  zoom = targetZoom = 1
  previousX = previousZ = elapsed = accumulated = packetAge = ripple = 0
  jumpPressed = false
  hud.root.hidden = false
  render(0)
  sdk.ready()
  last = performance.now()
  loopId = requestAnimationFrame(loop)
  return true
}
