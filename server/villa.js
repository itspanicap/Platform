// Plan coordinates are shared by the renderer, collision tests and bot navigation.
// Furniture footprints are full widths and depths, in world units.
export const stairs = [-10, 10]
export const walls = [
  [-5.5, -7, 0.32, 6],
  [5.5, -7, 0.32, 6],
  [-5.5, 1.96, 0.32, 1.45],
  [5.5, 1.96, 0.32, 1.45],
  [-5.5, 7, 0.32, 6],
  [5.5, 7, 0.32, 6],
  [-3.6, 4, 4, 0.32],
  [3.6, 4, 4, 0.32],
]
export const furniture = [
  [
    ['sofa', 0, -4.85, 5.1, 1.52],
    ['coffee', 0, -2.5, 2.55, 1.22],
    ['media', 0, -9.35, 6.6, 1],
    ['bench', 0, 8.75, 4.3, 1.25],
    ['kitchen', -8.95, -9, 5.7, 1.45],
    ['fridge', -12.72, -9, 1.45, 1.45],
    ['island', -9.2, -5.45, 4.05, 1.35],
    ['dinner', -9.4, 6.64, 3.8, 2.55],
    ['pool', 10, -6.55, 6.1, 5],
    ['lounger', 8.55, 6.58, 1.6, 3.65],
    ['lounger', 11.52, 6.58, 1.6, 3.65],
  ],
  [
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
    ['plant', -4.45, -4.7],
    ['speaker', -3.98, -8.7],
    ['speaker', 3.98, -8.7],
    ['light', 3.7, -4.7],
    ['pouf', -2.95, -1.7],
    ['pouf', 3, -1.65],
    ['cat', -4.35, 1.94],
    ['vacuum', 4.4, 1.86],
    ['plant', 4.35, 3.12],
    ['parcel', -3.85, 5.15],
    ['case', -2.68, 5.28],
    ['plant', -4.47, 8.9],
    ['case', 3.8, 5.1],
    ['light', 4.4, 8.88],
    ['bin', -12.96, -5.8],
    ['stool', -10.4, -3.96],
    ['stool', -8, -3.96],
    ['plant', -6.64, -7.95],
    ['parcel', -12.8, -1.58],
    ['bin', -12.83, 3.55],
    ['plant', -6.67, 8.65],
    ['cat', -7, 4.14],
    ['light', -12.89, 8.5],
    ['ball', 12.92, -3.16],
    ['plant', 6.73, -3.1],
    ['ball', 7.4, 2.33],
    ['stool', 10, 6.51],
    ['light', 6.52, 8.95],
    ['plant', 13.05, 3.55],
  ],
  [
    ['light', -12.95, -8.8],
    ['light', -6.8, -8.8],
    ['plant', -12.96, -4.26],
    ['pouf', -7.73, -3.93],
    ['case', -12.84, -0.93],
    ['parcel', -7.46, 1.22],
    ['light', -12.96, 8.71],
    ['light', -6.78, 8.71],
    ['case', -12.96, 5.49],
    ['cat', -7.46, 5.64],
    ['plant', -12.94, 3.43],
    ['speaker', -3, -8.92],
    ['speaker', 3, -8.92],
    ['bin', 4.48, -6.94],
    ['pouf', 3.86, -2.37],
    ['plant', -4.35, -3.59],
    ['stool', -3.93, 0.84],
    ['stool', -2.35, 0.84],
    ['vacuum', 4.41, 1.73],
    ['cat', -4.28, 6.2],
    ['plant', 4.31, 5.32],
    ['pouf', 3.25, 8.78],
    ['ball', -3.38, 8.24],
    ['plant', 12.92, -8.94],
    ['stool', 11.62, -5.01],
    ['ball', 8.27, -4.18],
    ['bin', 12.91, -0.9],
    ['plant', 6.78, 4.34],
    ['parcel', 12.92, 5.63],
    ['speaker', 6.88, 8.91],
  ],
].map((floor, f) => floor.map(([kind, x, z]) => ({ kind, x, z, f })))

const blocks = furniture.map((items, f) => [
  ...walls,
  ...items.map(([, ...rect]) => rect),
  ...props[f].map(({ x, z }) => [x, z, 0.76, 0.76]),
])
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function clear(x, z, f) {
  return (
    Math.abs(x) <= 13.52 &&
    Math.abs(z) <= 9.52 &&
    !blocks[f].some(
      ([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + 0.36 && Math.abs(z - cz) < d / 2 + 0.36,
    )
  )
}
export function inReach(a, b, range) {
  if (a.f !== b.f || distance(a, b) > range) return false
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
export function onLanding({ x, z }) {
  return stairs.some((cx) => Math.abs(x - cx) < 1.07) && Math.abs(z) < 0.85
}
export function walk(p, dx, dz, dt) {
  const count = Math.ceil((Math.max(Math.abs(dx), Math.abs(dz)) * dt) / 0.13)
  for (let i = 0; i < count; i++) {
    const x = p.x + (dx * dt) / count,
      z = p.z + (dz * dt) / count
    if (clear(x, p.z, p.f)) p.x = x
    if (clear(p.x, z, p.f)) p.z = z
    if (onLanding(p) && !p.onStairs) {
      p.f = 1 - p.f
      p.onStairs = true
    }
    if (Math.abs(Math.abs(p.x) - 10) > 1.24 || Math.abs(p.z) > 1.5) p.onStairs = false
  }
}
