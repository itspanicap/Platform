import { previewHeight, returnYaw, posePreview } from './preview.js'
import * as T from 'three'
import { createChibi } from './chibi.js'
import { toonSun } from './shadows.js'
import { readOutfit } from './wardrobe.js'

const canvas = document.querySelector('#miniSkin')
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
const scene = new T.Scene()
const model = createChibi()
const camera = new T.OrthographicCamera(-1, 1, 3, -0.2, 0.1, 40)
camera.position.set(0, 1.1, 8)
camera.lookAt(0, 0, 0)
scene.add(model.body, toonSun())
let height = 3.3,
  widthNeeded = 0
function draw() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  const scale = Math.min(devicePixelRatio, 2)
  if (
    canvas.width !== Math.floor(w * scale) ||
    canvas.height !== Math.floor(h * scale)
  )
    renderer.setSize(w * scale, h * scale, false)
  const size = Math.max(height, (widthNeeded * h) / w)
  camera.top = size * 0.918
  camera.bottom = camera.top - size
  camera.right = (size * w) / h / 2
  camera.left = -camera.right
  camera.updateProjectionMatrix()
  renderer.render(scene, camera)
}
new ResizeObserver(draw).observe(canvas)
const axis = (e) =>
  document.documentElement.classList.contains('sideways')
    ? e.clientY
    : e.clientX
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let start, frame, last, time, yaw, gaze, target, dragging
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  start = axis(e)
  dragging = true
}
canvas.onlostpointercapture = () => {
  dragging = false
}
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    yaw += (axis(e) - start) * 0.015
    start = axis(e)
  } else if (e.pointerType === 'mouse') {
    const rect = canvas.getBoundingClientRect()
    const edge = document.documentElement.classList.contains('sideways')
      ? rect.top
      : rect.left
    target = T.MathUtils.clamp(
      (axis(e) - edge) / canvas.clientWidth - 0.5,
      -0.38,
      0.38,
    )
  }
}
canvas.onpointerleave = () => {
  target = 0
}
function animate(now) {
  if (!canvas.clientWidth) return
  frame = requestAnimationFrame(animate)
  if (
    !dragging &&
    now - last < 32 &&
    Math.abs(model.body.rotation.y - yaw) < 0.005
  )
    return
  const dt = Math.min(0.065, (now - last) / 1000)
  last = now
  time += dt
  if (!dragging) yaw = returnYaw(yaw, -0.21, dt)
  gaze = T.MathUtils.damp(gaze, target, 4, dt)
  posePreview(model, yaw, time, dt, gaze, reduced.matches, true)
  draw()
}
export function showSkin(outfit) {
  cancelAnimationFrame(frame)
  const look = readOutfit(outfit)
  model.dress(look)
  model.body.rotation.y = yaw = -0.21
  dragging = false
  time = gaze = target = 0
  height = previewHeight(look)
  widthNeeded = look.bag === 'wings' ? 3.2 : look.pet ? 2.8 : 0
  last = performance.now() - 40
  animate(performance.now())
  canvas.style.opacity = '1'
}
