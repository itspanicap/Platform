import {
  ShapeUtils,
  Vector2,
  CatmullRomCurve3,
  Float32BufferAttribute,
} from 'three'
import { Sculpt, TAU, sin, cos, tint, vec, signed } from './mesh.js'
import { oval, panel } from './extras.js'

const sides = [-1, 1],
  black = 0x171629,
  snow = 0xfffdf7,
  red = 0xf02549,
  gold = 0xffb839
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
export const backItems = [
  'board',
  'guitar',
  'pillow',
  'cane',
  'pretzel',
  'wings',
]
export function backwear(id) {
  const g = new Sculpt()
  if (id === 'wings') return wings(g)
  // Roll and stand-off at the centre of the back, allowing for depth.
  const [angle, depth] = {
    board: [-0.64, 0.304],
    guitar: [0.75, 0.31],
    cane: [-0.53, 0.318],
    pretzel: [-0.09, 0.343],
    pillow: [0.12, 0.4],
  }[id]
  const build = { board, guitar, cane, pretzel, pillow }
  build[id](g)
  return g
    .geometry()
    .rotateZ(angle)
    .translate(
      id === 'cane' ? -0.101 : 0,
      id === 'guitar' ? 0.024 : -0.025,
      -depth,
    )
}

function board(g) {
  const outline = [
    [-0.59, 0.027, 0.083],
    [-0.578, 0.077, 0.075],
    [-0.55, 0.12, 0.059],
    [-0.5, 0.158, 0.038],
    [-0.452, 0.171, 0.014],
    [-0.348, 0.173, 0],
    [0, 0.169, 0],
  ]
  const rows = [
    ...outline,
    ...outline
      .slice(0, -1)
      .reverse()
      .map(([y, x, z]) => [-y, x, z]),
  ]
  g.surface(rows.length, 16, (i, a) => {
    const [y, w, z] = rows[i]
    return [
      w * signed(cos(a), 0.46),
      y,
      0.026 * signed(sin(a), 0.46) - z,
      sin(a) < -0.25 ? snow : black,
    ]
  })
  // Inlaid checkerboard stripes with a diamond emblem in the middle.
  for (const s of sides) {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 6; i++) {
        if ((i + j) % 2) continue
        const x = (i - 2.5) * 0.052,
          y = s * (0.118 + j * 0.052)
        const a = g.point(x - 0.026, y - 0.026, -0.028, black)
        g.point(x - 0.026, y + 0.026, -0.028, black)
        g.point(x + 0.026, y + 0.026, -0.028, black)
        g.point(x + 0.026, y - 0.026, -0.028, black)
        g.indices.push(a, a + 1, a + 2, a, a + 2, a + 3)
      }
    const v = 0.341 * s
    panel(g, 0, v, -0.054, 0.077, 0.067, 0.035, black)
    g.sweep(
      [
        [-0.167, v, -0.101, 0.019],
        [-0.088, v, -0.101, 0.022],
        [0, v, -0.094, 0.045],
        [0.088, v, -0.101, 0.022],
        [0.167, v, -0.101, 0.019],
      ],
      8,
      0xa4adc3,
      [0, 1, 0],
    )
    for (const side of sides) {
      g.sweep(
        [
          [side * 0.101, v, -0.101, 0.058],
          [side * 0.109, v, -0.101, 0.07],
          [side * 0.162, v, -0.101, 0.07],
          [side * 0.17, v, -0.101, 0.059],
        ],
        12,
        snow,
        [0, 1, 0],
      )
      g.sweep(
        [
          [side * 0.169, v, -0.101, 0.031],
          [side * 0.175, v, -0.101, 0.028],
        ],
        10,
        black,
        [0, 1, 0],
      )
    }
  }
  g.surface(3, 8, (i, a) => [
    0.072 * cos(a) * (i === 1 ? 1 : 0.68) * (cos(4 * a) > 0 ? 1 : 0.4),
    0.08 * sin(a) * (cos(4 * a) > 0 ? 1 : 0.4),
    -0.026 - i * 0.005,
    black,
  ])
}

function guitar(g) {
  const silver = 0xc1d4e1,
    pearl = 0xfdfafe
  // A softly rolled, asymmetrical double cutaway and a contrasting pickguard.
  const shape = [
    [-0.067, -0.58],
    [-0.181, -0.563],
    [-0.25, -0.495],
    [-0.259, -0.395],
    [-0.184, -0.225],
    [-0.209, -0.059],
    [-0.184, 0.059],
    [-0.143, 0.091],
    [-0.117, -0.008],
    [-0.065, -0.073],
    [0.068, -0.072],
    [0.123, -0.029],
    [0.183, 0.028],
    [0.201, -0.063],
    [0.163, -0.194],
    [0.254, -0.397],
    [0.209, -0.524],
    [0.117, -0.574],
  ]
  const curve = new CatmullRomCurve3(
    shape.map(([x, y]) => vec(x, y, 0)),
    true,
  )
    .getPoints(56)
    .reverse()
  const edge = [
    [0.902, 0.066],
    [0.97, 0.061],
    [1, 0.041],
    [1, -0.041],
    [0.978, -0.059],
    [0.926, -0.065],
  ]
  g.surface(
    edge.length,
    56,
    (j, a, i) => {
      const [r, z] = edge[j],
        { x, y } = curve[i]
      return [x * r, (y + 0.28) * r - 0.28, z, j === 3 ? 0xb2c4dc : pearl]
    },
    false,
  )
  // Triangulate the two faces separately to keep the cutaways open.
  for (const [i, r] of [
    [0, 0.902],
    [5, 0.926],
  ]) {
    const points = curve
      .slice(0, -1)
      .map(({ x, y }) => new Vector2(x * r, (y + 0.28) * r))
    for (const tri of ShapeUtils.triangulateShape(points, [])) {
      if (i) tri.reverse()
      g.indices.push(...tri.map((k) => k + 56 * i))
    }
  }
  panel(g, 0.035, -0.267, -0.067, 0.115, 0.189, 0.009, black, 0.69)
  panel(g, 0, 0.184, -0.043, 0.062, 0.356, 0.041, black)
  panel(g, 0, 0.567, -0.045, 0.082, 0.126, 0.036, pearl, 0.55)
  for (let j = 0; j < 11; j++) {
    const y = -0.067 + 0.044 * j + 0.0013 * j * j
    g.sweep(
      [
        [-0.061, y, -0.085, 0.004],
        [0.061, y, -0.085, 0.004],
      ],
      5,
      silver,
      [0, 1, 0],
    )
    if (j % 3 === 2) oval(g, 0, y + 0.024, -0.087, 0.009, 0.009, 0.004, pearl)
  }
  for (const s of sides) {
    for (let j = 0; j < 3; j++)
      panel(g, s * 0.094, 0.501 + j * 0.064, -0.048, 0.021, 0.019, 0.028, black)
    panel(g, 0, -0.241 + s * 0.056, -0.08, 0.073, 0.022, 0.009, pearl)
    oval(g, 0.157, -0.432 + s * 0.036, -0.07, 0.023, 0.023, 0.015, gold)
  }
  panel(g, 0, -0.382, -0.08, 0.08, 0.024, 0.014, silver)
  for (let i = -1.5; i < 2; i++)
    g.sweep(
      [
        [0.023 * i, -0.39, -0.097, 0.003],
        [0.023 * i, 0.49, -0.097, 0.003],
      ],
      5,
      0xe3c58d,
    )
}

function pretzel(g) {
  const curve = new CatmullRomCurve3(
    [
      [-0.303, -0.189, 0.048],
      [-0.165, -0.073, -0.056],
      [0.053, 0.101, -0.048],
      [0.247, 0.244, 0],
      [0.384, 0.198, 0],
      [0.421, 0.032, 0],
      [0.306, -0.155, 0.008],
      [0, -0.26, 0],
      [-0.306, -0.155, 0.008],
      [-0.421, 0.032, 0],
      [-0.384, 0.198, 0],
      [-0.247, 0.244, 0],
      [-0.053, 0.101, 0.091],
      [0.165, -0.073, -0.056],
      [0.303, -0.189, 0.048],
    ].map((p) => vec(...p)),
  )
  const path = curve.getPoints(58)
  g.sweep(
    path.map(({ x, y, z }, i) => [
      x,
      y,
      z,
      0.082 + 0.008 * cos(i * 0.66),
      0.078,
      i % 4 === 0 ? 0xe88122 : 0xd96918,
    ]),
    12,
    0xe6831c,
    [0, 0, 1],
  )
  for (let i = 1; i < path.length - 1; i++) {
    if (i % 4 === 0) continue
    const p = path[i],
      a = path[i + 1]
        .clone()
        .sub(path[i - 1])
        .normalize(),
      t = 0.05 * sin(i * 43)
    const x = p.x + t * a.y,
      y = p.y - t * a.x,
      z = p.z - Math.sqrt(0.078 ** 2 - t * t)
    g.sweep(
      [
        [x - 0.009, y - t * 0.18, z, 0.011],
        [x + 0.009, y + t * 0.18, z, 0.011],
      ],
      4,
      snow,
      [0, 1, 0],
    )
  }
}

function cane(g) {
  const path = [
    ...seq(20, (i) => [0.144, -0.58 + i * 0.046]),
    ...seq(15, (i) => [
      0.144 * cos((i * Math.PI) / 14),
      0.337 + 0.144 * sin((i * Math.PI) / 14),
    ]),
    [-0.144, 0.293],
    [-0.144, 0.253],
  ]
  g.surface(path.length, 16, (i, a, k) => {
    const [x, y] = path[i],
      b = (Math.max(0, Math.min(14, i - 20)) * Math.PI) / 14
    const r = i === 0 || i === path.length - 1 ? 0.045 : 0.063
    const u = a + i * 0.76
    return [
      x + r * cos(u) * cos(b),
      y + r * cos(u) * sin(b),
      r * sin(u),
      k < 7 ? red : k === 10 || k === 11 ? 0xff6c8a : snow,
    ]
  })
  // Satin bow and bell.
  for (const s of sides) {
    g.sweep(
      [
        [0.144, 0.148, -0.055, 0.033],
        [0.144 + s * 0.098, 0.187, -0.081, 0.072, 0.036],
        [0.144 + s * 0.132, 0.2, -0.077, 0.065, 0.027],
        [0.144 + s * 0.145, 0.201, -0.07, 0.031, 0.016],
      ],
      8,
      0x129c78,
      [0, 1, 0],
    )
    g.sweep(
      [
        [0.144, 0.148, -0.075, 0.029, 0.011],
        [0.144 + s * 0.051, 0.064, -0.082, 0.04, 0.01],
        [0.144 + s * 0.09, 0.035, -0.08, 0.034, 0.009],
      ],
      6,
      0x117452,
    )
  }
  oval(g, 0.144, 0.14, -0.115, 0.052, 0.049, 0.041, gold)
}

function pillow(g) {
  const path = [
    [0.08, 0.14],
    [0.59, 0.106],
    [0.91, 0.05],
    [0.988, 0.014],
    [1, 0],
    [0.988, -0.014],
    [0.91, -0.05],
    [0.64, -0.12],
    [0.29, -0.15],
    [0.04, -0.16],
  ]
  g.surface(path.length, 44, (i, a) => {
    const [r, z] = path[i]
    const x = -0.451 * r * (0.86 * sin(a) ** 3 + 0.14 * sin(a))
    const y =
      (0.43 *
        r *
        (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2)) /
      16
    return [
      x,
      y,
      z,
      i === 4 ? 0xffbecf : i === 5 ? 0xb10b45 : tint(0xff285d, 1 + y * 0.86),
    ]
  })
  // Short contrasting stitches just inside the piping.
  for (let i = 0; i < 36; i++) {
    const stitch = (a) => [
      0.397 * (0.86 * sin(a) ** 3 + 0.14 * sin(a)),
      (0.378 *
        (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2)) /
        16,
      -0.064,
      0.006,
    ]
    g.sweep(
      [stitch(((i + 0.16) * TAU) / 36), stitch(((i + 0.73) * TAU) / 36)],
      5,
      0xffddd9,
      [0, 0, 1],
    )
  }
}

function wings(g) {
  // Long primaries, a shorter overlapping fan and a curled leading edge.
  // Both halves deform in a single indexed draw, including the shadow pass.
  for (const s of sides) {
    for (let layer = 0; layer < 3; layer++) {
      const count = 8 - layer
      for (let j = 0; j < count; j++) {
        const u = j / (count - 1),
          reach = 1 - 0.219 * layer
        const endX = (1.441 - 0.689 * u - 0.217 * u * u) * reach + 0.045 * layer
        const endY = (1.123 - 1.584 * u) * reach + 0.043 * layer
        const rootX = 0.142 + 0.27 * (1 - u),
          rootY = 0.024 + 0.277 * (1 - u)
        const feather = seq(8, (i) => {
          const t = i / 7,
            b = sin(Math.PI * t)
          const x = rootX + (endX - rootX) * t + b * (0.092 + 0.12 * u)
          const y =
            rootY +
            (endY - rootY) * t +
            b * (0.042 + 0.205 * u) -
            0.104 * sin(Math.PI * t * t) * (1 - u)
          const z = -0.389 - 0.193 * t - 0.124 * b - layer * 0.076 - 0.034 * u
          const w =
            [0.052, 0.12, 0.149, 0.154, 0.145, 0.113, 0.063, 0.007][i] * reach
          const color = tint(
            layer === 0 ? 0xbacdee : layer === 1 ? 0xe1ecff : 0xfffdfc,
            0.51 + 0.65 * t + 0.037 * cos(4 * j),
          )
          return [s * x, y, z, w, 0.35 * w, color]
        })
        g.sweep(feather, 7, 0xffffff, [s * (rootY - endY), endX - rootX, 0])
      }
    }
    g.sweep(
      [
        [s * 0.066, 0.045, -0.26, 0.087],
        [s * 0.269, 0.226, -0.48, 0.126],
        [s * 0.496, 0.446, -0.576, 0.132],
        [s * 0.773, 0.533, -0.637, 0.102],
        [s * 0.988, 0.658, -0.629, 0.068],
        [s * 1.268, 0.896, -0.582, 0.004],
      ],
      9,
      0xf0f5ff,
      [0, 1, 0],
    )
  }
  const geo = g.geometry(),
    fold = []
  for (let i = 0; i < g.positions.length; i += 3) {
    const x = g.positions[i],
      u = Math.max(0, Math.abs(x) - 0.13)
    fold.push(-0.176 * u * x, 0.09 * u, -0.59 * u)
  }
  geo.morphTargetsRelative = true
  geo.morphAttributes.position = [new Float32BufferAttribute(fold, 3)]
  return geo
}
