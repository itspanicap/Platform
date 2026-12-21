import { isCrazyGames } from './platform.js'

// Some mobile hosts resize only the iframe, others cover it without
// updating visualViewport. Keep the game at its pre-keyboard dimensions.
let editingFrame = null

export function viewport() {
  if (editingFrame) return editingFrame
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
  const embedded = window.self !== window.top || isCrazyGames()
  function pinFrame() {
    if (!editingFrame) return
    const vv = window.visualViewport
    root.style.setProperty('--frame-x', (vv?.pageLeft ?? scrollX) + 'px')
    root.style.setProperty('--frame-y', (vv?.pageTop ?? scrollY) + 'px')
    const height = Math.min(innerHeight, vv?.height ?? innerHeight)
    const fullHeight = editingFrame.rotated ? editingFrame.width : editingFrame.height
    if (fullHeight - height > 80)
      root.style.setProperty('--keyboard-edge', Math.max(0, height - 54) + 'px')
    else root.style.removeProperty('--keyboard-edge')
  }
  let releaseTimer
  function lockFrame(view = viewport()) {
    if (editingFrame) return
    editingFrame = view
    const { width, height } = editingFrame
    root.style.setProperty('--game-w', width + 'px')
    root.style.setProperty('--game-h', height + 'px')
    root.style.setProperty(
      '--game-font',
      Math.min(0.019 * width, 0.04 * height) + 'px',
    )
    root.classList.add('frame-editing')
    pinFrame()
  }
  function releaseFrame() {
    editingFrame = null
    root.classList.remove('frame-editing')
    for (const key of ['--game-w', '--game-h', '--game-font', '--frame-x', '--frame-y', '--keyboard-edge'])
      root.style.removeProperty(key)
    window.dispatchEvent(new Event('resize'))
  }
  if (embedded) {
    for (const target of [window, window.visualViewport]) {
      target?.addEventListener('scroll', pinFrame)
      target?.addEventListener('resize', pinFrame)
    }
    document.addEventListener(
      'focus',
      (e) => {
        if (
          e.target instanceof HTMLInputElement &&
          (navigator.maxTouchPoints || matchMedia('(pointer: coarse)').matches)
        ) {
          clearTimeout(releaseTimer)
          lockFrame()
        }
      },
      true,
    )
    document.addEventListener(
      'blur',
      (e) => {
        if (!editingFrame || !(e.target instanceof HTMLInputElement)) return
        // Let the WebView finish restoring its height, including input handoffs.
        clearTimeout(releaseTimer)
        releaseTimer = setTimeout(releaseFrame, 350)
      },
      true,
    )
  }
  function orient() {
    if (editingFrame) {
      const before = editingFrame.rotated
        ? editingFrame.height
        : editingFrame.width
      if (Math.abs(innerWidth - before) < 48) return
      // A real rotation changes the physical width, too.
      const previous = editingFrame
      const otherSide = previous.rotated ? previous.width : previous.height
      editingFrame = null
      if (Math.abs(innerWidth - otherSide) < 48) {
        // The keyboard may already cover part of the new height.
        root.classList.toggle('sideways', !previous.rotated)
        lockFrame({ ...previous, rotated: !previous.rotated })
      } else {
        root.classList.toggle('sideways', innerHeight > innerWidth)
        lockFrame()
      }
      return
    }
    root.classList.toggle('sideways', innerHeight > innerWidth)
  }
  orient()
  addEventListener('resize', orient)
  // Only the official, top-level site owns the fullscreen gesture.
  if (embedded || !['meowbo.fun', 'www.meowbo.fun'].includes(location.hostname)) return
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
    if (editingFrame && element.contains(document.activeElement)) {
      // Use physical coordinates even in the CSS-rotated portrait layout.
      const width = Math.min(innerWidth, vv?.width ?? innerWidth)
      element.style.setProperty('--vw', width + 'px')
      element.style.setProperty('--vh', '80px')
      element.style.setProperty('--x', '0px')
      element.style.setProperty('--y', '0px')
      update(width, 80)
      return
    }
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
  element.addEventListener('focusin', () => {
    if (editingFrame) fit()
  })
  element.addEventListener('focusout', () => {
    if (editingFrame) schedule()
  })
  return fit
}
