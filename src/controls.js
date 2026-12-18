import { gamePoint, viewport } from './display.js'

// All distances, including knob radius, are in CSS pixels.
export function joystick(ox, oy, radius, width, height, follow = true) {
  const followDistance = 1.25 * radius
  const clamp = (x, size) =>
    Math.max(radius * 1.04, Math.min(size - radius * 1.04, x))
  return (px, py) => {
    const dx = px - ox,
      dy = py - oy
    const length = Math.hypot(dx, dy)
    const norm = 1 / Math.max(length, radius)
    const x = dx * norm,
      y = dy * norm
    // Keep the base still for a little extra travel past the rim.
    if (follow && length > followDistance) {
      ox = px - x * followDistance
      oy = py - y * followDistance
    }
    const magnitude = Math.min(1, length / radius)
    const strength =
      magnitude < 0.095 ? 0 : (magnitude - 0.095) / (0.905 * magnitude)
    return {
      left: follow ? clamp(ox, width) : ox,
      top: follow ? clamp(oy, height) : oy,
      knobX: x * radius,
      knobY: y * radius,
      x: x * strength,
      z: y * strength,
    }
  }
}

export function controls(canvas) {
  const stick = document.querySelector('#stick'),
    knob = stick.firstElementChild
  const jump = document.querySelector('#jump')
  const game = document.querySelector('#game')
  let split = false,
    requested = false,
    spaceHeld = false
  function blocked() {
    return (
      canvas.closest('[inert],[hidden]') ||
      document.activeElement?.matches('input')
    )
  }
  function configure(mode) {
    split = mode === 'jump'
    game.classList.toggle('split', split)
    jump.hidden = !split
    reset()
  }
  let jumpPointer = null
  function releaseJump() {
    jumpPointer = null
    jump.classList.remove('pressed')
  }
  jump.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !split || blocked() || jumpPointer !== null) return
    jumpPointer = e.pointerId
    jump.setPointerCapture(jumpPointer)
    jump.classList.add('pressed')
    requested = true
  })
  for (const type of ['lostpointercapture', 'pointerup', 'pointercancel'])
    jump.addEventListener(type, (e) => {
      if (jumpPointer === e.pointerId) releaseJump()
    })
  jump.addEventListener('click', (e) => {
    if (e.detail === 0 && split && !blocked()) requested = true
  })
  const keys = new Set(),
    valid = /^(Key[WASD]|Arrow(Up|Down|Left|Right))$/
  let pointer = null,
    camPointer = null,
    camLastY = 0,
    tiltDelta = 0,
    track,
    view,
    radius,
    axis
  function release() {
    pointer = null
    axis = track = null
    stick.classList.remove('active')
    view = viewport()
    const short = Math.min(view.width, view.height)
    radius = Math.min(short * 0.108, 82)
    stick.style.setProperty('--size', radius * 2 + 'px')
  }
  function releaseCam() {
    camPointer = null
  }
  release()
  function reset() {
    release()
    releaseCam()
    releaseJump()
    keys.clear()
    requested = false
    spaceHeld = false
    tiltDelta = 0
  }
  addEventListener('keydown', (e) => {
    if (blocked() || e.ctrlKey || e.metaKey || e.altKey) return
    if (split && e.code === 'Space') {
      e.preventDefault()
      spaceHeld = true
      if (!e.repeat) requested = true
      return
    }
    if (!valid.test(e.code)) return
    e.preventDefault()
    keys.add(e.code)
  })
  addEventListener('keyup', (e) => {
    if (e.code === 'Space') spaceHeld = false
    keys.delete(e.code)
  })
  canvas.addEventListener('suspendinput', reset)
  addEventListener('blur', reset)
  addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (blocked()) return
      e.preventDefault()
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 300 : 1
      const dy = Math.max(-180, Math.min(180, e.deltaY * scale))
      tiltDelta -= dy / 320
    },
    { passive: false },
  )
  canvas.addEventListener('pointerdown', (e) => {
    if (blocked()) return
    const [x, y] = gamePoint(e, view)
    if (e.button === 2) {
      if (camPointer !== null) return
      camPointer = e.pointerId
      camLastY = y
      canvas.setPointerCapture(camPointer)
      return
    }
    if (e.button !== 0) return
    if (
      e.pointerType === 'mouse' &&
      matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      if (camPointer !== null) return
      camPointer = e.pointerId
      camLastY = y
      canvas.setPointerCapture(camPointer)
      return
    }
    if (split && x > view.width / 2) {
      if (camPointer !== null) return
      camPointer = e.pointerId
      camLastY = y
      canvas.setPointerCapture(camPointer)
      return
    }
    if (pointer !== null) return
    pointer = e.pointerId
    canvas.setPointerCapture(pointer)
    track = joystick(x, y, radius, view.width, view.height, !split)
    move(e)
    stick.classList.add('active')
  })
  function move(e) {
    if (camPointer === e.pointerId) {
      const [, y] = gamePoint(e, view)
      const dy = y - camLastY
      camLastY = y
      tiltDelta += dy / Math.max(110, view.height * 0.24)
      return
    }
    if (pointer !== e.pointerId) return
    axis = track(...gamePoint(e, view))
    stick.style.left = axis.left + 'px'
    stick.style.top = axis.top + 'px'
    const excursion = split ? 0.63 : 1
    knob.style.transform =
      'translate(' +
      axis.knobX * excursion +
      'px,' +
      axis.knobY * excursion +
      'px)'
  }
  canvas.addEventListener('pointermove', move)
  for (const type of ['lostpointercapture', 'pointerup', 'pointercancel'])
    canvas.addEventListener(type, (e) => {
      if (pointer === e.pointerId) release()
      if (camPointer === e.pointerId) releaseCam()
    })
  const key = (a, b) => +(keys.has('Key' + a) || keys.has('Arrow' + b))
  function sample() {
    const jumpNow =
      requested || (split && !blocked() && (spaceHeld || jumpPointer !== null))
    requested = false
    const x = key('D', 'Right') - key('A', 'Left'),
      z = key('S', 'Down') - key('W', 'Up')
    if (x || z) {
      const len = Math.hypot(x, z)
      return [x / len, z / len, jumpNow]
    }
    return [axis?.x ?? 0, axis?.z ?? 0, jumpNow]
  }
  sample.tiltDelta = () => {
    const d = tiltDelta
    tiltDelta = 0
    return d
  }
  sample.configure = configure
  return sample
}
