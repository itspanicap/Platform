import { buildDeck } from './architecture.js'
import { hologram } from './hologram.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { wallShell } from './walls.js'
import * as T from 'three'
import { collection } from '../collection/pack.js'
import { addContactShadow } from '../collection/finish.js'
import { toonSun } from '../shadows.js'
import { villa, wings, stairs, slope } from './villa.js'
import { paintDeck, graffiti } from './paintwork.js'
import { landmark, surroundings } from './landmarks.js'
import {
  bake,
  group,
  box,
  disguise,
  furnish,
  navy,
  white,
  oak,
  oval,
  poolSurface,
  gardenDecor,
} from './models.js'

// Bake parquet, tile joints, woven rugs and soft contact shadows into one floor map.
function floorMap(f, { id, furniture, props, walls }) {
  const tile = document.createElement('canvas')
  const pxPerMeter = 32
  tile.width = 44 * pxPerMeter
  tile.height = (f ? 32 : 50) * pxPerMeter
  const c = tile.getContext('2d')
  c.scale(pxPerMeter, pxPerMeter)
  c.translate(22, 16)
  function rect(x, z, w, d, r, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, r)
    c.fill()
  }
  if (id !== 'villa') paintDeck(c, rect, f, id)
  else {
    rect(0, 0, 44, 32, 0, '#c7cad5')
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 20; j++)
        rect(
          (i - 12.5) * 1.75,
          (j - 9.5) * 1.75,
          1.73,
          1.73,
          0.02,
          (i + j) % 3 ? '#ecebf1' : '#e6e7ef',
        )
    function wood(x, z, w, d) {
      c.save()
      c.beginPath()
      c.rect(x - w / 2, z - d / 2, w, d)
      c.clip()
      c.fillStyle = '#bd8761'
      c.fillRect(-22, -16, 44, 50)
      const colors = ['#edbc8c', '#f0c190', '#efbd8d', '#f5ca9d', '#f3c698']
      for (let i = 0; i < 102; i++)
        for (let j = 0; j < 15; j++) {
          const xx = -26 + j * 3.82 + ((i * 1.76) % 3.82),
            zz = -16 + i * 0.5
          rect(xx, zz, 3.8, 0.489, 0.013, colors[(i * 3 + j * 2) % 5])
          for (let k = 0; k < 5; k++)
            rect(xx + Math.sin(k + i), zz - 0.17 + k * 0.08, 0.92, 0.012, 0.005, '#ba6e3518')
        }
      c.restore()
    }
    wood(0, -5.5, 12, 21)
    for (const sign of [-1, 1]) wood(sign * 18, 0, 8, 32)
    wood(f ? -10 : 10, 0, 8, 32)
    if (f) wood(0, 10, 12, 12)
    else {
      rect(0, 25, 44, 18, 0, '#83c948')
      for (let i = 0; i < 22; i++)
        for (let j = 0; j < 9; j++)
          if ((i + j) % 2) rect(-21 + i * 2, 17 + j * 2, 2, 2, 0, '#8bd050')
      wood(1, 25, 17, 14)
      wood(15, 26, 10, 14)
      for (let i = 0; i < 14; i++) rect(-17, 17 + i * 1.18, 2.24, 1, 0.13, '#fff1d9')
      for (let i = 0; i < 18; i++) rect(-14.8 + i * 1.77, 17.24, 1.65, 1.23, 0.11, '#fff1d9')
      rect(17, 18.45, 2.24, 1, 0.13, '#fff1d9')
      for (const [x, z] of [
        [15.78, 21.51],
        [-10.61, 26.37],
      ]) {
        rect(x + 0.39, z - 0.27, 4, 3.98, 1.99, '#42255342')
      }
      for (let i = 0; i < 1000; i++) {
        const x = 21.8 * Math.sin(783 * i),
          z = 25 + 8.8 * Math.sin(58.98 * i)
        if ((x < -18.3 || (x > -15.7 && x < -7.55) || x > 20.1) && z > 18.28)
          rect(x, z, 0.15, 0.07, 0.035, i % 3 ? '#67b642' : '#a3d855')
      }
    }
    function rug(x, z, w, d, color, line) {
      for (const [inset, fill] of [
        [0, '#59497844'],
        [0.065, color],
        [0.38, line],
        [0.45, color],
        [0.56, line],
        [0.6, color],
      ]) {
        rect(x, z, w - inset, d - inset, 0.48, fill)
      }
      for (let i = 0; i < w * 9; i++)
        rect(x - w * 0.5 + i / 9, z, 0.018, d - 0.63, 0.006, '#ffffff0d')
      for (const s of [-1, 1])
        for (const t of [-1, 1]) {
          c.save()
          c.translate(x + s * (w / 2 - 0.63), z + t * (d / 2 - 0.62))
          c.rotate(Math.PI / 4)
          rect(0, 0, 0.24, 0.24, 0.02, line)
          c.restore()
        }
    }
    if (f) rug(0, -2.65, 8.34, 5.93, '#434270', '#a6cbfc')
    else rug(-3.41, -3.1, 4.6, 4.81, '#5471af', '#a6cbfc')
    if (f) for (const z of [-8.4, 7.18]) rug(-9.8, z, 6.7, 6, '#498eaa', '#9ee4e9')
    else rug(-10, 10.57, 6.8, 5.45, '#49a9a7', '#b8fff6')
    if (f) {
      rug(-18, -9.73, 6.75, 6.2, '#885586', '#ffcba3')
      rug(18, -11.46, 6.85, 6.92, '#405995', '#9fe2ef')
      rug(0, 6.56, 7.94, 5.22, '#825d99', '#fbd9c9')
      rug(18, 9.04, 6.65, 5.62, '#385366', '#b9dbc1')
    } else {
      rug(10, -12.98, 6.32, 4.7, '#485288', '#98e5eb')
      rug(18, -10.14, 6.6, 6.44, '#63559d', '#ffd8ad')
      rug(-18, 9.53, 6.59, 6.53, '#4d919b', '#ffd994')
    }
    if (!f) rug(-9.15, -12.24, 1.66, 3.08, '#477880', '#f7d097')
  }
  c.translate(-wings[f][0], -wings[f][1])
  // These have model contacts or a painted canopy shadow already.
  const ownShadow = new Set(['picnic', 'bar', 'dinner', 'palm', 'parasol', 'sunshade'])
  const footprints = furniture[f].filter(([kind]) => !ownShadow.has(kind)).map((a) => a.slice(1))
  for (const [x, z, w, d, yaw = 0] of [
    ...walls.filter((a) => a[4] === f).map((a) => a.slice(0, 4)),
    ...footprints,
  ]) {
    c.save()
    c.translate(x, z)
    // Footprint dimensions already account for quarter turns.
    const quarter = Math.PI / 2
    c.rotate(Math.round(yaw / quarter) * quarter - yaw)
    c.shadowColor = '#44305b99'
    c.shadowBlur = 20
    c.shadowOffsetX = 6
    c.shadowOffsetY = -3
    rect(0, 0, w, d, Math.min(0.2, d / 2, w / 2), '#42304c45')
    c.restore()
  }
  c.shadowColor = 'transparent'
  for (const { x, z, kind } of props[f])
    if (id !== 'villa') {
      const shade = c.createRadialGradient(x, z, 0, x, z, 0.91)
      shade.addColorStop(0, '#21143f95')
      shade.addColorStop(1, '#21143f00')
      rect(x, z, 2, 2, 0, shade)
    } else if (kind === 'light') {
      const glow = c.createRadialGradient(x, z, 0, x, z, 1.62)
      glow.addColorStop(0, '#fff09be6')
      glow.addColorStop(1, '#ffb31c00')
      rect(x, z, 3.4, 3.4, 0, glow)
    }
  if (!f && id === 'villa') c.clearRect(-5.5, 21.5, 13, 9)
  const texture = new T.CanvasTexture(tile)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

let assets
export function buildVilla(scene, plan = villa) {
  const { id, furniture, props, targets, walls } = plan
  const themed = id !== 'villa'
  const models = !themed && (assets ??= collection({ separateBoxes: true })).models
  const copies = {},
    selectable = new Map()
  const garden = group(scene)
  scene.add(toonSun())
  scene.background = new T.Color(id === 'orbit' ? 0x15173e : id === 'roofs' ? 0xffccac : 0x76dce2)
  function place(parent, name, x, y, z, s = 1, yaw = 0) {
    const pivot = group(parent, x, z, yaw)
    pivot.position.y = y
    pivot.scale.setScalar(s)
    const model = models[name].clone()
    if (name === 'cat') model.name = 'catModel'
    pivot.add(model)
    return pivot
  }
  // The park asset contains six different cartons under one scaled parent.
  const sizes = [1.05, 1, 1.38, 1, 1.38, 1.07]
  if (!themed)
    models.boxes.children.forEach((box, i) => {
      const model = box.clone()
      model.position.set(0, 0, 0)
      model.rotation.y = 0
      model.scale.setScalar(sizes[i])
      copies['carton' + (i + 1)] = model
    })
  for (const p of props.flat()) {
    if (copies[p.kind]) continue
    if (p.kind === 'cat' || p.kind === 'bin') {
      const g = group()
      place(g, p.kind === 'cat' ? 'cat' : 'trashcan', 0, 0, 0, p.kind === 'cat' ? 1.32 : 0.74)
      copies[p.kind] = g
    } else {
      copies[p.kind] = disguise(p.kind)
      propShadow(copies[p.kind], p.kind)
    }
  }

  const viewer = new T.Vector3()
  if (themed) surroundings(garden, id)
  else {
    // Leave the ground open behind the cutout in the terrace.
    for (const [x, z, w, d] of [
      [0, -26, 110, 92],
      [0, 45, 110, 28],
      [-31, 25.5, 48, 11],
      [32, 25.5, 46, 11],
    ])
      box(garden, 0x77c648, x, -0.36, z, w, 0.5, d)
    for (let i = -4; i <= 4; i++) {
      place(garden, 'trees', i * 5, -0.35, -54 + Math.sin(i), 1.6, i)
    }
    for (const side of [-1, 1]) {
      for (let i = -9; i <= 6; i++) {
        place(
          garden,
          'palm',
          side * (25 + Math.sin(i)),
          0,
          i * 5 + Math.cos(i),
          1.58 + 0.3 * Math.sin(i),
          i,
        )
      }
      box(garden, white, side * 22, 0.67, 25, 0.5, 1.4, 18, 0.13)
    }
    box(garden, white, 0, 0.67, 34, 44, 1.4, 0.5, 0.13)
    bake(garden)
    garden.updateMatrixWorld(true)
    garden.traverse((n) => (n.matrixAutoUpdate = false))
    gardenDecor(scene, place)
  }
  let updateWater = () => {}
  let animate
  const { height, top, bottom, count, halfWidth } = stairs
  if (id !== 'roofs') {
    const steps = group(scene)
    const run = bottom - top,
      depth = run / count,
      rise = height / count
    for (let i = 0; i < count; i++) {
      const z = bottom - (i + 0.5) * depth,
        y = rise * (i + 1)
      const width = halfWidth * 2 + (i === 0 ? 0.52 : i === 1 ? 0.26 : 0)
      box(steps, themed ? navy : 0x985333, 0, (y - 0.14) / 2, z, width - 0.08, y - 0.14, depth)
      box(
        steps,
        themed ? (i % 2 ? 0xb0c0d9 : 0x97abce) : [0xe0a065, 0xe5a86d, 0xda985b, 0xe4a769][i % 4],
        0,
        y - 0.078,
        z,
        width,
        0.156,
        depth + 0.045,
        0.055,
      )
      if (themed) {
        box(
          steps,
          id === 'orbit' ? 0x61ffff : 0xffbf35,
          0,
          y + 0.005,
          z + depth * 0.36,
          width - 0.15,
          0.013,
          0.08,
        )
        continue
      }
      for (let j = 0; j < 10; j++) {
        const phase = i * 29 + j * 8.21
        box(
          steps,
          j % 2 ? 0xca854e : 0xf1ba80,
          1.81 * Math.sin(phase),
          y + 0.001,
          z + depth * (j - 4.5) * 0.09,
          0.92 + 0.43 * Math.cos(phase),
          0.002,
          0.012,
        )
      }
    }
    for (const side of [-1, 1]) {
      const x = side * halfWidth
      for (let i = 0; i <= 3; i++) {
        const t = i / 3
        box(steps, navy, x, t * height + 0.5, bottom - t * run, 0.105, 1.08, 0.105)
      }
      box(
        steps,
        themed ? 0xffae26 : 0x995431,
        x,
        height / 2 + 1.06,
        (top + bottom) / 2,
        0.23,
        0.15,
        Math.hypot(run, height) + 0.18,
        0.042,
      ).rotation.x = Math.atan(slope)
      if (themed) continue
      // Wood battens frame the opening and continue the stair finish onto the landing.
      for (let j = 0; j < 12; j++)
        box(
          steps,
          j % 2 ? oak : 0xbc7747,
          side * (halfWidth + 0.18 + j * 0.236),
          height / 2,
          -15.93,
          0.15,
          height,
          0.17,
          0.024,
        )
      box(steps, navy, side * 4.12, 2.23, -15.76, 0.29, 1.78, 0.18, 0.055)
      box(steps, 0xffe2a2, side * 4.12, 2.23, -15.66, 0.16, 1.56, 0.06, 0.028)
    }
    bake(steps)
    steps.updateMatrixWorld(true)
    steps.traverse((n) => (n.matrixAutoUpdate = false))
  }
  const levels = []
  const blockers = []
  const tall = new Set(['tower', 'mural', 'planet', 'pod', 'foodCart', 'hoop'])
  for (const [f, [cx, cz]] of wings.entries()) {
    const level = group(scene)
    levels.push(level)
    level.position.y = id === 'roofs' ? 0 : f * height
    level.updateWorldMatrix(true, false)
    if (themed) buildDeck(level, plan, f, floorMap(f, plan))
    else {
      const floor = new T.Mesh(
        new T.PlaneGeometry(44, f ? 32 : 50),
        new T.MeshBasicMaterial({ map: floorMap(f, plan), alphaTest: 0.5 }),
      )
      floor.position.set(cx, 0, cz + (f ? 0 : 9))
      floor.rotation.x = -Math.PI / 2
      level.add(floor)
    }
    if (id === 'roofs') {
      const art = f
        ? [
            [0, -19, 1, -0.17],
            [16, -37, 2, 0.16],
            [-16, -38, 0, -0.13],
          ]
        : [
            [0, 0, 2, -0.22],
            [17, 23.5, 0, 0.14],
            [-17, -3, 2, 0.16],
            [-1, 22, 1, -0.12],
          ]
      for (const [x, z, i, angle] of art) {
        const decal = new T.Mesh(
          new T.PlaneGeometry(6.4, 2.4),
          new T.MeshBasicMaterial({
            map: graffiti(i),
            transparent: true,
            depthWrite: false,
          }),
        )
        decal.rotation.set(-Math.PI / 2, 0, angle)
        decal.position.set(x, plan.elevation(x, z) + 0.008, z)
        level.add(decal)
      }
    }
    const staticFurniture = group(level)
    const clusters = new Map()
    function cluster(x, z) {
      if (!themed) return staticFurniture
      const key = Math.floor((x + 6) / 12) + 8 * Math.floor((z + 6) / 12)
      if (!clusters.has(key)) clusters.set(key, group(level))
      return clusters.get(key)
    }
    if (!themed) box(staticFurniture, 0xe5e3e5, cx, -2.14, cz, 44, 4.24, 32)
    if (walls.length)
      level.add(
        wallShell(
          walls.filter((r) => r[4] === f),
          viewer,
          f * height,
          id,
        ),
      )
    for (const [name, x, z, width, depth, yaw] of furniture[f]) {
      const item = targets[f].find((p) => p.w && p.x === x && p.z === z)
      const fades = themed && tall.has(name)
      const unit = group(item || fades ? level : cluster(x, z), x, z, yaw)
      if (themed) {
        if (id === 'roofs') unit.position.y = plan.elevation(x, z)
        if (name === 'projector') animate = hologram(scene, x, z)
        landmark(unit, name, width, depth, f)
        if (fades) {
          // Keep tall objects out of the floor batch. Fade only the one between
          // the camera and the local player, including its signs and rings.
          bake(unit)
          const bounds = new T.Box3().setFromObject(unit)
          const parts = []
          unit.traverse((mesh) => {
            if (!mesh.isMesh) return
            const solid = mesh.material
            const ghost = solid.clone()
            ghost.onBeforeCompile = solid.onBeforeCompile
            ghost.customProgramCacheKey = solid.customProgramCacheKey
            ghost.transparent = true
            parts.push({ mesh, solid, ghost })
          })
          blockers.push({ bounds, parts })
        }
        continue
      }
      if (name === 'sofa' || name === 'bench')
        unit.scale.x = Math.max(width, depth) / (name === 'sofa' ? 5.25 : 4.45)
      if (name === 'bed') unit.scale.set(width / 4.51, 1, depth / 4.55)
      if (name === 'lounger') unit.scale.setScalar(0.83)
      if (name === 'sink' && !f) unit.scale.z = depth / 4
      if (name === 'shelf') unit.scale.z = depth / 4.1
      if (name === 'planter') {
        box(unit, white, 0, 0.32, 0, 2.38, 0.68, 5.25, 0.14)
        box(unit, 0x634032, 0, 0.67, 0, 2.12, 0.06, 4.99, 0.03)
        for (let j = 0; j < 5; j++) {
          const z = j * 0.92 - 1.84,
            x = 0.45 * Math.cos(j * 2.45),
            size = 0.46 + 0.24 * Math.cos(j * 3.75)
          for (let k = 0; k < 9; k++) {
            const a = k * 2.4 + j
            const leaf = oval(
              unit,
              [0x0b986c, 0x61c739, 0x429f37, 0x97d640][k % 4],
              x + 0.29 * Math.sin(a),
              0.75 + size * 0.64,
              z + 0.3 * Math.cos(a),
              0.17,
              size,
              0.1,
            )
            leaf.rotation.set(0.25 + 0.11 * k, a, 0, 'YXZ')
          }
        }
        bake(unit)
      } else if (['picnic', 'bar', 'palm'].includes(name)) {
        const [model] = place(unit, name, 0, 0, 0, 1.27).children
        if (name === 'picnic') {
          // Local to the rotated tabletop, just above the highest warped plank.
          place(model, 'pizza', -0.34, 0.975, 0, 0.57)
          place(model, 'iced', 0.44, 0.975, 0, 0.45)
        }
      } else {
        furnish(unit, name, f, place)
        if (name === 'pool') {
          updateWater = poolSurface(scene, x, z)
          updateWater(0)
        }
        bake(unit)
      }
      if (item) {
        selectable.set(item, unit)
        if (!copies[name]) {
          const model = unit.clone()
          model.position.set(0, 0, 0)
          model.rotation.set(0, 0, 0)
          copies[name] = group()
          copies[name].add(model)
        }
      }
    }
    if (!themed) bake(staticFurniture)
    for (const g of clusters.values()) bake(g)
    for (const p of props[f]) {
      const { kind, x, z } = p
      const unit = group(
        level,
        x,
        z,
        Math.sin(x * 13 + z * 7) * (kind === 'cat' || kind === 'ball' ? 1.5 : 0.33),
      )
      if (id === 'roofs') unit.position.y = plan.elevation(x, z)
      unit.userData.baseY = unit.position.y
      unit.add(copies[kind].clone())
      selectable.set(p, unit)
    }
    // Only the prop should lift on impact. Preserve the ground contact in floor space.
    for (const item of targets[f]) {
      const unit = selectable.get(item)
      const contact = unit.getObjectByName('contact')
      if (contact && themed) contact.removeFromParent()
      else if (contact && item.kind !== 'grill') level.attach(contact)
    }
    level.updateMatrixWorld(true)
    level.traverse((n) => (n.matrixAutoUpdate = false))
  }
  const jolts = new Map()
  function nudge(item) {
    jolts.set(selectable.get(item), 0)
  }
  function updateJolts(dt) {
    for (const [unit, age] of jolts) {
      const t = Math.min(1, (age + dt) / 0.32)
      unit.position.y = (unit.userData.baseY || 0) + 0.96 * t * (1 - t)
      unit.updateMatrix()
      if (t === 1) jolts.delete(unit)
      else jolts.set(unit, age + dt)
    }
  }
  function cullFloors(cameraZ, pitch = 0.9) {
    const slope = Math.tan(pitch)
    for (const {
      bounds: { min, max },
      parts,
    } of blockers) {
      const clearance = Math.max(
        min.x - viewer.x,
        viewer.x - max.x,
        viewer.z - max.z,
        viewer.y + Math.max(0, min.z - viewer.z) * slope - max.y,
      )
      const opacity = 0.11 + 0.89 * T.MathUtils.smoothstep(clearance, 0, 0.65)
      for (const { mesh, solid, ghost } of parts) {
        ghost.opacity = opacity
        mesh.material = opacity < 1 ? ghost : solid
      }
    }
    if (levels[1]) levels[1].visible = cameraZ < 7
    if (levels[0]) levels[0].visible = cameraZ > -30
  }
  return {
    copies,
    animate,
    updateWater,
    viewer,
    highlight: selection(selectable),
    nudge,
    updateJolts,
    cullFloors,
  }
}

export function propShadow(parent, kind) {
  const [w, d] = {
    case: [0.95, 0.58],
    parcel: [0.96, 0.83],
    speaker: [0.86, 0.71],
    herbs: [1, 0.75],
    cooler: [1.2, 0.87],
    cat: [0.58, 0.87],
    lounger: [1.21, 2.58],
    grill: [2.79, 1.27],
    palm: [0.94, 0.94],
    parasol: [1.92, 1.92],
    sunshade: [1.92, 1.92],
  }[kind] || [0.85, 0.85]
  addContactShadow(parent, w, (d * 0.78) / 0.74)
}

function selection(items) {
  const cache = new WeakMap()
  function smooth(source) {
    if (!cache.has(source)) {
      const raw = new T.BufferGeometry()
      raw.setAttribute('position', source.attributes.position)
      raw.setIndex(source.index)
      const geometry = mergeVertices(raw, 0.0001)
      geometry.computeVertexNormals()
      cache.set(source, geometry)
    }
    return cache.get(source)
  }
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    transparent: true,
    uniforms: { thickness: { value: 0.04 } },
    vertexShader: `
    uniform float thickness;
    void main(){
      vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
      vec3 n=normalMatrix*normal;
      clip.xy+=normalize(n.xy+vec2(.00001))*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*thickness;
      gl_Position=clip;
    }`,
    fragmentShader: `void main(){gl_FragColor=vec4(1.);}`,
  })
  const shells = new T.Group()
  let last,
    base = 0,
    start = 0
  return (target, t) => {
    const unit = items.get(target)
    if (unit !== last) {
      if (last) {
        last.rotation.y = base
        last.updateMatrix()
      }
      shells.removeFromParent()
      shells.clear()
      last = unit
      if (!unit) return
      base = unit.rotation.y
      start = t
      unit.updateWorldMatrix(true, true)
      const inverse = unit.matrixWorld.clone().invert()
      unit.traverse((m) => {
        if (!m.isMesh || m.name === 'contact' || m.material.transparent) return
        const shell = new T.Mesh(smooth(m.geometry), material)
        shell.matrixAutoUpdate = false
        shell.matrix.multiplyMatrices(inverse, m.matrixWorld)
        shells.add(shell)
      })
      unit.add(shells)
    }
    if (!unit) return
    const age = t - start
    const shake = Math.sin(age * 32) * Math.exp(-age * 7)
    material.uniforms.thickness.value = 0.072 - 0.038 * Math.cos(age * 5)
    unit.rotation.y = base + shake * 0.14
    unit.updateMatrix()
  }
}
