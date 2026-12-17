import { Sculpt, signed, cos, sin, smooth, tint } from './mesh.js'

// Hem, calf, knee and thigh widths are independent of the waistband.
// Offset the outer seam rather than widening through the neighbouring leg.
export const cuts = {
  ash: [0x9899a5, 0xe6e7ef, 0x5d5d6c],
  sprint: [0x1e2031, 0xfffcfa, 0x101223],
  biscuit: [0xd7af81, 0xffe6ba, 0x956440],
  skater: [0x477299, 0xffd491, 0x243c66],
  flare: [0x8569bc, 0xffdb7c, 0x513c8f],
  hoops: [0xd33748, 0xfff3d4, 0x642242],
  slate: [0x474957, 0x8c90a4, 0x292839],
}
const shapes = {
  ash: [
    [-0.45, 0.176],
    [-0.435, 0.182],
    [-0.392, 0.181],
    [-0.371, 0.215],
    [-0.344, 0.234],
    [-0.309, 0.239],
    [-0.273, 0.234],
    [-0.213, 0.242],
    [-0.155, 0.235],
    [-0.09, 0.219],
  ],
  sprint: [
    [-0.419, 0.174],
    [-0.407, 0.18],
    [-0.357, 0.18],
    [-0.34, 0.185],
    [-0.267, 0.179],
    [-0.166, 0.182],
    [-0.09, 0.186],
  ],
  biscuit: [
    [-0.438, 0.175],
    [-0.425, 0.19],
    [-0.37, 0.19],
    [-0.356, 0.207],
    [-0.305, 0.213],
    [-0.206, 0.21],
    [-0.09, 0.196],
  ],
  skater: [
    [-0.481, 0.229],
    [-0.466, 0.253],
    [-0.44, 0.252],
    [-0.433, 0.247],
    [-0.39, 0.254],
    [-0.32, 0.243],
    [-0.26, 0.246],
    [-0.16, 0.233],
    [-0.09, 0.216],
  ],
  flare: [
    [-0.47, 0.254],
    [-0.459, 0.27],
    [-0.443, 0.266],
    [-0.431, 0.259],
    [-0.373, 0.222],
    [-0.31, 0.192],
    [-0.246, 0.177],
    [-0.19, 0.179],
    [-0.09, 0.194],
  ],
  hoops: [
    [-0.265, 0.215],
    [-0.255, 0.232],
    [-0.237, 0.232],
    [-0.23, 0.228],
    [-0.213, 0.227],
    [-0.205, 0.226],
    [-0.14, 0.213],
    [-0.09, 0.205],
  ],
  slate: [
    [-0.457, 0.203],
    [-0.446, 0.213],
    [-0.433, 0.215],
    [-0.425, 0.212],
    [-0.322, 0.21],
    [-0.23, 0.206],
    [-0.15, 0.211],
    [-0.09, 0.204],
  ],
}
export function tailoredLeg(id, side) {
  const [base, accent, dark] = cuts[id]
  const g = new Sculpt(),
    balloon = id === 'ash',
    short = id === 'hoops',
    sport = id === 'sprint',
    wide = id === 'skater'
  const shape = shapes[id]
  const rows = [
    [shape[0][0] + 0.009, 0.144],
    ...shape,
    [-0.025, 0.179],
    [0.032, 0.147],
    [0.078, 0.092],
  ]
  function point(i, a) {
    const [y, w] = rows[i]
    const hem = i <= 3
    const outside = side * cos(a)
    const ease = Math.max(0, w - 0.18)
    const fold = balloon
      ? 0.011 *
        sin(3 * a + 18 * y) *
        smooth(-0.39, -0.34, y) *
        (1 - smooth(-0.29, -0.14, y))
      : 0
    const pleat = id === 'slate' ? 0.013 * Math.abs(sin(a)) ** 56 : 0
    const rib = (balloon || id === 'biscuit') && hem ? 0.004 * cos(24 * a) : 0
    const faded = wide
      ? 0.93 + 0.45 * Math.max(0, sin(a)) * smooth(-0.46, -0.295, y)
      : 1
    let color = tint(base, faded * (1 + 4 * fold))
    if (i < 2 || (i === 4 && (balloon || wide || id === 'slate'))) color = dark
    else if (hem && (short || id === 'flare')) color = accent
    else if (hem && (balloon || sport || id === 'biscuit'))
      color = tint(base, 0.75)
    if (short && i === 5) color = dark
    if (short && outside > 0.94) color = accent
    return [
      side * ease * 0.86 +
        (w + rib) * signed(cos(a), wide || id === 'slate' ? 0.7 : 0.87),
      y + fold,
      (w + 0.011 + pleat + rib) * signed(sin(a), 0.87),
      color,
    ]
  }
  g.surface(rows.length, 48, point)
  // Piping follows each section of the moving leg, including the folds.
  const tracks = sport ? [0.23, 0.47] : short ? [] : [0.09]
  for (const a of tracks) {
    const path = []
    for (let i = 2; i < rows.length - 2; i++) {
      const [x, y, z] = point(i, side > 0 ? a : Math.PI - a)
      path.push([
        x + side * 0.002,
        y,
        z,
        sport ? 0.019 : 0.005,
        sport ? 0.007 : 0.005,
      ])
    }
    g.sweep(path, 8, sport || wide ? accent : dark, [0, 0, 1])
  }
  if (wide || balloon || id === 'slate') {
    const x = side * (wide ? 0.109 : 0.078),
      z = wide ? 0.233 : balloon ? 0.232 : 0.201
    g.profile(
      [
        [-0.209, 0.078, 0.008, x, -z],
        [-0.175, 0.097, 0.016, x, -z],
        [-0.083, 0.094, 0.017, x, -z + 0.027],
        [-0.077, 0.094, 0.016, x, -z + 0.029, wide ? accent : dark],
      ],
      16,
      tint(base, 1.12),
      0.45,
    )
  }
  if (id === 'flare' || short) {
    const y = short ? -0.134 : -0.36,
      z = short ? 0.233 : 0.234
    if (side === 1)
      for (const [scale, depth] of [
        [1, 0],
        [0.65, 0.007],
      ]) {
        g.surface(2, 10, (j, a, k) => {
          const r = (k % 2 ? 0.033 : 0.063) * scale,
            dy = r * cos(a)
          return [
            0.062 + r * sin(a),
            y + dy,
            z - (short ? 0.16 : 0.56) * dy + j * 0.009 + depth,
            scale === 1 ? accent : base,
          ]
        })
      }
  }
  if (wide) {
    for (const [y, length] of side === 1
      ? [
          [-0.266, 0.097],
          [-0.298, 0.064],
        ]
      : [
          [-0.171, 0.091],
          [-0.383, 0.059],
        ]) {
      const z = y < -0.34 ? 0.259 : y < -0.2 ? 0.251 : 0.242
      g.sweep(
        [
          [0.057 - length, y - 0.004, z - 0.009, 0.004],
          [0.057, y, z + 0.004, 0.012],
          [0.057 + length, y + 0.009, z - 0.009, 0.003],
        ],
        7,
        0xa4c8dc,
        [0, 1, 0],
      )
    }
  }
  if (id === 'biscuit') {
    for (const x of [-0.054, 0.054]) {
      for (let i = 0; i < 6; i++) {
        const y = -0.335 + i * 0.043,
          z = 0.22 - (i / 5) ** 2 * 0.024
        g.sweep(
          [
            [x - 0.024, y + 0.023, z, 0.006],
            [x, y, z + 0.004, 0.011],
            [x + 0.024, y + 0.023, z, 0.006],
          ],
          6,
          accent,
          [0, 0, 1],
        )
      }
    }
  }
  return g.geometry()
}
