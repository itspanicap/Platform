// Positions are CSS pixels, velocities are px/ms. A single time-based
// integrator handles wheel input, releases and rubber-band recoil.
export function rubber(distance, height) {
  return (distance * 0.55) / (1 + (0.55 * Math.abs(distance)) / height)
}
export function spring(x, v, ms) {
  const rate = 0.014
  const b = v + rate * x
  const decay = Math.exp(-ms * rate)
  return [(x + b * ms) * decay, (v - rate * b * ms) * decay]
}
export function scrollPane(pane) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let max = 0,
    height = 0,
    x = 0,
    velocity = 0,
    frame = 0,
    previous = 0
  let pointer = null,
    origin,
    initial,
    last,
    stamp,
    moved = false,
    wheelAt = 0
  const bound = (y) => Math.max(0, Math.min(max, y))
  function measure() {
    height = Math.max(pane.clientHeight, 1)
    max = Math.max(0, pane.scrollHeight - height)
  }
  let hasPull = false,
    isScrolled = false
  function draw() {
    const top = bound(x)
    pane.scrollTop = top
    const nextScrolled = top > 12
    if (nextScrolled !== isScrolled) {
      isScrolled = nextScrolled
      pane.classList.toggle('scrolled', isScrolled)
    }
    // Keep the large wardrobe grid on the native scroll layer between edges.
    if (pane.id === 'closet' && top === x) {
      if (hasPull) {
        hasPull = false
        pane.style.removeProperty('--pull')
      }
      return
    }
    // Compensate for whole-pixel scrollTop rounding without changing
    // the scroll extent. A negative offset pulls content above its end.
    const offset = pane.scrollTop - x
    if (Math.abs(offset) < 0.05) {
      if (hasPull) {
        hasPull = false
        pane.style.removeProperty('--pull')
      }
    } else {
      hasPull = true
      pane.style.setProperty('--pull', offset + 'px')
    }
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }
  function reset() {
    stop()
    pointer = null
    velocity = 0
    if (hasPull) {
      hasPull = false
      pane.style.removeProperty('--pull')
    }
    x = pane.scrollTop
    isScrolled = x > 12
    pane.classList.toggle('scrolled', isScrolled)
  }
  function tick(now) {
    const dt = Math.max(0, Math.min(250, now - previous))
    previous = now
    const edge = bound(x)
    if (x !== edge) {
      const [displacement, speed] = spring(x - edge, velocity, dt)
      x = edge + displacement
      velocity = speed
    } else {
      const tau = now - wheelAt < 190 ? 100 : 410
      const decay = Math.exp(-dt / tau)
      x += velocity * tau * (1 - decay)
      velocity *= decay
      if (x !== bound(x)) {
        const extra = x - bound(x)
        x = bound(x) + rubber(extra, height)
        velocity =
          Math.sign(velocity) *
          Math.min(velocityLimit(), Math.abs(velocity) * 0.61)
      }
    }
    if (Math.abs(velocity) < 0.009 && Math.abs(x - bound(x)) < 0.45) {
      x = Math.round(bound(x))
      velocity = 0
      frame = 0
    } else frame = requestAnimationFrame(tick)
    draw()
  }
  function velocityLimit() {
    return Math.min(2.55, height * 0.005)
  }
  function release() {
    if (reduced.matches) {
      x = bound(x)
      draw()
      reset()
      return
    }
    previous = performance.now()
    frame = requestAnimationFrame(tick)
  }
  pane.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || !e.deltaY || pointer !== null) return
      e.preventDefault()
      if (!frame) {
        measure()
        x = pane.scrollTop
      }
      const delta =
        e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? height : 1)
      if (reduced.matches) {
        x = bound(x + delta)
        draw()
        return
      }
      wheelAt = performance.now()
      if (velocity * delta < 0) velocity *= 0.2
      velocity += delta * 0.009
      const limit = x !== bound(x) ? velocityLimit() : 3.5
      velocity = Math.max(-limit, Math.min(limit, velocity))
      if (!frame) release()
    },
    { passive: false },
  )
  const axis = (e) =>
    document.documentElement.classList.contains('sideways')
      ? -e.clientX
      : e.clientY
  pane.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    moved = false
    if (!frame) {
      measure()
      x = pane.scrollTop
    }
    stop()
    velocity = wheelAt = 0
    pointer = e.pointerId
    origin = last = axis(e)
    const extra = x - bound(x)
    initial =
      bound(x) + extra / (0.55 * Math.max(0.1, 1 - Math.abs(extra) / height))
    stamp = e.timeStamp
  }
  pane.onpointermove = (e) => {
    if (e.pointerId !== pointer) return
    const y = axis(e)
    if (!moved && Math.abs(y - origin) < 5) return
    if (!moved) pane.setPointerCapture(pointer)
    moved = true
    const dt = Math.max(4, e.timeStamp - stamp)
    const speed = (last - y) / dt
    velocity += (speed - velocity) * (1 - Math.exp(-dt / 32))
    const raw = initial + origin - y
    x = bound(raw) + (reduced.matches ? 0 : rubber(raw - bound(raw), height))
    draw()
    stamp = e.timeStamp
    last = y
  }
  pane.onpointerup =
    pane.onpointercancel =
    pane.onlostpointercapture =
      (e) => {
        if (e.type === 'lostpointercapture' && e.target !== pane) return
        if (e.pointerId !== pointer) return
        pointer = null
        if (!moved && x === bound(x)) {
          draw()
          return
        }
        velocity *= Math.exp(-Math.max(0, e.timeStamp - stamp - 55) / 38)
        if (e.type !== 'pointerup' || x !== bound(x)) velocity = 0
        velocity = Math.max(-4, Math.min(4, velocity))
        release()
      }
  pane.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) {
        e.stopPropagation()
        e.preventDefault()
      }
    },
    true,
  )
  pane.addEventListener('keydown', reset)
  addEventListener('resize', reset)
  return reset
}
