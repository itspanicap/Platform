import { toonSun } from './shadows.js'
import { clock } from './mesh.js'
import { isPack } from './extras.js'
import * as T from 'three'
import { watchOutfit, shop } from './wardrobe.js'
import { createChibi } from './chibi.js'
const canvas = document.querySelector('#stage canvas')
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-2, 2, 3, -0.5, 0.1, 40)
const hero = createChibi()
const haircutHeight = {
  longlocs: 3.08,
  ribbon: 3.36,
  highfade: 3.18,
  wolf: 3.04,
  static: 3.23,
  locs: 3.04,
  wave: 2.9,
  coils: 3.19,
  quiff: 2.94,
  bob: 2.91,
  ringlets: 3.06,
  braids: 3.01,
  fluffy: 3.03,
  frost: 3.15,
  silk: 2.89,
  tails: 3.01,
}
let targetHeight,
  viewFromBack = false,
  widthNeeded = 0
watchOutfit((look) => {
  hero.dress(look)
  widthNeeded = look.bag === 'wings' ? 3.2 : look.pet ? 2.8 : 0
  viewFromBack = isPack(shop.fitting?.id)
  targetHeight =
    look.hat === 'hat'
      ? look.hair
        ? 3.78
        : 3.43
      : Math.max(
          look.hat ? 3.4 : look.audio && !look.onNeck ? 3.22 : 0,
          look.ears ? (look.hat ? 3.54 : 3.16) : 0,
          haircutHeight[look.hair] ?? 2.62,
        )
  if (look.ears === 'sparks')
    targetHeight = Math.max(
      targetHeight,
      look.hat ? 4 : look.hair ? 3.73 : 3.39,
    )
  if (look.pet) targetHeight = Math.max(targetHeight, 3)
})
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const sun = toonSun()
scene.add(
  hero.body,
  sun,
)
camera.position.set(0, 1.1, 8)
camera.lookAt(0, 0, 0)
const gradient = document.createElement('canvas')
gradient.width = gradient.height = 128
const ctx = gradient.getContext('2d'),
  g = ctx.createRadialGradient(64, 64, 1, 64, 64, 64)
g.addColorStop(0, '#160e3077')
g.addColorStop(0.96, '#160e3055')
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
// Leave the feet anchored as the silhouette changes height.
let frameHeight = targetHeight,
  aspect = 1
function frame(height) {
  frameHeight = height
  camera.left = (-height * aspect) / 2
  camera.right = -camera.left
  camera.top = height * 0.918
  camera.bottom = camera.top - height
  camera.updateProjectionMatrix()
}
let lastW = 0,
  lastH = 0,
  lastDpr = 0
new ResizeObserver(() => {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  const dpr = Math.min(devicePixelRatio, 2)
  if (w === lastW && h === lastH && dpr === lastDpr) return
  lastW = w
  lastH = h
  lastDpr = dpr
  renderer.setPixelRatio(dpr)
  renderer.setSize(w, h, false)
  aspect = w / h
  frame(frameHeight)
  renderer.render(scene, camera)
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
const panel = document.querySelector('#profile')
lobby.onpointermove = (e) => {
  if (e.pointerType !== 'mouse') return
  if (lobby.classList.contains('dressing')) {
    look = 0
    return
  }
  const rect = canvas.getBoundingClientRect()
  const center = document.documentElement.classList.contains('sideways')
    ? rect.top + rect.height / 2
    : rect.left + rect.width / 2
  look = T.MathUtils.clamp((axis(e) - center) / canvas.clientWidth, -0.38, 0.38)
}
const faceTab = document.querySelector('.categories [data-icon="face"]')
let gaze = 0
function loop(now) {
  requestAnimationFrame(loop)
  if (document.hidden || lobby.hidden || !panel.hidden) return
  const inWardrobe = lobby.classList.contains('dressing')
  // Idle breathing needs fewer redraws. Keep dragging, tracking and dancing fluid.
  const idle =
    !inWardrobe &&
    !drag &&
    Math.abs(gaze - look) < 0.01 &&
    Math.abs(hero.body.rotation.y - yaw) < 0.005 &&
    (time % 23 < 14 || time % 23 > 17.45)
  if (idle && now - last < 32) return
  const dt = Math.min(0.065, (now - last) / 1000)
  last = now
  time += dt
  clock.value = reduced.matches ? 0 : time
  const goal = Math.max(targetHeight, widthNeeded / aspect)
  if (frameHeight !== goal) {
    const snap = reduced.matches || Math.abs(frameHeight - goal) < 0.002
    frame(snap ? goal : T.MathUtils.damp(frameHeight, goal, 13, dt))
  }
  const faceFront = inWardrobe && faceTab.ariaPressed === 'true'
  const home = faceFront ? 0 : viewFromBack ? Math.PI - 0.42 : -0.21
  if (!drag)
    yaw = T.MathUtils.damp(
      yaw,
      Math.round((yaw - home) / (2 * Math.PI)) * 2 * Math.PI + home,
      1.8,
      dt,
    )
  gaze = T.MathUtils.damp(gaze, inWardrobe ? 0 : look, 4, dt)
  const lastYaw = hero.body.rotation.y
  hero.body.rotation.y = T.MathUtils.damp(hero.body.rotation.y, yaw, 14, dt)
  const turn = T.MathUtils.clamp(
    (hero.body.rotation.y - lastYaw) / Math.max(0.001, dt * 8),
    -1,
    1,
  )
  hero.preview(time, dt, gaze, reduced.matches, turn, !inWardrobe)
  renderer.render(scene, camera)
  if (!canvas.classList.contains('ready')) canvas.classList.add('ready')
}
requestAnimationFrame(loop)

const avatarCam = new T.OrthographicCamera(-1.02, 1.02, 1.02, -1.02, 0.1, 40)
avatarCam.position.set(0, 1.76, 8)
avatarCam.lookAt(0, 1.76, 0)

// Avatar export must never resize the visible canvas or reset its live pose.
let portrait
export async function captureAvatarWebp(quality = 0.74) {
  if (!portrait) {
    const model = createChibi()
    const studio = new T.Scene()
    studio.add(model.body, toonSun())
    model.body.rotation.y = -0.14
    const target = new T.WebGLRenderTarget(256, 256, {
      samples: 4,
      colorSpace: T.SRGBColorSpace,
    })
    portrait = { model, studio, target }
  }
  const { model, studio, target } = portrait
  model.dress(shop.snapshot().outfit)
  model.preview(0, 0, 0, true)
  const previous = renderer.getRenderTarget()
  const pixels = new Uint8Array(256 * 256 * 4)
  let read
  try {
    renderer.setRenderTarget(target)
    renderer.render(studio, avatarCam)
    read = renderer.readRenderTargetPixelsAsync(target, 0, 0, 256, 256, pixels)
  } finally {
    renderer.setRenderTarget(previous)
  }
  await read
  const output = document.createElement('canvas')
  output.width = output.height = 256
  const ctx = output.getContext('2d')
  const image = ctx.createImageData(256, 256)
  const stride = 256 * 4
  for (let y = 0; y < 256; y++)
    image.data.set(pixels.subarray(y * stride, (y + 1) * stride), (255 - y) * stride)
  ctx.putImageData(image, 0, 0)
  return new Promise(resolve => output.toBlob(resolve, 'image/webp', quality))
}
