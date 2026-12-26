import * as T from 'three'
import { group, box, tube, bake, navy, white, gold } from './models.js'
import { hull, bridges, roofs, rooftop } from './terrain.js'
const cyan = 0x5bffff,
  steel = 0x59638a,
  red = 0xff543a

// Use the same world-space UVs across all terraces so painted shadows meet the props.
function surface(level, f, map, contours, elevation) {
  const geometry = new T.ShapeGeometry(
    contours.map((path) => new T.Shape(path.map(([x, z]) => new T.Vector2(x, -z)))),
  )
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      z = -position.getY(i)
    uv.setXY(i, (x + 22) / 44, ((f ? -16 : 34) - z) / (f ? 32 : 50))
    if (elevation) position.setZ(i, elevation(x, z))
  }
  geometry.rotateX(-Math.PI / 2)
  level.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ map })))
}

function shipDeck(level, f, map) {
  const side = hull.filter(([, z]) => (f ? z <= -16 : z >= -16))
  const path = [
    ...side,
    ...side
      .slice()
      .reverse()
      .map(([x, z]) => [-x, z]),
  ]
  surface(level, f, map, [path])
  const trim = group(level)
  for (let i = 0; i < path.length; i++) {
    const [x, z] = path[i],
      [a, b] = path[(i + 1) % path.length]
    const len = Math.hypot(a - x, b - z)
    const edge = group(trim, (x + a) / 2, (z + b) / 2, -Math.atan2(b - z, a - x))
    const seam = z === -16 && b === -16
    box(edge, navy, 0, f && seam ? -2 : -0.95, 0, len + 0.12, f && seam ? 3.98 : 1.87, 0.83)
    if (seam) continue
    const cockpit = f && z <= -34 && b <= -34
    box(edge, steel, 0, -1.32, -0.12, len + 0.13, 0.28, 1.08)
    box(edge, cyan, 0, -1, -0.18, len, 0.12, 1)
    box(edge, white, 0, 0.05, 0, len + 0.11, 0.41, 0.79)
    box(edge, navy, 0, 0.28, 0, len, 0.12, 0.51)
    box(edge, cyan, 0, 0.355, 0, len * 0.78, 0.04, 0.24)
    const n = Math.ceil(len / 3.6)
    for (let j = 0; j < n; j++) {
      const u = len * ((j + 0.5) / n - 0.5)
      if (cockpit) {
        box(edge, 0x1766a4, u, 1.1, 0, len / n - 0.08, 1.65, 0.22)
        box(edge, 0x41d9ff, u, 1.72, 0, len / n - 0.08, 0.22, 0.245)
        box(edge, white, u, 1.99, 0, len / n, 0.17, 0.48)
        box(edge, steel, u - len / n / 2, 1, 0, 0.21, 2, 0.41)
      } else {
        box(edge, white, u, 0.35, 0, 1, 0.35, 0.86)
        box(edge, j % 2 ? gold : red, u, 0.44, 0, 0.54, 0.28, 0.9)
      }
    }
  }
  if (!f) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const fin = group(trim, s * (21.1 + i * 0.68), 8 + i * 1.4, -s * 0.36)
        box(fin, i === 1 ? red : white, 0, -0.45, 0, 0.84, 1, 8 - i * 1.25)
        box(fin, navy, 0, 0.09, 0, 0.56, 0.11, 6 - i * 1.25)
        box(fin, cyan, 0, 0.16, 0, 0.23, 0.06, 5 - i * 1.25)
      }
    }
    for (const [x, z] of [
      [-14, 34],
      [0, 28],
      [14, 34],
    ]) {
      const engine = group(trim, x, z)
      engine.position.y = -0.76
      for (const [p, r, d, c, bottom] of [
        [0.1, 2.65, 1.9, steel, 2.9],
        [1, 2.71, 0.4, white],
        [1.55, 2.32, 0.8, navy],
        [1.65, 2.41, 0.29, cyan],
        [2.64, 2.88, 1.41, steel, 2.26],
        [3.24, 2.94, 0.42, red],
        [3.5, 2.74, 0.29, navy],
        [3.64, 2.34, 0.12, cyan],
      ]) {
        tube(engine, c, 0, 0, p, r, d, bottom).rotation.x = Math.PI / 2
      }
      for (let i = 0; i < 10; i++) {
        const rib = group(engine)
        rib.rotation.z = (i * Math.PI) / 5
        box(rib, white, 0, 2.59, 2.59, 0.34, 0.22, 1.25).rotation.x = -0.4
      }
      // Alternating lengths keep the glow visible from directly overhead.
      for (let j = -2; j <= 2; j++) {
        const length = 5 - Math.abs(j) * 1.38
        const jet = group(engine, j * 0.82, 3.68)
        tube(jet, 0x34bcff, 0, 0, length / 2, 0.01, length, 0.63).rotation.x = Math.PI / 2
        tube(jet, cyan, 0, 0.29, length * 0.35, 0.04, length * 0.7, 0.66).rotation.x = Math.PI / 2
        tube(jet, 0xe3ffff, 0, 0.53, length * 0.19, 0.05, length * 0.38, 0.56).rotation.x =
          Math.PI / 2
      }
    }
  }
  bake(trim)
}

function staircase(g, b) {
  const stairs = group(g, b.x, b.z, b.horizontal ? Math.PI / 2 : 0)
  stairs.position.y = b.y + b.rise / 2
  const depth = b.run / b.count,
    length = Math.hypot(b.run, b.rise),
    angle = -Math.atan2(b.rise, b.run)
  for (let i = 0; i < b.count; i++) {
    const t = (i + 0.5) / b.count - 0.5,
      y = t * b.rise
    box(stairs, i % 2 ? 0x6384b1 : 0x789ac5, 0, y - 0.17, t * b.run, b.width, 0.34, depth + 0.015)
    box(
      stairs,
      gold,
      0,
      y + 0.009,
      t * b.run - Math.sign(b.rise) * (depth / 2 - 0.06),
      b.width - 0.3,
      0.02,
      0.11,
    )
  }
  for (const s of [-1, 1]) {
    const x = s * (b.width / 2 - 0.035)
    for (const [h, r, c] of [
      [-0.22, 0.29, navy],
      [0.38, 0.065, steel],
      [0.77, 0.145, gold],
    ])
      box(stairs, c, x, h, 0, r, r, length + 0.08).rotation.x = angle
    for (const t of [-0.5, 0, 0.5]) {
      box(stairs, navy, x, 0.32 + t * b.rise, t * b.run, 0.15, 1.08, 0.15)
      box(stairs, white, x, 0.8 + t * b.rise, t * b.run, 0.23, 0.18, 0.21)
    }
  }
}

function building(g, r, i) {
  const { left, right, top, bottom, y } = r,
    w = right - left,
    d = bottom - top
  const block = group(g, (left + right) / 2, (top + bottom) / 2)
  block.position.y = y
  const accent = [0xff765e, 0x4bddd6, 0xffba36, 0xea60bc][i % 4]
  box(block, [0xa45066, 0x565a94, 0x497590, 0xa1618a][i % 4], 0, -11, 0, w - 0.3, 21.94, d - 0.3)
  box(block, navy, 0, -0.52, 0, w + 0.18, 0.84, d + 0.18)
  box(block, accent, 0, -0.42, 0, w + 0.26, 0.19, d + 0.26)
  box(block, 0xffebd6, 0, -0.13, 0, w + 0.24, 0.24, d + 0.24)
  for (let j = 0; j < 4; j++) {
    const side = group(block, 0, 0, (j * Math.PI) / 2),
      len = j % 2 ? d : w,
      z = (j % 2 ? w : d) / 2
    box(side, 0xffedcd, 0, 0.012, z - 0.11, len, 0.032, 0.22)
    box(side, steel, 0, 0.012, z - 0.27, len, 0.028, 0.073)
    for (const s of [-1, 1]) {
      box(side, accent, s * (len / 2 - 0.94), 0.035, z - 0.14, 1.84, 0.033, 0.27)
      box(side, steel, s * (len / 2 - 0.77), -6, z - 0.1, 0.21, 11, 0.26)
    }
    if (j === 2) continue
    const n = Math.floor(len / 2.4)
    for (let k = 0; k < n; k++) {
      const x = (k - (n - 1) / 2) * 2.27
      for (let a = 0; a < 3; a++) {
        const h = -2.57 - 2.72 * a
        box(side, navy, x, h, z - 0.12, 1.72, 1.93, 0.12)
        box(
          side,
          (k + i * 3 + a * 2) % 5 < 2 ? 0xffcd72 : 0x757eb6,
          x,
          h,
          z - 0.04,
          1.44,
          1.65,
          0.11,
        )
        box(side, navy, x, h, z + 0.04, 0.08, 1.65, 0.07)
      }
    }
  }
}

// Festoon lights hang in the alleys, kept below the traversable bridges.
function festoon(g, x, z, span, y) {
  const line = group(g, x, z)
  line.position.y = y
  for (let i = -4; i <= 4; i++) {
    const h = 0.058 * i * i
    box(line, navy, (i * span) / 9, h, 0, span / 9 + 0.09, 0.052, 0.052).rotation.z = Math.atan(
      (i * 1.044) / span,
    )
    box(line, [gold, 0xff467b, cyan][(i + 6) % 3], (i * span) / 9, h - 0.17, 0, 0.19, 0.3, 0.19)
  }
}

export function buildDeck(level, plan, f, map) {
  if (plan.id === 'orbit') return shipDeck(level, f, map)
  const terraces = roofs.filter((r) => Number(r.bottom <= -16) === f)
  surface(
    level,
    f,
    map,
    terraces.map(({ left: l, right: r, top: t, bottom: b }) => [
      [l, t],
      [r, t],
      [r, b],
      [l, b],
    ]),
    plan.elevation,
  )
  const clusters = new Map(terraces.map((r) => [r, group(level)]))
  for (const [r, g] of clusters) building(g, r, roofs.indexOf(r))
  for (const b of bridges) {
    const from = b.horizontal ? rooftop(b.start, b.center) : rooftop(b.center, b.start)
    if (clusters.has(from)) staircase(clusters.get(from), b)
  }
  for (const [x, z, y] of f
    ? [
        [-9, -44, 2],
        [9, -19, 1.6],
        [-9, -27, 2],
      ]
    : [
        [-10, 3, -0.1],
        [10, -6, -0.1],
        [-10, 29, 1],
        [10, 17, -0.55],
      ])
    festoon(clusters.get(rooftop(x - 2, z)), x, z, 4.1, y)
  for (const g of clusters.values()) bake(g)
}
