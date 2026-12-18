import * as T from 'three'
import { jumpMotion } from './jump.js'
import { sound } from './sound.js'
import { sunTracker } from './shadows.js'
import { batchDisks, clock, vec, disk, cos, sin, smooth } from './mesh.js'
import { watchOutfit } from './wardrobe.js'
import { createChibi } from './chibi.js'
import { controls } from './controls.js'
import { platform } from './platform.js'
import { viewport } from './display.js'
import {
  decodeKwDiff,
  decodeKwSnapshot,
  encodePose,
  MSG_KW_DIFF,
  MSG_KW_SNAPSHOT,
  TICK_HZ,
} from './protocol.js'
import {
  catBadge,
  connectLake,
  disconnectLake,
  reconnectLake,
  sendKw,
  sendPose,
} from './net.js'
import { pushSpeechBubble } from './chat.js'
import {
  cellToWorld,
  createKeyGrid,
  GRID_SIZE,
  NICE_COLORS,
  SPACING,
  worldToCell,
} from './keywar-grid.js'
import {
  createShockwaveMesh,
  loadKeywarModels,
} from './keywar-models.js'
import { createKeywarUI, KEY_THEMES } from './keywar-ui.js'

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
renderer.shadowMap.enabled = false
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.type = T.PCFShadowMap

const scene = new T.Scene()
scene.background = new T.Color(0xadd771)

const baseFov = 38
const camera = new T.PerspectiveCamera(baseFov, 1, 0.18, 220)
const sun = new T.DirectionalLight(0xffedbd, 2.46)
sun.position.set(-6, 10, 4)
sun.castShadow = true
sun.shadow.mapSize.set(512, 512)
const trackSun = sunTracker(sun, camera)

scene.add(
  sun,
  sun.target,
  new T.HemisphereLight(0xffedf9, 0xff94be, 1.92),
  new T.DirectionalLight(0xeac5ff, 0.59),
)

let models = null
let grid = null
let crown = new T.Group()
crown.visible = false
scene.add(crown)

async function ensureModels() {
  if (models) return models
  models = await loadKeywarModels()
  grid = createKeyGrid(scene, models)
  crown.add(models.crown.clone())
  return models
}

const hero = createChibi()
watchOutfit(hero.dress)
scene.add(hero.body)

const shadow = disk(scene, 0, 0.52, 0, 0.69, 0.482, 0.55)
shadow.material = shadow.material.clone()
const updateDisks = batchDisks(scene, shadow)
updateDisks()

const input = controls(canvas)
const jump = jumpMotion()
const { damp, clamp } = T.MathUtils

const TOTAL_CELLS = GRID_SIZE * GRID_SIZE
const owners = new Uint16Array(TOTAL_CELLS)
const colorMap = new Map() // id -> hexString
const hexNumMap = new Map() // id -> number
const charMap = new Map() // id -> { id, isBot, name, colorIdx, theme, isDead, gx, gz, x, z, yaw, speed, trail, chibi, labelEl, ... }
const activeBombs = []
const greenKeys = new Map() // cellIdx -> letter

let selfId = 1
let selfColorIdx = 0
let selfTheme = 'Default'
let selfDead = false
let selfLives = 3
let leaderId = 0
let spectateId = 0
let onlineMode = false
let kwInitReceived = false
let localSim = null

let camX = 0
let camZ = 0
let camTilt = 1
let camTiltTarget = 1
let distance = 16
let fovOffset = 0
let fovTarget = 0
let shakeTrauma = 0
let shakeTime = 0
let shakeAmp = 0
let sensScale = 1.0
let pixelBudget = 2450000
let resized = true

let x = 0
let z = 0
let yaw = -0.47
let vx = 0
let vz = 0
let t = 0
let lastPoseSend = 0
let whTimer = 0
let running = false
let pausedModal = false
let loopId = 0
let prev = performance.now()

const pivot = vec()
const targetColor = new T.Color()
const ARENA_HALF = ((GRID_SIZE - 1) * SPACING) / 2

function hexString(num) {
  return '#' + num.toString(16).padStart(6, '0')
}

function getEntityColorHex(id, gx, gz, isTrail = false) {
  if (id === 0) return 0xffffff
  const ent = charMap.get(id)
  let baseHex = hexNumMap.get(id) ?? NICE_COLORS[id % NICE_COLORS.length]
  if (ent && !ent.isBot) {
    if (ent.theme === 'Rainbow') {
      const hue = (((gz / Math.max(1, GRID_SIZE - 1)) * 2) % 1 + 1) % 1
      targetColor.setHSL(hue, 0.9, isTrail ? 0.68 : 0.52)
      return targetColor.getHex()
    }
    const th = KEY_THEMES.find((k) => k.id === ent.theme)
    if (th && th.color && ent.theme !== 'Default') {
      baseHex = parseInt(th.color.slice(1), 16)
    }
  }
  if (!isTrail) return baseHex
  targetColor.setHex(baseHex).lerp(new T.Color(0xffffff), 0.38)
  return targetColor.getHex()
}

function paintCell(gx, gz) {
  const idx = gx * GRID_SIZE + gz
  if (greenKeys.has(idx)) {
    grid.setCellCustomLabel(gx, gz, greenKeys.get(idx), 0xaaff00)
    return
  }
  const owner = owners[idx]
  if (owner !== 0) {
    grid.setCellColorHex(gx, gz, getEntityColorHex(owner, gx, gz, false))
    return
  }
  for (const ent of charMap.values()) {
    if (!ent.isDead && ent.trailSet?.has(idx)) {
      grid.setCellColorHex(gx, gz, getEntityColorHex(ent.id, gx, gz, true))
      return
    }
  }
  grid.setCellColorHex(gx, gz, 0xffffff)
}

function spawnBombVisual(kind, gx, gz, remaining = null) {
  const [wx, wz] = cellToWorld(gx, gz)
  const mesh =
    kind === 'Nuke'
      ? models.nuke.clone()
      : kind === 'TNT'
        ? models.tnt.clone()
        : models.bomb.clone()
  const sw = createShockwaveMesh()
  const duration = remaining ?? (kind === 'Nuke' ? 5.0 : 3.0)
  const fallDur = kind === 'Nuke' ? duration : kind === 'TNT' ? 0.65 : 0.55
  const fallHeight = 12

  const container = new T.Group()
  container.position.set(wx, models.keyTopY, wz)
  mesh.position.y = fallHeight
  sw.position.y = 0.04
  sw.scale.setScalar(0.2)
  sw.visible = kind === 'Nuke'
  container.add(mesh, sw)
  scene.add(container)

  activeBombs.push({
    kind,
    gx,
    gz,
    wx,
    wz,
    container,
    mesh,
    sw,
    duration,
    timer: duration,
    fallDur,
    fallElapsed: 0,
    pulseTimer: 0,
    exploding: false,
    explodeTimer: 0,
  })
}

function updateBombs(dt) {
  for (let i = activeBombs.length - 1; i >= 0; i--) {
    const b = activeBombs[i]
    if (b.exploding) {
      b.explodeTimer += dt
      const p = Math.min(1, b.explodeTimer / 0.42)
      b.sw.visible = true
      b.sw.scale.setScalar(1.5 + p * 2.2)
      b.sw.material.opacity = 1 - p
      b.mesh.scale.setScalar(Math.max(0.001, 1 - p))
      if (p >= 1) {
        scene.remove(b.container)
        activeBombs.splice(i, 1)
      }
      continue
    }

    b.fallElapsed += dt
    if (b.kind === 'Nuke') {
      const fp = Math.min(1, b.fallElapsed / b.duration)
      b.mesh.position.y = 12 * (1 - fp)
    } else {
      const fp = Math.min(1, b.fallElapsed / b.fallDur)
      const easeOut = 1 - (1 - fp) ** 4
      b.mesh.position.y = 12 * (1 - easeOut)
      if (fp >= 1) b.sw.visible = true
    }

    b.timer -= dt
    if (b.sw.visible) {
      const prog = clamp(1 - b.timer / b.duration, 0, 1)
      const pulseDur = 1.1 + (0.18 - 1.1) * prog ** 1.8
      b.pulseTimer = (b.pulseTimer + dt) % pulseDur
      const pp = b.pulseTimer / pulseDur
      b.sw.scale.setScalar(0.2 + pp * 1.9)
      b.sw.material.opacity = 1 - pp
    }

    if (b.timer <= 0) {
      b.exploding = true
      const dist = Math.hypot(b.wx - x, b.wz - z)
      if (b.kind === 'Nuke') {
        shakeTrauma = 1.0
        shakeAmp = 0.9
      } else if (b.kind === 'TNT' && dist < 28) {
        shakeTrauma = Math.max(shakeTrauma, 0.7 * (1 - dist / 28))
        shakeAmp = 0.55
      } else if (dist < 18) {
        shakeTrauma = Math.max(shakeTrauma, 0.5 * (1 - dist / 18))
        shakeAmp = 0.4
      }
    }
  }
}

function registerChar(info) {
  let ent = charMap.get(info.id)
  const colorNum = NICE_COLORS[(info.colorIdx ?? info.id) % NICE_COLORS.length]
  hexNumMap.set(info.id, colorNum)
  colorMap.set(info.id, hexString(colorNum))

  if (!ent) {
    let chibi = null
    let labelEl = null
    if (info.id !== selfId) {
      chibi = createChibi()
      chibi.body.position.set(info.x ?? 0, 0.5, info.z ?? 0)
      scene.add(chibi.body)
      labelEl = document.createElement('div')
      labelEl.className = 'peer-label'
      labelEl.textContent = info.name || `Bot`
      if (info.verified) labelEl.append(catBadge())
      world.append(labelEl)
    }
    ent = {
      id: info.id,
      isBot: !!info.isBot,
      name: info.name || 'Player',
      colorIdx: info.colorIdx ?? 0,
      theme: info.theme || 'Default',
      isDead: !!info.isDead,
      gx: info.gx ?? 62,
      gz: info.gz ?? 62,
      x: info.x ?? 0,
      z: info.z ?? 0,
      tx: info.x ?? 0,
      tz: info.z ?? 0,
      yaw: 0,
      tyaw: 0,
      speed: 0,
      airborne: false,
      trail: [],
      trailSet: new Set(),
      chibi,
      labelEl,
    }
    charMap.set(info.id, ent)
  } else {
    ent.isDead = !!info.isDead
    ent.theme = info.theme || ent.theme
    if (info.x != null) {
      ent.x = ent.tx = info.x
      ent.z = ent.tz = info.z
    }
    if (info.gx != null) {
      ent.gx = info.gx
      ent.gz = info.gz
    }
  }
  if (ent.chibi) ent.chibi.body.visible = !ent.isDead
  if (ent.labelEl) ent.labelEl.hidden = ent.isDead
  return ent
}

function removeChar(id) {
  const ent = charMap.get(id)
  if (!ent) return
  if (ent.chibi) scene.remove(ent.chibi.body)
  if (ent.labelEl) ent.labelEl.remove()
  charMap.delete(id)
}

// UI instance
const ui = createKeywarUI({
  onDropBomb(kind) {
    if (selfDead) return false
    if (onlineMode) {
      sendKw({ type: 'kw_bomb', kind })
      return true
    } else if (localSim) {
      localSim.onBomb(selfId, kind)
      return true
    }
    return false
  },
  onRespawn() {
    if (onlineMode) sendKw({ type: 'kw_respawn' })
    else localSim?.onRespawn(selfId)
  },
  onRevive() {
    if (selfLives <= 0) return
    selfLives--
    ui.setLives(selfLives)
    if (onlineMode) sendKw({ type: 'kw_revive' })
    else localSim?.onRevive(selfId)
  },
  onThemeEquip(theme) {
    selfTheme = theme
    const ent = charMap.get(selfId)
    if (ent) ent.theme = theme
    if (onlineMode) sendKw({ type: 'kw_theme', theme })
    // Repaint own territory & trail with wave bounce
    const ownCells = []
    for (let i = 0; i < TOTAL_CELLS; i++) {
      if (owners[i] === selfId) {
        const gx = (i / GRID_SIZE) | 0
        const gz = i % GRID_SIZE
        ownCells.push([gx, gz])
        paintCell(gx, gz)
      }
    }
    if (ent?.trail) {
      for (const [tx, tz] of ent.trail) paintCell(tx, tz)
    }
    const [pgx, pgz] = worldToCell(x, z)
    grid.triggerWave(ownCells.slice(0, 120), pgx, pgz, 1.4, 0.35, 0.015)
  },
  onModalToggle(open) {
    pausedModal = open
    fovTarget = open ? 25 : 0
    canvas.dispatchEvent(new Event('suspendinput'))
  },
  onSensChange(s) {
    sensScale = s
  },
  onSoundToggle(on) {
    audio.restorePreference()
    void on
  },
  onMusicToggle(on) {
    void on
  },
})

function handleKwBinary(type, bytes) {
  if (type === MSG_KW_SNAPSHOT) {
    const snap = decodeKwSnapshot(bytes)
    if (!snap) return
    owners.set(snap.owners)
    for (let i = 0; i < TOTAL_CELLS; i++) {
      if (owners[i] !== 0) {
        paintCell((i / GRID_SIZE) | 0, i % GRID_SIZE)
      }
    }
  } else if (type === MSG_KW_DIFF) {
    const diff = decodeKwDiff(bytes)
    if (!diff) return
    const waveCells = []
    for (const [gx, gz, ownerId] of diff.cells) {
      const idx = gx * GRID_SIZE + gz
      if (diff.isTrail) {
        const ent = charMap.get(ownerId)
        if (ent) {
          if (!ent.trailSet.has(idx)) {
            ent.trailSet.add(idx)
            ent.trail.push([gx, gz])
          }
        }
      } else {
        owners[idx] = ownerId
        for (const ent of charMap.values()) {
          if (ent.trailSet?.has(idx)) {
            ent.trailSet.delete(idx)
          }
        }
        if (diff.wave) waveCells.push([gx, gz])
      }
      paintCell(gx, gz)
    }
    if (diff.wave && waveCells.length) {
      grid.triggerWave(waveCells, diff.ox, diff.oz, 1.4, 0.45, 0.025)
    }
  }
}

function handleKwMessage(msg) {
  switch (msg.type) {
    case 'kw_init': {
      kwInitReceived = true
      selfId = msg.self.id
      selfColorIdx = msg.self.colorIdx
      x = msg.self.x
      z = msg.self.z
      camX = x
      camZ = z
      selfDead = false
      for (const c of msg.chars) {
        const ent = registerChar(c)
        if (c.trail) {
          ent.trail = c.trail
          ent.trailSet = new Set(c.trail.map(([gx, gz]) => gx * GRID_SIZE + gz))
        }
      }
      for (const b of msg.bombs || []) {
        spawnBombVisual(b.kind, b.gx, b.gz, b.remaining)
      }
      break
    }
    case 'kw_spawn': {
      const ent = registerChar(msg)
      ent.trail = []
      ent.trailSet.clear()
      if (msg.id === selfId) {
        selfDead = false
        spectateId = 0
        x = msg.x
        z = msg.z
        vx = vz = 0
        hero.body.visible = true
        shadow.visible = true
        ui.hideDeathScreen()
      }
      break
    }
    case 'kw_kill': {
      const ent = charMap.get(msg.victimId)
      if (ent) {
        ent.isDead = true
        ent.trail = []
        ent.trailSet.clear()
        if (ent.chibi) ent.chibi.body.visible = false
        if (ent.labelEl) ent.labelEl.hidden = true
      }
      if (msg.victimId === selfId) {
        selfDead = true
        spectateId = msg.killerId || 0
        hero.body.visible = false
        shadow.visible = false
        ui.showDeathScreen(msg.keysCount || 0, selfLives)
      }
      break
    }
    case 'kw_bomb':
      spawnBombVisual(msg.kind, msg.gx, msg.gz, msg.remaining)
      break
    case 'kw_money':
      ui.addMoney(msg.add || 0)
      break
    case 'kw_scores': {
      leaderId = msg.leaderId || 0
      const selfScore = msg.scores.find(([id]) => id === selfId)
      ui.setKeysCount(selfScore ? selfScore[1] : 0)
      ui.updateBar(msg.scores, selfId, colorMap, selfTheme === 'Rainbow', 0.1)
      break
    }
    case 'kw_theme': {
      const ent = charMap.get(msg.id)
      if (ent) ent.theme = msg.theme
      break
    }
    case 'kw_leave':
      removeChar(msg.id)
      break
  }
}

// Offline fallback using the exact same room simulation
async function startLocalFallback() {
  const { createKeywarRoom } = await import('../server/keywar-room.js')
  localSim = createKeywarRoom('local', {
    broadcastBinary(packet) {
      handleKwBinary(packet[0], packet)
    },
    broadcastJson(payload) {
      handleKwMessage(payload)
    },
    sendBinaryTo(_id, packet) {
      handleKwBinary(packet[0], packet)
    },
    sendJsonTo(_id, payload) {
      handleKwMessage(payload)
    },
  })
  localSim.addPlayer(1, localStorage.getItem('deck-name') || 'Player_01')
}

function maintainGreenKeys() {
  const needed = ui.getNeededLetters()
  if (!needed.length) return
  for (const [idx, letter] of [...greenKeys.entries()]) {
    const gx = (idx / GRID_SIZE) | 0
    const gz = idx % GRID_SIZE
    if (owners[idx] !== 0 || !needed.includes(letter)) {
      greenKeys.delete(idx)
      paintCell(gx, gz)
      grid.resetCellLabel(gx, gz, owners[idx] ? getEntityColorHex(owners[idx], gx, gz) : 0xffffff)
    }
  }
  const [pgx, pgz] = worldToCell(x, z)
  let attempts = 0
  while (greenKeys.size < 5 && attempts < 60) {
    attempts++
    const ang = Math.random() * Math.PI * 2
    const dist = 6 + Math.random() * 18
    const gx = clamp(Math.round(pgx + Math.cos(ang) * dist), 2, GRID_SIZE - 3)
    const gz = clamp(Math.round(pgz + Math.sin(ang) * dist), 2, GRID_SIZE - 3)
    const idx = gx * GRID_SIZE + gz
    if (owners[idx] !== 0 || greenKeys.has(idx)) continue
    const letter = needed[(Math.random() * needed.length) | 0]
    greenKeys.set(idx, letter)
    grid.setCellCustomLabel(gx, gz, letter, 0xaaff00)
  }
}

function resize() {
  resized = true
  const { width: w, height: h } = viewport()
  camera.aspect = w / h
  distance =
    18.5 *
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

// Hotkeys 1/2/3 for Bomb / Nuke / TNT
addEventListener('keydown', (e) => {
  if (!running || ui.isModalOpen() || document.activeElement?.matches('input')) return
  if (e.code === 'Digit1') rootSlotClick('Bomb')
  else if (e.code === 'Digit2') rootSlotClick('Nuke')
  else if (e.code === 'Digit3') rootSlotClick('TNT')
})
function rootSlotClick(name) {
  ui.root.querySelector(`.kw-slot[data-item="${name}"]`)?.click()
}

function frame(dt) {
  t += dt
  clock.value = t

  if (localSim && !onlineMode) {
    localSim.tick(dt, Date.now())
  }

  const [dx, dz, jumpNow, td] = input()
  if (td) camTiltTarget = clamp(camTiltTarget + td * sensScale, 0, 1)
  camTilt = dt > 0 ? damp(camTilt, camTiltTarget, 11, dt) : camTiltTarget

  let speed = 0
  let flight = { height: 0, velocity: 0, compression: 0, landed: false }
  if (!selfDead && !ui.isModalOpen()) {
    if (dx || dz || jumpNow) sdk.playing()
    const maxSpeed = 8.4
    vx = damp(vx, maxSpeed * dx, 16, dt)
    vz = damp(vz, maxSpeed * dz, 16, dt)
    const bx = x
    const bz = z
    x = clamp(x + vx * dt, -ARENA_HALF, ARENA_HALF)
    z = clamp(z + vz * dt, -ARENA_HALF, ARENA_HALF)
    speed = dt > 0 ? Math.min(1, Math.hypot(x - bx, z - bz) / (dt * maxSpeed)) : 0
    if (speed > 0.08) {
      const diff = Math.atan2(vx, vz) - yaw
      yaw += Math.atan2(sin(diff), cos(diff)) * (1 - Math.exp(-dt * 17))
    }
    flight = jump.step(dt, jumpNow, false)
    const groundY = models ? models.keyTopY : 0.5
    const y = groundY + flight.height
    hero.body.position.set(x, y, z)
    hero.body.rotation.y = yaw
    shadow.position.set(x, groundY + 0.02, z)
    shadow.material.uniforms.alpha.value = 0.55 * Math.max(0.12, 1 - 0.72 * flight.height)
    hero.animate(t, dt, speed, false, 0, 0, vx, vz, flight)

    const selfEnt = charMap.get(selfId)
    const [gx, gz] = worldToCell(x, z)
    if (selfEnt) {
      selfEnt.gx = gx
      selfEnt.gz = gz
      selfEnt.airborne = flight.height > 0.1
    }

    // WordHunt green key check
    const cellIdx = gx * GRID_SIZE + gz
    if (greenKeys.has(cellIdx)) {
      const letter = greenKeys.get(cellIdx)
      greenKeys.delete(cellIdx)
      grid.resetCellLabel(gx, gz, owners[cellIdx] ? getEntityColorHex(owners[cellIdx], gx, gz) : 0xffffff)
      grid.triggerBounce(gx, gz, 1.4, 0.35)
      ui.collectLetter(letter)
    }

    if (onlineMode && t - lastPoseSend >= 1 / TICK_HZ) {
      lastPoseSend = t
      sendPose(encodePose(x, y, z, yaw, speed, 0, flight))
    } else if (localSim) {
      localSim.onPose(selfId, { x, y, z, yaw, speed })
    }
  }

  whTimer += dt
  if (whTimer >= 0.25) {
    whTimer = 0
    maintainGreenKeys()
  }

  // Smooth remote peers & bots
  const proj = vec()
  for (const ent of charMap.values()) {
    if (ent.id === selfId || ent.isDead) continue
    ent.x = damp(ent.x, ent.tx, 14, dt)
    ent.z = damp(ent.z, ent.tz, 14, dt)
    const diff = ent.tyaw - ent.yaw
    ent.yaw += Math.atan2(sin(diff), cos(diff)) * (1 - Math.exp(-dt * 14))
    if (ent.chibi) {
      const groundY = models ? models.keyTopY : 0.5
      ent.chibi.body.position.set(ent.x, groundY, ent.z)
      ent.chibi.body.rotation.y = ent.yaw
      ent.chibi.animate(t, dt, ent.speed, false, 0, 0, 0, 0, { height: 0, velocity: 0, compression: 0 })
    }
    if (ent.labelEl && !ent.labelEl.hidden) {
      proj.set(ent.x, 2.55, ent.z).project(camera)
      ent.labelEl.style.left = `${(proj.x + 1) * 50}%`
      ent.labelEl.style.top = `${(1 - proj.y) * 50}%`
      ent.labelEl.style.opacity = proj.z < 1 ? '1' : '0'
    }
  }

  // Crown above #1 leader
  const leader = charMap.get(leaderId)
  if (leader && !leader.isDead) {
    crown.visible = true
    const lx = leader.id === selfId ? x : leader.x
    const lz = leader.id === selfId ? z : leader.z
    crown.position.set(lx, 2.85 + Math.sin(t * 3.2) * 0.12, lz)
    crown.rotation.y = t * 1.4
  } else {
    crown.visible = false
  }

  updateBombs(dt)
  grid.step(dt, charMap.values(), camX, camZ)
  ui.step(dt)

  // Camera follow + FOV + trauma shake
  let targetCamX = x + 0.12 * vx
  let targetCamZ = z + 0.12 * vz
  if (selfDead && spectateId) {
    const spec = charMap.get(spectateId)
    if (spec && !spec.isDead) {
      targetCamX = spec.x
      targetCamZ = spec.z
    }
  }
  camX = damp(camX, targetCamX, 7.5, dt)
  camZ = damp(camZ, targetCamZ, 7.5, dt)

  fovOffset = damp(fovOffset, fovTarget, 10, dt)
  if (Math.abs(camera.fov - (baseFov + fovOffset)) > 0.05) {
    camera.fov = baseFov + fovOffset
    camera.updateProjectionMatrix()
  }

  let sx = 0
  let sy = 0
  if (shakeTrauma > 0) {
    shakeTrauma = Math.max(0, shakeTrauma - dt * 1.35)
    shakeTime += dt * 42
    const mag = shakeTrauma * shakeTrauma * shakeAmp
    sx = Math.sin(shakeTime * 1.7) * mag
    sy = Math.cos(shakeTime * 2.3) * mag
  }

  const u = clamp(camTilt, 0, 1)
  const pitch = 0.62 + (0.95 - 0.62) * u
  const dist = distance * (0.65 + 0.35 * u)
  pivot.set(camX + sx, 1.1, camZ)
  camera.position.set(
    camX + sx,
    1.1 + dist * sin(pitch) + sy,
    camZ + dist * cos(pitch),
  )
  camera.lookAt(pivot)
  renderer.render(scene, camera)
}

function loop(now) {
  if (!running) return
  const dt = Math.max(0, Math.min(0.06, (now - prev) * 0.001))
  prev = now
  if (!document.hidden && !sdk.suspended) {
    frame(dt)
  }
  loopId = requestAnimationFrame(loop)
}

function resetWorld() {
  owners.fill(0)
  greenKeys.clear()
  for (const b of activeBombs) scene.remove(b.container)
  activeBombs.length = 0
  for (const id of [...charMap.keys()]) removeChar(id)
  if (grid) grid.resetAll()
  ui.reset()
  x = z = vx = vz = camX = camZ = 0
  selfDead = false
  selfLives = 3
  leaderId = 0
  spectateId = 0
  hero.body.visible = true
  shadow.visible = true
  crown.visible = false
  jump.reset()
}

export function refreshSound() {
  audio.restorePreference()
}

export function confirmExit() {
  canvas.dispatchEvent(new Event('suspendinput'))
  pausedModal = true
}

export function reconnect() {
  pausedModal = false
  if (running) reconnectLake()
}

export function setPlaying(active, { silentConnect = false } = {}) {
  pausedModal = false
  canvas.dispatchEvent(new Event('suspendinput'))
  audio.restorePreference()
  sdk.pause(!active)
  if (!active) audio.stopAll()
  ui.setVisible(active)

  if (running === active) return Promise.resolve(true)
  if (active) input.configure('jump')
  running = active
  if (!active) {
    disconnectLake()
    localSim = null
    onlineMode = false
    kwInitReceived = false
    cancelAnimationFrame(loopId)
    resetWorld()
    return Promise.resolve(true)
  }

  resetWorld()
  resize()
  const ready = ensureModels().then(() =>
    Promise.race([
      connectLake(
        {
          ready() {
            onlineMode = true
          },
          enter(id, name) {
            registerChar({ id, name })
          },
          leave(id) {
            removeChar(id)
          },
          pose(id, state) {
            const ent = charMap.get(id)
            if (!ent) return
            ent.tx = state.x
            ent.tz = state.z
            ent.tyaw = state.yaw
            ent.speed = state.speed
            const [gx, gz] = worldToCell(state.x, state.z)
            ent.gx = gx
            ent.gz = gz
            ent.airborne = (state.height ?? 0) > 0.1
            if (localSim) {
              ent.x = state.x
              ent.z = state.z
              ent.yaw = state.yaw
            }
          },
          speech(id, text) {
            const ent = charMap.get(id)
            if (ent?.labelEl) pushSpeechBubble(ent.labelEl, text)
          },
          binary: handleKwBinary,
          kw: handleKwMessage,
          clear() {},
        },
        { silent: silentConnect, game: 'keywar' },
      ),
      new Promise((r) => setTimeout(() => r(false), 1800)),
    ]).then(async (ok) => {
      if (ok && running) {
        // Wait briefly for server's kw_init; if server lacks keywar support, run local bots
        setTimeout(async () => {
          if (running && !kwInitReceived && !localSim) {
            onlineMode = false
            await startLocalFallback()
          }
        }, 1000)
      } else if (!ok && running && !onlineMode) {
        await startLocalFallback()
      }
      return true
    }),
  )

  prev = performance.now()
  ready.then(() => {
    if (running) loopId = requestAnimationFrame(loop)
  })
  return ready
}

sdk.pause(true)
