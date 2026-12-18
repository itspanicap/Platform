import { Float32BufferAttribute } from 'three'
import { Sculpt, sin, cos, signed, TAU, tint } from './mesh.js'
import { oval, panel } from './extras.js'

const sides = [-1, 1],
  milk = 0xfff5db,
  ink = 0x24182e,
  gold = 0xffae28
const samples = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))

export function frames(square) {
  const g = new Sculpt(),
    white = 0xffffff
  for (const s of sides) {
    const p = square ? 0.43 : 1
    g.sweep(
      samples(33, (i) => {
        const a = (i * TAU) / 32,
          x = 0.18 * signed(cos(a), p)
        return [
          s * (0.216 + x),
          0.125 + (square ? 0.118 : 0.175) * signed(sin(a), p),
          0.449 - 0.222 * x,
          square ? 0.021 : 0.016,
        ]
      }),
      8,
      white,
      [0, 0, 1],
    )
    g.sweep(
      [
        [s * 0.39, 0.146, 0.413, 0.02],
        [s * 0.431, 0.147, 0.383, 0.018],
        [s * 0.478, 0.132, 0.232, 0.013],
        [s * 0.483, 0.123, 0.049, 0.013],
        [s * 0.46, 0.094, -0.126, 0.014],
        [s * 0.438, 0.05, -0.18, 0.011],
      ],
      8,
      white,
      [0, 1, 0],
    )
    oval(g, s * 0.405, 0.146, 0.42, 0.014, 0.012, 0.01, white)
  }
  g.sweep(
    [
      [-0.04, 0.144, 0.49, 0.014],
      [-0.021, 0.158, 0.498, 0.014],
      [0, 0.162, 0.502, 0.014],
      [0.021, 0.158, 0.498, 0.014],
      [0.04, 0.144, 0.49, 0.014],
    ],
    8,
    white,
    [0, 1, 0],
  )
  return g.geometry()
}

export function treat(id) {
  const g = new Sculpt()
  if (id === 'lolly') {
    // Twist dense concentric rings along the Archimedean spiral so stripe edges
    // follow exact mesh boundaries smoothly — silky swirl and clean round rim.
    const R = 0.094,
      T = 0.029,
      half = []
    for (let i = 0; i <= 18; i++) {
      const u = i / 18
      const r = i === 0 ? 0.0015 : R * sin((u * Math.PI) / 2)
      const z = T * Math.pow(cos((u * Math.PI) / 2), 0.55)
      half.push([r, z])
    }
    const discRows = [
      ...half,
      ...half
        .slice(0, -1)
        .reverse()
        .map(([r, z]) => [r, -z]),
    ]
    const segs = 64
    g.surface(discRows.length, segs, (i, a, k) => {
      const [r, z] = discRows[i]
      const twist = (r / R) * 4.8
      const theta = a + twist
      const stripe = Math.floor((k * 4) / segs) % 2 === 0
      const phase = ((k * 4) / segs) % 1
      const ridge =
        (z >= 0 ? 1 : -1) *
        0.002 *
        sin(phase * Math.PI) *
        Math.max(0, 1 - (r / R) ** 2.4)
      return [
        r * cos(theta),
        r * sin(theta),
        z + ridge,
        stripe ? 0xff3660 : 0xfff8ee,
      ]
    })
    g.sweep(
      [
        [0, -0.082, 0, 0.011],
        [0, -0.285, 0, 0.0105],
        [0, -0.294, 0, 0.007],
      ],
      10,
      milk,
    )
    return g
      .geometry()
      .rotateX(-0.44)
      .rotateY(0.22)
      .rotateZ(-0.16)
      .translate(0.024, -0.106, 0.372)
  }

  const x = 0.01,
    z = 0.482,
    caramel = 0xc37b43,
    pearl = 0x432731
  // Rounded tumbler, rolled sealing rim and a recessed straw opening.
  const rows = [
    [-0.438, 0.018, 0xb87444],
    [-0.436, 0.052, caramel],
    [-0.426, 0.079, 0xd18b50],
    [-0.41, 0.094, 0xe4a666],
    [-0.389, 0.102, 0xedbf8f],
    [-0.36, 0.106, 0xf2cea4],
    [-0.258, 0.117, 0xf5d9b2],
    [-0.185, 0.123, 0xffdfb5],
    [-0.158, 0.125, 0xffeac9],
    [-0.155, 0.126, caramel],
    [-0.151, 0.138, 0xd59556],
    [-0.144, 0.142, milk],
    [-0.127, 0.142, 0xffffff],
    [-0.12, 0.136, milk],
    [-0.118, 0.123, 0xecc9a3],
    [-0.11, 0.12, milk],
    [-0.092, 0.101, 0xfff9ee],
    [-0.084, 0.067, 0xffffff],
    [-0.084, 0.033, 0xe5c3a2],
    [-0.086, 0.026, pearl],
  ]
  g.profile(
    rows.map(([y, r, c]) => [y, r, r, x, z, c]),
    24,
    milk,
  )
  // Short, clean wide straw rising from the lid and bending smoothly into the mouth.
  const bend = 0.048
  const bendY = -0.044
  const straw = [
    [x, -0.102, z, 0.018],
    [x, bendY, z, 0.018],
  ]
  for (let i = 1; i <= 8; i++) {
    const a = (i * Math.PI) / 16
    straw.push([x, bendY + bend * sin(a), z - bend + bend * cos(a), 0.018])
  }
  straw.push([x, bendY + bend, 0.342, 0.018])
  g.sweep(straw, 12, pearl, [1, 0, 0])
  // Pearls sit just under the surface, following the curved base.
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4,
      row = i % 3,
      r = [0.089, 0.099, 0.104][row]
    oval(
      g,
      x + r * cos(a),
      -0.397 + 0.035 * row + 0.005 * sin(4 * i),
      z + r * sin(a),
      0.018,
      0.018,
      0.018,
      pearl,
    )
  }
  for (const s of sides) {
    oval(g, x + s * 0.045, -0.23, z + 0.104, 0.012, 0.016, 0.01, ink)
    oval(
      g,
      x + s * 0.045 - 0.003,
      -0.224,
      z + 0.113,
      0.0038,
      0.004,
      0.002,
      milk,
    )
    oval(g, x + s * 0.065, -0.25, z + 0.096, 0.014, 0.007, 0.006, 0xff886f)
  }
  g.sweep(
    [
      [-0.022, -0.244, 0.117, 0.005],
      [0, -0.254, 0.118, 0.005],
      [0.022, -0.244, 0.117, 0.005],
    ].map(([u, y, v, r]) => [x + u, y, z + v, r]),
    6,
    ink,
    [0, 1, 0],
  )
  return g.geometry().translate(0, -0.032, 0)
}

export function bee() {
  const g = new Sculpt()
  g.surface(15, 16, (j, a) => {
    const lat = (j / 14 - 0.5) * 3.07,
      r = cos(lat)
    return [
      0.145 * r * cos(a),
      0.138 * r * sin(a),
      -0.185 * sin(lat),
      [3, 4, 6, 7].includes(j) ? ink : 0xffbf18,
    ]
  })
  g.sweep(
    [
      [0, 0, -0.16, 0.045],
      [0, -0.012, -0.243, 0.004],
    ],
    8,
    ink,
  )
  oval(g, 0, 0.012, 0.117, 0.143, 0.134, 0.108, 0xffcc37)
  for (const s of sides) {
    oval(g, s * 0.061, 0.025, 0.212, 0.02, 0.028, 0.017, ink)
    oval(g, s * 0.061 - 0.004, 0.036, 0.226, 0.006, 0.007, 0.005, milk)
    oval(g, s * 0.093, -0.011, 0.192, 0.021, 0.012, 0.01, 0xff795b)
    g.sweep(
      [
        [s * 0.044, 0.109, 0.115, 0.009],
        [s * 0.072, 0.167, 0.136, 0.008],
        [s * 0.104, 0.18, 0.161, 0.007],
      ],
      6,
      ink,
    )
    oval(g, s * 0.104, 0.18, 0.161, 0.018, 0.018, 0.018, ink)
    for (let i = 0; i < 2; i++)
      oval(g, s * 0.066, -0.111, 0.067 - i * 0.12, 0.023, 0.037, 0.023, ink)
  }
  g.sweep(
    [
      [-0.027, 0.001, 0.224, 0.005],
      [0, -0.012, 0.225, 0.005],
      [0.027, 0.001, 0.224, 0.005],
    ],
    6,
    ink,
    [0, 1, 0],
  )
  const start = g.positions.length
  for (const s of sides) {
    g.sweep(
      [
        [s * 0.035, 0.099, 0.02, 0.018, 0.013],
        [s * 0.09, 0.172, -0.028, 0.064, 0.021],
        [s * 0.156, 0.231, -0.074, 0.08, 0.025],
        [s * 0.186, 0.258, -0.096, 0.056, 0.018],
        [s * 0.202, 0.269, -0.113, 0.009, 0.006],
      ],
      10,
      0xc2f7ff,
      [0, 0, 1],
    )
  }
  const geo = g.geometry(),
    flap = new Float32Array(g.positions.length)
  for (let i = start; i < flap.length; i += 3) {
    const x = g.positions[i],
      h = g.positions[i + 1] - 0.1
    flap[i] = Math.sign(x) * h * 0.48
    flap[i + 1] = -Math.abs(x) * 1.06
  }
  geo.morphTargetsRelative = true
  geo.morphAttributes.position = [new Float32BufferAttribute(flap, 3)]
  return geo
}

// Spiral tinsel and alternating faceted links. The two cuffs use the
// sleeves' bind pose and bend weights, independent of the torso loop.
export function wrap(id, side, fit) {
  const g = new Sculpt(),
    arm = !!side,
    wire = id === 'festoon'
  const [w, d] = arm
    ? [
        [0.163, 0.172],
        [0.204, 0.211],
        [0.222, 0.224],
      ][fit]
    : [
        [0.319, 0.28],
        [0.37, 0.325],
        [0.39, 0.352],
      ][fit]
  const n = arm ? 14 : 32,
    turns = arm ? 1 : 1.86
  function point(t) {
    const a = TAU * (turns * t + 0.75)
    const h = arm
      ? -0.152 + 0.065 * sin(a + side)
      : 0.189 - 0.346 * t + 0.066 * sin(a * 2 + 0.58)
    return [w * cos(a), h, d * sin(a)]
  }
  if (wire) {
    g.sweep(
      samples(n + 1, (i) => [...point(i / n), 0.011]),
      6,
      0x165365,
      [0, 1, 0],
    )
    const colors = [0xff2a52, 0x38f7b9, 0xffb215, 0x269bff, 0xe141ff]
    for (let i = 0; i < n; i += 2) {
      const [x, y, z] = point(i / n)
      const dx = x / w,
        dz = z / d
      if (arm && side * dx < -0.55) continue
      const u = x + 0.033 * dx,
        v = z + 0.033 * dz
      g.sweep(
        [
          [x, y, z, 0.015],
          [u, y - 0.015, v, 0.016],
        ],
        6,
        0x17374a,
        [0, 1, 0],
      )
      oval(
        g,
        u + 0.012 * dx,
        y - 0.027,
        v + 0.012 * dz,
        0.031,
        0.039,
        0.03,
        colors[(i / 2 + side + 5) % 5],
      )
    }
  } else {
    const count = arm ? 14 : 40
    for (let j = 0; j < count; j++) {
      const t = j / count,
        a = TAU * (turns * t + 0.75)
      const twist = j % 2 ? 1.13 : -0.21
      g.sweep(
        samples(9, (i) => {
          const u = (i * TAU) / 8,
            [x, y, z] = point(t + (0.84 * cos(u)) / count),
            r = 0.032 * sin(u)
          return [
            x + r * cos(a) * sin(twist),
            y + r * cos(twist),
            z + r * sin(a) * sin(twist),
            0.011,
          ]
        }),
        4,
        j % 2 ? 0xe79523 : 0xffc641,
        [cos(a), 0, sin(a)],
      )
    }
  }
  return g.geometry()
}

export function horns() {
  const g = new Sculpt()
  g.sweep(
    samples(15, (i) => {
      const a = (i - 7) * 0.08
      return [0.567 * sin(a), 0.54 * cos(a) - 0.47, 0, 0.019, 0.034]
    }),
    7,
    0xab5436,
    [0, 1, 0],
  )
  for (const s of sides) {
    g.sweep(
      [
        [s * 0.26, -0.09, 0, 0.043],
        [s * 0.31, 0.055, 0, 0.045],
        [s * 0.353, 0.142, 0, 0.024],
        [s * 0.364, 0.159, 0, 0.016],
      ],
      10,
      gold,
    )
    g.sweep(
      [
        [s * 0.346, 0.131, 0, 0.013],
        [s * 0.419, 0.32, 0, 0.012],
      ],
      8,
      0x656582,
    )
    oval(g, s * 0.419, 0.32, 0, 0.033, 0.033, 0.033, 0xffefab)
    for (let i = 0; i < 3; i++) {
      const y = 0.019 + i * 0.033,
        x = s * (0.298 + i * 0.014)
      g.sweep(
        [
          [x, y, 0, 0.046 - i * 0.005],
          [x + s * 0.006, y + 0.017, 0, 0.046 - i * 0.005],
        ],
        9,
        0xff4365,
      )
    }
  }
  return g.geometry()
}
