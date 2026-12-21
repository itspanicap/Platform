// Platform-neutral state machine. A slow host must not hold up the first frame.
export function lifecycle(setAudio = () => {}) {
  let adapter,
    firstFrame = false,
    input = false,
    active = false,
    ready = false,
    blurred = false,
    paused = false,
    hostedPause = false,
    ad = false,
    audioAllowed = true
  function sync() {
    const blocked = paused || blurred || hostedPause || ad
    setAudio(audioAllowed && !blocked)
    if (!adapter || !firstFrame) return
    if (!ready) {
      ready = true
      adapter.ready()
    }
    const run = input && !blocked
    if (run === active) return
    active = run
    if (run) adapter.start()
    else adapter.stop()
  }
  return {
    attach(a) {
      adapter = a
      sync()
    },
    ready() {
      firstFrame = true
      sync()
    },
    playing() {
      if (!input) {
        input = true
        sync()
      }
    },
    focus(focused) {
      blurred = !focused
      sync()
    },
    audio(value) {
      audioAllowed = value
      sync()
    },
    pause(value) {
      paused = value
      sync()
    },
    hostPause(value) {
      hostedPause = value
      sync()
    },
    advertising(value) {
      ad = value
      sync()
    },
    get canPlayUI() {
      return audioAllowed && !blurred && !hostedPause && !ad
    },
    get suspended() {
      return paused || blurred || hostedPause || ad
    },
  }
}

function load(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = url
    script.onload = resolve
    script.onerror = () => reject(new Error('SDK unavailable: ' + url))
    document.head.append(script)
  })
}

async function crazy(state) {
  if (!window.CrazyGames?.SDK) await load('https://sdk.crazygames.com/crazygames-sdk-v3.js')
  const sdk = window.CrazyGames.SDK
  await sdk.init()
  sdk.game.loadingStart?.()
  const settingsChanged = (settings) => {
    state.audio(!settings?.muteAudio)
    window.dispatchEvent(new Event('platformaudio'))
  }
  sdk.game.addSettingsChangeListener?.(settingsChanged)
  settingsChanged(sdk.game.settings)
  return {
    crazy: sdk,
    ready: () => sdk.game.loadingStop?.(),
    start: () => sdk.game.gameplayStart(),
    stop: () => sdk.game.gameplayStop(),
  }
}
async function playgama(state) {
  await load('./playgama-bridge.js')
  const bridge = window.bridge
  await bridge.initialize()
  const { platform, PLATFORM_MESSAGE: msg } = bridge
  const onPause = () => state.hostPause(platform.isPaused)
  platform.on(bridge.EVENT_NAME.PAUSE_STATE_CHANGED, onPause)
  onPause()
  const onAudio = () => state.audio(platform.isAudioEnabled !== false)
  platform.on(bridge.EVENT_NAME.AUDIO_STATE_CHANGED, onAudio)
  onAudio()
  const send = (event) => platform.sendMessage(event).catch(console.warn)
  return {
    bridge,
    ready: () => send(msg.GAME_READY),
    start: () => send(msg.GAMEPLAY_STARTED),
    stop: () => send(msg.GAMEPLAY_STOPPED),
  }
}
// Share a single SDK initialization between menu placements and gameplay.
let state, host, audio
let hostReady
export function adHost() {
  return host
}
export function crazyHost(hostname) {
  return /(^|\.)crazygames\.(com|org|fr|de|es|it|nl|pl|ru|se|no|fi|dk|pt|gr|cz|hu|ro|tr|id|vn|co\.uk|com\.br)$/i.test(hostname)
}

export function isCrazyGames() {
  if (import.meta.env?.MODE === 'crazygames') return true
  if (typeof window === 'undefined' || import.meta.env?.MODE === 'playgama') return false
  if (window.CrazyGames?.SDK || crazyHost(location.hostname)) return true
  if (new URLSearchParams(location.search).get('platform') === 'crazygames') return true
  if (window === window.top) return false
  return [document.referrer, ...Array.from(location.ancestorOrigins || [])].some((url) => {
    try {
      return crazyHost(new URL(url).hostname)
    } catch {
      return false
    }
  })
}
export async function crazyGamesReady() {
  if (host) return host.crazy
  let timer
  try {
    await Promise.race([hostReady, new Promise((resolve) => {
      timer = setTimeout(resolve, 5000)
    })])
    return host?.crazy
  } finally {
    clearTimeout(timer)
  }
}
export function platform(setAudio) {
  if (setAudio) audio = setAudio
  if (state) return state
  state = lifecycle((value) => audio?.(value))
  function attach(adapter) {
    host = adapter
    state.attach(adapter)
  }
  addEventListener('blur', () => state.focus(false))
  addEventListener('focus', () => state.focus(!document.hidden))
  addEventListener('pagehide', () => state.focus(false))
  addEventListener('pageshow', () => state.focus(!document.hidden))
  document.addEventListener('visibilitychange', () =>
    state.focus(!document.hidden),
  )
  if (isCrazyGames()) {
    state.audio(false)
    hostReady = crazy(state).then(attach).catch((error) => {
      console.warn(error)
      state.audio(true)
    })
  }
  if (import.meta.env.MODE === 'playgama')
    playgama(state).then(attach).catch(console.warn)
  return state
}
