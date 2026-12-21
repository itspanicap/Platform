import { local as localStorage } from './storage.js'
import { platform } from './platform.js'

const SFX_URLS = {
  click: './sfx/click.mp3',
  enter: './sfx/enter.mp3',
  exitOpen: './sfx/exit-open.mp3',
}
const LOBBY_MUSIC_URL = './sfx/lobby.mp3'
const LOBBY_MUSIC_GAIN = 0.14
const STREAM_PREVIEW_BYTES = 524288
const WHOOSH_OFFSET_SEC = 0.11

// Keep buttonSample exported for any legacy tests/callers.
export function buttonSample(rate) {
  const data = new Float32Array(Math.ceil(rate * 0.065))
  let seed = 6823,
    fast = 0,
    slow = 0,
    body = 0,
    peak = 0
  const pole = (hz) => 1 - Math.exp((-2 * Math.PI * hz) / rate)
  const high = pole(2700),
    mid = pole(880),
    low = pole(190)
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const noise = seed / 2147483648 - 1
    fast += high * (noise - fast)
    slow += mid * (fast - slow)
    body += low * (slow - body)
    const contact = (time, decay) =>
      time < 0 ? 0 : (1 - Math.exp(-time / 0.00065)) * Math.exp(-time / decay)
    const snap = contact(t, 0.0038) + 0.38 * contact(t - 0.012, 0.004)
    const wood = contact(t, 0.009)
    data[i] =
      ((fast - slow) * 0.47 * snap +
        (slow - body) * wood +
        0.38 * wood * Math.sin(t * 2 * Math.PI * 238)) *
      Math.min(1, (data.length - 1 - i) / (0.004 * rate))
    peak = Math.max(peak, Math.abs(data[i]))
  }
  for (let i = 0; i < data.length; i++) data[i] *= 0.115 / peak
  return data
}

function concatBytes(chunks, totalLength) {
  const out = new Uint8Array(totalLength)
  let pos = 0
  for (const chunk of chunks) {
    out.set(chunk, pos)
    pos += chunk.byteLength
  }
  return out
}

// 100% Web Audio API playback (never uses <audio> elements), so mobile browsers
// never show lock-screen / notification-tray Media Session controls.
export function menuSounds() {
  const Context = window.AudioContext || window.webkitAudioContext
  let context = null
  const buffers = new Map()
  const loading = new Map()
  let lastClick = -1

  // Streaming-decoded muffled lobby music graph (Web Audio only)
  let musicFilter = null
  let musicMaster = null
  let activeMusic = null // { source, gain, startedAt, startOffset, isFull, duration }
  let previewBuffer = null
  let fullBuffer = null
  let musicFetchStarted = false
  let wantLobbyMusic = true
  let musicOffset = 0

  const uiAllowed = () =>
    localStorage.getItem('deck-ui-muted') !== 'true' &&
    platform().canPlayUI &&
    !document.hidden

  function ensureContext() {
    if (!Context) return null
    if (!context) {
      try {
        context = new Context({ latencyHint: 'interactive' })
      } catch {
        return null
      }
      musicFilter = context.createBiquadFilter()
      musicFilter.type = 'lowpass'
      musicFilter.frequency.value = 1950
      musicFilter.Q.value = 0.55
      musicMaster = context.createGain()
      musicMaster.gain.value = LOBBY_MUSIC_GAIN
      musicFilter.connect(musicMaster).connect(context.destination)
      for (const key of Object.keys(SFX_URLS)) loadSfx(key)
    }
    if (context.state === 'suspended') context.resume().catch(() => {})
    return context
  }

  function loadSfx(key) {
    if (buffers.has(key) || loading.has(key) || !context) return
    const promise = fetch(SFX_URLS[key])
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((raw) => (raw && context ? context.decodeAudioData(raw) : null))
      .then((decoded) => {
        if (decoded) buffers.set(key, decoded)
      })
      .catch(() => {})
      .finally(() => loading.delete(key))
    loading.set(key, promise)
  }

  function currentMusicPos() {
    if (!activeMusic || !context) return musicOffset
    const elapsed = Math.max(0, context.currentTime - activeMusic.startedAt)
    const raw = activeMusic.startOffset + elapsed
    return activeMusic.duration > 0 ? raw % activeMusic.duration : 0
  }

  function stopActiveMusic(fadeSec = 0.25, saveOffset = true) {
    if (!activeMusic || !context) return
    if (saveOffset) musicOffset = currentMusicPos()
    const node = activeMusic
    activeMusic = null
    const now = context.currentTime
    const dur = Math.max(0.04, fadeSec)
    node.gain.gain.cancelScheduledValues(now)
    node.gain.gain.setValueAtTime(node.gain.gain.value, now)
    node.gain.gain.linearRampToValueAtTime(0, now + dur)
    setTimeout(() => {
      try {
        node.source.stop()
      } catch {
        // Already stopped
      }
      node.source.disconnect()
      node.gain.disconnect()
    }, Math.ceil(dur * 1000) + 50)
  }

  function startMusicBuffer(buffer, isFull, offset, fadeSec) {
    const ctx = ensureContext()
    if (!ctx || !musicFilter || !buffer) return
    const safeOffset =
      buffer.duration > 0.1 ? Math.max(0, offset % buffer.duration) : 0
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const gain = ctx.createGain()
    const now = ctx.currentTime
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(1, now + Math.max(0.06, fadeSec))
    source.connect(gain).connect(musicFilter)
    source.start(now, safeOffset)

    // Crossfade cleanly out of any previous music source (e.g. preview -> full)
    if (activeMusic) {
      const prev = activeMusic
      const xfade = Math.max(0.06, fadeSec)
      prev.gain.gain.cancelScheduledValues(now)
      prev.gain.gain.setValueAtTime(prev.gain.gain.value, now)
      prev.gain.gain.linearRampToValueAtTime(0, now + xfade)
      setTimeout(() => {
        try {
          prev.source.stop()
        } catch {
          // Already stopped
        }
        prev.source.disconnect()
        prev.gain.disconnect()
      }, Math.ceil(xfade * 1000) + 50)
    }

    activeMusic = {
      source,
      gain,
      startedAt: now,
      startOffset: safeOffset,
      isFull,
      duration: buffer.duration,
    }
  }

  async function ensureMusicStream() {
    if (fullBuffer || musicFetchStarted || !context) return
    musicFetchStarted = true
    try {
      const res = await fetch(LOBBY_MUSIC_URL)
      if (!res.ok || !context) {
        musicFetchStarted = false
        return
      }
      if (res.body?.getReader) {
        const reader = res.body.getReader()
        const chunks = []
        let loadedBytes = 0
        let previewDecoded = false
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          chunks.push(value)
          loadedBytes += value.byteLength
          // Progressive startup: decode & begin playing once the first ~512 KB arrives
          if (!previewDecoded && loadedBytes >= STREAM_PREVIEW_BYTES && context) {
            previewDecoded = true
            const prefix = concatBytes(chunks, loadedBytes)
            context
              .decodeAudioData(prefix.buffer.slice(0))
              .then((decoded) => {
                previewBuffer = decoded
                if (
                  wantLobbyMusic &&
                  uiAllowed() &&
                  !fullBuffer &&
                  !activeMusic
                ) {
                  startMusicBuffer(previewBuffer, false, musicOffset, 0.7)
                }
              })
              .catch(() => {})
          }
        }
        const allBytes = concatBytes(chunks, loadedBytes)
        if (!context) return
        const decodedFull = await context.decodeAudioData(allBytes.buffer)
        fullBuffer = decodedFull
        previewBuffer = null
        if (wantLobbyMusic && uiAllowed()) {
          if (activeMusic && !activeMusic.isFull) {
            // Seamless crossfade handoff from streamed preview to full looped track
            startMusicBuffer(fullBuffer, true, currentMusicPos(), 0.12)
          } else if (!activeMusic) {
            startMusicBuffer(fullBuffer, true, musicOffset, 0.65)
          }
        }
      } else {
        const raw = await res.arrayBuffer()
        if (!context) return
        fullBuffer = await context.decodeAudioData(raw)
        if (wantLobbyMusic && uiAllowed() && !activeMusic) {
          startMusicBuffer(fullBuffer, true, musicOffset, 0.65)
        }
      }
    } catch {
      musicFetchStarted = false
    }
  }

  function syncLobbyMusic(fadeSec = 0.45, { restart = false } = {}) {
    if (restart) musicOffset = 0
    const shouldPlay = wantLobbyMusic && uiAllowed()
    if (shouldPlay) {
      const ctx = ensureContext()
      if (!ctx) return
      const buf = fullBuffer || previewBuffer
      if (!buf) {
        ensureMusicStream()
        return
      }
      if (!activeMusic) {
        startMusicBuffer(buf, !!fullBuffer, musicOffset, fadeSec)
      } else if (restart) {
        startMusicBuffer(buf, !!fullBuffer, 0, fadeSec)
      }
      if (!fullBuffer) ensureMusicStream()
    } else if (activeMusic) {
      stopActiveMusic(fadeSec, !restart)
    }
  }

  function playSfx(key, { volume = 0.55, jitter = 0, offset = 0 } = {}) {
    if (!uiAllowed()) return
    const ctx = ensureContext()
    if (!ctx) return
    const startNode = (buf) => {
      if (!buf || !uiAllowed() || !context) return
      const src = context.createBufferSource()
      const gain = context.createGain()
      src.buffer = buf
      if (jitter) src.playbackRate.value = 1 + (Math.random() * 2 - 1) * jitter
      gain.gain.value = volume
      src.connect(gain).connect(context.destination)
      const safeOffset = Math.min(offset, Math.max(0, buf.duration - 0.05))
      src.start(0, safeOffset)
    }
    const buf = buffers.get(key)
    if (!buf) {
      loadSfx(key)
      loading.get(key)?.then(() => startNode(buffers.get(key)))
      return
    }
    startNode(buf)
  }

  // Unlock Web Audio & start streaming quiet lobby music on first user gesture
  function unlockFromGesture() {
    if (!uiAllowed()) return
    ensureContext()
    if (wantLobbyMusic) syncLobbyMusic(0.75)
  }
  document.addEventListener('pointerdown', unlockFromGesture, { passive: true })
  document.addEventListener('keydown', unlockFromGesture, { passive: true })

  document.addEventListener('visibilitychange', () => syncLobbyMusic(0.2))
  addEventListener('platformaudio', () => {
    if (context) syncLobbyMusic(0)
  })
  addEventListener('focus', () => syncLobbyMusic(0.45))

  document.addEventListener('click', (event) => {
    const button = event.target.closest(
      '#lobby button,#profile button,#tools button,#chat button',
    )
    if (!button || !event.isTrusted || !uiAllowed()) return
    // Dedicated transition SFX handle these controls instead of generic pop click.
    if (button.matches('.game, #home, #exit, #disconnectMenu')) return
    const ctx = ensureContext()
    if (!ctx) return
    const at = ctx.currentTime
    if (at - lastClick < 0.055) return
    lastClick = at
    playSfx('click', { volume: 0.42, jitter: 0.04 })
  })

  return {
    playEnter() {
      wantLobbyMusic = false
      stopActiveMusic(0.38, false)
      musicOffset = 0
      playSfx('enter', { volume: 0.56, offset: WHOOSH_OFFSET_SEC })
    },
    playExit() {
      playSfx('enter', { volume: 0.54, offset: WHOOSH_OFFSET_SEC })
    },
    playExitOpen() {
      playSfx('exitOpen', { volume: 0.48 })
    },
    setLobbyMusic(active, { restart = false } = {}) {
      wantLobbyMusic = !!active
      syncLobbyMusic(active ? 0.65 : 0.38, { restart })
    },
    refresh() {
      syncLobbyMusic(0.25)
    },
  }
}
