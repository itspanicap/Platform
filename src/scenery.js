import { smooth, paint, Sculpt, plants, matte, rand, TAU, sin, cos, disk, tint } from './mesh.js'
import { pond, lawn, gardens, pool } from './ground.js'

export const trees = gardens
const canopy = () =>
  paint({
    rim: 0.15,
    gloss: 0.025,
    vertex: `
    float gust=sin(time*1.42+pos.x*.85+pos.z+modelMatrix[3].x);
    transformed.x+=.073*gust*smoothstep(.53,3.,pos.y);
    transformed.y+=.028*sin(2.3*time+pos.x*3.)*smoothstep(1.6,3.,pos.y);`,
  })
export function decorate(scene) {
  const depth = canopy()
  depth.transparent = true
  depth.colorWrite = false
  const shrub = new Sculpt(),
    stones = new Sculpt(),
    grove = [],
    cells = new Map()
  const cell = (x, z) => {
    const key = Math.floor(x / 5) + ',' + Math.floor(z / 5)
    if (!cells.has(key)) cells.set(key, new Sculpt())
    return cells.get(key)
  }
  function leaves(g, x, y, z, size, n = 7) {
    for (let i = 0; i < n; i++) {
      const a = (TAU * (i + rand() * 0.4)) / n
      g.leaf(
        x,
        y,
        z,
        a,
        (0.35 + rand() * 0.72) * size,
        (0.26 + rand() * 0.74) * size,
        0.2 * size,
        [0x229e81, 0x87db61, 0x46c781, 0xc5eb67][i % 4],
      )
    }
  }
  function bloom(g, x, y, z, s, c) {
    for (let i = 0; i < 6; i++) g.leaf(x, y, z, (i * TAU) / 6 + 0.3, s, 0.38 * s, 0.319 * s, c)
    g.organic(x, y + s * 0.28, z, s * 0.39, s * 0.32, s * 0.39, 0xffae0a, 7, 4, 0.04)
  }
  function tree(x, z, s, index) {
    const shrub = new Sculpt(),
      wood = shrub
    const bark = 0xa36458
    disk(scene, x, 0.01, z, 0.79 * s, 0.62 * s, 0.51)
    const branch = (p) =>
      wood.sweep(
        p.map(([u, h, v, r]) => [x + u * s, h * s, z + v * s, r * s]),
        9,
        bark,
      )
    branch([
      [0, -0.06, 0, 0.48],
      [0, 0.16, 0, 0.34],
      [-0.05, 0.53, 0, 0.26],
      [0, 0.95, -0.04, 0.208],
      [0.135, 1.93, 0, 0.15],
    ])
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.3
      branch([
        [0.63 * cos(a), -0.06, 0.63 * sin(a), 0.088],
        [0.34 * cos(a), 0.099, 0.34 * sin(a), 0.159],
        [0, 0.42, 0, 0.193],
      ])
      branch([
        [0, 0.82 + i * 0.09, 0, 0.171],
        [0.42 * cos(a), 1.24 + i * 0.09, 0.42 * sin(a), 0.115],
        [0.77 * cos(a), 1.85, 0.77 * sin(a), 0.087],
      ])
      leaves(shrub, x + cos(a) * 0.7 * s, 0, z + sin(a) * 0.7 * s, 0.55 * s)
    }
    const warm = index % 3 !== 2
    const palette = warm
      ? [0xff819f, 0xffb5c0, 0xf56891, 0xff90ae, 0xffdbd3]
      : [0x42bd84, 0x8fd85d, 0x28aea0, 0x5bcb73, 0xc9ee76]
    // Staggered crowns with scalloped edges, toasted undersides and paired leaf sprouts.
    for (let i = 0; i < 9; i++) {
      const a = i * 2.399 + 0.38 * index,
        upper = i >= 5,
        top = i === 8
      const reach = top ? 0.04 : upper ? 0.524 : 0.912
      const u = x + s * reach * cos(a),
        v = z + s * reach * sin(a)
      const h = s * (top ? 2.98 : upper ? 2.47 + 0.17 * sin(2 * a) : 1.94 + 0.15 * cos(3 * a))
      const r = s * (top ? 0.84 : upper ? 0.79 : 0.637 + rand() * 0.19)
      const c = palette[top ? 4 : upper ? 1 + (i % 2) * 3 : i % 4]
      const phase = rand() * TAU
      shrub.surface(8, 15, (j, b) => {
        const lat = (j / 7 - 0.5) * 2.88
        const scallop = 0.092 * cos(b * 5 + phase) + 0.08 * sin(3 * b + lat + 0.6)
        const d = r * cos(lat) * (1 + scallop * cos(lat))
        const y = h + r * (0.83 * sin(lat) + scallop * 0.72)
        return [
          u + d * cos(b) + 0.13 * r * sin(lat),
          y,
          v + d * sin(b),
          tint(c, 0.49 + (0.64 * j) / 7 + 0.05 * cos(b * 5 + phase)),
        ]
      })
      for (let k = 0; k < 3; k++) {
        const b = k * 2.12 + a
        const X = u + 0.69 * r * cos(b),
          Y = h + 0.53 * r,
          Z = v + 0.69 * r * sin(b)
        shrub.leaf(X, Y, Z, b + 0.67, 0.275 * s, 0.161 * s, 0.108 * s, tint(c, 1.27))
        shrub.leaf(X, Y, Z, b - 0.5, 0.198 * s, 0.208 * s, 0.093 * s, tint(c, 1.47))
      }
      if (!top) {
        const X = u + r * 0.93 * cos(a),
          Y = h + 0.14 * s,
          Z = v + r * 0.93 * sin(a)
        // Pinched top and slightly fluted lobes on each apple.
        const fruit = warm ? 0xf23842 : 0xff3640
        shrub.surface(7, 10, (j, b) => {
          const lat = (j / 6 - 0.5) * 2.84
          const d = 0.183 * s * cos(lat) * (1 + 0.17 * sin(lat) + 0.043 * cos(5 * b))
          return [
            X + d * cos(b),
            Y + s * (0.18 * sin(lat) - (j === 6 ? 0.05 : 0)),
            Z + d * sin(b),
            tint(fruit, 0.58 + j * 0.111),
          ]
        })
        shrub.sweep(
          [
            [X, Y + 0.105 * s, Z, 0.028 * s],
            [X + 0.035 * s, Y + 0.24 * s, Z, 0.016 * s],
          ],
          5,
          0x754026,
        )
        shrub.leaf(X, Y + 0.191 * s, Z, a + 1.12, 0.193 * s, 0.111 * s, 0.087 * s, 0x86ce32)
      }
    }
    const material = canopy()
    material.transparent = false
    const mesh = shrub.mesh(material)
    mesh.name = 'Orchard tree ' + index
    mesh.geometry.translate(-x, 0, -z)
    mesh.position.set(x, 0, z)
    // Derive the footprint once from the canopy, then batch with pond disks.
    mesh.geometry.computeBoundingBox()
    const { min, max } = mesh.geometry.boundingBox
    disk(scene, x, .006, z, (max.x - min.x) * .57, (max.z - min.z) * .57, .38)
    // A depth pass keeps overlapping foliage from building opacity during the fade.
    const nearest = shrubDepth(mesh)
    scene.add(mesh, nearest)
    grove.push({ mesh, nearest, s })
  }
  function shrubDepth(mesh) {
    const nearest = mesh.clone()
    nearest.material = depth
    nearest.castShadow = false
    nearest.visible = false
    nearest.renderOrder = 10
    return nearest
  }
  trees.forEach(([x, z, s], i) => tree(x, z, s, i))
  for (let i = 0; i < 1340; i++) {
    const x = rand() * 28 - 14,
      z = rand() * 26 - 13,
      r = pond(x, z)
    if (lawn(x, z) < 0.09 || r < 1.11) continue
    const plantsLow = cell(x, z)
    const s = 0.124 + rand() ** 2 * 0.36
    leaves(plantsLow, x, 0, z, s, 4)
    if (i % 4 === 0)
      bloom(plantsLow, x, s * 0.52, z, 0.11 + rand() * 0.11, [0xfffbea, 0xff647c, 0xffdd25][(i / 4) % 3])
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32 + 0.028 * sin(i * 16)
    let r = 1
    for (let j = 0; j < 4; j++) r += 1.136 - pond(pool.x + pool.w * r * cos(a), pool.z + pool.h * r * sin(a))
    const x = pool.x + pool.w * r * cos(a),
      z = pool.z + pool.h * r * sin(a)
    if (sin(a * 4 + 0.6) < 0.1) continue
    for (let k = 0; k < 3; k++) {
      const s = 0.164 + rand() * 0.234
      stones.organic(
        x + rand() * 0.51 - 0.26,
        0.04,
        z + rand() * 0.6 - 0.3,
        s,
        s * 0.74,
        s * 0.91,
        [0xc3a6ab, 0xf7d2aa, 0xa09bad][k],
        8,
        5,
        0.138,
      )
    }
    leaves(shrub, x, 0, z, 0.68)
    if (i % 2 === 0) bloom(shrub, x, 0.42, z, 0.219, 0xff6581)
  }
  for (const [px, z, r] of [
    [4.1, -2.04, 0.46],
    [4.87, -2.5, 0.3],
    [4.57, -1.28, 0.21],
    [6.34, 2.82, 0.47],
    [5.58, 2.66, 0.32],
    [7.81, -0.52, 0.43],
    [3.97, 1.79, 0.26],
  ]) {
    const x = px + pool.x - 6.12
    const phi = rand() * TAU
    stones.surface(3, 22, (j, a, i) => {
      const b = phi + a,
        d = r * (i === 0 ? 0.19 : 1) * (j === 0 ? 0.91 : 1)
      return [x + d * cos(b), 0.023 + j * 0.021, z + d * sin(b), j === 2 ? 0x7ae542 : 0x199851]
    })
    disk(scene, x, 0.012, z, r * 1.33, r * 1.33, 0.38)
    if (r > 0.4) {
      bloom(stones, x, 0.073, z, 0.295, 0xff8cae)
      for (let i = 0; i < 6; i++) stones.leaf(x, 0.079, z, (TAU * i) / 6, 0.147, 0.267, 0.079, 0xffbfd4)
    }
  }
  for (const [cx, cz, , w, h] of gardens) {
    for (const a of [0.41, 2.05, 3.48]) {
      const x = cx + w * 0.66 * cos(a),
        z = cz + h * 0.66 * sin(a)
      const undergrowth = cell(cx, cz)
      undergrowth.organic(x, 0.162, z, 0.41, 0.423, 0.464, 0x26ac78, 9, 6, 0.147)
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6
        leaves(undergrowth, x + 0.31 * cos(a), 0.14, z + 0.31 * sin(a), 0.52, 4)
        if (k % 2 === 0)
          bloom(undergrowth, x + 0.317 * cos(a), 0.52, z + 0.316 * sin(a), 0.17, k ? 0xffffe6 : 0xff5484)
      }
    }
  }
  scene.add(shrub.mesh(plants), stones.mesh(matte))
  for (const g of cells.values()) scene.add(g.mesh(plants, false))
  return (x, z, dt) => {
    for (const { mesh: m, nearest, s } of grove) {
      const dx = m.position.x - x,
        dz = m.position.z - z
      const overlap =
        (1 - smooth(1.12 * s, 1.98 * s, Math.abs(dx))) *
        smooth(-0.9, 0.5, dz) *
        (1 - smooth(2.57 * s, 4.1 * s, dz))
      const target = 1 - 0.84 * overlap
      const next =
        m.material.opacity + (target - m.material.opacity) * (1 - Math.exp(-14 * dt))
      m.material.opacity = next > 0.996 && target === 1 ? 1 : next
      const fading = m.material.opacity < 0.996
      if (m.material.transparent !== fading) {
        m.material.transparent = fading
        m.material.depthWrite = !fading
        m.renderOrder = fading ? 11 : 0
      }
      nearest.visible = fading
    }
  }
}
