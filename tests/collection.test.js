import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { labels } from '../src/collection/catalog.js'
import { setUpMarket } from '../src/collection/park.js'

test('Lake Park contains every catalog entry, with finite animated geometry and a clear spawn', (t) => {
  // Geometry construction needs canvas handles, but no WebGL or pixel output.
  const ctx = new Proxy(
    {
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    },
    { get: (target, key) => target[key] ?? (() => {}) },
  )
  const previous = globalThis.document
  t.after(() => {
    if (previous) globalThis.document = previous
    else delete globalThis.document
  })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  const scene = new T.Scene()
  const obstacles = []
  const update = setUpMarket(scene, obstacles)
  assert.equal(Object.keys(labels).length, 42)
  for (const key of Object.keys(labels)) {
    const entry = scene.getObjectByName(key)
    assert.ok(entry, key)
    assert.ok(!new T.Box3().setFromObject(entry).isEmpty(), key)
  }
  for (const [x, z, radius] of obstacles) assert.ok(Math.hypot(x, z) > radius)
  const camera = new T.PerspectiveCamera()
  camera.position.set(0, 4, 6)
  update(3.52, camera)
  scene.updateMatrixWorld(true)
  let contacts = 0
  scene.traverse((node) => {
    assert.ok(node.matrixWorld.elements.every(Number.isFinite), node.name)
    if (node.isInstancedMesh) contacts += node.count
    if (node.isMesh) assert.ok(node.geometry.attributes.position.array.every(Number.isFinite))
  })
  assert.ok(contacts >= 42)
})
