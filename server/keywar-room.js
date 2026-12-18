const POSE_BYTES = 13
const MSG_PEERS_POSE = 3
const MSG_KW_SNAPSHOT = 4
const MSG_KW_DIFF = 5

const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)))
const clampInt16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v)))

function writePose(bytes, view, offset, x, y, z, yaw, speed, swim, flight) {
  view.setInt16(offset, clampInt16(x * 100), true)
  view.setInt16(offset + 2, clampInt16(y * 100), true)
  view.setInt16(offset + 4, clampInt16(z * 100), true)
  view.setInt16(
    offset + 6,
    clampInt16(Math.atan2(Math.sin(yaw), Math.cos(yaw)) * 10000),
    true,
  )
  bytes[offset + 8] = clampByte(speed * 255)
  bytes[offset + 9] = clampByte(swim * 255)
  bytes[offset + 10] = clampByte((flight?.height ?? 0) * 100)
  bytes[offset + 11] = clampByte(128 + (flight?.velocity ?? 0) * 16)
  bytes[offset + 12] = clampByte((flight?.compression ?? 0) * 255)
}

function encodePeersPose(entries) {
  const count = Math.min(255, entries.length)
  const bytes = new Uint8Array(2 + count * (2 + POSE_BYTES))
  const view = new DataView(bytes.buffer)
  bytes[0] = MSG_PEERS_POSE
  bytes[1] = count
  let offset = 2
  for (let i = 0; i < count; i++) {
    const { id, raw } = entries[i]
    view.setUint16(offset, id & 0xffff, true)
    bytes.set(raw, offset + 2)
    offset += 2 + POSE_BYTES
  }
  return bytes
}

function encodeKwSnapshot(owners, gridSize) {
  const runs = []
  let i = 0
  const n = owners.length
  while (i < n) {
    const val = owners[i]
    let run = 1
    while (i + run < n && owners[i + run] === val && run < 65535) run++
    runs.push(run, val)
    i += run
  }
  const bytes = new Uint8Array(2 + runs.length * 2)
  const view = new DataView(bytes.buffer)
  bytes[0] = MSG_KW_SNAPSHOT
  bytes[1] = gridSize & 0xff
  let offset = 2
  for (let k = 0; k < runs.length; k++) {
    view.setUint16(offset, runs[k], true)
    offset += 2
  }
  return bytes
}

function encodeKwDiff(cells, flags = 0, ox = 0, oz = 0) {
  const count = Math.min(65535, cells.length)
  const bytes = new Uint8Array(6 + count * 4)
  const view = new DataView(bytes.buffer)
  bytes[0] = MSG_KW_DIFF
  bytes[1] = flags & 0xff
  bytes[2] = ox & 0xff
  bytes[3] = oz & 0xff
  view.setUint16(4, count, true)
  let offset = 6
  for (let i = 0; i < count; i++) {
    const [gx, gz, ownerId] = cells[i]
    bytes[offset] = gx & 0xff
    bytes[offset + 1] = gz & 0xff
    view.setUint16(offset + 2, ownerId & 0xffff, true)
    offset += 4
  }
  return bytes
}

export const KW_GRID_SIZE = 125
export const KW_SPACING = 1.7
export const KW_TOTAL_CELLS = KW_GRID_SIZE * KW_GRID_SIZE

const BOT_ID_BASE = 50001
const TARGET_ENTITIES = 8
const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

const BOT_NAMES = [
  'Edge Lord',
  'Aggro Raider',
  'Greedy Expander',
  'Hunter-Killer',
  'Tactical Master',
  'Berserker',
  'Cautious Turtle',
  'Opportunist',
]

export function worldToCell(x, z) {
  const half = ((KW_GRID_SIZE - 1) * KW_SPACING) / 2
  const gx = Math.max(
    0,
    Math.min(KW_GRID_SIZE - 1, Math.round((x + half) / KW_SPACING)),
  )
  const gz = Math.max(
    0,
    Math.min(KW_GRID_SIZE - 1, Math.round((z + half) / KW_SPACING)),
  )
  return [gx, gz]
}

export function cellToWorld(gx, gz) {
  const half = ((KW_GRID_SIZE - 1) * KW_SPACING) / 2
  return [gx * KW_SPACING - half, gz * KW_SPACING - half]
}

export function createKeywarRoom(
  roomId,
  { broadcastBinary, broadcastJson, sendBinaryTo, sendJsonTo },
) {
  const owners = new Uint16Array(KW_TOTAL_CELLS)
  const territoryCounts = new Map() // charId -> count
  const trailMap = new Map() // cellIdx -> charId
  const chars = new Map() // charId -> charState
  const bombs = []
  let nextBotSeq = 0
  let nextBombId = 1
  let lastScoreBroadcast = 0

  const idxOf = (gx, gz) => gx * KW_GRID_SIZE + gz
  const coordsOf = (idx) => [(idx / KW_GRID_SIZE) | 0, idx % KW_GRID_SIZE]

  function pickColorIdx() {
    const used = new Set()
    for (const c of chars.values()) used.add(c.colorIdx)
    for (let i = 0; i < 10; i++) {
      if (!used.has(i)) return i
    }
    return chars.size % 10
  }

  function getRandomSpawnCell() {
    for (let attempt = 0; attempt < 100; attempt++) {
      const gx = 5 + ((Math.random() * (KW_GRID_SIZE - 11)) | 0)
      const gz = 5 + ((Math.random() * (KW_GRID_SIZE - 11)) | 0)
      let bad = false
      for (const other of chars.values()) {
        if (!other.isDead) {
          const d = Math.hypot(gx - other.gx, gz - other.gz)
          if (d < 16) {
            bad = true
            break
          }
        }
      }
      if (bad) continue
      for (let dx = -2; dx <= 2 && !bad; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) + Math.abs(dz) <= 2) {
            if (owners[idxOf(gx + dx, gz + dz)] !== 0) {
              bad = true
              break
            }
          }
        }
      }
      if (!bad) return [gx, gz]
    }
    return [
      5 + ((Math.random() * (KW_GRID_SIZE - 11)) | 0),
      5 + ((Math.random() * (KW_GRID_SIZE - 11)) | 0),
    ]
  }

  function setOwner(idx, newOwner, changedCells = null) {
    const oldOwner = owners[idx]
    if (oldOwner === newOwner) return false
    if (oldOwner !== 0) {
      const prev = territoryCounts.get(oldOwner) || 0
      if (prev <= 1) territoryCounts.delete(oldOwner)
      else territoryCounts.set(oldOwner, prev - 1)
    }
    owners[idx] = newOwner
    if (newOwner !== 0) {
      territoryCounts.set(newOwner, (territoryCounts.get(newOwner) || 0) + 1)
    }
    if (changedCells) {
      const [gx, gz] = coordsOf(idx)
      changedCells.push([gx, gz, newOwner])
    }
    return true
  }

  function initStarTerritory(char, gx, gz) {
    const changed = []
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= 2) {
          const cx = gx + dx
          const cz = gz + dz
          if (cx >= 0 && cx < KW_GRID_SIZE && cz >= 0 && cz < KW_GRID_SIZE) {
            const cIdx = idxOf(cx, cz)
            if (trailMap.has(cIdx)) {
              const victimId = trailMap.get(cIdx)
              trailMap.delete(cIdx)
              const victim = chars.get(victimId)
              if (victim) {
                const pos = victim.trail.indexOf(cIdx)
                if (pos !== -1) victim.trail.splice(pos, 1)
              }
            }
            setOwner(cIdx, char.id, changed)
          }
        }
      }
    }
    return changed
  }

  function clearCharacterCells(char) {
    const changed = []
    for (let i = 0; i < KW_TOTAL_CELLS; i++) {
      if (owners[i] === char.id) {
        setOwner(i, 0, changed)
      }
    }
    for (const cIdx of char.trail) {
      if (trailMap.get(cIdx) === char.id) trailMap.delete(cIdx)
      const [gx, gz] = coordsOf(cIdx)
      changed.push([gx, gz, owners[cIdx]])
    }
    char.trail.length = 0
    return changed
  }

  function killCharacter(victim, killer = null) {
    if (!victim || victim.isDead) return
    victim.isDead = true
    const saved = []
    for (let i = 0; i < KW_TOTAL_CELLS; i++) {
      if (owners[i] === victim.id) saved.push(i)
    }
    victim.savedCells = saved
    const keysCount = saved.length
    const changed = clearCharacterCells(victim)
    if (changed.length) {
      broadcastBinary(encodeKwDiff(changed, 0, victim.gx, victim.gz))
    }
    broadcastJson({
      type: 'kw_kill',
      victimId: victim.id,
      killerId: killer ? killer.id : 0,
      keysCount,
    })
    if (victim.isBot) {
      victim.respawnAt = Date.now() + 3000
    }
  }

  function captureTerritory(char, ox, oz) {
    const trail = char.trail
    if (!trail.length) return 0
    const trailSet = new Set(trail)
    for (const cIdx of trail) {
      if (trailMap.get(cIdx) === char.id) trailMap.delete(cIdx)
    }
    char.trail = []

    const explored = new Uint8Array(KW_TOTAL_CELLS)
    const enclosed = []

    for (const tIdx of trailSet) {
      const [tx, tz] = coordsOf(tIdx)
      for (const [dx, dz] of DIRS) {
        const sx = tx + dx
        const sz = tz + dz
        if (sx < 0 || sx >= KW_GRID_SIZE || sz < 0 || sz >= KW_GRID_SIZE) continue
        const sIdx = idxOf(sx, sz)
        if (trailSet.has(sIdx) || owners[sIdx] === char.id || explored[sIdx])
          continue

        const region = [sIdx]
        explored[sIdx] = 1
        let touchesEdge =
          sx === 0 ||
          sx === KW_GRID_SIZE - 1 ||
          sz === 0 ||
          sz === KW_GRID_SIZE - 1
        let ri = 0
        while (ri < region.length && !touchesEdge) {
          const curr = region[ri++]
          const [cx, cz] = coordsOf(curr)
          for (const [dx2, dz2] of DIRS) {
            const nx = cx + dx2
            const nz = cz + dz2
            if (nx < 0 || nx >= KW_GRID_SIZE || nz < 0 || nz >= KW_GRID_SIZE) {
              touchesEdge = true
              break
            }
            const nIdx = idxOf(nx, nz)
            if (trailSet.has(nIdx) || owners[nIdx] === char.id || explored[nIdx])
              continue
            explored[nIdx] = 1
            region.push(nIdx)
            if (
              nx === 0 ||
              nx === KW_GRID_SIZE - 1 ||
              nz === 0 ||
              nz === KW_GRID_SIZE - 1
            ) {
              touchesEdge = true
              break
            }
          }
        }
        if (!touchesEdge) {
          for (let i = 0; i < region.length; i++) enclosed.push(region[i])
        }
      }
    }

    const changed = []
    let newCells = 0
    for (const cIdx of trailSet) {
      if (owners[cIdx] !== char.id) newCells++
      setOwner(cIdx, char.id, changed)
    }
    for (const cIdx of enclosed) {
      if (owners[cIdx] !== char.id) newCells++
      setOwner(cIdx, char.id, changed)
    }

    if (changed.length) {
      // Chunk large diffs into <= 4000 cells per packet
      for (let i = 0; i < changed.length; i += 4000) {
        broadcastBinary(
          encodeKwDiff(changed.slice(i, i + 4000), 1, ox, oz),
        )
      }
    }

    // Check if any character lost all territory or got disconnected
    for (const other of chars.values()) {
      if (!other.isDead && other.id !== char.id) {
        if ((territoryCounts.get(other.id) || 0) === 0) {
          killCharacter(other, char)
        }
      }
    }
    checkDisconnected(char)
    return newCells
  }

  function checkDisconnected(causeChar = null) {
    for (const c of chars.values()) {
      if (c.isDead) continue
      const curIdx = idxOf(c.gx, c.gz)
      if (!c.trail.length) {
        if (owners[curIdx] !== c.id) {
          killCharacter(c, causeChar)
        }
        continue
      }
      if ((territoryCounts.get(c.id) || 0) === 0) {
        killCharacter(c, causeChar)
        continue
      }
      const first = c.trail[0]
      if (owners[first] === c.id) continue
      const [fx, fz] = coordsOf(first)
      let connected = false
      for (const [dx, dz] of DIRS) {
        const nx = fx + dx
        const nz = fz + dz
        if (nx >= 0 && nx < KW_GRID_SIZE && nz >= 0 && nz < KW_GRID_SIZE) {
          if (owners[idxOf(nx, nz)] === c.id) {
            connected = true
            break
          }
        }
      }
      if (!connected) {
        killCharacter(c, causeChar)
      }
    }
  }

  function stepCharacterCell(char, gx, gz) {
    if (char.isDead) return
    const cell = idxOf(gx, gz)
    if (cell === char.lastCell) return
    char.gx = gx
    char.gz = gz
    char.lastCell = cell

    // Check if stepping on another character's trail
    if (trailMap.has(cell)) {
      const victimId = trailMap.get(cell)
      if (victimId !== char.id) {
        const victim = chars.get(victimId)
        if (victim && !victim.isDead) {
          killCharacter(victim, char)
        }
      }
    }

    if (owners[cell] === char.id) {
      if (char.trail.length > 0) {
        const gained = captureTerritory(char, gx, gz)
        if (!char.isBot && gained > 0) {
          sendJsonTo(char.id, { type: 'kw_money', add: gained * 4 })
        }
      }
    } else {
      if (!trailMap.has(cell) || trailMap.get(cell) !== char.id) {
        char.trail.push(cell)
        trailMap.set(cell, char.id)
        broadcastBinary(encodeKwDiff([[gx, gz, char.id]], 2, gx, gz))
      }
    }
  }

  function spawnBot() {
    const id = BOT_ID_BASE + nextBotSeq++
    if (nextBotSeq > 14000) nextBotSeq = 0
    const [gx, gz] = getRandomSpawnCell()
    const [wx, wz] = cellToWorld(gx, gz)
    const bot = {
      id,
      isBot: true,
      name: BOT_NAMES[id % BOT_NAMES.length],
      colorIdx: pickColorIdx(),
      theme: 'Default',
      isDead: false,
      gx,
      gz,
      x: wx,
      z: wz,
      yaw: Math.random() * Math.PI * 2,
      speed: 0,
      lastCell: idxOf(gx, gz),
      trail: [],
      savedCells: [],
      dirAngle: Math.random() * Math.PI * 2,
      turnTimer: 0,
      returning: false,
      respawnAt: 0,
    }
    chars.set(id, bot)
    const changed = initStarTerritory(bot, gx, gz)
    if (changed.length) {
      broadcastBinary(encodeKwDiff(changed, 1, gx, gz))
    }
    broadcastJson({
      type: 'kw_spawn',
      id: bot.id,
      isBot: true,
      name: bot.name,
      colorIdx: bot.colorIdx,
      theme: bot.theme,
      gx,
      gz,
      x: wx,
      z: wz,
    })
  }

  function ensureBots() {
    let total = chars.size
    while (total < TARGET_ENTITIES) {
      spawnBot()
      total++
    }
  }

  function addPlayer(id, name) {
    const [gx, gz] = getRandomSpawnCell()
    const [wx, wz] = cellToWorld(gx, gz)
    const player = {
      id,
      isBot: false,
      name,
      colorIdx: pickColorIdx(),
      theme: 'Default',
      isDead: false,
      gx,
      gz,
      x: wx,
      z: wz,
      yaw: -0.47,
      speed: 0,
      lastCell: idxOf(gx, gz),
      trail: [],
      savedCells: [],
      lastBombAt: 0,
    }
    chars.set(id, player)
    ensureBots()
    const changed = initStarTerritory(player, gx, gz)
    if (changed.length) {
      broadcastBinary(encodeKwDiff(changed, 1, gx, gz), id)
    }

    // Send full RLE snapshot + init state to the joining player
    sendBinaryTo(id, encodeKwSnapshot(owners, KW_GRID_SIZE))
    const charList = []
    for (const c of chars.values()) {
      charList.push({
        id: c.id,
        isBot: c.isBot,
        name: c.name,
        colorIdx: c.colorIdx,
        theme: c.theme,
        isDead: c.isDead,
        gx: c.gx,
        gz: c.gz,
        x: c.x,
        z: c.z,
        trail: c.trail.map(coordsOf),
      })
    }
    sendJsonTo(id, {
      type: 'kw_init',
      gridSize: KW_GRID_SIZE,
      spacing: KW_SPACING,
      self: { id, gx, gz, x: wx, z: wz, colorIdx: player.colorIdx },
      chars: charList,
      bombs: bombs.map((b) => ({
        id: b.id,
        ownerId: b.ownerId,
        kind: b.kind,
        gx: b.gx,
        gz: b.gz,
        colorIdx: b.colorIdx,
        remaining: Math.max(0, (b.explodeAt - Date.now()) / 1000),
      })),
    })

    broadcastJson(
      {
        type: 'kw_spawn',
        id: player.id,
        isBot: false,
        name: player.name,
        colorIdx: player.colorIdx,
        theme: player.theme,
        gx,
        gz,
        x: wx,
        z: wz,
      },
      id,
    )
  }

  function removePlayer(id) {
    const c = chars.get(id)
    if (!c) return
    const changed = clearCharacterCells(c)
    chars.delete(id)
    if (changed.length) {
      broadcastBinary(encodeKwDiff(changed, 0, c.gx, c.gz))
    }
    broadcastJson({ type: 'kw_leave', id })
  }

  function onPose(id, pose) {
    const c = chars.get(id)
    if (!c || c.isDead) return
    c.x = pose.x
    c.z = pose.z
    c.yaw = pose.yaw
    c.speed = pose.speed
    const [gx, gz] = worldToCell(pose.x, pose.z)
    stepCharacterCell(c, gx, gz)
  }

  function onBomb(id, kind) {
    const c = chars.get(id)
    if (!c || c.isDead) return
    const now = Date.now()
    if (now - (c.lastBombAt || 0) < 150) return
    c.lastBombAt = now
    const duration = kind === 'Nuke' ? 5.0 : 3.0
    const radius = kind === 'Nuke' ? 15.6 : kind === 'TNT' ? 8.0 : 4.0
    const bomb = {
      id: nextBombId++,
      ownerId: c.id,
      kind,
      gx: c.gx,
      gz: c.gz,
      colorIdx: c.colorIdx,
      radius,
      explodeAt: now + duration * 1000,
    }
    bombs.push(bomb)
    broadcastJson({
      type: 'kw_bomb',
      id: bomb.id,
      ownerId: bomb.ownerId,
      kind: bomb.kind,
      gx: bomb.gx,
      gz: bomb.gz,
      colorIdx: bomb.colorIdx,
      remaining: duration,
    })
  }

  function onRespawn(id) {
    const c = chars.get(id)
    if (!c || !c.isDead) return
    const [gx, gz] = getRandomSpawnCell()
    const [wx, wz] = cellToWorld(gx, gz)
    c.isDead = false
    c.gx = gx
    c.gz = gz
    c.x = wx
    c.z = wz
    c.lastCell = idxOf(gx, gz)
    c.trail = []
    const changed = initStarTerritory(c, gx, gz)
    if (changed.length) broadcastBinary(encodeKwDiff(changed, 1, gx, gz))
    broadcastJson({
      type: 'kw_spawn',
      id: c.id,
      isBot: false,
      name: c.name,
      colorIdx: c.colorIdx,
      theme: c.theme,
      gx,
      gz,
      x: wx,
      z: wz,
    })
  }

  function onRevive(id) {
    const c = chars.get(id)
    if (!c || !c.isDead) return
    const restore = (c.savedCells || []).filter((idx) => owners[idx] === 0)
    let gx, gz
    if (restore.length > 0) {
      ;[gx, gz] = coordsOf(restore[(Math.random() * restore.length) | 0])
    } else {
      ;[gx, gz] = getRandomSpawnCell()
    }
    const [wx, wz] = cellToWorld(gx, gz)
    c.isDead = false
    c.gx = gx
    c.gz = gz
    c.x = wx
    c.z = wz
    c.lastCell = idxOf(gx, gz)
    c.trail = []
    const changed = initStarTerritory(c, gx, gz)
    for (const rIdx of restore) {
      if (owners[rIdx] === 0) setOwner(rIdx, c.id, changed)
    }
    if (changed.length) {
      for (let i = 0; i < changed.length; i += 4000) {
        broadcastBinary(encodeKwDiff(changed.slice(i, i + 4000), 1, gx, gz))
      }
    }
    broadcastJson({
      type: 'kw_spawn',
      id: c.id,
      isBot: false,
      name: c.name,
      colorIdx: c.colorIdx,
      theme: c.theme,
      gx,
      gz,
      x: wx,
      z: wz,
    })
  }

  function onTheme(id, theme) {
    const c = chars.get(id)
    if (!c) return
    c.theme = typeof theme === 'string' ? theme.slice(0, 20) : 'Default'
    broadcastJson({ type: 'kw_theme', id, theme: c.theme })
  }

  function tick(dt, now) {
    // 1. Update bombs
    for (let i = bombs.length - 1; i >= 0; i--) {
      const b = bombs[i]
      if (now >= b.explodeAt) {
        bombs.splice(i, 1)
        const owner = chars.get(b.ownerId)
        const sid = owner && !owner.isDead ? owner.id : 0
        const radI = Math.ceil(b.radius)
        const changed = []
        let gained = 0
        for (let dx = -radI; dx <= radI; dx++) {
          for (let dz = -radI; dz <= radI; dz++) {
            const cx = b.gx + dx
            const cz = b.gz + dz
            if (cx < 0 || cx >= KW_GRID_SIZE || cz < 0 || cz >= KW_GRID_SIZE)
              continue
            if (Math.hypot(dx, dz) <= b.radius) {
              const cIdx = idxOf(cx, cz)
              if (sid !== 0 && owners[cIdx] !== sid) gained++
              if (trailMap.has(cIdx)) {
                const tOwner = chars.get(trailMap.get(cIdx))
                trailMap.delete(cIdx)
                if (tOwner) {
                  const pos = tOwner.trail.indexOf(cIdx)
                  if (pos !== -1) tOwner.trail.splice(pos, 1)
                }
              }
              setOwner(cIdx, sid, changed)
            }
          }
        }
        if (changed.length) {
          broadcastBinary(encodeKwDiff(changed, 1, b.gx, b.gz))
        }
        if (owner && !owner.isBot && !owner.isDead && gained > 0) {
          sendJsonTo(owner.id, { type: 'kw_money', add: gained * 4 })
        }
        const killRad = b.radius + 0.8
        for (const c of chars.values()) {
          if (c.isDead || c.id === b.ownerId) continue
          if (Math.hypot(c.gx - b.gx, c.gz - b.gz) <= killRad) {
            killCharacter(c, owner && !owner.isDead ? owner : null)
          }
        }
        checkDisconnected(owner && !owner.isDead ? owner : null)
      }
    }

    // 2. Update bots & broadcast bot poses
    const botPoseEntries = []
    const half = ((KW_GRID_SIZE - 1) * KW_SPACING) / 2
    for (const c of chars.values()) {
      if (!c.isBot) continue
      if (c.isDead) {
        if (c.respawnAt && now >= c.respawnAt) {
          c.isDead = false
          const [gx, gz] = getRandomSpawnCell()
          const [wx, wz] = cellToWorld(gx, gz)
          c.gx = gx
          c.gz = gz
          c.x = wx
          c.z = wz
          c.lastCell = idxOf(gx, gz)
          c.trail = []
          const changed = initStarTerritory(c, gx, gz)
          if (changed.length) broadcastBinary(encodeKwDiff(changed, 1, gx, gz))
          broadcastJson({
            type: 'kw_spawn',
            id: c.id,
            isBot: true,
            name: c.name,
            colorIdx: c.colorIdx,
            theme: c.theme,
            gx,
            gz,
            x: wx,
            z: wz,
          })
        }
        continue
      }

      // Simple smart bot steering
      c.turnTimer -= dt
      if (c.trail.length > 14) c.returning = true
      else if (c.trail.length === 0) c.returning = false

      if (c.returning) {
        // Head toward any owned cell nearby or center of own territory
        let bestX = c.gx
        let bestZ = c.gz
        let bestD = 1e9
        for (let step = 0; step < 25; step++) {
          const rx = Math.max(
            0,
            Math.min(KW_GRID_SIZE - 1, c.gx + (((Math.random() - 0.5) * 30) | 0)),
          )
          const rz = Math.max(
            0,
            Math.min(KW_GRID_SIZE - 1, c.gz + (((Math.random() - 0.5) * 30) | 0)),
          )
          if (owners[idxOf(rx, rz)] === c.id) {
            const d = (rx - c.gx) ** 2 + (rz - c.gz) ** 2
            if (d < bestD) {
              bestD = d
              bestX = rx
              bestZ = rz
            }
          }
        }
        if (bestD < 1e9) {
          const [tx, tz] = cellToWorld(bestX, bestZ)
          c.dirAngle = Math.atan2(tx - c.x, tz - c.z)
        }
      } else if (c.turnTimer <= 0) {
        c.dirAngle += (Math.random() - 0.5) * 1.4
        c.turnTimer = 0.6 + Math.random() * 1.1
      }

      const speed = 7.4
      const vx = Math.sin(c.dirAngle) * speed
      const vz = Math.cos(c.dirAngle) * speed
      c.x = Math.max(-half + 1, Math.min(half - 1, c.x + vx * dt))
      c.z = Math.max(-half + 1, Math.min(half - 1, c.z + vz * dt))
      if (Math.abs(c.x) >= half - 1.2 || Math.abs(c.z) >= half - 1.2) {
        c.dirAngle += Math.PI * 0.65
      }
      c.yaw = c.dirAngle
      c.speed = 1

      const [gx, gz] = worldToCell(c.x, c.z)
      stepCharacterCell(c, gx, gz)

      const raw = new Uint8Array(POSE_BYTES)
      const view = new DataView(raw.buffer)
      writePose(raw, view, 0, c.x, 0, c.z, c.yaw, 1, 0, null)
      botPoseEntries.push({ id: c.id, raw })
    }

    if (botPoseEntries.length) {
      broadcastBinary(encodePeersPose(botPoseEntries))
    }

    // 3. Throttled score broadcast (every 400ms)
    if (now - lastScoreBroadcast >= 400) {
      lastScoreBroadcast = now
      const scores = []
      let leaderId = 0
      let maxCount = 0
      for (const c of chars.values()) {
        const count = c.isDead ? 0 : territoryCounts.get(c.id) || 0
        scores.push([c.id, count])
        if (count > maxCount) {
          maxCount = count
          leaderId = c.id
        }
      }
      broadcastJson({ type: 'kw_scores', scores, leaderId })
    }
  }

  return {
    roomId,
    addPlayer,
    removePlayer,
    onPose,
    onBomb,
    onRespawn,
    onRevive,
    onTheme,
    tick,
    // Expose for unit tests
    _state: { owners, chars, bombs, territoryCounts },
  }
}
