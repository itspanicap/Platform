import { isCrazyGames } from './platform.js'
import { local as localStorage } from './storage.js'
import { language, number, t } from './i18n.js'
import { decodePeersPose, MSG_PEERS_POSE } from './protocol.js'
import { shop } from './wardrobe.js'

const DEFAULT_SERVER = 'https://server.meowbo.fun/bopiko-test'
export const BUILD_ID = import.meta.env.VITE_BUILD_ID || 'dev'

function resolveServerUrl() {
  try {
    const param = new URLSearchParams(location.search).get('server')
    if (!isCrazyGames() && param && /^https?:\/\//i.test(param)) return param.replace(/\/+$/, '')
  } catch {
    // Ignore non-browser environments.
  }
  const envUrl = import.meta.env.VITE_SERVER_URL
  return (envUrl || DEFAULT_SERVER).replace(/\/+$/, '')
}

export const SERVER_URL = resolveServerUrl()

function serverEndpoint(path) {
  return SERVER_URL + '/' + path.replace(/^\/+/, '')
}

function wsEndpoint(path) {
  const httpUrl = new URL(serverEndpoint(path))
  httpUrl.protocol = httpUrl.protocol === 'https:' ? 'wss:' : 'ws:'
  return httpUrl.href
}

const errorMessages = {
  length: ['Проверь длину текста', 'Check the length'],
  symbols: ['Недопустимые символы', 'Unsupported characters'],
  language: ['Недопустимая лексика', 'Offensive language'],
  contact: ['Ссылки и контакты запрещены', 'Links and contact details are blocked'],
  slow: ['Слишком часто. Подожди немного', 'Too fast. Try again shortly'],
  reserved: ['Этот ник нельзя использовать', 'This nickname cannot be used'],
  offline: ['Нет связи с сервером', 'Server unavailable'],
}

export function verifiedToken() {
  try {
    return localStorage.getItem('deck-verified') || ''
  } catch {
    return ''
  }
}

// The portal session lives in memory and may change after an SDK login.
let sessionToken = ''
export function setSessionToken(token) {
  sessionToken = token
}

export function isVerified() {
  return !!verifiedToken() && currentPlayerName() === 'Nodey'
}

export function catBadge() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('class', 'verified-cat')
  svg.setAttribute('aria-hidden', 'true')
  // 8-pointed heavily rounded star seal with cute cat ears on top and a white checkmark
  const n = 8
  const cx = 12
  const cy = 13.2
  const rOut = 9.6
  const rIn = 7.6
  const pts = []
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2
    const r = i % 2 === 0 ? rOut : rIn
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  let d = `M ${mid(pts[pts.length - 1], pts[0])[0].toFixed(2)} ${mid(pts[pts.length - 1], pts[0])[1].toFixed(2)}`
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]
    const next = pts[(i + 1) % pts.length]
    const m = mid(p, next)
    d += ` Q ${p[0].toFixed(2)} ${p[1].toFixed(2)} ${m[0].toFixed(2)} ${m[1].toFixed(2)}`
  }
  d += ' Z'
  const ears =
    '<path fill="#2ca5ff" d="M 4.4 9.8 L 3.7 3.0 Q 3.6 1.5 5.0 2.2 L 9.8 5.2 Z"/>' +
    '<path fill="#2ca5ff" d="M 19.6 9.8 L 20.3 3.0 Q 20.4 1.5 19.0 2.2 L 14.2 5.2 Z"/>'
  svg.innerHTML =
    ears +
    `<path fill="#2ca5ff" d="${d}"/>` +
    '<path fill="none" stroke="#fff" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" d="m8.7 13.5 2.2 2.2 4.5-4.7"/>'
  return svg
}

export function formatServerError(code) {
  const pair = errorMessages[code] || errorMessages.offline
  return language === 'ru' ? pair[0] : pair[1]
}

export async function validateName(raw) {
  try {
    const res = await fetch(serverEndpoint('name'), {
      method: 'POST',
      headers: { 'content-type': 'text/plain; charset=utf-8' },
      body: String(raw ?? ''),
      signal: AbortSignal.timeout(5000),
    })
    const data = await res.json()
    return data.value ? data : { error: formatServerError(data.error) }
  } catch {
    return { error: formatServerError('offline') }
  }
}

export async function fetchStatus() {
  const res = await fetch(serverEndpoint('status'), {
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) throw new Error('HTTP ' + res.status)
  return res.json()
}

export async function gameCounts() {
  const res = await fetch(serverEndpoint('games'), {
    cache: 'no-store', signal: AbortSignal.timeout(3000),
  })
  if (!res.ok) throw new Error('Games unavailable')
  return res.json()
}

export async function onlineLabels() {
  const data = await gameCounts().catch(fetchStatus)
  if (data.build && BUILD_ID !== 'dev' && data.build !== BUILD_ID) {
    showUpdateBanner()
  }
  const label = count => number(count) + ' ' + t('онлайн')
  return [label(data.lake ?? data.online ?? 0), label(data.hunt ?? 0), label(data.treats ?? 0)]
}

let socket = null
const roomNames = new Map()
export const currentRoomNames = () => [...roomNames.values()]
let selfId = 0
let intentionalClose = false
let heartbeat = null
let activeHandlers = null
let disconnectListener = null
let chatListener = null
let latestServerBuild = null

export function onDisconnect(fn) {
  disconnectListener = fn
}

export function onChatEvent(fn) {
  chatListener = fn
}

export function getSelfId() {
  return selfId
}

export function isConnected() {
  return !!(selfId && socket && socket.readyState === WebSocket.OPEN)
}

function setStatusBadge(text) {
  const session = document.querySelector('#session')
  const badge = document.querySelector('#connection')
  if (!session || !badge) return
  if (text) {
    badge.textContent = text
    badge.hidden = false
    session.hidden = false
  } else {
    badge.hidden = true
    const release = document.querySelector('#release')
    if (release?.hidden) session.hidden = true
  }
}

export function showUpdateBanner() {
  const session = document.querySelector('#session')
  const release = document.querySelector('#release')
  if (!session || !release) return
  release.querySelector('b').textContent = t('Доступно обновление')
  const btn = release.querySelector('#upgrade')
  btn.textContent = t('Обновить')
  release.hidden = false
  session.hidden = false
}

export function hideUpdateBanner() {
  const release = document.querySelector('#release')
  if (release) release.hidden = true
  const badge = document.querySelector('#connection')
  const session = document.querySelector('#session')
  if (session && badge?.hidden) session.hidden = true
}

export function refreshSessionText() {
  const release = document.querySelector('#release')
  if (release && !release.hidden) {
    release.querySelector('b').textContent = t('Доступно обновление')
    release.querySelector('#upgrade').textContent = t('Обновить')
  }
  const badge = document.querySelector('#connection')
  if (badge && !badge.hidden) {
    badge.textContent = t('Подключение…')
  }
}

export function sendPose(bytes) {
  if (!selfId || !socket || socket.readyState !== WebSocket.OPEN) return false
  if (socket.bufferedAmount >= 2048) return false
  socket.send(bytes)
  return true
}

function sendJson(payload) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return false
  socket.send(JSON.stringify(payload))
  return true
}

export function sendHunt(input) {
  if (isConnected() && socket.bufferedAmount < 4096) sendJson({ packet: input, type: 'hunt' })
}

export function sendChat(text) {
  if (!isConnected()) {
    chatListener?.({ type: 'error', error: formatServerError('offline') })
    return false
  }
  return sendJson({ type: 'chat', text })
}

export function sendOutfit(outfit) {
  if (!isConnected()) return false
  return sendJson({ type: 'outfit', outfit })
}

export function sendName(name, token = '') {
  if (!isConnected()) return false
  return sendJson({ type: 'name', name, token })
}

function requestedRoomId() {
  try {
    const r = new URLSearchParams(location.search).get('room')
    return r && /^[a-zA-Z0-9_-]{1,24}$/.test(r) ? r : ''
  } catch {
    return ''
  }
}

function setRoomUrl(roomId) {
  try {
    const url = new URL(location.href)
    url.searchParams.delete('v')
    if (roomId) url.searchParams.set('room', roomId)
    else url.searchParams.delete('room')
    history.replaceState(history.state, '', url.pathname + url.search + url.hash)
  } catch {
    // Ignore history errors.
  }
}

function currentPlayerName() {
  return (
    document.querySelector('#nick span')?.textContent?.trim() ||
    localStorage.getItem('deck-name') ||
    'Player_01'
  )
}

function clearRuntime() {
  roomNames.clear()
  clearInterval(heartbeat)
  heartbeat = null
  selfId = 0
  activeHandlers?.clear()
}

export function connectLake(handlers, { silent = false } = {}) {
  if (handlers) activeHandlers = handlers
  disconnectLake(false)
  intentionalClose = false
  if (!silent) setStatusBadge(t('Подключение…'))

  return new Promise((resolve) => {
    let settled = false, connectTimer
    const finish = (ok) => {
      if (settled) return
      settled = true
      clearTimeout(connectTimer)
      resolve(ok)
    }

    const url = new URL(wsEndpoint('ws'))
    url.searchParams.set('build', BUILD_ID)

    let ws
    try {
      ws = new WebSocket(url.href)
    } catch {
      setStatusBadge('')
      finish(false)
      disconnectListener?.()
      return
    }
    ws.binaryType = 'arraybuffer'
    socket = ws

    connectTimer = setTimeout(() => {
      if (!settled && socket === ws) {
        try {
          ws.close()
        } catch {
          // Ignore close errors.
        }
      }
    }, 8000)

    ws.onopen = () => {
      if (socket !== ws) return
      sendJson({
        type: 'hello',
        game: handlers.game || (handlers.hunt ? 'hunt' : 'lake'),
        name: currentPlayerName(),
        token: verifiedToken(),
        auth: sessionToken,
        room: requestedRoomId(),
        outfit: shop.outfit,
        build: BUILD_ID,
      })
      if (handlers.hunt) sendJson({ type: 'ping', t: Date.now() })
      heartbeat = setInterval(() => {
        if (socket === ws && ws.readyState === WebSocket.OPEN) {
          sendJson({ type: 'ping', t: Date.now() })
        }
      }, 15000)
    }

    ws.onmessage = (event) => {
      if (socket !== ws) return
      if (event.data instanceof ArrayBuffer) {
        const bytes = new Uint8Array(event.data)
        if (bytes[0] === MSG_PEERS_POSE) {
          for (const { id, state } of decodePeersPose(bytes)) {
            if (id !== selfId) activeHandlers?.pose(id, state)
          }
        }
        return
      }
      let msg
      try {
        msg = JSON.parse(event.data)
      } catch {
        return
      }
      switch (msg.type) {
        case 'pong':
          activeHandlers?.latency?.(Date.now() - msg.t)
          break
        case 'hunt':
          activeHandlers?.hunt?.(msg)
          break
        case 'welcome':
          roomNames.clear()
          roomNames.set(msg.id,msg.name)
          for(const peer of msg.peers || []) roomNames.set(peer.id,peer.name)
          selfId = msg.id
          setStatusBadge('')
          if (msg.room && location.hash === '#play') {
            setRoomUrl(msg.room)
          }
          if (
            msg.currentBuild &&
            BUILD_ID !== 'dev' &&
            msg.currentBuild !== BUILD_ID
          ) {
            latestServerBuild = msg.currentBuild
            showUpdateBanner()
          } else if (
            latestServerBuild &&
            BUILD_ID !== 'dev' &&
            latestServerBuild !== BUILD_ID
          ) {
            showUpdateBanner()
          }
          activeHandlers?.ready(msg)
          for (const peer of msg.peers || []) {
            if (peer.id === selfId) continue
            activeHandlers?.enter(peer.id, peer.name, peer.outfit, !!peer.verified)
            if (peer.state) activeHandlers?.pose(peer.id, peer.state)
          }
          finish(true)
          break
        case 'enter':
          roomNames.set(msg.id,msg.name)
          if (msg.id !== selfId)
            activeHandlers?.enter(msg.id, msg.name, msg.outfit, !!msg.verified)
          break
        case 'leave':
          roomNames.delete(msg.id)
          activeHandlers?.leave(msg.id)
          break
        case 'outfit':
          if (msg.id !== selfId) activeHandlers?.outfit?.(msg.id, msg.outfit)
          break
        case 'name':
          roomNames.set(msg.id,msg.name)
          if (msg.id !== selfId)
            activeHandlers?.rename?.(msg.id, msg.name, !!msg.verified)
          break
        case 'chat':
          chatListener?.({
            type: 'message',
            id: msg.id,
            name: msg.name,
            verified: !!msg.verified,
            text: msg.text,
            mine: msg.id === selfId,
          })
          if (msg.id !== selfId) activeHandlers?.speech?.(msg.id, msg.text)
          break
        case 'chat_error':
          chatListener?.({
            type: 'error',
            error: formatServerError(msg.error),
          })
          break
        case 'release':
          if (msg.build && msg.build !== BUILD_ID) {
            latestServerBuild = msg.build
            showUpdateBanner()
          }
          break
      }
    }

    ws.onerror = () => {
      // Wait for onclose to handle UI state cleanly once.
    }

    ws.onclose = () => {
      if (socket !== ws) {
        finish(false)
        return
      }
      socket = null
      clearRuntime()
      setStatusBadge('')
      finish(false)
      if (!intentionalClose) {
        disconnectListener?.()
      }
    }
  })
}

export function reconnectLake() {
  if (!activeHandlers) return
  connectLake(activeHandlers)
}

export function disconnectLake(hideBanner = true) {
  intentionalClose = true
  const ws = socket
  socket = null
  clearRuntime()
  if (ws) {
    try {
      ws.close(1000, 'leave')
    } catch {
      // Ignore close errors.
    }
  }
  setStatusBadge('')
  if (hideBanner) {
    hideUpdateBanner()
    setRoomUrl('')
  }
}

// Keep remote peers in sync if outfit changes while playing.
shop.watch((look) => {
  if (isConnected()) sendOutfit(look)
})
