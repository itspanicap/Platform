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
      e.pointerType !== 'mouse' &&
      navigator.maxTouchPoints > 0 &&
      !matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !document.fullscreenElement &&
      !e.target.closest('#nick,#profile,#chat,#chatToggle,#session')
    )
      enter()
  })
}

// VisualViewport is in physical screen coordinates. Both editors need
// the visible area in game coordinates, including Safari's scroll offset.
export function watchEditor(element, update) {
  const vv = window.visualViewport
  let frame
  function fit() {
    if (
      element.hidden ||
      element.inert ||
      element.classList.contains('closing')
    )
      return
    const { width, height, rotated } = viewport()
    const w = vv ? (rotated ? vv.height : vv.width) : width
    const h = vv ? (rotated ? vv.width : vv.height) : height
    const x = vv ? (rotated ? vv.offsetTop : vv.offsetLeft) : 0
    const y = vv
      ? rotated
        ? height - vv.offsetLeft - vv.width
        : vv.offsetTop
      : 0
    element.style.setProperty('--vw', w + 'px')
    element.style.setProperty('--vh', Math.max(0, h - 16) + 'px')
    element.style.setProperty('--x', Math.max(0, x) + 'px')
    element.style.setProperty('--y', Math.max(0, y) + 'px')
    update(w, h - 16)
  }
  function schedule() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(fit)
  }
  for (const target of [window, vv])
    target?.addEventListener('resize', schedule)
  vv?.addEventListener('scroll', schedule)
  return fit
}
