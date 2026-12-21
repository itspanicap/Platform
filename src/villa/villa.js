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
      wall(sign * a, 3.5, 0.72, 3.72)
      wall(sign * a, 13.9, 0.72, 4.2)
    }
    for (const a of [10, 18]) {
      for (const dz of [-2, 2]) for (const dx of [-2.75, 2.75]) wall(sign * a + dx, dz, 2.5, 0.72)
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
    ['bench', -3.8, 11, 1.25, 4.3, 1.57],
    ['shelf', 5.04, 13.61, 1, 3.42, Math.PI],
    ['chair', 3.04, 12.03, 1.4, 1.4, 2.24],
    ['planter', -4.12, -13, 2.38, 5.25],
    ['planter', 4.12, -13, 2.38, 5.25],
    ['kitchen', -10, -15.04, 7.28, 1.92],
    ['sinkRun', -7.21, -12.43, 1.7, 3.3],
    ['island', -10, -8.55, 4.16, 1.5],
    ['dinner', -10, 9, 3.8, 2.55],
    ['shelf', -20.92, -11, 1, 4.1],
    ['bench', -17.8, -9.17, 4.45, 1.1],
    ['boxes', -17, -14, 4, 2],
    ['desk', 10, -15, 5.6, 1.36],
    ['chair', 9.47, -12.74, 1.4, 1.4, 0.34],
    ['shelf', 6.93, -10.64, 1, 4.1],
    ['media', 18, -15, 6.6, 1],
    ['sofa', 18, -8.55, 4.2, 1.68, Math.PI],
    ['bed', -18, 8.87, 4.5, 4.56],
    ['tub', 10.98, 13.45, 4.8, 2.52],
    ['sink', 7.16, 13.36, 1.4, 3.24],
    ['bar', 18, 10, 4, 2],
    ['picnic', -13.76, 23.65, 4, 3, 0.16],
    ['picnic', -12.44, 29.52, 4, 3, -0.34],
    ['parasol', 15.78, 21.51, 0.86, 0.86],
    ['sunshade', -10.61, 26.37, 0.86, 0.86],
    ['grill', -20.5, 25.85, 1.36, 3.1, Math.PI / 2],
    ['pool', 1, 26, 13, 9],
    ['lounger', 11.2, 25.6, 1.6, 3.65, 0.14],
    ['lounger', 14, 25, 1.6, 3.65],
    ['lounger', 17.4, 24.2, 1.6, 3.65, -0.24],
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
    ['bed', 18, -12, 4.3, 4.38],
    ['shelf', 20.9, -6.52, 1, 4.1, Math.PI],
    ['dinner', -18, 13.4, 3.8, 2.55],
    ['poolTable', 18, 10, 4.9, 2.6],
    ['bar', 18, 4, 4, 2],

    ['media', 0, -15, 6.6, 1],
    ['bed', -9.88, -8.48, 4.3, 4.38],
    ['desk', 0, -9, 5.6, 1.36],
    ['chair', -0.35, -7.06, 1.4, 1.4, -0.28],
    ['shelf', -5.05, -13.16, 1, 4.1],
    ['poolTable', 0, -2.5, 4.9, 2.6],
    ['tub', 10, -8.79, 4.8, 2.52],
    ['sink', 10, -14.72, 4, 1.4, -Math.PI / 2],
    ['bed', -9.87, 7.18, 4.3, 4.38, Math.PI],
    ['sofa', 0, 5.23, 4.45, 1.7],
    ['coffee', -0.48, 7.69, 2.55, 1.22, 0.11],
    ['desk', 10, 14.61, 5.6, 1.36, Math.PI],
    ['chair', 10, 12.93, 1.4, 1.4, Math.PI],
  ],
]
// Copyable set dressing, specified in local floor coordinates.
export const props = [
  [
    ['plant', -20.66, 4.3],
    ['case', -20.54, 12.6],
    ['light', -15.16, 7.91],
    ['parcel', -17.04, -12.35],
    ['bin', -20.25, -6.7],
    ['case', -16.7, -4.31],
    ['speaker', 15.18, -13.31],
    ['speaker', 20.74, -13.38],
    ['pouf', 19.8, -11.3],
    ['plant', 20.34, -4.61],
    ['cat', 15.32, -3.38],
    ['light', 15.15, -11.54],
    ['bin', 15.48, 9.94],
    ['light', 20.75, 10.54],
    ['plant', 19.8, 14.47],
    ['plant', -8.22, 14.6],
    ['vacuum', 12.34, 4.3],
    ['parcel', 9.06, 3.32],
    ['light', 7.45, -13.55],
    ['bin', 12.8, -13.1],
    ['case', 12.18, -11.98],
    ['herbs', -12.94, -10.51],
    ['plant', 12.73, -8.69],
    ['stool', 17, 12],
    ['stool', 19, 12],
    ['parcel', -16, -11],
    ['pouf', -17, -6],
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
    ['ball', -19.6, 27.6],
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
    ['parcel', -4.57, 6.15],
    ['case', -3.46, 6.68],
    ['citrus', -4.67, 7.85],
    ['light', 4.52, 10.13],
    ['cat', 2.97, 13.65],
    ['bin', -12.96, -5.8],
    ['stool', -10.53, -7.15],
    ['stool', -8.87, -7.15],
    ['plant', -7.07, -9.74],
    ['parcel', -12.8, -0.92],
    ['bin', -12.83, 3.55],
    ['plant', -7.04, 8.65],
    ['cat', -7, 4.14],
    ['light', -12.89, 8.5],
    ['ball', 12.92, -3.16],
    ['plant', 7.06, -3.1],
    ['ball', 7.4, 3.53],
    ['stool', 10.37, 8.55],
    ['light', 7.12, 6.85],
    ['plant', 13.05, 3.55],
  ],
  [
    ['plant', -20.31, 5.12],
    ['cat', -17.43, 9.81],
    ['light', -15.1, 13.85],
    ['pouf', -15.7, -10.23],
    ['speaker', -20.7, -13.64],
    ['speaker', -15.41, -13.51],
    ['plant', -20.5, -6.41],
    ['parcel', -10.42, -12.5],
    ['case', -11.56, -12.8],
    ['herbs', 19.86, 14.29],
    ['stool', 16.54, 6.13],
    ['stool', 18.13, 6.29],
    ['light', 20.73, -12.86],
    ['case', 16.13, -6.49],
    ['pouf', 17.45, -6.34],
    ['parcel', 8.04, 12.84],
    ['light', 12.87, 13.45],
    ['parcel', -18, 1.35],
    ['stool', 10, -1.23],
    ['case', 1.8, -11],
    ['speaker', 4, -14],
    ['speaker', -3.71, -14],
    ['citrus', -4.75, 13.82],
    ['case', 4.41, 14.2],
    ['light', -12.95, -8.8],
    ['light', -6.8, -8.8],
    ['plant', -12.96, -4.26],
    ['pouf', -7.73, -3.93],
    ['case', -12.84, -1.02],
    ['parcel', -7.46, 1.22],
    ['light', -12.96, 8.8],
    ['light', -6.98, 8.8],
    ['case', -12.96, 5.49],
    ['cat', -7, 5.64],
    ['plant', -12.94, 3.43],
    ['speaker', -3.65, -8.92],
    ['speaker', 3.65, -8.92],
    ['bin', 4.48, -6.94],
    ['pouf', 3.86, -2.37],
    ['plant', -4.35, -3.59],
    ['stool', -3.93, 0.84],
    ['stool', -2.35, 0.84],
    ['vacuum', 4.41, 1.73],
    ['cat', -5, 4.02],
    ['plant', 5, 4.4],
    ['pouf', 4.99, 10.34],
    ['ball', -4.8, 10.78],
    ['plant', 12.92, -12.35],
    ['stool', 11.62, -5.01],
    ['ball', 8.27, -4.18],
    ['bin', 12.91, -0.9],
    ['plant', 6.78, 4.34],
    ['parcel', 12.92, 5.63],
    ['speaker', 6.88, 13.54],
  ],
].map((floor, f) =>
  floor.map(([kind, x, z]) => ({ kind, x: x + wings[f][0], z: z + wings[f][1], f })),
)

for (const item of furniture[1]) {
  item[1] += wings[1][0]
  item[2] += wings[1][1]
}
const partitions = [...walls, ...rails]
const blocks = [...partitions, ...furniture.flat().map(([, ...rect]) => rect)]
// Small props use circular footprints. Keep the clearance around hard walls.
const small = props
  .flat()
  .map(({ kind, x, z }) => ({
    x,
    z,
    r: ['light', 'ball', 'cat', 'vacuum'].includes(kind) ? 0.49 : 0.62,
  }))
function obstacle(x, z) {
  for (const p of small) if ((x - p.x) ** 2 + (z - p.z) ** 2 < p.r * p.r) return p
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function clear(x, z) {
  const inside = Math.abs(x) < 21.42 && z >= -48 && z <= 33.35
  return (
    inside &&
    !blocks.some(([cx, cz, w, d]) => {
      const a = Math.max(0, Math.abs(x - cx) - w / 2),
        b = Math.max(0, Math.abs(z - cz) - d / 2)
      return a * a + b * b < 0.32 ** 2
    }) &&
    !obstacle(x, z)
  )
}
export function inReach(a, b, range) {
  if (distance(a, b) > range) return false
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
export function walk(p, dx, dz, dt) {
  const count = Math.ceil((Math.max(Math.abs(dx), Math.abs(dz)) * dt) / 0.13)
  for (let i = 0; i < count; i++) {
    const x = p.x + (dx * dt) / count,
      z = p.z + (dz * dt) / count
    const prop = obstacle(x, z)
    if (prop) {
      // Slide around the rim even on a head-on approach, trying either free side.
      const vx = p.x - prop.x,
        vz = p.z - prop.z
      const delta = Math.hypot(x - p.x, z - p.z) / prop.r
      const angle = Math.atan2(vz, vx),
        sign = vx * dz - vz * dx < 0 ? -1 : 1
      for (const side of [sign, -sign]) {
        const a = angle + side * delta
        const u = prop.x + (prop.r + 0.001) * Math.cos(a),
          v = prop.z + (prop.r + 0.001) * Math.sin(a)
        if (clear(u, v)) {
          p.x = u
          p.z = v
          break
        }
      }
    } else {
      if (clear(x, p.z)) p.x = x
      if (clear(p.x, z)) p.z = z
    }
    p.f = Number(elevation(p.x, p.z) >= height / 2)
  }
}
