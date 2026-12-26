// Plan coordinates are shared by the renderer, collision tests and bot navigation.
// Furniture footprints are full widths and depths, in world units.
export const wings = [
  [0, 0],
  [0, -32],
]
// Shared dimensions for movement, the physical flight and the minimap.
export const stairs = { bottom: -10, top: -16, height: 4, halfWidth: 2.6, count: 11 }
const { bottom, top, height, halfWidth } = stairs
export const slope = height / (bottom - top)
export const onStairs = (x, z) => Math.abs(x) < halfWidth && z < bottom && z > top
export const elevation = (x, z) => (onStairs(x, z) ? (bottom - z) * slope : z <= top ? height : 0)
export const walls = []
for (const [f, [x, z]] of wings.entries()) {
  function wall(cx, cz, w, d) {
    walls.push([x + cx, z + cz, w, d, f])
  }
  if (f) wall(0, -16, 45, 1)
  for (const sign of [-1, 1]) {
    wall(22 * sign, 0, 1, 32)
    if (f) wall((sign * (22 + halfWidth)) / 2, 16, 22 - halfWidth, 1)
    for (const a of [6, 14]) {
      wall(sign * a, f ? -13.5 : -12, 0.72, f ? 5 : 8)
      wall(sign * a, -2.82, 0.72, 2.36)
      wall(sign * a, 3.32, 0.72, 3.36)
      wall(sign * a, 13.9, 0.72, 4.2)
    }
    for (const a of [10, 18]) {
      for (const dz of [-2, 2]) for (const dx of [-2.95, 2.95]) wall(sign * a + dx, dz, 2.1, 0.72)
    }
    if (!f) wall(sign * 4.13, 5, 4.46, 0.72)
  }
  if (!f)
    for (const [a, w] of [
      [-20, 4],
      [-9, 13],
      [9, 13],
      [20, 4],
    ])
      wall(a, 16, w, 1)
}
// Stair stringers also prevent entering the flight sideways.
export const rails = [-halfWidth, halfWidth].map((x) => [x, (bottom + top) / 2, 0.36, bottom - top])
export const furniture = [
  [
    ['sofa', -4.74, -3.1, 1.7, 3.9, Math.PI / 2],
    ['coffee', -2.27, -3.2, 1.35, 2.58, 1.43],
    ['bench', 4.88, -3.16, 1.25, 3.8, -1.57],
    ['bench', -4.91, 12.87, 1.12, 3.57, 1.57],
    ['shelf', 5.04, 13.61, 1, 3.42, Math.PI],
    ['chair', 3.26, 13.88, 1.4, 1.4, 2.24],
    ['planter', -4.12, -13, 2.38, 5.25],
    ['planter', 4.12, -13, 2.38, 5.25],
    ['kitchen', -10, -15.04, 7.28, 1.92],
    ['sinkRun', -7.21, -12.43, 1.7, 3.3],
    ['island', -10, -8.55, 4.16, 1.5],
    ['dinner', -10, 10.57, 3.8, 2.55],
    ['shelf', -20.92, -11, 1, 4.1],
    ['bench', -19.02, -9.17, 2.55, 1.1],
    ['desk', 10, -15, 5.6, 1.36],
    ['chair', 9.47, -12.74, 1.4, 1.4, 0.34],
    ['shelf', 6.93, -10.64, 1, 4.1],
    ['media', 18, -15, 6.6, 1],
    ['sofa', 18, -8.55, 4.2, 1.68, Math.PI],
    ['bed', -18.66, 9.53, 3.86, 4.14],
    ['tub', 11, 13.85, 4.2, 2.25],
    ['sink', 7.16, 13.36, 1.4, 3.24],
    ['bar', 19.1, 10.35, 4, 2],
    ['picnic', -13.76, 23.65, 4, 3, 0.16],
    ['picnic', -12.44, 29.52, 4, 3, -0.34],
    ['parasol', 15.78, 21.51, 0.86, 0.86],
    ['sunshade', -10.61, 26.37, 0.86, 0.86],
    ['grill', -20.5, 25.85, 1.36, 3.1, Math.PI / 2],
    ['pool', 1, 26, 13, 9],
    ['lounger', 11.2, 25.6, 1.34, 3.06, 0.14],
    ['lounger', 14, 25, 1.34, 3.06],
    ['lounger', 17.4, 24.2, 1.34, 3.06, -0.24],
    ['bar', 14, 31, 4, 2],
    ...[
      [-19.8, 19.7],
      [-8.4, 21.2],
      [8.8, 19.4],
      [19.9, 21.7],
      [-18.6, 32.35],
      [-8.7, 31.6],
      [9.85, 31.62],
      [19, 32.35],
    ].map(([x, z]) => ['palm', x, z, 1, 1, x]),
  ],
  [
    ['media', -18, -15, 6.6, 1],
    ['sofa', -18, -7.92, 4.2, 1.68, Math.PI],
    ['coffee', -18, -10.37, 2.66, 1.34],
    ['bed', 18, -12.65, 3.86, 4.14],
    ['shelf', 20.9, -8.48, 1, 3.24, Math.PI],
    ['dinner', -18, 13.4, 3.8, 2.55],
    ['poolTable', 18, 9.01, 4.9, 2.6],
    ['bar', 20.38, 4.9, 2, 4, -Math.PI / 2],

    ['media', 0, -15, 6.6, 1],
    ['bed', -9.88, -8.69, 3.86, 4.14],
    ['desk', 0, -10.16, 5.6, 1.36],
    ['chair', -0.35, -8.37, 1.4, 1.4, -0.28],
    ['shelf', -5.05, -13.16, 1, 4.1],
    ['poolTable', 0, -2.5, 4.9, 2.6],
    ['tub', 10, -8.36, 4.2, 2.25],
    ['sink', 10, -14.72, 4, 1.4, -Math.PI / 2],
    ['bed', -9.87, 7.09, 3.86, 4.14, Math.PI],
    ['sofa', 0, 4.96, 4.1, 1.7],
    ['coffee', -0.48, 7.55, 2.55, 1.22, 0.11],
    ['desk', 10, 14.61, 5.6, 1.36, Math.PI],
    ['chair', 10, 12.93, 1.4, 1.4, Math.PI],
  ],
]
// Copyable set dressing, specified in local floor coordinates.
export const props = [
  [
    ['plant', -20.66, 4.3],
    ['case', -19.1, 14.62],
    ['light', -20.73, 12.05],
    // Keep the centre aisle open from the hall to the back row.
    ['carton1', -20.08, -14.36],
    ['carton2', -17.84, -14.36],
    ['carton4', -15.52, -14.36],
    ['carton3', -19.2, -12.4],
    ['carton5', -15.4, -12.34],
    ['carton6', -19.15, -10.74],
    ['bin', -20.25, -6.7],
    ['case', -16.7, -4.31],
    ['speaker', 15.18, -13.31],
    ['speaker', 20.74, -13.38],
    ['pouf', 19.8, -11.3],
    ['plant', 20.34, -4.61],
    ['cat', 15.32, -3.38],
    ['light', 15.15, -11.54],
    ['bin', 15.48, 9.94],
    ['light', 20.75, 8.28],
    ['plant', 19.8, 14.47],
    ['plant', -8.22, 14.6],
    ['vacuum', 12.34, 4.3],
    ['parcel', 7.23, 10.63],
    ['light', 7.45, -13.55],
    ['bin', 12.8, -13.1],
    ['case', 12.18, -11.98],
    ['herbs', -12.94, -10.51],
    ['plant', 12.73, -8.69],
    ['stool', 19.83, 12.35],
    ['stool', 18.54, 12.35],
    ['parcel', -15.42, -10.55],
    ['pouf', -19.94, -4.75],
    ['ball', 2.96, 20],
    ['ball', -7, 29],
    ['ball', 12, 22],
    ['stool', 12.72, 28.4],
    ['stool', 15.08, 28.86],
    ['citrus', 18, 30],
    ['bin', -17, 25],
    ['case', -9, 24],
    ['parcel', -18, 30],
    ['cat', 5, 32],
    ['cooler', -14.4, 20.1],
    ['cooler', 18.9, 26.95],
    ['cooler', -3.25, 32.1],
    ['ball', -19.18, 28.25],
    ['herbs', -20.54, 30.1],
    ['plant', -9.95, 19],
    ['pouf', -18.7, 22.6],
    ['speaker', 10.9, 30.6],
    ['citrus', 20.2, 18.1],
    ['light', -5.03, -8.74],
    ['citrus', 4.78, -8.84],
    ['case', 3.4, -3.84],
    ['pouf', -2.67, -1.18],
    ['parcel', 2.82, -1.41],
    ['cat', -4.35, 1.94],
    ['vacuum', 4.8, 3.8],
    ['plant', 3.85, 3.48],
    ['parcel', -3.5, 12.9],
    ['case', -3.42, 14.79],
    ['citrus', -4.88, 10.03],
    ['light', 5, 11.15],
    ['cat', 2.94, 11.95],
    ['bin', -12.96, -3.36],
    ['stool', -10.53, -7.15],
    ['stool', -8.87, -7.15],
    ['plant', -7.07, -9.74],
    ['parcel', -20.46, -3.12],
    ['bin', -12.83, 3.55],
    ['plant', -7.04, 11.22],
    ['cat', -7, 4.14],
    ['light', -12.89, 11.45],
    ['ball', 12.92, -3.16],
    ['plant', 7.06, -3.1],
    ['ball', 7.4, 3.53],
    ['stool', 12.88, 9.95],
    ['light', 12.56, 11.22],
    ['plant', 13.05, 3.55],
  ],
  [
    ['plant', -20.31, 5.12],
    ['cat', -17.43, 9.81],
    ['light', -15.1, 13.85],
    ['pouf', -15.7, -10.23],
    ['speaker', -20.7, -13.64],
    ['speaker', -15.41, -13.51],
    ['plant', -20.5, -3.62],
    ['parcel', -10.42, -12.5],
    ['case', -11.56, -12.8],
    ['herbs', 19.86, 14.29],
    ['stool', 18.43, 4.76],
    ['stool', 18.42, 6.12],
    ['light', 20.73, -12.86],
    ['case', 15.41, -3.33],
    ['pouf', 20.46, -3.41],
    ['parcel', 8.04, 12.84],
    ['light', 12.87, 13.45],
    ['parcel', -20.38, 3.34],
    ['stool', 12.94, -7.27],
    ['case', 3.72, -11.74],
    ['speaker', 4, -14],
    ['speaker', -3.71, -14],
    ['citrus', -4.75, 13.82],
    ['case', 4.41, 14.2],
    ['light', -12.95, -8.8],
    ['light', -6.8, -8.8],
    ['plant', -12.96, -4.26],
    ['pouf', -7.73, -3.93],
    ['case', -7.18, -3.12],
    ['parcel', -12.81, 12.58],
    ['light', -12.96, 8.8],
    ['light', -6.98, 8.8],
    ['case', -12.96, 5.49],
    ['cat', -7, 5.64],
    ['plant', -12.94, 3.43],
    ['speaker', -3.65, -10.25],
    ['speaker', 3.65, -10.25],
    ['bin', 4.87, -8.85],
    ['pouf', 3.86, -2.37],
    ['plant', -4.35, -3.59],
    ['stool', -2.14, -4.79],
    ['stool', -0.74, -4.79],
    ['vacuum', 4.41, 1.73],
    ['cat', -5, 4.02],
    ['plant', 5, 4.4],
    ['pouf', 3.78, 12.8],
    ['ball', -3.82, 12.04],
    ['plant', 12.92, -12.35],
    ['stool', 10.99, -4.32],
    ['ball', 8.27, -4.18],
    ['bin', 12.83, -3.11],
    ['plant', 6.78, 4.34],
    ['parcel', 12.92, 5.63],
    ['speaker', 6.88, 12.51],
  ],
].map((floor, f) =>
  floor.map(([kind, x, z]) => ({ kind, x: x + wings[f][0], z: z + wings[f][1], f })),
)

for (const item of furniture[1]) {
  item[1] += wings[1][0]
  item[2] += wings[1][1]
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function createPlan(id, walls, furniture, props, spawns, terrain = {}) {
  // Decor and usable furniture share one list for hit testing and the selection outline.
  const outdoor = new Set(['palm', 'lounger', 'parasol', 'sunshade', 'grill'])
  const targets = props.map((floor, f) => [
    ...floor,
    ...furniture[f]
      .filter(([kind]) => outdoor.has(kind))
      .map(([kind, x, z, w, d, yaw = 0]) => ({ kind, x, z, w, d, yaw, f })),
  ])
  function nearestTarget(p) {
    let best,
      score = 3.1
    for (const item of targets[p.f]) {
      const dx = p.x - item.x,
        dz = p.z - item.z
      const c = Math.cos(item.yaw || 0),
        s = Math.sin(item.yaw || 0)
      const gap = Math.hypot(
        Math.max(0, Math.abs(dx * c - dz * s) - (item.w || 0.9) / 2),
        Math.max(0, Math.abs(dx * s + dz * c) - (item.d || 0.9) / 2),
      )
      if (gap < score && inReach(p, item, 5)) {
        best = item
        score = gap
      }
    }
    return best
  }
  const partitions = terrain.ramp ? walls : [...walls, ...rails]
  const blocks = [
    ...partitions,
    ...furniture.flat().map(([kind, x, z, w, d]) => {
      const inset = ['pool', 'planter'].includes(kind) ? 0 : 0.24
      return [x, z, w - inset, d - inset]
    }),
  ]
  // Small props use circular footprints. Keep the clearance around hard walls.
  const small = props.flat().map(({ kind, x, z }) => ({
    x,
    z,
    r: kind.startsWith('carton')
      ? 0.72
      : ['light', 'ball', 'cat', 'vacuum'].includes(kind)
        ? 0.41
        : 0.53,
  }))
  function obstacle(x, z) {
    for (const p of small) if ((x - p.x) ** 2 + (z - p.z) ** 2 < p.r * p.r) return p
  }
  const radius = 0.32
  function clear(x, z, ignoreProps = false) {
    const inside = terrain.contains
      ? terrain.contains(x, z)
      : Math.abs(x) < 21.42 && z >= -48 && z <= 33.35
    return (
      inside &&
      !blocks.some(([cx, cz, w, d]) => {
        const a = Math.max(0, Math.abs(x - cx) - w / 2),
          b = Math.max(0, Math.abs(z - cz) - d / 2)
        return a * a + b * b < radius ** 2
      }) &&
      (ignoreProps || !obstacle(x, z))
    )
  }
  function inReach(a, b, range) {
    if (distance(a, b) > range) return false
    if (terrain.contains) {
      const steps = Math.ceil(distance(a, b) * 2)
      for (let i = 1; i < steps; i++) {
        if (!terrain.contains(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps, 0))
          return false
      }
    }
    // Check each partition along the segment, including the corners of doorways.
    return !partitions.some(([x, z, w, d]) => {
      const dx = b.x - a.x || 1e-8,
        dz = b.z - a.z || 1e-8
      const u = (x - a.x) / dx,
        v = (z - a.z) / dz
      const r = w / 2 / Math.abs(dx),
        s = d / 2 / Math.abs(dz)
      return Math.max(0, u - r, v - s) <= Math.min(1, u + r, v + s)
    })
  }
  // Project a blocked step onto the nearest face or rounded corner.
  // Only accept forward progress, so a tight gap cannot alternate between two contacts.
  function slideBlock(p, x, z, dash) {
    for (const [cx, cz, w, d] of blocks) {
      const a = Math.max(0, Math.abs(x - cx) - w / 2),
        b = Math.max(0, Math.abs(z - cz) - d / 2)
      if ((!a && !b) || a * a + b * b >= radius ** 2) continue
      const push = (radius + 1e-6) / Math.hypot(a, b) - 1
      const u = x + Math.sign(x - cx) * a * push,
        v = z + Math.sign(z - cz) * b * push
      if ((u - p.x) * (x - p.x) + (v - p.z) * (z - p.z) <= 0 || !clear(u, v, dash)) continue
      p.x = u
      p.z = v
      return true
    }
    return false
  }
  function walk(p, dx, dz, dt) {
    const count = Math.ceil((Math.max(Math.abs(dx), Math.abs(dz)) * dt) / 0.13)
    for (let i = 0; i < count; i++) {
      const x = p.x + (dx * dt) / count,
        z = p.z + (dz * dt) / count
      const dash = p.boost > 0 || (p.kind && p.power > 8.4)
      const prop = !dash && obstacle(x, z)
      if (prop && obstacle(p.x, p.z) === prop) {
        // Finish leaving a small prop without snapping after a dash.
        if (clear(x, z, true)) {
          p.x = x
          p.z = z
        }
      } else if (prop) {
        // Slide around the rim even on a head-on approach, trying either free side.
        const vx = p.x - prop.x,
          vz = p.z - prop.z
        const delta = Math.hypot(x - p.x, z - p.z) / prop.r
        const angle = Math.atan2(vz, vx),
          sign = vx * dz - vz * dx < 0 ? -1 : 1
        for (const side of [sign, -sign]) {
          const a = angle + side * delta
          const u = prop.x + (prop.r + 1e-6) * Math.cos(a),
            v = prop.z + (prop.r + 1e-6) * Math.sin(a)
          if ((u - p.x) * dx + (v - p.z) * dz > 0 && clear(u, v)) {
            p.x = u
            p.z = v
            break
          }
        }
      } else if (clear(x, z, dash)) {
        p.x = x
        p.z = z
      } else if (!slideBlock(p, x, z, dash)) {
        if (clear(x, p.z, dash)) p.x = x
        if (clear(p.x, z, dash)) p.z = z
      }
      // The roof map retains two network sectors independent of local terrace height.
      p.f = Number(terrain.ramp ? p.z <= (top + bottom) / 2 : elevation(p.x, p.z) >= height / 2)
    }
  }

  return {
    id,
    walls,
    furniture,
    props,
    spawns,
    targets,
    clear,
    walk,
    inReach,
    nearestTarget,
    elevation: terrain.elevation || elevation,
    ramp: terrain.ramp,
    onStairs: terrain.ramp || onStairs,
  }
}

export const villa = createPlan('villa', walls, furniture, props)
export const { targets, clear, walk, inReach, nearestTarget } = villa
