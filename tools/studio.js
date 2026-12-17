import { clock } from '../src/mesh.js'
import { isPack } from '../src/extras.js'
import * as T from 'three'
import { createChibi } from '../src/chibi.js'
import {
  variants,
  variantCard,
  faceSlots,
  items,
  readOutfit,
} from '../src/wardrobe.js'

// All items use the same projection, neutral pose and soft studio lights.
// Fit the visible vertices in camera space, including skinned clothing,
// nested hat parts and both ears. Only zoom and centring vary by item.
function frame(camera, body) {
  const box = new T.Box3(),
    point = new T.Vector3()
  body.updateMatrixWorld(true)
  body.traverseVisible((mesh) => {
    if (!mesh.isMesh) return
    const transform = new T.Matrix4().multiplyMatrices(
      camera.matrixWorldInverse,
      mesh.matrixWorld,
    )
    // Shader billboards expand from their centres in camera space.
    if (mesh.geometry.attributes.seed) {
      const sparks = mesh.name === 'sparks'
      const scale = transform.getMaxScaleOnAxis()
      const halfWidth = (sparks ? 0.28 : 0.46) * scale
      const rise = (sparks ? 0.256 : 0.66) * scale
      for (let i = 0; i < mesh.geometry.attributes.position.count; i += 4) {
        mesh.getVertexPosition(i, point).applyMatrix4(transform)
        box.expandByPoint(point.clone().add(new T.Vector3(-halfWidth, 0, 0)))
        box.expandByPoint(point.clone().add(new T.Vector3(halfWidth, rise, 0)))
      }
      return
    }
    for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
      box.expandByPoint(
        mesh.getVertexPosition(i, point).applyMatrix4(transform),
      )
    }
  })
  const size = box.getSize(point)
  const radius = Math.max(size.x, size.y) / 1.76
  if (!Number.isFinite(radius) || radius <= 0)
    throw new Error('Empty or invalid item')
  const { x, y } = box.getCenter(point)
  camera.left = x - radius
  camera.right = x + radius
  camera.bottom = y - radius
  camera.top = y + radius
  camera.updateProjectionMatrix()
}

export async function renderCards(ids) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(1024, 1024)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 40)
  camera.position.set(0, 1.85, 8)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const key = new T.DirectionalLight(0xfff4eb, 1.58)
  key.position.set(-5, 8, 4)
  const rim = new T.DirectionalLight(0xededff, 1.79)
  rim.position.set(4, 4, -5)
  const hero = createChibi()
  scene.add(
    hero.body,
    key,
    rim,
    new T.HemisphereLight(0xfff8ff, 0xe3ccec, 1.43),
  )
  const cards = []
  for (const id of ids) {
    const options = variants[id]?.options ?? []
    const indices = options.map((_, index) => index)
    if (!indices.length || id === 'phones') indices.unshift(-1)
    for (const index of indices) {
      const card = index < 0 ? id : variantCard(id, index)
      const preference =
        index < 0 ? {} : { [variants[id].key]: options[index][0] }
      const headset = id === 'phones' && index >= 0
      clock.value = 0
      const { slot } = items.find((item) => item.id === id)
      const face = faceSlots.includes(slot)
      // A neutral swatch for pieces that inherit the player's dye.
      hero.dress({
        ...readOutfit({
          shirt: headset ? 'sky' : null,
          pants: null,
          hair: headset ? 'wave' : null,
          [slot]: id,
          ...preference,
        }),
        beardColor: id === 'santaBeard' ? 'f5f2e9' : '48332f',
        hairColor: headset ? '473136' : face ? '48332f' : 'e0d7d3',
      })
      hero.preview(0, 0, 0, true)
      // Backpacks face away from the player. Show the decorated side on the card.
      hero.body.rotation.y = face
        ? 0
        : (id === 'burger'
            ? -0.88
            : id === 'wings' || id === 'sparks'
              ? 0
              : id === 'bee'
                ? 0.79
                : -0.34) + (isPack(id) ? Math.PI : 0)
      for (const part of Object.values(hero.parts)) part.visible = false
      hero.parts.HeadShell.visible = face || headset

      for (const name of ['Chest', 'Head'])
        hero.body.getObjectByName(name).rotation.set(0, 0, 0)
      if (face)
        hero.body.getObjectByName('Head').rotation.x = -Math.atan2(1.85, 8)
      const pending = []
      hero.body.traverseVisible((mesh) => {
        const map = mesh.material?.map
        if (map)
          pending.push(
            new Promise((resolve, reject) => {
              const timeout = setTimeout(
                () => reject(new Error('Missing print: ' + id)),
                5000,
              )
              function check() {
                if (!map.image) return requestAnimationFrame(check)
                clearTimeout(timeout)
                resolve(map.image.decode())
              }
              check()
            }),
          )
      })
      await Promise.all(pending)
      frame(camera, hero.body)
      const frames = []
      for (let i = 0; i < (id === 'sparks' ? 10 : 1); i++) {
        clock.value = i / 16
        renderer.render(scene, camera)
        ctx.clearRect(0, 0, 512, 512)
        ctx.drawImage(renderer.domElement, 0, 0, 512, 512)
        if (id === 'sparks') {
          // Quantise the soft alpha tails before lossless WebP alpha encoding.
          const image = ctx.getImageData(0, 0, 512, 512)
          for (let j = 3; j < image.data.length; j += 4)
            image.data[j] = Math.round(image.data[j] / 17) * 17
          ctx.putImageData(image, 0, 0)
        }
        const url = canvas.toDataURL(
          'image/webp',
          id === 'sparks' ? 0.75 : 0.94,
        )
        if (!url.startsWith('data:image/webp;base64,'))
          throw new Error('WebP unavailable')
        frames.push(url.split(',')[1])
      }
      cards.push({ id: card, frames })
    }
  }
  renderer.dispose()
  return cards
}
