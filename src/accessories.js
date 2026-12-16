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
