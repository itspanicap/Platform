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
let height = 3.3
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
  camera.top = height - 0.2
  camera.right = (height * w) / h / 2
  camera.left = -camera.right
  camera.updateProjectionMatrix()
  renderer.render(scene, camera)
}
new ResizeObserver(draw).observe(canvas)
const axis = (e) =>
  document.documentElement.classList.contains('sideways')
    ? e.clientY
    : e.clientX
let start
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  start = axis(e)
}
canvas.onpointermove = (e) => {
  if (!canvas.hasPointerCapture(e.pointerId)) return
  model.body.rotation.y += ((axis(e) - start) * 5) / canvas.clientWidth
  start = axis(e)
  draw()
}
export function showSkin(outfit) {
  const look = readOutfit(outfit)
  model.dress(look)
  model.body.rotation.y = -0.24
  model.preview(0, 0, 0, true)
  height = look.hat || look.ears || look.bag === 'wings' ? 4.1 : 3.5
  draw()
  canvas.style.opacity = '1'
}
