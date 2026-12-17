export function viewport() {
  const rotated = document.documentElement.classList.contains('sideways')
  return rotated
    ? { width: innerHeight, height: innerWidth, rotated }
    : { width: innerWidth, height: innerHeight, rotated }
}

export function gamePoint(event, view) {
  return view.rotated
    ? [event.clientY, view.height - event.clientX]
    : [event.clientX, event.clientY]
}

export function setupDisplay() {
  const root = document.documentElement
  function orient() {
    root.classList.toggle('sideways', innerHeight > innerWidth)
  }
  orient()
  addEventListener('resize', orient)
  async function enter() {
    try {
      if (!document.fullscreenElement)
        await root.requestFullscreen?.({ navigationUI: 'hide' })
      if (navigator.maxTouchPoints)
        await screen.orientation?.lock?.('landscape')
    } catch {
      /* CSS also handles browsers without fullscreen or orientation lock. */
    }
  }
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) screen.orientation?.unlock?.()
  })
  addEventListener('pointerup', (e) => {
    if (
      e.isPrimary &&
      e.button === 0 &&
      !document.fullscreenElement &&
      !e.target.closest('#nick,#profile,#chat,#chatToggle')
    )
      enter()
  })
}
