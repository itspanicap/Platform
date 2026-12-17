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
    pillow: [0.12, 0.474],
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
      0.026 * signed(sin(a), 0.46) + z,
      sin(a) < -0.25 ? snow : black,
    ]
  })
  // The trucks face -Z. The kicks curve towards the grip tape (+Z).
  // Print the mascot and speed stripes directly into the deck batch.
  function print(points, color = black, depth = 0.028) {
    const offset = g.positions.length / 3
    const contour = points.map(([x, y]) => {
      g.point(x, y, -depth, color)
      return new Vector2(x, y)
    })
    for (const [a, b, c] of ShapeUtils.triangulateShape(contour, []))
      g.indices.push(offset + c, offset + b, offset + a)
  }
  const half = [
    [0, 0.083],
    [0.046, 0.078],
    [0.092, 0.116],
    [0.104, 0.118],
    [0.114, 0.047],
    [0.129, 0.002],
    [0.123, -0.043],
    [0.097, -0.077],
    [0.048, -0.096],
    [0, -0.101],
  ]
  print([
    ...half,
    ...half
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ])
  for (const s of sides) {
    const eye = seq(14, (i) => [
      s * (0.054 + 0.029 * cos((TAU * i) / 14)),
      0.003 + 0.042 * sin((TAU * i) / 14),
    ])
    print(eye, snow, 0.03)
    print(
      eye.map(([x, y]) => [x * 0.49 + 0.028 * s + 0.006, y * 0.66]),
      black,
      0.032,
    )
    print(
      [
        [0.006, 0.01],
        [0.018, 0],
        [0.006, -0.01],
        [-0.006, -0.01],
        [-0.018, 0],
        [-0.006, 0.01],
      ].map(([x, y]) => [x + 0.049 * s, y + 0.013]),
      snow,
      0.034,
    )
    // Swept checker ribbons, mirrored around the cat.
    const edge = (x, y) => [x * s, (y + 0.045 * sin(14 * x)) * s]
    for (let row = 0; row < 2; row++) {
      for (let i = row; i < 8; i += 2) {
        const x = (i - 4) * 0.04,
          y = 0.168 + row * 0.04
        print([
          edge(x, y),
          edge(x + 0.04, y),
          edge(x + 0.04, y + 0.04),
          edge(x, y + 0.04),
        ])
      }
    }
    // A four-point star follows each curved kick, clear of the truck.
    const star = seq(8, (i) => {
      const r = i % 2 ? 0.018 : 0.057
      return [r * cos((i * TAU) / 8), s * (0.501 + r * sin((i * TAU) / 8))]
    })
    const offset = g.positions.length / 3
    for (const [x, y] of star) {
      const height = Math.abs(y)
      const k = outline.findIndex(([end]) => -end < height)
      const [start, , lo] = outline[k]
      const [end, , hi] = outline[k - 1]
      const curve = lo + ((hi - lo) * (height + start)) / (start - end)
      g.point(x, y, curve - 0.029, black)
    }
    const centre = g.point(0, s * 0.501, 0.009, black)
    for (let i = 0; i < 8; i++) {
      const a = offset + i,
        b = offset + ((i + 1) % 8)
      g.indices.push(centre, s > 0 ? b : a, s > 0 ? a : b)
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
  print(
    [
      [-0.029, -0.026],
      [-0.024, -0.022],
      [-0.015, -0.033],
      [0, -0.024],
      [0.015, -0.033],
      [0.024, -0.022],
      [0.029, -0.026],
      [0.026, -0.04],
      [0.016, -0.047],
      [0, -0.039],
      [-0.016, -0.047],
      [-0.026, -0.04],
    ],
    snow,
    0.031,
  )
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
  // Stuffed lobes bulge on either side of a shallow central crease.
  // Both fabric panels meet at a raised cord with inset running stitches.
  const sections = [
    [0.025, 0.207],
    [0.36, 0.196],
    [0.64, 0.162],
    [0.84, 0.114],
    [0.948, 0.056],
    [0.974, 0.017],
    [1, 0.012],
    [1.008, 0],
    [1, -0.012],
    [0.974, -0.017],
    [0.948, -0.065],
    [0.884, -0.114],
    [0.802, -0.157],
    [0.67, -0.204],
    [0.51, -0.242],
    [0.31, -0.267],
    [0.15, -0.275],
    [0.018, -0.278],
  ]
  function point(i, a) {
    const [r, z] = sections[i]
    const x = -0.459 * r * (0.72 * sin(a) ** 3 + 0.28 * sin(a))
    const heart =
      (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2) / 16
    const y = 0.431 * r * (heart * r + 0.93 * cos(a) * (1 - r))
    const puff =
      0.071 *
      Math.exp(
        -(((Math.abs(x) - 0.184) / 0.155) ** 2 + ((y - 0.118) / 0.163) ** 2),
      )
    const gather = 0.005 * cos(32 * a) * Math.exp(-(((r - 0.932) / 0.06) ** 2))
    return [x, y, z - (i > 9 ? puff * (1 - r * r) : 0) + gather]
  }
  g.surface(sections.length, 48, (i, a) => {
    const [x, y, z] = point(i, a)
    const base =
      i === 7
        ? 0xffbbc8
        : i === 6 || i === 8
          ? 0xff819a
          : i === 5 || i === 9
            ? 0xb51342
            : 0xf82656
    return [x, y, z, tint(base, 1 + y * 0.76)]
  })
  for (let i = 0; i < 36; i++) {
    const stitch = (t) => {
      const [x, y, z] = point(11, ((i + t) * TAU) / 36)
      return [x, y, z - 0.003, 0.0065]
    }
    g.sweep([stitch(0.12), stitch(0.71)], 5, 0xffe4d8, [0, 0, 1])
  }
}

function wings(g) {
  // Broad curved primaries with a rolled tip. Shorter coverts overlap
  // the roots so the wings stay full at every point of the downstroke.
  const tips = [
    [1.406, 0.9],
    [1.374, 0.547],
    [1.256, 0.244],
    [1.071, -0.016],
    [0.843, -0.214],
    [0.576, -0.337],
  ]
  for (const s of sides) {
    for (let layer = 0; layer < 3; layer++) {
      const reach = 1 - layer * 0.245
      const count = tips.length - layer
      for (let j = 0; j < count; j++) {
        const u = j / (count - 1)
        const [tx, ty] = tips[j]
        const endX = tx * reach + 0.053 * layer
        const endY = (ty - 0.13 * layer) * reach + 0.036 * layer
        const rootX = 0.103 + 0.099 * (1 - u),
          rootY = 0.032 + 0.073 * (1 - u)
        const widths = [
          0.047, 0.102, 0.16, 0.184, 0.177, 0.161, 0.151, 0.131, 0.082, 0.013,
        ]
        const feather = [
          0, 0.13, 0.3, 0.47, 0.63, 0.77, 0.875, 0.94, 0.983, 1,
        ].map((t, i) => {
          const b = sin(Math.PI * t)
          const x = rootX + (endX - rootX) * t + b * (0.064 + 0.076 * u)
          const y =
            rootY +
            (endY - rootY) * t +
            b * (0.17 + 0.059 * u) -
            0.115 * sin(Math.PI * t * t) * (1 - u)
          const z = -0.315 - 0.223 * t - 0.138 * b - 0.036 * u - layer * 0.085
          const w = widths[i] * (1.016 - 0.133 * layer) * (1 - 0.21 * u)
          const c = tint(
            [0xd0deff, 0xe7eeff, 0xfffdf9][layer],
            0.57 + 0.54 * t - 0.049 * j,
          )
          return [s * x, y, z, w, w * 0.54, c]
        })
        g.sweep(feather, 8, snow, [s * (rootY - endY), endX - rootX, 0])
      }
    }
    // Rounded shoulder flowing into the top feather.
    g.sweep(
      [
        [s * 0.043, 0.029, -0.253, 0.069, 0.072],
        [s * 0.124, 0.096, -0.378, 0.145, 0.128],
        [s * 0.26, 0.253, -0.554, 0.156, 0.139],
        [s * 0.466, 0.416, -0.637, 0.153, 0.111],
        [s * 0.696, 0.502, -0.659, 0.13, 0.086],
        [s * 0.884, 0.556, -0.615, 0.086, 0.058],
        [s * 0.959, 0.584, -0.566, 0.034, 0.026],
      ],
      10,
      0xf5f8ff,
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
