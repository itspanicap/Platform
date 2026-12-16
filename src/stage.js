import * as T from 'three'
import { createHero } from './hero'
import binary from './body.bin?inline&url'
const canvas = document.querySelector('canvas')
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-2, 2, 3, -0.5, 0.1, 40)
const hero = createHero(
  Uint8Array.from(atob(binary.split(',')[1]), (c) => c.charCodeAt(0)).buffer,
)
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
  new T.PlaneGeometry(2.15, 0.4),
  new T.MeshBasicMaterial({
    map: new T.CanvasTexture(gradient),
    transparent: true,
    depthWrite: false,
  }),
)
shadow.position.set(0.09, 0.02, -0.23)
scene.add(shadow)
new ResizeObserver(() => {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!h) return
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(w, h, false)
  camera.left = (-1.57 * w) / h
  camera.right = -camera.left
  camera.top = 2.83
  camera.bottom = -0.31
  camera.updateProjectionMatrix()
}).observe(canvas)
let yaw = -0.32,
  start,
  last = 0,
  time = 0,
  dance = -10,
  next = 12
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  start = e.clientX
}
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    yaw += (e.clientX - start) * 0.017
    start = e.clientX
  }
}
const bone = (n) => hero.body.skeleton.getBoneByName(n)
const hips = bone('Hips'),
  chest = bone('Chest')
function boogie() {
  dance = time
  next = time + 18
}
document.querySelector('#dance').onclick = boogie
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function loop(now) {
  requestAnimationFrame(loop)
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (document.hidden || document.body.classList.contains('loading')) return
  time += dt
  if (
    time > next &&
    !reduced.matches &&
    localStorage.getItem('deck-motion') !== 'false'
  )
    boogie()
  hero.animate(time, dt, 0, false, 0, 0, 0, 0)
  const t = time - dance,
    f =
      T.MathUtils.smoothstep(t, 0, 0.45) *
      (1 - T.MathUtils.smoothstep(t, 3, 3.6))
  const beat = Math.sin(t * 7),
    bounce = beat * beat
  hips.position.x = 0.105 * f * beat
  hips.position.y += f * (0.05 - 0.09 * bounce)
  chest.rotation.z += f * beat * 0.23
  chest.rotation.y += f * 0.34 * Math.cos(t * 7)
  for (const s of [-1, 1]) {
    const side = s > 0 ? '.L' : '.R'
    bone('UpperArm' + side).rotation.z += s * f * (1.27 + s * beat * 0.93)
    bone('Elbow' + side).rotation.x -= f * 0.55
    bone('Thigh' + side).rotation.x -= f * 0.52 * Math.max(0, s * beat)
    bone('Knee' + side).rotation.x += f * 0.75 * Math.max(0, s * beat)
  }
  hero.body.rotation.y = T.MathUtils.damp(hero.body.rotation.y, yaw, 13, dt)
  renderer.render(scene, camera)
}
requestAnimationFrame(loop)
