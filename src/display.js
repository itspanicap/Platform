// The offline download shares the Pages bundle. Only the hosted game owns fullscreen.
export function setupDisplay() {
  if (import.meta.env.MODE !== 'production' || location.hostname !== 'itspanicap.github.io') return
  const button = document.getElementById('fullscreen')
  const root = document.documentElement
  function orient() {
    root.classList.toggle('sideways', navigator.maxTouchPoints > 0 && innerHeight > innerWidth)
  }
  orient()
  addEventListener('resize', orient)

  // Fullscreen requires a trusted gesture. A touch grants activation on release.
  let started = false
  async function enter() {
    started = true
    try {
      if (!document.fullscreenElement) await root.requestFullscreen?.({ navigationUI: 'hide' })
    } catch {
      // Embedded browsers may disallow fullscreen.
    }
    try {
      if (navigator.maxTouchPoints) await screen.orientation?.lock?.('landscape')
    } catch {
      // Portrait-only browsers use the rotated viewport above.
    }
  }
  function firstGesture(e) {
    if (started || (e.type === 'keydown' && !/^(Key[WASD]|Arrow)/.test(e.code))) return
    enter()
  }
  document.querySelector('canvas').addEventListener('pointerup', firstGesture)
  addEventListener('keydown', firstGesture)
  button.hidden = !document.fullscreenEnabled
  button.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : enter())
  document.addEventListener('fullscreenchange', () => {
    const active = !!document.fullscreenElement
    button.setAttribute('aria-label', active ? 'Выйти из полноэкранного режима' : 'На весь экран')
    button.setAttribute('aria-pressed', String(active))
    if (!active) screen.orientation?.unlock?.()
  })
}

export function viewport() {
  const rotated = document.documentElement.classList.contains('sideways')
  return rotated
    ? { width: innerHeight, height: innerWidth, rotated }
    : { width: innerWidth, height: innerHeight, rotated }
}

export function gamePoint(event, view) {
  return view.rotated ? [event.clientY, view.height - event.clientX] : [event.clientX, event.clientY]
}
