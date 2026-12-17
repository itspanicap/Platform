import { Sculpt, sin, cos, tint } from './mesh.js'

const ink = 0x211e34,
  milk = 0xfff6e2,
  gold = 0xffb440,
  plum = 0x8354f0
const sides = [-1, 1]

// Rounded patches and cushioned panels with a flat middle.
function panel(g, x, y, z, w, h, d, color, p = 0.38) {
  g.profile(
    [
      [-1, 0.72],
      [-0.93, 0.92],
      [-0.75, 1],
      [0.71, 1],
      [0.93, 0.9],
      [1, 0.68],
    ].map(([v, r]) => [y + h * v, w * r, d * r, x, z]),
    24,
    color,
    p,
  )
}
function oval(g, x, y, z, w, h, d, color) {
  g.surface(10, 24, (i, a) => {
    const b = (i / 9 - 0.5) * 3.06
    return [
      x + w * cos(a) * cos(b),
      y + h * sin(b),
      z + d * sin(a) * cos(b),
      color,
    ]
  })
}
function heart(g, x, y, z, size, color, tilt = 0, glass = false) {
  const rows = glass
    ? [
        [1, -0.02],
        [1.04, 0],
        [1, 0.023],
        [0.85, 0.028],
        [0.84, 0.023],
        [0.78, 0.026],
        [0.44, 0.037],
        [0.08, 0.04],
      ]
    : [
        [0.89, -0.015],
        [1, 0.001],
        [0.9, 0.014],
        [0.08, 0.018],
      ]
  g.surface(rows.length, 48, (i, a) => {
    const [r, d] = rows[i],
      u = size * r * sin(a) ** 3,
      v =
        (size *
          r *
          (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2)) /
        16
    const c =
      glass && i >= 4
        ? tint(i === 4 ? 0x8e184c : 0xc83774, 1 - (0.7 * v) / size)
        : color
    return [x + u, y + v, z + d + u * tilt, c]
  })
}
export function heartGlasses() {
  const g = new Sculpt()
  for (const s of sides) {
    heart(g, s * 0.222, 0.126, 0.457, 0.193, 0xff80b7, -s * 0.23, true)
    g.sweep(
      [
        [s * 0.407, 0.151, 0.416, 0.019],
        [s * 0.444, 0.139, 0.35, 0.018],
        [s * 0.482, 0.114, 0.09, 0.014],
        [s * 0.458, 0.078, -0.15, 0.014],
      ],
      12,
      0xff5b99,
      [0, 1, 0],
    )
    oval(g, s * 0.406, 0.15, 0.432, 0.017, 0.017, 0.009, gold)
    const x = s * 0.222 - 0.087
    g.sweep(
      [
        [x - 0.027, 0.176, 0.489 + s * 0.026, 0.007],
        [x - 0.01, 0.202, 0.486 + s * 0.022, 0.01],
        [x + 0.018, 0.211, 0.485 + s * 0.016, 0.006],
      ],
      8,
      0xffecf9,
    )
  }
  g.sweep(
    [
      [-0.055, 0.15, 0.52, 0.012],
      [0, 0.173, 0.524, 0.013],
      [0.055, 0.15, 0.52, 0.012],
    ],
    10,
    gold,
    [0, 1, 0],
  )
  return g.geometry()
}

export const band = {
  width: 0.596,
  height: 0.68,
  base: 0.128,
  z: 0.085,
  setback: 0.061,
}

// The same padded cups are rotated towards the chest in the neck pose.
export function headphones(neck, wide, hat) {
  const g = new Sculpt()
  const span = neck ? 0.231 : wide ? band.width : 0.501
  const height = neck ? 0.19 : band.base
  const z = neck ? 0.275 : band.z
  const path = []
  for (let i = 0; i <= 32; i++) {
    const a = (i * Math.PI) / 32,
      t = sin(a),
      h = neck ? 0.104 : hat ? 0.18 : wide ? band.height : 0.49
    path.push([
      span * cos(a),
      height + h * t,
      z - (neck ? 0.585 : hat ? 0.68 : band.setback) * t,
      neck ? 0.055 : 0.081,
      neck ? 0.032 : 0.035,
    ])
  }
  g.sweep(path, 14, ink, neck || hat ? [0, 1, 0] : [0, 0, 1], 0.58)
  if (neck) {
    // Swivel joints curve from the cushions over the shoulders.
    for (const s of sides) {
      g.sweep(
        [
          [s * 0.23, 0.219, 0.274, 0.045],
          [s * 0.263, 0.274, 0.187, 0.035],
          [s * 0.244, 0.291, 0.063, 0.032],
          [s * 0.189, 0.283, -0.089, 0.028],
        ],
        12,
        ink,
      )
      g.sweep(
        [
          [s * 0.244, 0.237, 0.26, 0.015],
          [s * 0.29, 0.271, 0.183, 0.016],
          [s * 0.272, 0.287, 0.07, 0.015],
        ],
        8,
        plum,
      )
    }
  } else {
    g.sweep(
      path
        .slice(3, -3)
        .map(([x, y, z]) => [
          x * 1.036,
          y + (hat ? 0 : 0.028),
          z - (hat ? 0.026 : 0),
          0.056,
          0.015,
        ]),
      10,
      plum,
      hat ? [0, 1, 0] : [0, 0, 1],
    )
  }
  for (const s of sides) {
    const size = neck ? 0.732 : 1
    // Local X points outward. Keep the cushions and controls in one mesh.
    const cup = new Sculpt()
    const rings = [
      [-0.13, 0.125, ink],
      [-0.103, 0.174, ink],
      [-0.058, 0.19, 0x474660],
      [-0.019, 0.18, ink],
      [-0.012, 0.163, ink],
      [0.004, 0.175, plum],
      [0.028, 0.174, 0xbba4ff],
      [0.033, 0.167, ink],
      [0.081, 0.159, 0x343252],
      [0.112, 0.126, ink],
      [0.119, 0.109, plum],
      [0.12, 0.098, 0xbca8ff],
      [0.122, 0.093, ink],
      [0.128, 0.018, ink],
    ]
    cup.surface(rings.length, 36, (i, a) => {
      const [x, r, c] = rings[i]
      return [x, r * cos(a), -r * sin(a), c]
    })
    for (let k = -1; k <= 1; k++) {
      panel(
        cup,
        0.128,
        0,
        k * 0.038,
        0.007,
        k === 0 ? 0.059 : 0.031,
        0.01,
        0xeedfff,
        0.65,
      )
    }
    const offset = g.positions.length / 3
    const angle = neck ? 1.21 : 0.2
    for (let i = 0; i < cup.positions.length; i += 3) {
      const x = cup.positions[i] * size,
        y = cup.positions[i + 1] * size,
        u = cup.positions[i + 2] * size
      g.positions.push(
        s * span + s * cos(angle) * x - sin(angle) * u,
        height + y,
        z + sin(angle) * x + s * cos(angle) * u,
      )
    }
    g.colors.push(...cup.colors)
    for (const index of cup.indices) g.indices.push(index + offset)
  }
  return g.geometry()
}

function straps(g, color) {
  for (const s of sides) {
    g.sweep(
      [
        [s * 0.245, -0.165, -0.346, 0.038, 0.018],
        [s * 0.366, -0.141, -0.156, 0.042, 0.021],
        [s * 0.353, -0.106, 0.118, 0.043, 0.019],
        [s * 0.28, -0.063, 0.247, 0.042, 0.02],
        [s * 0.214, 0.039, 0.256, 0.044, 0.021],
        [s * 0.198, 0.169, 0.214, 0.046, 0.022],
        [s * 0.21, 0.276, 0.109, 0.045, 0.023],
        [s * 0.225, 0.302, -0.087, 0.044, 0.021],
        [s * 0.211, 0.215, -0.323, 0.039, 0.019],
      ],
      12,
      color,
      [0, 1, 0],
      0.51,
    )
    panel(g, s * 0.232, -0.007, 0.26, 0.05, 0.028, 0.022, ink)
    panel(g, s * 0.232, -0.007, 0.28, 0.032, 0.012, 0.005, gold)
  }
}
export function isPack(id) {
  return id === 'bearpack' || id === 'hike'
}

function backpack(g, teddy) {
  const base = teddy ? 0xb76c3e : 0x157a76,
    trim = teddy ? 0x7d422c : 0x153b50
  straps(g, trim)
  g.sweep(
    [
      [-0.098, 0.18, -0.353, 0.022],
      [-0.076, 0.27, -0.373, 0.022],
      [0, 0.294, -0.379, 0.022],
      [0.076, 0.27, -0.373, 0.022],
      [0.098, 0.18, -0.353, 0.022],
    ],
    10,
    trim,
    [0, 0, 1],
  )
  panel(g, 0, -0.034, -0.362, 0.327, 0.284, 0.156, base, teddy ? 0.67 : 0.46)
  if (teddy) {
    for (const s of sides) {
      oval(g, s * 0.216, 0.165, -0.423, 0.113, 0.114, 0.073, trim)
      oval(g, s * 0.216, 0.165, -0.463, 0.078, 0.08, 0.047, 0xffaf8c)
    }
    oval(g, 0, 0.005, -0.466, 0.302, 0.25, 0.142, 0xde945b)
    oval(g, 0, -0.065, -0.599, 0.122, 0.095, 0.042, 0xffe0b4)
    oval(g, 0, -0.038, -0.64, 0.041, 0.029, 0.016, 0x412538)
    for (const s of sides) {
      oval(g, s * 0.121, 0.029, -0.596, 0.028, 0.036, 0.017, ink)
      oval(g, s * 0.121 + 0.008, 0.041, -0.612, 0.009, 0.01, 0.005, milk)
      oval(g, s * 0.164, -0.037, -0.582, 0.044, 0.021, 0.013, 0xff8d82)
      g.sweep(
        [
          [0, -0.059, -0.641, 0.007],
          [s * 0.019, -0.089, -0.64, 0.008],
          [s * 0.051, -0.083, -0.635, 0.007],
        ],
        7,
        trim,
      )
    }
  } else {
    panel(g, 0, -0.143, -0.526, 0.249, 0.124, 0.056, trim)
    panel(g, 0, -0.145, -0.541, 0.234, 0.103, 0.055, 0x27918b)
    panel(g, 0, -0.105, -0.596, 0.205, 0.009, 0.008, trim)
    panel(g, -0.146, -0.132, -0.606, 0.016, 0.037, 0.009, gold)
    panel(g, 0, 0.121, -0.487, 0.321, 0.11, 0.079, 0x38aca4)
    for (const s of sides) {
      panel(g, s * 0.188, 0.07, -0.558, 0.034, 0.137, 0.014, trim)
      panel(g, s * 0.188, 0.017, -0.579, 0.045, 0.041, 0.013, gold)
      panel(g, s * 0.188, 0.017, -0.594, 0.031, 0.018, 0.006, ink)
      panel(g, s * 0.303, -0.128, -0.369, 0.061, 0.131, 0.113, trim)
    }
    panel(g, 0, 0.123, -0.566, 0.073, 0.047, 0.012, milk)
    g.sweep(
      [
        [-0.052, 0.105, -0.58, 0.009],
        [0, 0.148, -0.58, 0.009],
        [0.052, 0.105, -0.58, 0.009],
      ],
      7,
      trim,
      [0, 0, 1],
    )
  }
}
export function luggage(id) {
  const g = new Sculpt()
  if (isPack(id)) backpack(g, id === 'bearpack')
  else {
    const pink = id === 'rosebag',
      base = pink ? 0xff7ea7 : ink,
      trim = pink ? 0xb43469 : 0x484967
    const x = pink ? 0.249 : 0.008,
      y = pink ? -0.219 : -0.053,
      z = pink ? 0.306 : 0.36
    const path = [
      [-0.246, 0.283, 0.007],
      [-0.23, 0.231, 0.185],
      [-0.16, 0.149, 0.262],
      [-0.054, 0.065, 0.316],
      [0.104, -0.05, 0.333],
      [0.292, -0.146, 0.236],
      [0.36, -0.159, 0.056],
      [0.35, -0.134, -0.117],
      [0.19, -0.024, -0.28],
      [0, 0.083, -0.294],
      [-0.181, 0.195, -0.211],
      [-0.246, 0.283, -0.094],
      [-0.246, 0.283, 0.007],
    ]
    g.sweep(
      path.map((p) => [...p, pink ? 0.025 : 0.043, 0.013]),
      12,
      trim,
      [1, 0, 0],
      0.43,
    )
    panel(g, x, y, z, 0.222, 0.141, 0.082, base, 0.49)
    panel(
      g,
      x,
      y + 0.031,
      z + 0.057,
      0.217,
      0.102,
      0.044,
      pink ? 0xffacc9 : 0x333451,
      0.49,
    )
    if (pink) {
      heart(g, x, y - 0.018, z + 0.099, 0.064, gold)
      for (const side of sides)
        oval(
          g,
          x + side * 0.161,
          y + 0.114,
          z + 0.035,
          0.022,
          0.024,
          0.022,
          gold,
        )
    } else {
      panel(g, x, y + 0.059, z + 0.101, 0.185, 0.011, 0.008, ink)
      panel(g, x + 0.127, y + 0.037, z + 0.113, 0.012, 0.036, 0.009, gold)
      panel(g, x - 0.074, y - 0.019, z + 0.104, 0.068, 0.033, 0.006, 0xc3ff60)
      for (let i = -1; i <= 1; i++)
        panel(
          g,
          x - 0.074 + i * 0.027,
          y - 0.019,
          z + 0.111,
          0.007,
          0.018,
          0.003,
          ink,
        )
    }
  }
  return g.geometry()
}
