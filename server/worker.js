import http from 'node:http'
import { WebSocketServer } from 'ws'
import {
  signVerified,
  validateChat,
  validateNickname,
  verifyToken,
} from './moderation.js'
import { createAuthHandler, resolveSessionToken } from './auth.js'
import { ensureDb } from './db.js'
import { createKeywarRoom } from './keywar-room.js'

const PORT = parseInt(process.env.PORT || '4300', 10)
const HOST = process.env.HOST || '127.0.0.1'
const BOPIKO_ENV = process.env.BOPIKO_ENV || 'test'
const BUILD_ID = process.env.BUILD_ID || 'dev'
let currentBuild = process.env.CURRENT_BUILD || BUILD_ID

const ROOM_CAPACITY = 20
const TICK_MS = Math.round(1000 / 20)
const MSG_POSE = 2
const MSG_PEERS_POSE = 3
const POSE_BYTES = 13

const ALLOWED_OUTFIT_SLOTS = [
  'skin',
  'hairColor',
  'eyeColor',
  'beardColor',
  'eyeStyle',
  'brows',
  'mark',
  'moustache',
  'beard',
  'hair',
  'shirt',
  'pants',
  'hat',
  'eyes',
  'neck',
  'ears',
  'audio',
  'bag',
  'treat',
  'wrap',
  'pet',
  'wireTone',
  'squareTone',
  'wingTone',
]

function sanitizeOutfit(raw) {
  const out = {
    skin: 'ffdabf',
    hairColor: '714533',
    hair: 'wave',
    shirt: 'sky',
    pants: 'denim',
    hat: null,
    onNeck: raw?.onNeck === true,
  }
  if (!raw || typeof raw !== 'object') return out
  for (const key of ALLOWED_OUTFIT_SLOTS) {
    const val = raw[key]
    if (val === null) {
      out[key] = null
    } else if (typeof val === 'string' && /^[a-zA-Z0-9]{1,24}$/.test(val)) {
      out[key] = val
    }
  }
  return out
}

function decodePoseRaw(raw) {
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength)
  return {
    x: view.getInt16(0, true) / 100,
    y: view.getInt16(2, true) / 100,
    z: view.getInt16(4, true) / 100,
    yaw: view.getInt16(6, true) / 10000,
    speed: raw[8] / 255,
    swim: raw[9] / 255,
    height: raw[10] / 100,
    velocity: (raw[11] - 128) / 16,
    compression: raw[12] / 255,
  }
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

// Rooms: roomId -> Map<playerId, player>
const rooms = new Map()
const roomGames = new Map()
const keywarRooms = new Map()
let nextPlayerId = 1
let nextRoomSeq = 1
const nameRateByIp = new Map()

function totalOnline() {
  let n = 0
  for (const room of rooms.values()) n += room.size
  return n
}

function getOrCreateKeywarRoom(roomId, players) {
  let kw = keywarRooms.get(roomId)
  if (kw) return kw
  kw = createKeywarRoom(roomId, {
    broadcastBinary(packet, excludeId = 0) {
      for (const peer of players.values()) {
        if (peer.id !== excludeId && peer.ws.readyState === 1) {
          peer.ws.send(packet, { binary: true })
        }
      }
    },
    broadcastJson(payload, excludeId = 0) {
      broadcastRoomJson(players, payload, excludeId)
    },
    sendBinaryTo(targetId, packet) {
      const peer = players.get(targetId)
      if (peer && peer.ws.readyState === 1) {
        peer.ws.send(packet, { binary: true })
      }
    },
    sendJsonTo(targetId, payload) {
      const peer = players.get(targetId)
      if (peer) sendJson(peer.ws, payload)
    },
  })
  keywarRooms.set(roomId, kw)
  return kw
}

function pickRoom(requestedRoom, game = 'lake') {
  if (
    typeof requestedRoom === 'string' &&
    /^[a-zA-Z0-9_-]{1,24}$/.test(requestedRoom)
  ) {
    const existing = rooms.get(requestedRoom)
    if (
      existing &&
      existing.size < ROOM_CAPACITY &&
      (roomGames.get(requestedRoom) || 'lake') === game
    ) {
      return { roomId: requestedRoom, players: existing }
    }
    if (!existing) {
      const players = new Map()
      rooms.set(requestedRoom, players)
      roomGames.set(requestedRoom, game)
      return { roomId: requestedRoom, players }
    }
  }
  for (const [roomId, players] of rooms.entries()) {
    if (
      players.size < ROOM_CAPACITY &&
      (roomGames.get(roomId) || 'lake') === game
    ) {
      return { roomId, players }
    }
  }
  const prefix = game === 'keywar' ? `${BOPIKO_ENV}-kw` : BOPIKO_ENV
  const roomId = `${prefix}-${nextRoomSeq++}`
  const players = new Map()
  rooms.set(roomId, players)
  roomGames.set(roomId, game)
  return { roomId, players }
}

function sendJson(ws, payload) {
  if (ws.readyState === 1) ws.send(JSON.stringify(payload))
}

function broadcastRoomJson(players, payload, excludeId = 0) {
  const text = JSON.stringify(payload)
  for (const peer of players.values()) {
    if (peer.id !== excludeId && peer.ws.readyState === 1) {
      peer.ws.send(text)
    }
  }
}

function broadcastAllRelease(build) {
  const text = JSON.stringify({ type: 'release', build })
  for (const players of rooms.values()) {
    for (const peer of players.values()) {
      if (peer.ws.readyState === 1) peer.ws.send(text)
    }
  }
}

function readBody(req, limit = 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('too_large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function checkIpRate(ip) {
  const now = Date.now()
  const list = (nameRateByIp.get(ip) || []).filter((ts) => now - ts < 60000)
  if (list.length >= 20) {
    nameRateByIp.set(ip, list)
    return false
  }
  list.push(now)
  nameRateByIp.set(ip, list)
  return true
}

const handleAuth = createAuthHandler({ env: BOPIKO_ENV, readBody })
ensureDb().catch(() => {})

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`)
  const pathname = url.pathname

  if (await handleAuth(req, res, pathname)) return

  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET' && pathname === '/health') {
    res.writeHead(200)
    res.end(
      JSON.stringify({
        ok: true,
        env: BOPIKO_ENV,
        build: BUILD_ID,
        currentBuild,
        online: totalOnline(),
        rooms: rooms.size,
      }),
    )
    return
  }

  if (req.method === 'GET' && pathname === '/status') {
    res.writeHead(200)
    res.end(
      JSON.stringify({
        env: BOPIKO_ENV,
        build: currentBuild,
        online: totalOnline(),
        rooms: rooms.size,
      }),
    )
    return
  }

  if (req.method === 'POST' && pathname === '/name') {
    const ip =
      String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
        .split(',')[0]
        .trim() || 'unknown'
    if (!checkIpRate(ip)) {
      res.writeHead(429)
      res.end(JSON.stringify({ error: 'slow' }))
      return
    }
    try {
      const body = await readBody(req, 512)
      const result = validateNickname(body)
      if (result.value && result.verified) {
        result.token = signVerified(result.value)
      }
      res.writeHead(result.value ? 200 : 400)
      res.end(JSON.stringify(result))
    } catch {
      res.writeHead(400)
      res.end(JSON.stringify({ error: 'length' }))
    }
    return
  }

  if (req.method === 'POST' && pathname === '/internal/notify-update') {
    try {
      const body = await readBody(req, 1024)
      const data = JSON.parse(body || '{}')
      if (typeof data.build === 'string' && data.build) {
        currentBuild = data.build
        broadcastAllRelease(currentBuild)
      }
      res.writeHead(200)
      res.end(JSON.stringify({ ok: true, notified: totalOnline(), currentBuild }))
    } catch {
      res.writeHead(400)
      res.end(JSON.stringify({ error: 'bad_request' }))
    }
    return
  }

  res.writeHead(404)
  res.end(JSON.stringify({ error: 'not_found' }))
})

const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 })
const activeAccountSockets = new Map()

server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`)
  if (url.pathname !== '/ws' && url.pathname !== '/') {
    socket.destroy()
    return
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit('connection', ws, req)
  })
})

wss.on('connection', (ws) => {
  ws.isAlive = true
  ws.on('pong', () => {
    ws.isAlive = true
  })

  let player = null
  let joining = false
  let roomId = null
  let roomPlayers = null
  let kwRoom = null

  const helloTimeout = setTimeout(() => {
    if (!player && ws.readyState === 1) ws.close(4001, 'hello_timeout')
  }, 10000)

  ws.on('message', async (data, isBinary) => {
    ws.isAlive = true
    if (isBinary) {
      if (!player) return
      const buf = Buffer.isBuffer(data) ? data : Buffer.from(data)
      if (buf.length === POSE_BYTES + 1 && buf[0] === MSG_POSE) {
        player.rawPose = new Uint8Array(
          buf.buffer.slice(buf.byteOffset + 1, buf.byteOffset + 1 + POSE_BYTES),
        )
        player.dirty = true
        if (kwRoom) kwRoom.onPose(player.id, decodePoseRaw(player.rawPose))
      }
      return
    }

    let msg
    try {
      msg = JSON.parse(data.toString('utf8'))
    } catch {
      return
    }
    if (!msg || typeof msg !== 'object') return

    if (msg.type === 'ping') {
      sendJson(ws, { type: 'pong', t: msg.t })
      return
    }

    if (!player) {
      if (msg.type !== 'hello' || joining) return
      joining = true
      clearTimeout(helloTimeout)
      const accountId =
        typeof msg.auth === 'string' && msg.auth
          ? await resolveSessionToken(msg.auth)
          : null
      if (ws.readyState !== 1 || player) return
      if (accountId) {
        const prevWs = activeAccountSockets.get(accountId)
        if (prevWs && prevWs !== ws && prevWs.readyState === 1) {
          try {
            prevWs.close(4009, 'session_replaced')
          } catch {
            // Ignore close errors on stale socket.
          }
        }
        activeAccountSockets.set(accountId, ws)
      }
      const id = nextPlayerId++
      if (nextPlayerId > 65000) nextPlayerId = 1
      const validName = validateNickname(msg.name)
      const tokenOk =
        typeof msg.name === 'string' &&
        verifyToken(msg.name.trim(), msg.token)
      const verified = !!(validName.verified || tokenOk)
      const name = validName.value
        ? validName.value
        : tokenOk
          ? msg.name.trim()
          : `Player_${String(id % 100).padStart(2, '0')}`
      const outfit = sanitizeOutfit(msg.outfit)
      const game = msg.game === 'keywar' ? 'keywar' : 'lake'
      const assigned = pickRoom(msg.room, game)
      roomId = assigned.roomId
      roomPlayers = assigned.players
      if (game === 'keywar') {
        kwRoom = getOrCreateKeywarRoom(roomId, roomPlayers)
      }
      player = {
        id,
        accountId,
        ws,
        name,
        verified,
        outfit,
        rawPose: null,
        dirty: false,
        chatTimes: [],
      }

      const peers = []
      for (const peer of roomPlayers.values()) {
        peers.push({
          id: peer.id,
          name: peer.name,
          verified: !!peer.verified,
          outfit: peer.outfit,
          state: peer.rawPose ? decodePoseRaw(peer.rawPose) : null,
        })
      }

      roomPlayers.set(id, player)
      sendJson(ws, {
        type: 'welcome',
        id,
        room: roomId,
        build: BUILD_ID,
        currentBuild,
        name,
        verified,
        peers,
      })
      broadcastRoomJson(
        roomPlayers,
        { type: 'enter', id, name, verified, outfit },
        id,
      )
      if (kwRoom) kwRoom.addPlayer(id, name)
      return
    }

    if (msg.type === 'outfit') {
      player.outfit = sanitizeOutfit(msg.outfit)
      broadcastRoomJson(
        roomPlayers,
        { type: 'outfit', id: player.id, outfit: player.outfit },
        player.id,
      )
      return
    }

    if (msg.type === 'name') {
      const checked = validateNickname(msg.name)
      const tokenOk =
        typeof msg.name === 'string' &&
        verifyToken(msg.name.trim(), msg.token)
      if (!checked.value && !tokenOk) return
      player.name = checked.value || msg.name.trim()
      player.verified = !!(checked.verified || tokenOk)
      broadcastRoomJson(
        roomPlayers,
        {
          type: 'name',
          id: player.id,
          name: player.name,
          verified: player.verified,
        },
        player.id,
      )
      return
    }

    if (msg.type === 'chat') {
      const now = Date.now()
      player.chatTimes = player.chatTimes.filter((ts) => now - ts < 8000)
      if (player.chatTimes.length >= 5) {
        sendJson(ws, { type: 'chat_error', error: 'slow' })
        return
      }
      const checked = validateChat(msg.text)
      if (!checked.value) {
        sendJson(ws, { type: 'chat_error', error: checked.error })
        return
      }
      player.chatTimes.push(now)
      broadcastRoomJson(roomPlayers, {
        type: 'chat',
        id: player.id,
        name: player.name,
        verified: !!player.verified,
        text: checked.value,
      })
      return
    }

    if (kwRoom) {
      if (msg.type === 'kw_bomb') kwRoom.onBomb(player.id, msg.kind)
      else if (msg.type === 'kw_respawn') kwRoom.onRespawn(player.id)
      else if (msg.type === 'kw_revive') kwRoom.onRevive(player.id)
      else if (msg.type === 'kw_theme') kwRoom.onTheme(player.id, msg.theme)
    }
  })

  ws.on('close', () => {
    clearTimeout(helloTimeout)
    if (player?.accountId && activeAccountSockets.get(player.accountId) === ws) {
      activeAccountSockets.delete(player.accountId)
    }
    if (!player || !roomPlayers) return
    if (kwRoom) kwRoom.removePlayer(player.id)
    roomPlayers.delete(player.id)
    if (roomPlayers.size === 0) {
      rooms.delete(roomId)
      roomGames.delete(roomId)
      keywarRooms.delete(roomId)
    } else {
      broadcastRoomJson(roomPlayers, { type: 'leave', id: player.id })
    }
  })
})

// 20 Hz binary pose broadcast loop + keywar room simulation
const poseTick = setInterval(() => {
  const now = Date.now()
  for (const kw of keywarRooms.values()) {
    kw.tick(TICK_MS / 1000, now)
  }
  for (const players of rooms.values()) {
    if (players.size < 2) {
      for (const peer of players.values()) peer.dirty = false
      continue
    }
    const dirty = []
    for (const peer of players.values()) {
      if (peer.dirty && peer.rawPose) {
        dirty.push({ id: peer.id, raw: peer.rawPose })
        peer.dirty = false
      }
    }
    if (!dirty.length) continue
    const packet = encodePeersPose(dirty)
    for (const peer of players.values()) {
      if (peer.ws.readyState === 1 && peer.ws.bufferedAmount < 4096) {
        peer.ws.send(packet, { binary: true })
      }
    }
  }
}, TICK_MS)

// Heartbeat to reap dead TCP sockets cleanly
const pingTick = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate()
      continue
    }
    ws.isAlive = false
    ws.ping()
  }
}, 25000)

// Periodic cleanup of stale IP rate limits
const rateTick = setInterval(() => {
  const now = Date.now()
  for (const [ip, list] of nameRateByIp.entries()) {
    const fresh = list.filter((ts) => now - ts < 60000)
    if (fresh.length) nameRateByIp.set(ip, fresh)
    else nameRateByIp.delete(ip)
  }
}, 60000)

function shutdown() {
  clearInterval(poseTick)
  clearInterval(pingTick)
  clearInterval(rateTick)
  wss.close()
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 2000).unref()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

server.listen(PORT, HOST, () => {
  console.log(
    `[Worker:${BOPIKO_ENV}:${BUILD_ID}] Listening on ${HOST}:${PORT}`,
  )
})
