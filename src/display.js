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
  const buttons = ['expand', 'fullscreen'].map((id) =>
    document.getElementById(id),
  )
  function orient() {
    root.classList.toggle('sideways', innerHeight > innerWidth)
  }
  orient()
  addEventListener('resize', orient)
  let attempted = false
  async function enter() {
    attempted = true
    try {
      if (!document.fullscreenElement)
        await root.requestFullscreen?.({ navigationUI: 'hide' })
      if (navigator.maxTouchPoints)
        await screen.orientation?.lock?.('landscape')
    } catch {
      /* CSS also handles browsers without fullscreen or orientation lock. */
    }
  }
  function update() {
    const active = !!document.fullscreenElement
    for (const b of buttons) {
      b.hidden = !document.fullscreenEnabled
      b.ariaPressed = active
      b.setAttribute(
        'aria-label',
        active ? 'Выйти из полноэкранного режима' : 'На весь экран',
      )
    }
    if (!active) screen.orientation?.unlock?.()
  }
  for (const b of buttons)
    b.onclick = () =>
      document.fullscreenElement ? document.exitFullscreen() : enter()
  document.addEventListener('fullscreenchange', update)
  update()
  addEventListener('pointerup', (e) => {
    if (!attempted && !e.target.closest('#nick,#profile,#expand,#fullscreen'))
      enter()
  })
}
