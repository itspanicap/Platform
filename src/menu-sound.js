import { platform } from './platform.js'

const SFX_URLS = {
  click: './sfx/click.mp3',
  enter: './sfx/enter.mp3',
  exit: './sfx/exit.mp3',
  exitOpen: './sfx/exit-open.mp3',
}
const LOBBY_MUSIC_URL = './sfx/lobby.mp3'
const LOBBY_MUSIC_GAIN = 0.14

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

export function menuSounds() {
  const Context = window.AudioContext || window.webkitAudioContext
  let context = null
  const buffers = new Map()
  const loading = new Map()
  let lastClick = -1

  // Warm, muffled quiet lobby ambient track
  let musicEl = null
  let musicGain = null
  let wantLobbyMusic = true
  let pauseTimer = null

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

  function ensureMusicGraph() {
    const ctx = ensureContext()
    if (!ctx) return false
    if (!musicEl) {
      musicEl = new Audio(LOBBY_MUSIC_URL)
      musicEl.loop = true
      musicEl.preload = 'auto'
      musicEl.crossOrigin = 'anonymous'
      const source = ctx.createMediaElementSource(musicEl)
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1950
      filter.Q.value = 0.55
      musicGain = ctx.createGain()
      musicGain.gain.value = 0
      source.connect(filter).connect(musicGain).connect(ctx.destination)
    }
    return true
  }

  function syncLobbyMusic(fadeSec = 0.45) {
    clearTimeout(pauseTimer)
    const shouldPlay = wantLobbyMusic && uiAllowed()
    if (shouldPlay) {
      if (!ensureMusicGraph() || !musicEl || !musicGain || !context) return
      if (musicEl.paused) {
        musicEl.play().catch(() => {})
      }
      const now = context.currentTime
      musicGain.gain.cancelScheduledValues(now)
      musicGain.gain.setValueAtTime(musicGain.gain.value, now)
      musicGain.gain.linearRampToValueAtTime(
        LOBBY_MUSIC_GAIN,
        now + Math.max(0.08, fadeSec),
      )
    } else if (musicEl && musicGain && context) {
      const now = context.currentTime
      musicGain.gain.cancelScheduledValues(now)
      musicGain.gain.setValueAtTime(musicGain.gain.value, now)
      musicGain.gain.linearRampToValueAtTime(0, now + Math.max(0.06, fadeSec))
      pauseTimer = setTimeout(() => {
        if ((!wantLobbyMusic || !uiAllowed()) && musicEl && !musicEl.paused) {
          musicEl.pause()
        }
      }, Math.ceil(fadeSec * 1000) + 60)
    }
  }

  function playSfx(key, { volume = 0.55, jitter = 0 } = {}) {
    if (!uiAllowed()) return
    const ctx = ensureContext()
    if (!ctx) return
    const buf = buffers.get(key)
    if (!buf) {
      loadSfx(key)
      loading.get(key)?.then(() => {
        const loaded = buffers.get(key)
        if (!loaded || !uiAllowed() || !context) return
        const src = context.createBufferSource()
        const gain = context.createGain()
        src.buffer = loaded
        if (jitter) src.playbackRate.value = 1 + (Math.random() * 2 - 1) * jitter
        gain.gain.value = volume
        src.connect(gain).connect(context.destination)
        src.start()
      })
      return
    }
    const src = ctx.createBufferSource()
    const gain = ctx.createGain()
    src.buffer = buf
    if (jitter) src.playbackRate.value = 1 + (Math.random() * 2 - 1) * jitter
    gain.gain.value = volume
    src.connect(gain).connect(ctx.destination)
    src.start()
  }

  // Unlock audio & start quiet lobby ambient on first user interaction
  function unlockFromGesture() {
    if (!uiAllowed()) return
    ensureContext()
    if (wantLobbyMusic) syncLobbyMusic(0.8)
  }
  document.addEventListener('pointerdown', unlockFromGesture, { passive: true })
  document.addEventListener('keydown', unlockFromGesture, { passive: true })

  document.addEventListener('visibilitychange', () => syncLobbyMusic(0.2))
  addEventListener('blur', () => syncLobbyMusic(0.2))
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
      syncLobbyMusic(0.42)
      playSfx('enter', { volume: 0.55 })
    },
    playExit() {
      playSfx('exit', { volume: 0.52 })
    },
    playExitOpen() {
      playSfx('exitOpen', { volume: 0.48 })
    },
    setLobbyMusic(active) {
      wantLobbyMusic = !!active
      syncLobbyMusic(active ? 0.65 : 0.42)
    },
    refresh() {
      syncLobbyMusic(0.25)
    },
  }
}
