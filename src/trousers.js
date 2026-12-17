import { Sculpt, signed, cos, sin, smooth, tint } from './mesh.js'

// Hem, calf, knee and thigh widths are independent of the waistband.
// Offset the outer seam rather than widening through the neighbouring leg.
export const cuts = {
  cosmos: [0x201c50, 0x88f8ff, 0xae56fa],
  tide: [0x107caa, 0xffffff, 0x57f0cd],
  blaze: [0x211a2f, 0xff915e, 0x83163c],
  rally: [0x30407e, 0xf5ff48, 0x15142d],
  ash: [0xa4a5ad, 0xdddfe5, 0x72747f],
  sprint: [0x1e2031, 0xfffcfa, 0x101223],
  biscuit: [0xd7af81, 0xffe6ba, 0x956440],
  skater: [0x477299, 0xffd491, 0x243c66],
  flare: [0x695e98, 0xffefdc, 0x473d70],
  hoops: [0xd33748, 0xfff3d4, 0x642242],
  slate: [0x474957, 0x8c90a4, 0x292839],
}
const shapes = {
  ash: [
    [-0.428, 0.175],
    [-0.42, 0.194],
    [-0.387, 0.192],
    [-0.38, 0.191],
    [-0.361, 0.194],
    [-0.306, 0.193],
    [-0.244, 0.192],
    [-0.16, 0.19],
    [-0.09, 0.188],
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
    [-0.432, 0.168],
    [-0.42, 0.179],
    [-0.368, 0.18],
    [-0.354, 0.189],
    [-0.305, 0.192],
    [-0.206, 0.19],
    [-0.09, 0.185],
  ],
  skater: [
    [-0.441, 0.183],
    [-0.434, 0.197],
    [-0.412, 0.197],
    [-0.406, 0.195],
    [-0.38, 0.197],
    [-0.32, 0.196],
    [-0.26, 0.195],
    [-0.16, 0.194],
    [-0.09, 0.189],
  ],
  flare: [
    [-0.463, 0.217],
    [-0.456, 0.227],
    [-0.438, 0.226],
    [-0.433, 0.223],
    [-0.374, 0.208],
    [-0.312, 0.193],
    [-0.249, 0.183],
    [-0.198, 0.182],
    [-0.14, 0.186],
    [-0.09, 0.184],
  ],
  hoops: [
    [-0.265, 0.185],
    [-0.255, 0.196],
    [-0.237, 0.196],
    [-0.23, 0.195],
    [-0.213, 0.194],
    [-0.205, 0.194],
    [-0.14, 0.192],
    [-0.09, 0.191],
  ],
  slate: [
    [-0.446, 0.176],
    [-0.438, 0.186],
    [-0.425, 0.187],
    [-0.417, 0.186],
    [-0.322, 0.187],
    [-0.23, 0.187],
    [-0.15, 0.19],
    [-0.09, 0.188],
  ],
}
const gradientCuts = {
  cosmos: 'skater',
  tide: 'flare',
  blaze: 'slate',
  rally: 'sprint',
}

export function tailoredLeg(id, side) {
  const [base, accent, dark] = cuts[id]
  const g = new Sculpt(),
    relaxed = id === 'ash',
    short = id === 'hoops',
    sport = id === 'sprint',
    wide = id === 'skater'
  const gradient = gradientCuts[id]
  const shape = shapes[gradient ?? id]
  const endColor = gradient && tint(dark, 1)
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
    const fold = relaxed
      ? 0.005 *
        sin(2 * a + 19 * y + side) *
        smooth(-0.47, -0.422, y) *
        (1 - smooth(-0.38, -0.24, y))
      : 0
    const pleat = id === 'slate' ? 0.013 * Math.abs(sin(a)) ** 56 : 0
    const rib = id === 'biscuit' && hem ? 0.004 * cos(24 * a) : 0
    const faded =
      id === 'flare'
        ? 1 + 0.42 * Math.max(0, sin(a)) ** 5 * smooth(-0.46, -0.245, y)
        : wide
          ? 0.93 + 0.45 * Math.max(0, sin(a)) * smooth(-0.46, -0.295, y)
          : 1
    let color = tint(base, faded * (1 + 4 * fold))
    if (
      i < 2 ||
      (i === 4 && (wide || id === 'slate')) ||
      (id === 'flare' && i === 3)
    )
      color = dark
    else if (hem && short) color = accent
    else if (hem && (sport || id === 'biscuit')) color = tint(base, 0.75)
    if (gradient) {
      color = tint(base, 1).lerp(endColor, smooth(0.1, 0.43, -y))
      if (i === 2 || (id === 'rally' && outside > 0.93)) color = accent
    }
    if (short && i === 5) color = dark
    if (short && outside > 0.94) color = accent
    return [
      side * ease * 0.86 +
        (w + rib) * signed(cos(a), wide ? 0.7 : id === 'slate' ? 0.8 : 0.87),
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
  if (wide || id === 'slate')
    backPocket(g, rows, point, side, base, wide ? accent : dark)
  if (id === 'flare' || short) {
    const y = short ? -0.134 : -0.36,
      z = short ? 0.204 : 0.217,
      cx = short ? 0.045 : 0.062,
      slope = short ? 0.04 : 0.235
    if (side === 1)
      for (const [scale, depth] of [
        [1, 0],
        [0.65, 0.007],
      ]) {
        const starColor = scale === 1 ? accent : base
        const start = g.positions.length / 3
        g.surface(
          2,
          10,
          (j, a, k) => {
            const r = (k % 2 ? 0.029 : 0.063) * scale * (short ? 1 : 0.71),
              dy = r * cos(a)
            return [
              cx + r * sin(a),
              y + dy,
              z - slope * dy + j * 0.009 + depth,
              starColor,
            ]
          },
          false,
        )
        const backCenter = g.point(cx, y, z + depth, starColor)
        const frontCenter = g.point(cx, y, z + 0.009 + depth, starColor)
        for (let k = 0; k < 10; k++) {
          const next = (k + 1) % 10
          g.indices.push(
            backCenter,
            start + k,
            start + next,
            frontCenter,
            start + 10 + next,
            start + 10 + k,
          )
        }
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
      const z = y < -0.34 ? 0.207 : 0.204
      g.sweep(
        [
          [0.019 - length, y - 0.004, z - 0.009, 0.004],
          [0.019, y, z + 0.004, 0.012],
          [0.019 + length, y + 0.009, z - 0.009, 0.003],
        ],
        7,
        0xa4c8dc,
        [0, 1, 0],
      )
    }
  }
  return g.geometry()
}

// Sample the actual thigh profile so the folded lip and tapered patch
// sit above the cloth even on wider legs. Skin both with the same bones.
export function backPocket(g, rows, point, side, base, seam) {
  const patch = tint(base, 1.27)
  const sections = [
    [-0.225, 0.035, 0.005],
    [-0.193, 0.365, 0.007],
    [-0.171, 0.39, 0.008],
    [-0.124, 0.39, 0.008],
    [-0.117, 0.397, 0.012],
    [-0.103, 0.397, 0.012],
    [-0.101, 0.38, 0.003],
  ]
  g.surface(sections.length, 24, (j, a) => {
    const [y, width, depth] = sections[j]
    const angle = -Math.PI / 2 + 0.09 * side + width * signed(cos(a), 0.63)
    const hi = rows.findIndex(([h]) => h >= y)
    const lo = hi - 1,
      t = (y - rows[lo][0]) / (rows[hi][0] - rows[lo][0])
    const [x, , z] = point(lo, angle),
      [u, , v] = point(hi, angle)
    const lift = (depth + 0.002) * signed(sin(a), 0.45)
    return [x + (u - x) * t, y, z + (v - z) * t + lift, j >= 4 ? seam : patch]
  })
}
