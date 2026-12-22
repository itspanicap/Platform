import * as T from 'three'
import { createChibi } from './chibi.js'
import { toonSun } from './shadows.js'

const avatarCam = new T.OrthographicCamera(-1.02, 1.02, 1.02, -1.02, 0.1, 40)
avatarCam.position.set(0, 1.76, 8)
avatarCam.lookAt(0, 1.76, 0)

// Avatar export must never resize the visible canvas or reset its live pose.
const portraits = new WeakMap()
export async function portraitCanvas(renderer, outfit) {
  let portrait = portraits.get(renderer)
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
    portraits.set(renderer, portrait)
  }
  const { model, studio, target } = portrait
  model.dress(outfit)
  model.preview(0, 0, 0, true)
  return renderThumbnail(renderer, studio, avatarCam, target)
}

export async function renderThumbnail(renderer, studio, camera, target) {
  const alpha = renderer.getClearAlpha()
  const previous = renderer.getRenderTarget()
  const pixels = new Uint8Array(256 * 256 * 4)
  let read
  try {
    renderer.setClearAlpha(0)
    renderer.setRenderTarget(target)
    renderer.render(studio, camera)
    read = renderer.readRenderTargetPixelsAsync(target, 0, 0, 256, 256, pixels)
  } finally {
    renderer.setRenderTarget(previous)
    renderer.setClearAlpha(alpha)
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
  return output
}
