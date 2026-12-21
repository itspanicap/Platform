// Plan coordinates are shared by the renderer, collision tests and bot navigation.
// Furniture footprints are full widths and depths, in world units.
export const wings = [
  [0, 0],
  [52, -10],
]
export const elevation = (x) => Math.min(4, Math.max(0, (x - 22) / 2))
export const walls = []
for (const [x, z] of wings) {
  function wall(cx, cz, w, d, outer = false) {
    walls.push([x + cx, z + cz, w, d, outer])
  }
  wall(0, -16, 44.8, 0.86, true)
  for (const sign of [-1, 1]) {
    if ((x === 0) === (sign === 1)) {
      const door = -z
      wall(22 * sign, (door - 18.5) / 2, 0.86, 13.5 + door, true)
      wall(22 * sign, (door + 18.5) / 2, 0.86, 13.5 - door, true)
    } else wall(22 * sign, 0, 0.86, 32, true)
    for (const a of [6, 14]) {
      if (x) wall(sign * a, -14, 0.48, 4)
      else wall(sign * a, -12, 0.48, 8)
      wall(sign * a, -3, 0.48, 2)
      wall(sign * a, 3.4, 0.48, 2.8)
      wall(sign * a, 13.9, 0.48, 4.2)
    }
    for (const a of [10, 18]) {
      for (const dz of [-2, 2]) for (const dx of [-2.75, 2.75]) wall(sign * a + dx, dz, 2.5, 0.46)
    }
    wall(sign * 3.95, 5, 4.1, 0.48)
  }
  if (x) wall(0, 16, 44.8, 0.86, true)
  else
    for (const [a, w] of [
      [-20, 4],
      [-9, 13],
      [9, 13],
      [20, 4],
    ])
      wall(a, 16, w, 0.86, true)
}
export const furniture = [
  [
    ['sofa', 0, -4.85, 5.1, 1.52],
    ['coffee', 0, -2.5, 2.55, 1.22],
    ['media', 0, -15, 6.6, 1],
    ['poolTable', 0, -10, 4.9, 2.6],
    ['bench', -3.8, 11, 1.25, 4.3, 1.57],
    ['bench', 3.8, 11, 1.25, 4.3, 1.57],
    ['kitchen', -9.9, -15, 5.7, 1.45],
    ['fridge', -12.72, -12, 1.45, 1.45],
    ['island', -10, -7, 4.05, 1.35],
    ['dinner', -10, 9, 3.8, 2.55],
    ['shelf', -21, -11, 1, 4.1],
    ['shelf', -19, -11, 1, 4.1],
    ['boxes', -17, -14, 4, 2],
    ['desk', 10, -15, 5.6, 1.36],
    ['chair', 10, -13, 1.4, 1.4],
    ['shelf', 7, -9, 1, 4.1],
    ['media', 18, -15, 6.6, 1],
    ['sofa', 18, -8, 5.1, 1.52, Math.PI],
    ['bed', -18, 12.7, 4.3, 4.38, Math.PI],
    ['tub', 10, 13, 4.72, 2.4],
    ['sink', 7, 10, 1.35, 3.9],
    ['bar', 18, 10, 4, 2],
    ['picnic', -13, 24, 4, 3],
    ['picnic', -13, 30, 4, 3],
    ['pool', 1, 26, 13, 9],
    ['lounger', 11, 25, 1.6, 3.65],
    ['lounger', 14, 25, 1.6, 3.65],
    ['lounger', 17, 25, 1.6, 3.65],
    ['bar', 14, 31, 4, 2],
    ...[-19, -8, 9, 20].map((x) => ['palm', x, 20, 1, 1]),
    ...[-19, -8, 9, 20].map((x) => ['palm', x, 32, 1, 1]),
  ],
  [
    ['media', -18, -15, 6.6, 1],
    ['sofa', -18, -8, 5.1, 1.52],
    ['coffee', -18, -5, 2.55, 1.22],
    ['bed', 18, -12, 4.3, 4.38],
    ['shelf', 21, -6, 1, 4.1],
    ['dinner', -18, 13.4, 3.8, 2.55],
    ['poolTable', 18, 10, 4.9, 2.6],
    ['bar', 18, 4, 4, 2],
    ['bench', 0, 14, 4.3, 1.25],
    ['media', 0, -15, 6.6, 1],
    ['bed', -9.88, -7.42, 4.3, 4.38],
    ['desk', 0, -9, 5.6, 1.36],
    ['chair', 0, -7.28, 1.4, 1.4],
    ['shelf', -4.77, -6.95, 1, 4.1],
    ['poolTable', 0, -2.5, 4.9, 2.6],
    ['tub', 10.36, -7.44, 4.72, 2.4],
    ['sink', 7, -6.8, 1.35, 3.9],
    ['bed', -9.87, 6.85, 4.3, 4.38, Math.PI],
    ['sofa', 0, 5.23, 5.1, 1.52],
    ['coffee', 0, 7.69, 2.55, 1.22],
    ['desk', 10, 8.95, 5.6, 1.36, Math.PI],
    ['chair', 10, 7.3, 1.4, 1.4, Math.PI],
  ],
]
// Disguises share exactly the same model, pose and scale as the originals.
export const props = [
  [
    ...[-20, -16, 16, 20].flatMap((x) => [
      ['plant', x, 3.4],
      ['light', x < 0 ? x + Math.sign(x + 18) * 0.9 : x, 14],
      ['case', x, -4],
      ['speaker', x, -12.2],
    ]),
    ...[-8, 8].flatMap((x) => [
      ['light', x, -12.2],
      ['stool', x, 4],
      ['plant', x, 14.95],
    ]),
    ['plant', -4, -14],
    ['plant', 4, -14],
    ['speaker', 4, -10],
    ['speaker', -4, -10],
    ['stool', 17, 12],
    ['stool', 19, 12],
    ['parcel', -16, -11],
    ['pouf', -17, -6],
    ['ball', 0, 20],
    ['ball', -7, 29],
    ['ball', 12, 22],
    ['stool', 12.5, 27],
    ['stool', 15.5, 27],
    ['plant', 18, 30],
    ['bin', -17, 25],
    ['case', -9, 24],
    ['parcel', -18, 30],
    ['cat', 5, 32],
    ['plant', -4.45, -4.7],
    ['speaker', -3.98, -8.7],
    ['speaker', 3.98, -8.7],
    ['light', 3.7, -4.7],
    ['pouf', -2.95, -1.7],
    ['pouf', 3, -1.65],
    ['cat', -4.35, 1.94],
    ['vacuum', 4.4, 1.86],
    ['plant', 4.35, 3.12],
    ['parcel', -3.85, 6.15],
    ['case', -2.68, 6.28],
    ['plant', -4.47, 7.8],
    ['case', 3.8, 6.1],
    ['light', 4.4, 7.68],
    ['bin', -12.96, -5.8],
    ['stool', -10.4, -3.96],
    ['stool', -8, -3.96],
    ['plant', -6.99, -10],
    ['parcel', -12.8, -0.92],
    ['bin', -12.83, 3.55],
    ['plant', -6.67, 8.65],
    ['cat', -7, 4.14],
    ['light', -12.89, 8.5],
    ['ball', 12.92, -3.16],
    ['plant', 6.73, -3.1],
    ['ball', 7.4, 3.17],
    ['stool', 10, 6.51],
    ['light', 7.1, 7.24],
    ['plant', 13.05, 3.55],
  ],
  [
    ...[-20, -16, 16, 20].flatMap((x) => [
      ['plant', x, 6],
      ['light', x < 0 ? x + Math.sign(x + 18) * 0.9 : x, 14],
      ['pouf', x, -4],
      ['speaker', x, x > 0 ? -8.8 : -10],
    ]),
    ...[-10, 10].flatMap((x) => [
      ['case', x, -12.2],
      ['parcel', x, 13],
    ]),
    ['parcel', -18, 1.35],
    ['stool', 10, -1.23],
    ['case', 1.8, -11],
    ['speaker', 4, -14],
    ['speaker', -4, -14],
    ['plant', -4, 14],
    ['plant', 4, 14],
    ['light', -12.95, -8.8],
    ['light', -6.8, -8.8],
    ['plant', -12.96, -4.26],
    ['pouf', -7.73, -3.93],
    ['case', -12.84, -1.02],
    ['parcel', -7.46, 1.22],
    ['light', -12.96, 8.71],
    ['light', -6.78, 8.71],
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
    ['cat', -4.28, 6.2],
    ['plant', 4.31, 6.32],
    ['pouf', 3.25, 8.78],
    ['ball', -3.38, 8.24],
    ['plant', 12.92, -9.54],
    ['stool', 11.62, -5.01],
    ['ball', 8.27, -4.18],
    ['bin', 12.91, -0.9],
    ['plant', 6.78, 4.34],
    ['parcel', 12.92, 5.63],
    ['speaker', 6.88, 10.51],
  ],
].map((floor, f) =>
  floor.map(([kind, x, z]) => ({ kind, x: x + wings[f][0], z: z + wings[f][1], f })),
)

for (const item of furniture[1]) {
  item[1] += 52
  item[2] -= 10
}
const blocks = [
  ...walls,
  ...furniture.flat().map(([, ...rect]) => rect),
  ...props.flat().map(({ x, z }) => [x, z, 0.76, 0.76]),
]
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function clear(x, z) {
  const inside =
    (x >= -21.6 && x <= 22 && z >= -16 && z <= 33.55) ||
    (x >= 30 && x <= 74 && z >= -26 && z <= 6) ||
    (x >= 21 && x <= 31 && Math.abs(z) <= 1.96)
  return (
    inside &&
    !blocks.some(
      ([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + 0.36 && Math.abs(z - cz) < d / 2 + 0.36,
    )
  )
}
export function inReach(a, b, range) {
  if (distance(a, b) > range) return false
  // Check each partition along the segment, including the corners of doorways.
  return !walls.some(([x, z, w, d]) => {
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
    if (clear(x, p.z, p.f)) p.x = x
    if (clear(p.x, z, p.f)) p.z = z
    p.f = Number(p.x >= 26)
  }
}
