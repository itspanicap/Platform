import { isPack } from '../src/extras.js'
import * as T from 'three'
import { createChibi } from '../src/chibi.js'
import { faceSlots, items, readOutfit } from '../src/wardrobe.js'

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
    const { slot } = items.find((item) => item.id === id)
    const face = faceSlots.includes(slot)
    // A neutral swatch for pieces that inherit the player's dye.
    hero.dress({
      ...readOutfit({ shirt: null, pants: null, hair: null, [slot]: id }),
      beardColor: id === 'santaBeard' ? 'f5f2e9' : '48332f',
      hairColor: face ? '48332f' : 'e0d7d3',
    })
    hero.preview(0, 0, 0, true)
    // Backpacks face away from the player. Show the decorated side on the card.
    hero.body.rotation.y = face
      ? 0
      : (id === 'burger' ? -0.88 : -0.34) + (isPack(id) ? Math.PI : 0)
    for (const part of Object.values(hero.parts)) part.visible = false
    hero.parts.HeadShell.visible = face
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
    renderer.render(scene, camera)
    ctx.clearRect(0, 0, 512, 512)
    ctx.drawImage(renderer.domElement, 0, 0, 512, 512)
    const url = canvas.toDataURL('image/webp', 0.94)
    if (!url.startsWith('data:image/webp;base64,'))
      throw new Error('WebP unavailable')
    cards.push({ id, webp: url.split(',')[1] })
  }
  renderer.dispose()
  return cards
}
