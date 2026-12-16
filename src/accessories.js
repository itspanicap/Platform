import { CatmullRomCurve3, Vector3 } from 'three'
import { Sculpt, paint, tint, signed, cos, sin } from './mesh.js'

export function sunglasses() {
  const g = new Sculpt()
  const frame = 0x171626
  for (const s of [-1, 1]) {
    // Rounded trapezoids, slightly wrapped around the temples.
    const rows = [
      [-0.032, 0.88, frame],
      [-0.027, 0.974, frame],
      [-0.012, 1, 0x282535],
      [0.013, 1, frame],
      [0.025, 0.96, 0x383643],
      [0.027, 0.82, frame],
      [0.021, 0.782, 0x080812],
      [0.015, 0.774, 0x24243e],
      [0.022, 0.57, 0x282641],
      [0.026, 0.13, 0x282641],
    ]
    g.surface(rows.length, 40, (i, a) => {
      const [z, r, base] = rows[i]
      const y = -signed(sin(a), 0.59) * r
      const x = signed(cos(a), 0.59) * r * (1 + 0.079 * y)
      return [
        s * 0.222 + x * 0.19,
        0.126 + y * 0.137,
        0.455 + z - s * 0.041 * x,
        i >= 7 ? tint(base, 1 + 0.82 * y) : base,
      ]
    })
    for (const [x, w] of [
      [-0.068, 0.016],
      [-0.027, 0.006],
    ]) {
      const shine = (dx, y, r) => [
        s * 0.222 + dx,
        0.126 + y,
        0.485 - s * 0.216 * dx,
        r,
        0.003,
      ]
      g.sweep(
        [
          shine(x - 0.029, -0.025, w * 0.6),
          shine(x + 0.034, 0.073, w),
          shine(x + 0.04, 0.079, w * 0.5),
        ],
        8,
        0xa8b5ef,
      )
    }
    g.sweep(
      [
        [s * 0.379, 0.197, 0.449, 0.011],
        [s * 0.379, 0.197, 0.46, 0.012],
      ],
      10,
      0xffdfa1,
    )
    g.sweep(
      [
        [s * 0.392, 0.189, 0.412, 0.032, 0.031],
        [s * 0.437, 0.184, 0.368, 0.028, 0.03],
        [s * 0.484, 0.163, 0.192, 0.024, 0.028],
        [s * 0.48, 0.15, -0.033, 0.021, 0.026],
        [s * 0.432, 0.113, -0.196, 0.019, 0.023],
        [s * 0.409, 0.071, -0.216, 0.016, 0.017],
      ],
      10,
      frame,
      [0, 1, 0],
      0.54,
    )
  }
  g.sweep(
    [
      [-0.054, 0.158, 0.46, 0.024],
      [0, 0.171, 0.473, 0.023],
      [0.054, 0.158, 0.46, 0.024],
    ],
    12,
    frame,
    [0, 1, 0],
  )
  return g.mesh(paint({ rim: 0.29, gloss: 0.22 }))
}

export function scarf() {
  const g = new Sculpt()
  const red = 0xf3263e,
    dark = 0xa70d2e,
    cream = 0xfff1cd
  const wrap = [
    [0.133, 0.225, dark],
    [0.14, 0.291, dark],
    [0.175, 0.334, 0xdb1637],
    [0.212, 0.337, red],
    [0.233, 0.324, red],
    [0.243, 0.309, dark],
    [0.251, 0.332, 0xc61238],
    [0.284, 0.353, red],
    [0.326, 0.351, red],
    [0.36, 0.328, 0xff454e],
    [0.374, 0.283, red],
    [0.366, 0.199, dark],
    [0.298, 0.196, dark],
  ]
  g.surface(
    wrap.length,
    44,
    (i, a) => {
      const [y, r, c] = wrap[i]
      return [
        r * cos(a),
        y - 0.024 * sin(a) + 0.035 * cos(a) * (i > 5 ? 1 : -1),
        r * 0.93 * sin(a),
        c,
      ]
    },
    false,
  )
  for (const s of [-1, 1]) {
    const ribbon = [
      [0, 0.058, dark],
      [0.01, 0.071, red],
      [0.057, 0.073, red],
      [0.058, 0.073, cream],
      [0.087, 0.073, cream],
      [0.088, 0.073, red],
      [0.11, 0.073, red],
      [0.111, 0.073, cream],
      [0.126, 0.073, cream],
      [0.127, 0.073, red],
      [0.22, 0.073, red],
      [0.292, 0.074, dark],
      [0.39, 0.071, red],
    ]
    const point = (t) => [
      -0.169 + t * 0.18 + s * (0.099 - t * 0.22),
      t - 0.16 + s * 0.045,
      0.296 + s * 0.028 + 0.078 * t - 0.38 * (t - 0.16) ** 2,
    ]
    g.sweep(
      ribbon.map(([t, w, c]) => [...point(t), w, 0.033, c]),
      12,
      red,
      [1, 0, 0],
      0.44,
    )
    const [x, y, z] = point(0)
    for (let j = -2; j <= 2; j++)
      g.sweep(
        [
          [x + j * 0.026, y + 0.016, z, 0.013],
          [
            x + j * 0.029 - 0.009,
            y - 0.036 + 0.004 * cos(j * 3),
            z + 0.009,
            0.013,
          ],
          [
            x + j * 0.029 - 0.009,
            y - 0.043 + 0.004 * cos(j * 3),
            z + 0.009,
            0.007,
          ],
        ],
        8,
        red,
      )
  }
  return g.mesh(paint({ rim: 0.21, gloss: 0.03 }))
}

export function hairStyle() {
  const g = new Sculpt()
  const white = 0xffffff
  // A continuous cap behind the larger, swept locks.
  g.surface(
    16,
    40,
    (i, a) => {
      const t = Math.max(i - 1, 0) / 14
      const base = -0.78 + 1.07 * Math.max(0, sin(a)) ** 2
      const lat = base + (1.52 - base) * t
      const r = cos(lat) * (1 + 0.027 * cos(a * 11 + t * 3)) * (i ? 1 : 0.78)
      return [
        0.537 * r * signed(cos(a), 0.86),
        0.239 + 0.423 * sin(lat) + (i ? 0 : 0.064),
        0.508 * r * signed(sin(a), 0.86) - 0.016,
        tint(white, 0.49 + 0.5 * t + 0.075 * cos(a * 11 + t * 3)),
      ]
    },
    false,
  )
  function lock(path, axis = [1, 0, 0]) {
    const curve = new CatmullRomCurve3(
      path.map(([x, y, z]) => new Vector3(x, y, z)),
    )
    const radii = new CatmullRomCurve3(
      path.map(([, , , w, h], i) => new Vector3(w, h, i)),
    )
    const n = 2 * (path.length - 1)
    const sizes = radii.getPoints(n)
    g.sweep(
      curve
        .getPoints(n)
        .map((point, i) => [
          ...point.toArray(),
          sizes[i].x,
          sizes[i].y,
          tint(white, 0.48 + 0.63 * sin((Math.PI * i) / n)),
        ]),
      12,
      white,
      axis,
    )
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const a = 0.48 - i * 0.54
      const x = s * cos(a),
        z = sin(a)
      const point = (r, y, offset, w, d) => [
        x * r - s * z * offset,
        y,
        z * r + x * s * offset - 0.016,
        w,
        d,
      ]
      lock(
        [
          point(0.493, 0.035 + 0.03 * cos(3 * i), -0.11, 0.012, 0.013),
          point(0.49, 0.11, -0.058, 0.099, 0.068),
          point(0.473, 0.247, 0, 0.154, 0.096),
          point(0.436, 0.401, 0.04, 0.157, 0.115),
          point(0.32, 0.544, 0.063, 0.142, 0.104),
          point(0.16, 0.605, 0.075, 0.085, 0.061),
          point(0.04, 0.609, 0.082, 0.04, 0.028),
        ],
        [-z, 0, x],
      )
    }
  }
  // Asymmetric fringe, with a curled tip and two shorter locks above it.
  lock(
    [
      [-0.46, 0.204, 0.208, 0.014, 0.01],
      [-0.436, 0.296, 0.267, 0.086, 0.056],
      [-0.359, 0.419, 0.31, 0.135, 0.096],
      [-0.235, 0.526, 0.273, 0.165, 0.116],
      [-0.07, 0.579, 0.185, 0.141, 0.112],
      [0.06, 0.562, 0.077, 0.079, 0.065],
    ],
    [0, 1, 0],
  )
  lock([
    [0.456, 0.192, 0.231, 0.01, 0.012],
    [0.451, 0.272, 0.275, 0.082, 0.068],
    [0.396, 0.396, 0.326, 0.137, 0.098],
    [0.296, 0.489, 0.345, 0.146, 0.114],
    [0.177, 0.571, 0.298, 0.148, 0.11],
    [0.042, 0.601, 0.204, 0.111, 0.098],
  ])
  lock([
    [0.313, 0.268, 0.391, 0.008, 0.008],
    [0.276, 0.322, 0.406, 0.071, 0.057],
    [0.204, 0.439, 0.433, 0.13, 0.109],
    [0.086, 0.561, 0.379, 0.15, 0.134],
    [-0.06, 0.607, 0.246, 0.133, 0.11],
    [-0.133, 0.601, 0.119, 0.102, 0.088],
  ])
  lock(
    [
      [-0.36, 0.214, 0.393, 0.009, 0.009],
      [-0.287, 0.255, 0.437, 0.078, 0.064],
      [-0.161, 0.311, 0.47, 0.114, 0.095],
      [-0.051, 0.402, 0.487, 0.156, 0.107],
      [0.031, 0.531, 0.408, 0.184, 0.123],
      [0.03, 0.613, 0.287, 0.153, 0.119],
      [-0.048, 0.632, 0.152, 0.129, 0.098],
      [-0.164, 0.574, 0.037, 0.04, 0.045],
    ],
    [0, 1, 0],
  )
  lock(
    [
      [-0.409, 0.333, 0.325, 0.013, 0.015],
      [-0.312, 0.415, 0.392, 0.101, 0.073],
      [-0.19, 0.527, 0.395, 0.147, 0.096],
      [-0.063, 0.637, 0.259, 0.145, 0.118],
      [0.044, 0.672, 0.117, 0.114, 0.109],
      [0.082, 0.614, 0.001, 0.054, 0.065],
    ],
    [0, 1, 0],
  )
  lock(
    [
      [-0.373, 0.729, 0.051, 0.008, 0.009],
      [-0.288, 0.683, 0.06, 0.068, 0.08],
      [-0.15, 0.614, 0.055, 0.121, 0.139],
      [0.017, 0.586, 0.063, 0.115, 0.101],
      [0.147, 0.558, 0.006, 0.032, 0.03],
    ],
    [0, 1, 0],
  )
  return g.mesh(
    paint({
      rim: 0.24,
      gloss: 0.105,
      fragment: `
    outgoingLight += .09 * diffuseColor.rgb + edge * vec3(.052, .036, .07);`,
    }),
  )
}
