import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  BIOME1_END_Z,
  CREATURES,
  PLOTS,
  RUNWAY_START_Z,
  TUNNEL_HALF_W,
  biome1PathCenterX,
  createGroundCollider,
  rollTestCreature,
} from '../src/treats/catalog.js'
import {
  animateCreature,
  createBirchBar,
  createCookie,
  createCreatureById,
  createTreatsTable,
} from '../src/treats/models.js'
import { buildTreatsWorld } from '../src/treats/world.js'

function hasFinitePositions(obj) {
  let meshes = 0
  obj.traverse((child) => {
    if (!child.isMesh) return
    meshes++
    const pos = child.geometry?.getAttribute?.('position')
    assert.ok(pos && pos.count > 0, 'mesh has vertices')
    for (let i = 0; i < pos.array.length; i++) {
      assert.ok(Number.isFinite(pos.array[i]), 'vertex coordinate is finite')
    }
  })
  return meshes
}

test('Throw Treats creatures, birch bar, cookie, and table build clean finite meshes', () => {
  for (const def of CREATURES) {
    const rig = createCreatureById(def.id)
    assert.ok(rig.root instanceof T.Object3D)
    assert.ok(hasFinitePositions(rig.root) >= 1)
    animateCreature(rig, 1.25, 0.5)
    assert.ok(Number.isFinite(rig.body.position.y))
  }
  assert.ok(hasFinitePositions(createBirchBar()) >= 1)
  assert.ok(hasFinitePositions(createCookie()) >= 1)
  assert.ok(hasFinitePositions(createTreatsTable()) >= 1)
})

test('Throw Treats world builds Biome 1, 5 plots, low draw calls, and valid collisions', () => {
  const scene = new T.Scene()
  const world = buildTreatsWorld(scene)

  assert.equal(world.pullupBars.length, PLOTS.length)
  assert.equal(world.tables.length, PLOTS.length)
  assert.ok(world.obstacles.length > 20)
  assert.ok(world.flyingCookie instanceof T.Object3D)

  // Verify draw call budget stays lean after baking static decor & tunnel walls
  let meshCount = 0
  scene.traverse((child) => {
    if (child.isMesh) meshCount++
  })
  assert.ok(meshCount < 140, `expected lean draw-call count (<140), got ${meshCount}`)

  // Update tick runs without errors
  world.update(2.5, 0, 10)

  // Ground collider keeps player inside Biome 1 tunnel walls and plaza bounds
  const walk = createGroundCollider(world.obstacles)
  const p = { x: 0, z: RUNWAY_START_Z - 20 }
  walk(p, 500, 0, 1)
  assert.ok(p.x <= TUNNEL_HALF_W, `clamped inside right canyon wall: ${p.x}`)

  const pEnd = { x: 0, z: BIOME1_END_Z - 20 }
  walk(pEnd, 0, -50, 1)
  assert.ok(pEnd.z >= BIOME1_END_Z, `clamped before Biome 1 end wall: ${pEnd.z}`)

  // Winding Biome 1 path stays well inside the tunnel
  for (let z = RUNWAY_START_Z; z >= BIOME1_END_Z; z -= 5) {
    assert.ok(Math.abs(biome1PathCenterX(z)) < 3)
  }

  // Creature roll always returns a valid Biome 1 test creature
  const ids = new Set(CREATURES.map((c) => c.id))
  for (let i = 0; i < 30; i++) {
    const rolled = rollTestCreature(i / 30)
    assert.ok(ids.has(rolled.id))
  }
})
