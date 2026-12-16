import * as T from 'three'
import { createChibi } from './chibi.js'
const canvas = document.querySelector('#stage canvas')
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-2, 2, 3, -0.5, 0.1, 40)
const hero = createChibi()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const sun = new T.DirectionalLight(0xffedbd, 2.46)
sun.position.set(-6, 10, 4)
scene.add(
  hero.body,
  sun,
  new T.HemisphereLight(0xffedf9, 0xff94be, 1.92),
  new T.DirectionalLight(0xeac5ff, 0.59),
)
camera.position.set(0, 1.1, 8)
camera.lookAt(0, 0, 0)
const gradient = document.createElement('canvas')
gradient.width = gradient.height = 128
const ctx = gradient.getContext('2d'),
  g = ctx.createRadialGradient(64, 64, 1, 64, 64, 64)
g.addColorStop(0, '#000e')
g.addColorStop(0.46, '#0007')
g.addColorStop(1, '#0000')
ctx.fillStyle = g
ctx.fillRect(0, 0, 128, 128)
const shadow = new T.Mesh(
  new T.PlaneGeometry(1.65, 0.29),
  new T.MeshBasicMaterial({
    map: new T.CanvasTexture(gradient),
    transparent: true,
    depthWrite: false,
  }),
)
shadow.position.set(0.035, 0.008, -0.09)
scene.add(shadow)
new ResizeObserver(() => {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!h) return
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(w, h, false)
  camera.left = (-1.715 * w) / h
  camera.right = -camera.left
  camera.top = 3.15
  camera.bottom = -0.28
  camera.updateProjectionMatrix()
}).observe(canvas)
let yaw = -0.21,
  start,
  last = 0,
  time = 0,
  look = 0,
  drag = false
const axis = (e) =>
  document.documentElement.classList.contains('sideways')
    ? e.clientY
    : e.clientX
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  start = axis(e)
  drag = true
}
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    yaw += (axis(e) - start) * 0.015
    start = axis(e)
  }
}
canvas.onlostpointercapture = () => {
  drag = false
}
const lobby = document.querySelector('#lobby')
lobby.onpointermove = (e) => {
  if (e.pointerType !== 'mouse') return
  const rect = canvas.getBoundingClientRect()
  const center = document.documentElement.classList.contains('sideways')
    ? rect.top + rect.height / 2
    : rect.left + rect.width / 2
  look = T.MathUtils.clamp((axis(e) - center) / canvas.clientWidth, -0.38, 0.38)
}
let gaze = 0
function loop(now) {
  requestAnimationFrame(loop)
  const dt = Math.min(0.065, (now - last) / 1000)
  last = now
  if (document.hidden || lobby.hidden) return
  time += dt
  if (!drag)
    yaw = T.MathUtils.damp(
      yaw,
      Math.round(yaw / (2 * Math.PI)) * 2 * Math.PI - 0.21,
      1.8,
      dt,
    )
  gaze = T.MathUtils.damp(gaze, look, 4, dt)
  hero.body.rotation.y = T.MathUtils.damp(hero.body.rotation.y, yaw, 14, dt)
  const editing = !document.getElementById('editor').hidden
  const settings = window.rickPreview
  hero.preview(
    editing ? 0 : time,
    dt,
    editing ? 0 : gaze,
    reduced.matches,
    settings,
  )
  const extra =
    0.00545 * (settings.legs - 100) +
    0.0058 * (settings.torso - 100) +
    0.017 * (settings.head - 100)
  camera.top = 3.15 + Math.max(0, extra - 0.08)
  camera.right =
    ((camera.top - camera.bottom) * canvas.clientWidth) /
    (2 * canvas.clientHeight)
  camera.left = -camera.right
  camera.updateProjectionMatrix()
  renderer.render(scene, camera)
  canvas.classList.add('ready')
}
requestAnimationFrame(loop)
