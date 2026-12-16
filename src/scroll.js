// Keep native touch momentum in landscape. When the viewport is rotated
// the browser still pans along physical Y, so remap that gesture here.
export function scrollPane(pane) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  pane.addEventListener('scroll', () =>
    pane.classList.toggle('scrolled', pane.scrollTop > 10),
  )
  let frame = 0,
    pointer,
    origin,
    anchor,
    time,
    velocity,
    last,
    moved = false,
    target
  const limit = () => Math.max(0, pane.scrollHeight - pane.clientHeight)
  const clamp = (x) => Math.max(0, Math.min(limit(), x))
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }
  pane.onwheel = (e) => {
    if (
      reduced.matches ||
      e.ctrlKey ||
      (!e.deltaMode && Math.abs(e.deltaY) < 80)
    )
      return
    e.preventDefault()
    if (!frame) target = pane.scrollTop
    target = clamp(
      (target ?? pane.scrollTop) + e.deltaY * (e.deltaMode ? 20 : 1),
    )
    stop()
    function tick() {
      const gap = target - pane.scrollTop
      if (Math.abs(gap) < 3 || target > limit()) {
        pane.scrollTop = target
        frame = 0
        return
      }
      pane.scrollTop += gap * 0.21
      frame = requestAnimationFrame(tick)
    }
    tick()
  }
  function draw(x) {
    const edge = clamp(x)
    pane.scrollTop = edge
    const excess = edge - x
    pane.style.setProperty(
      '--pull',
      reduced.matches ? '0px' : 46 * Math.tanh(excess / 126) + 'px',
    )
  }
  pane.onpointerdown = (e) => {
    stop()
    target = null
    moved = false
    if (
      !document.documentElement.classList.contains('sideways') ||
      e.pointerType === 'mouse' ||
      !e.isPrimary
    )
      return
    pointer = e.pointerId
    anchor = pane.scrollTop
    origin = last = e.clientX
    time = e.timeStamp
    velocity = 0
  }
  pane.onpointermove = (e) => {
    if (pointer !== e.pointerId) return
    if (!moved && Math.abs(e.clientX - origin) < 6) return
    if (!moved) pane.setPointerCapture(pointer)
    moved = true
    const dt = Math.max(5, e.timeStamp - time)
    velocity = 0.52 * velocity + (0.48 * (e.clientX - last)) / dt
    last = e.clientX
    time = e.timeStamp
    draw(anchor + last - origin)
  }
  pane.onpointercancel = pane.onpointerup = (e) => {
    if (e.pointerId !== pointer) return
    pointer = null
    if (!moved) return
    let x = anchor + last - origin
    if (e.timeStamp - time > 90 || reduced.matches || x !== clamp(x))
      velocity = 0
    let prev = performance.now()
    function coast(now) {
      const dt = Math.min(48, now - prev)
      prev = now
      x += velocity * dt
      velocity *= Math.exp(-dt / 230)
      const bound = clamp(x)
      if (x !== bound) {
        velocity = 0
        x = bound + (x - bound) * Math.exp(-dt / 75)
      }
      if (Math.abs(velocity) < 0.018 && Math.abs(x - bound) < 0.5) {
        draw(bound)
        frame = 0
        return
      }
      draw(x)
      frame = requestAnimationFrame(coast)
    }
    frame = requestAnimationFrame(coast)
  }
  pane.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    true,
  )
  addEventListener('resize', () => {
    stop()
    pointer = null
    draw(pane.scrollTop)
  })
}
