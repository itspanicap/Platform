import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  BIOME1_END_Z,
  CREATURES,
  LANDING_FLOOR_Y,
  PLOTS,
  RUNWAY_START_Z,
  THROW_LINE_Z,
  biome1PathCenterX,
  computeFlightLuck,
  computeThrowDistance,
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

test('Throw Treats world builds bright non-black shaders, compact arena, cliff drop & Biome 1', () => {
  const scene = new T.Scene()
  const world = buildTreatsWorld(scene)

  assert.equal(world.pullupBars.length, PLOTS.length)
  assert.equal(world.tables.length, PLOTS.length)
  assert.ok(world.obstacles.length > 20)
  assert.ok(world.flyingCookie instanceof T.Object3D)
  assert.ok(LANDING_FLOOR_Y < -5, 'cliff drops down into Biome 1 valley')
  assert.ok(Math.abs(THROW_LINE_Z) <= 10, 'compact run distance to throw line')

  // Guard against black-ground bug: no mesh may have vertexColors=true without a geometry color attribute!
  let meshCount = 0
  scene.traverse((child) => {
    if (!child.isMesh) return
    meshCount++
    const mats = Array.isArray(child.material) ? child.material : [child.material]
    for (const m of mats) {
      if (m?.vertexColors) {
        assert.ok(
          child.geometry.getAttribute('color'),
          `mesh with vertexColors=true must have geometry color attribute (${child.name || child.type})`,
        )
      }
    }
  })
  assert.ok(meshCount < 130, `expected lean draw-call count (<130), got ${meshCount}`)

  // Update tick runs without errors
  world.update(2.5, 0.016, 0, 4, 10)
  world.trail.reset(0, 1, -11, [0.9, 0.65, 0.28])
  world.trail.update(0, 2, -14, 100, 0.21, null)
  world.landParticles.spawn(0, LANDING_FLOOR_Y, -25, 18)
  world.landParticles.update(0.016)

  // Ground collider keeps player on upper plaza and prevents falling off cliff
  const walk = createGroundCollider(world.obstacles)
  const p = { x: 0, z: 0 }
  walk(p, 0, -50, 1)
  assert.ok(p.z >= RUNWAY_START_Z + 1.0, `clamped before cliff drop: ${p.z}`)

  // Winding Biome 1 path stays well inside the canyon tunnel
  for (let z = RUNWAY_START_Z; z >= BIOME1_END_Z; z -= 5) {
    assert.ok(Math.abs(biome1PathCenterX(z)) < 3)
  }

  // Exact Throw a cookie distance & luck scaling
  assert.ok(computeThrowDistance(30) > computeThrowDistance(11))
  assert.equal(computeFlightLuck(0), 1)
  assert.ok(computeFlightLuck(60) > 3.5)

  const ids = new Set(CREATURES.map((c) => c.id))
  for (let i = 0; i < 30; i++) {
    const rolled = rollTestCreature(1 + i * 0.2)
    assert.ok(ids.has(rolled.id))
  }
})
