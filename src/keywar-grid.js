import * as T from 'three'
import {
  ALPHABET,
  createKeyAtlasTexture,
  createLabelMaterial,
} from './keywar-models.js'

export const GRID_SIZE = 125
export const CHUNK_SIZE = 25
export const SPACING = 1.7
export const BASE_KEY_Y = 0.0
export const KEY_PRESS_DISTANCE = 0.6
export const KEY_PRESS_SPEED = 7.0
export const KEY_RAISE_SPEED = 3.5
export const LABEL_SEED = 1337

export const NICE_COLORS = [
  0x3399ff, // Blue
  0x1acc66, // Green
  0xff7326, // Orange
  0xbf40e6, // Purple
  0xf2cc0d, // Yellow
  0xff4099, // Pink/Magenta
  0x0dcccc, // Cyan
  0xe62626, // Red
  0x661ae6, // Indigo
  0x8ce61a, // Lime
]

export function worldToCell(x, z) {
  const half = ((GRID_SIZE - 1) * SPACING) / 2
  const gx = Math.max(
    0,
    Math.min(GRID_SIZE - 1, Math.round((x + half) / SPACING)),
  )
  const gz = Math.max(
    0,
    Math.min(GRID_SIZE - 1, Math.round((z + half) / SPACING)),
  )
  return [gx, gz]
}

export function cellToWorld(gx, gz) {
  const half = ((GRID_SIZE - 1) * SPACING) / 2
  return [gx * SPACING - half, gz * SPACING - half]
}

export function createKeyGrid(scene, models) {
  const root = new T.Group()
  scene.add(root)

  // Dark base floor underneath keycaps
  const arenaSize = GRID_SIZE * SPACING + 12
  const floor = new T.Mesh(
    new T.PlaneGeometry(arenaSize, arenaSize),
    new T.MeshStandardMaterial({ color: 0x131317, roughness: 0.9 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.1
  floor.receiveShadow = true
  root.add(floor)

  const keyGeo = models.keyGeo
  const keyMat = models.keyMat
  const labelOffsetY = models.keyTopY + 0.015

  const atlas = createKeyAtlasTexture()
  const labelGeo = new T.PlaneGeometry(1.06, 1.06)
  labelGeo.rotateX(-Math.PI / 2)
  const labelMat = createLabelMaterial(atlas)

  const chunksX = Math.ceil(GRID_SIZE / CHUNK_SIZE)
  const chunksZ = Math.ceil(GRID_SIZE / CHUNK_SIZE)
  const chunks = []

  const dummy = new T.Object3D()
  const white = new T.Color(1, 1, 1)

  for (let cx = 0; cx < chunksX; cx++) {
    for (let cz = 0; cz < chunksZ; cz++) {
      const startX = cx * CHUNK_SIZE
      const endX = Math.min(startX + CHUNK_SIZE, GRID_SIZE)
      const startZ = cz * CHUNK_SIZE
      const endZ = Math.min(startZ + CHUNK_SIZE, GRID_SIZE)
      const countX = endX - startX
      const countZ = endZ - startZ
      const total = countX * countZ

      const keyMesh = new T.InstancedMesh(keyGeo, keyMat, total)
      keyMesh.receiveShadow = true
      keyMesh.castShadow = false

      const lGeo = labelGeo.clone()
      const letterAttr = new Float32Array(total * 4)
      lGeo.setAttribute(
        'aLetter',
        new T.InstancedBufferAttribute(letterAttr, 4),
      )
      const labelMesh = new T.InstancedMesh(lGeo, labelMat, total)
      labelMesh.frustumCulled = true

      let idx = 0
      for (let gx = startX; gx < endX; gx++) {
        for (let gz = startZ; gz < endZ; gz++) {
          const [wx, wz] = cellToWorld(gx, gz)
          dummy.position.set(wx, BASE_KEY_Y, wz)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()

          keyMesh.setMatrixAt(idx, dummy.matrix)
          keyMesh.setColorAt(idx, white)

          dummy.position.set(wx, BASE_KEY_Y + labelOffsetY, wz)
          dummy.updateMatrix()
          labelMesh.setMatrixAt(idx, dummy.matrix)

          const charIdx =
            (((gx * 31 + gz * 17 + LABEL_SEED) % ALPHABET.length) +
              ALPHABET.length) %
            ALPHABET.length
          letterAttr[idx * 4] = charIdx % atlas.cols
          letterAttr[idx * 4 + 1] = Math.floor(charIdx / atlas.cols)
          letterAttr[idx * 4 + 2] = 0
          letterAttr[idx * 4 + 3] = 0
          idx++
        }
      }

      keyMesh.instanceMatrix.needsUpdate = true
      if (keyMesh.instanceColor) keyMesh.instanceColor.needsUpdate = true
      labelMesh.instanceMatrix.needsUpdate = true
      keyMesh.computeBoundingSphere()
      labelMesh.computeBoundingSphere()

      root.add(keyMesh, labelMesh)
      chunks.push({
        cx,
        cz,
        startX,
        startZ,
        countZ,
        keyMesh,
        labelMesh,
        letterAttr,
        dirtyMatrix: false,
        dirtyColor: false,
        dirtyLetter: false,
      })
    }
  }

  function getChunkAndIdx(gx, gz) {
    if (gx < 0 || gx >= GRID_SIZE || gz < 0 || gz >= GRID_SIZE) return null
    const cx = (gx / CHUNK_SIZE) | 0
    const cz = (gz / CHUNK_SIZE) | 0
    const chunk = chunks[cx * chunksZ + cz]
    const idx = (gx - chunk.startX) * chunk.countZ + (gz - chunk.startZ)
    return { chunk, idx }
  }

  const tmpColor = new T.Color()
  const activeBounces = new Map() // keyNum -> { t, duration, height }
  const activePress = new Map() // keyNum -> depth
  const pendingWaves = [] // { delay, cells, height, duration }
  const pressedSet = new Set()

  const keyNum = (gx, gz) => gx * GRID_SIZE + gz

  function setCellColorHex(gx, gz, hexOrColor) {
    const info = getChunkAndIdx(gx, gz)
    if (!info) return
    if (hexOrColor instanceof T.Color) tmpColor.copy(hexOrColor)
    else tmpColor.setHex(hexOrColor)
    info.chunk.keyMesh.setColorAt(info.idx, tmpColor)
    info.chunk.dirtyColor = true
  }

  function setCellCustomLabel(gx, gz, letter, colorHex = 0xaaff00) {
    setCellColorHex(gx, gz, colorHex)
    const info = getChunkAndIdx(gx, gz)
    if (!info) return
    const charIdx = ALPHABET.indexOf(letter.toUpperCase())
    if (charIdx === -1) return
    const base = info.idx * 4
    info.chunk.letterAttr[base] = charIdx % atlas.cols
    info.chunk.letterAttr[base + 1] = Math.floor(charIdx / atlas.cols)
    info.chunk.letterAttr[base + 2] = 1
    info.chunk.dirtyLetter = true
  }

  function resetCellLabel(gx, gz, restoreColor = 0xffffff) {
    setCellColorHex(gx, gz, restoreColor)
    const info = getChunkAndIdx(gx, gz)
    if (!info) return
    const charIdx =
      (((gx * 31 + gz * 17 + LABEL_SEED) % ALPHABET.length) +
        ALPHABET.length) %
      ALPHABET.length
    const base = info.idx * 4
    info.chunk.letterAttr[base] = charIdx % atlas.cols
    info.chunk.letterAttr[base + 1] = Math.floor(charIdx / atlas.cols)
    info.chunk.letterAttr[base + 2] = 0
    info.chunk.dirtyLetter = true
  }

  function setKeyVisualDepth(gx, gz, depth) {
    const info = getChunkAndIdx(gx, gz)
    if (!info) return
    const [wx, wz] = cellToWorld(gx, gz)
    const y = BASE_KEY_Y - depth * KEY_PRESS_DISTANCE
    dummy.position.set(wx, y, wz)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    info.chunk.keyMesh.setMatrixAt(info.idx, dummy.matrix)
    dummy.position.set(wx, y + labelOffsetY, wz)
    dummy.updateMatrix()
    info.chunk.labelMesh.setMatrixAt(info.idx, dummy.matrix)
    info.chunk.dirtyMatrix = true
  }

  function triggerBounce(gx, gz, height = 1.4, duration = 0.45) {
    if (activeBounces.size >= 140) return
    activeBounces.set(keyNum(gx, gz), { t: 0, duration, height, gx, gz })
  }

  function triggerWave(cells, ox, oz, height = 1.4, duration = 0.45, ringDelay = 0.025) {
    if (!cells.length) return
    const byRing = new Map()
    for (const [gx, gz] of cells) {
      if (Math.hypot(gx - ox, gz - oz) > 36) continue
      const ring = Math.round(Math.hypot(gx - ox, gz - oz))
      if (!byRing.has(ring)) byRing.set(ring, [])
      byRing.get(ring).push([gx, gz])
    }
    for (const [ring, list] of byRing.entries()) {
      if (ring === 0) {
        for (const [gx, gz] of list) triggerBounce(gx, gz, height, duration)
      } else {
        pendingWaves.push({
          delay: ring * ringDelay,
          cells: list,
          height,
          duration,
        })
      }
    }
  }

  function step(dt, entities, camX, camZ) {
    // Process pending wave rings
    for (let i = pendingWaves.length - 1; i >= 0; i--) {
      const w = pendingWaves[i]
      w.delay -= dt
      if (w.delay <= 0) {
        pendingWaves.splice(i, 1)
        for (const [gx, gz] of w.cells) {
          triggerBounce(gx, gz, w.height, w.duration)
        }
      }
    }

    pressedSet.clear()
    const maxDistSq = 48 * 48
    for (const ent of entities) {
      if (ent.isDead) continue
      if (ent.trail) {
        for (const [tx, tz] of ent.trail) {
          const [wx, wz] = cellToWorld(tx, tz)
          if ((wx - camX) ** 2 + (wz - camZ) ** 2 < maxDistSq) {
            const k = keyNum(tx, tz)
            pressedSet.add(k)
            if (!activePress.has(k)) activePress.set(k, 0)
          }
        }
      }
      if (!ent.airborne) {
        const [wx, wz] = cellToWorld(ent.gx, ent.gz)
        if ((wx - camX) ** 2 + (wz - camZ) ** 2 < maxDistSq) {
          const k = keyNum(ent.gx, ent.gz)
          pressedSet.add(k)
          if (!activePress.has(k)) activePress.set(k, 0)
        }
      }
    }

    for (const [k, b] of activeBounces.entries()) {
      if (pressedSet.has(k)) {
        activeBounces.delete(k)
        continue
      }
      b.t += dt
      const p = b.t / b.duration
      if (p >= 1) {
        activeBounces.delete(k)
        setKeyVisualDepth(b.gx, b.gz, 0)
      } else {
        const arc = Math.sin(p * Math.PI)
        setKeyVisualDepth(b.gx, b.gz, -arc * b.height)
      }
    }

    for (const [k, cur] of activePress.entries()) {
      if (activeBounces.has(k)) continue
      const target = pressedSet.has(k) ? 1 : 0
      const spd = target > cur ? KEY_PRESS_SPEED : KEY_RAISE_SPEED
      const next =
        cur < target
          ? Math.min(target, cur + spd * dt)
          : Math.max(target, cur - spd * dt)
      const gx = (k / GRID_SIZE) | 0
      const gz = k % GRID_SIZE
      setKeyVisualDepth(gx, gz, next)
      if (next === 0 && target === 0) activePress.delete(k)
      else activePress.set(k, next)
    }

    // Flush dirty GPU buffers
    for (const ch of chunks) {
      if (ch.dirtyMatrix) {
        ch.keyMesh.instanceMatrix.needsUpdate = true
        ch.labelMesh.instanceMatrix.needsUpdate = true
        ch.dirtyMatrix = false
      }
      if (ch.dirtyColor && ch.keyMesh.instanceColor) {
        ch.keyMesh.instanceColor.needsUpdate = true
        ch.dirtyColor = false
      }
      if (ch.dirtyLetter) {
        ch.labelMesh.geometry.attributes.aLetter.needsUpdate = true
        ch.dirtyLetter = false
      }
    }
  }

  function resetAll() {
    activeBounces.clear()
    activePress.clear()
    pendingWaves.length = 0
    for (const ch of chunks) {
      for (let i = 0; i < ch.keyMesh.count; i++) {
        ch.keyMesh.setColorAt(i, white)
      }
      ch.dirtyColor = true
    }
  }

  return {
    root,
    setCellColorHex,
    setCellCustomLabel,
    resetCellLabel,
    triggerBounce,
    triggerWave,
    step,
    resetAll,
  }
}
