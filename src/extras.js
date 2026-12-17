import { ShapeUtils, Vector2 } from 'three'
import { Sculpt, sin, cos, tint, signed } from './mesh.js'

const ink = 0x211e34,
  milk = 0xfff6e2,
  gold = 0xffb440
const sides = [-1, 1]

// Rounded patches and cushioned panels with a flat middle.
export function panel(g, x, y, z, w, h, d, color, p = 0.38) {
  g.profile(
    [
      [-1, 0.72],
      [-0.93, 0.92],
      [-0.75, 1],
      [0.71, 1],
      [0.93, 0.9],
      [1, 0.68],
    ].map(([v, r]) => [y + h * v, w * r, d * r, x, z]),
    Math.max(w, h) < 0.1 ? 8 : Math.max(w, h) < 0.25 ? 12 : 16,
    color,
    p,
  )
}
export function oval(g, x, y, z, w, h, d, color) {
  const radius = Math.max(w, h, d)
  const n = radius < 0.05 ? 8 : radius < 0.14 ? 12 : 20
  const rows = n / 2 + 1
  g.surface(rows, n, (i, a) => {
    const b = (i / (rows - 1) - 0.5) * 3.06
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
      u = size * r * (glass ? 0.6 * sin(a) ** 3 + 0.4 * sin(a) : sin(a) ** 3),
      v =
        (size *
          r *
          (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2)) /
        16
    const c =
      glass && i >= 4
        ? tint(i === 4 ? 0x8e184c : 0xc83774, 1 - (0.7 * v) / size)
        : color
    const rounded = glass ? 0.69 * v + 0.31 * size * r * 0.81 * cos(a) : v
    return [x + u, y + rounded, z + d + u * tilt, c]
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
  height: 0.659,
  base: 0.128,
  cupHeight: 0.17,
  cupScale: 0.9,
  z: 0.085,
  setback: 0.061,
}

// A white canopy between two rails, telescoping stems and swivel cups.
// With a hat the concealed section of the band isn't drawn at all.
export function headphones(neck, hair, hat) {
  const g = new Sculpt()
  const white = 0xfffefd,
    silver = 0xdadfe7,
    shadow = 0x868c9a
  const span = neck ? 0.214 : hair ? band.width : 0.474
  const cupHeight = neck ? 0.186 : band.cupHeight
  const z = neck ? 0.283 : band.z
  const size = neck ? 0.65 : band.cupScale
  const arch = hair ? band.height : 0.493
  if (neck) {
    const strap = []
    for (let i = 0; i <= 28; i++) {
      const a = (Math.PI * i) / 28
      strap.push([
        (0.256 + 0.058 * sin(2 * a) ** 2) * cos(a),
        0.304 + 0.044 * sin(a),
        0.228 - 0.523 * sin(a),
        0.049,
        0.024,
      ])
    }
    g.sweep(strap, 12, silver, [0, 1, 0], 0.65)
    for (const side of sides) {
      g.sweep(
        strap.map(([x, y, z]) => [x, y + side * 0.042, z, 0.014]),
        8,
        white,
        [0, 1, 0],
      )
    }
  } else if (!hat) {
    const path = []
    for (let i = 0; i <= 26; i++) {
      const a = 0.43 + ((Math.PI - 0.86) * i) / 26,
        t = sin(a)
      const breadth = 0.024 + 0.064 * Math.min(1, (t - 0.416) * 2.4)
      path.push([
        span * cos(a),
        band.base + arch * t,
        z - band.setback * t,
        breadth,
        0.012,
      ])
    }
    g.sweep(
      path.map(([x, y, z, w, h]) => [x, y, z, Math.max(0.012, w - 0.008), h]),
      12,
      0xe2e4ec,
      [0, 0, 1],
      0.58,
    )
    for (const s of sides) {
      g.sweep(
        path.map(([x, y, z, w]) => [x, y, z + s * w, 0.019]),
        10,
        white,
        [0, 0, 1],
      )
    }
  }
  for (const s of sides) {
    if (neck) {
      g.sweep(
        [
          [s * 0.219, 0.283, 0.282, 0.016],
          [s * 0.237, 0.302, 0.27, 0.017],
          [s * 0.256, 0.304, 0.222, 0.021],
        ],
        12,
        shadow,
        [0, 1, 0],
      )
    } else {
      const end = hat ? (hair ? 0.51 : 0.357) : band.base + 0.422 * arch
      const start = cupHeight + 0.165 * size
      const tip = hat ? (hair ? 0.48 : 0.395) : span * 0.908
      g.sweep(
        [
          [s * span, start - 0.025, z, 0.014],
          [s * span, start + 0.005, z, 0.017],
          [s * span * 0.988, start + (end - start) * 0.36, z - 0.005, 0.016],
          [s * tip, end, z - 0.026, 0.017],
        ],
        14,
        0xaeb6c5,
        [0, 0, 1],
      )
      if (!hat) {
        g.sweep(
          [
            [s * span * 0.958, end - 0.061, z - 0.018, 0.023],
            [s * tip, end, z - 0.026, 0.04],
            [s * span * 0.884, end + 0.026, z - 0.03, 0.045],
          ],
          14,
          white,
          [0, 0, 1],
        )
      }
    }
    const cup = new Sculpt()
    // Plush cushion, narrow recessed seam, one softly domed aluminium shell.
    const rings = [
      [-0.121, 0.71, 0xbbbdc5],
      [-0.114, 0.86, 0xe1e1e7],
      [-0.09, 0.951, white],
      [-0.053, 0.966, white],
      [-0.029, 0.936, 0xd1d3db],
      [-0.024, 0.89, shadow],
      [-0.017, 0.887, 0x9e9fa6],
      [-0.014, 0.973, 0xd4d7de],
      [-0.005, 1, white],
      [0.027, 1, 0xf3f5f9],
      [0.057, 0.969, 0xe9ecf1],
      [0.084, 0.891, 0xe7e9ef],
      [0.102, 0.763, 0xe1e5ed],
      [0.111, 0.55, 0xe6e9ef],
      [0.114, 0.28, 0xe6e9ef],
      [0.114, 0.085, 0xe6e9ef],
    ]
    cup.surface(rings.length, 28, (i, a) => {
      const [x, r, c] = rings[i]
      return [
        x,
        0.198 * r * signed(cos(a), 0.74),
        -0.152 * r * signed(sin(a), 0.74),
        c,
      ]
    })
    if (s === 1) {
      cup.profile(
        [
          [0.179, 0.019, 0.019, 0.023, -0.077],
          [0.19, 0.022, 0.022, 0.023, -0.077],
          [0.194, 0.024, 0.024, 0.023, -0.077, shadow],
          [0.202, 0.023, 0.023, 0.023, -0.077],
        ],
        10,
        silver,
      )
      panel(cup, 0.019, 0.19, 0.066, 0.01, 0.008, 0.031, 0xc5c8cf, 0.64)
    }
    for (const sign of sides)
      panel(
        cup,
        0.035,
        -0.105,
        sign * 0.139,
        0.005,
        0.021,
        0.004,
        0x868993,
        0.65,
      )
    const offset = g.positions.length / 3
    const angle = neck ? 1.19 : 0.198
    for (let i = 0; i < cup.positions.length; i += 3) {
      const x = cup.positions[i] * size,
        y = cup.positions[i + 1] * size,
        u = cup.positions[i + 2] * size
      // Tilt the cup down along the jaw, mirrored on the other side.
      const v = u * 0.985 - s * y * 0.17
      g.positions.push(
        s * span + s * cos(angle) * x - sin(angle) * v,
        cupHeight + y * 0.985 + s * u * 0.17,
        z + sin(angle) * x + s * cos(angle) * v,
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
      8,
      color,
      [0, 1, 0],
      0.51,
    )
    panel(g, s * 0.232, -0.007, 0.26, 0.05, 0.028, 0.022, ink)
    panel(g, s * 0.232, -0.007, 0.28, 0.032, 0.012, 0.005, gold)
  }
}
export function isPack(id) {
  return [
    'bearpack',
    'hike',
    'burger',
    'arcade',
    'jetpack',
    'wings',
    'board',
    'guitar',
    'cane',
    'pretzel',
    'pillow',
  ].includes(id)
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
  if (id === 'burger') burger(g)
  else if (id === 'arcade') arcade(g)
  else if (id === 'jetpack') jetpack(g)
  else if (isPack(id)) backpack(g, id === 'bearpack')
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

function burger(g) {
  straps(g, 0xad4828)
  // Model the stack upright in circular sections, then turn its flat base
  // against the back. The straps stay in chest coordinates.
  const start = g.positions.length
  const bun = 0xf29939
  g.profile(
    [
      [0, 0.233],
      [0.022, 0.294],
      [0.055, 0.309],
      [0.087, 0.309, 0.309, 0, 0, 0xffca65],
    ],
    24,
    bun,
  )
  g.profile(
    [
      [0.081, 0.293],
      [0.109, 0.338],
      [0.158, 0.341],
      [0.18, 0.31],
    ],
    24,
    0x6e3329,
  )
  g.surface(3, 32, (i, a) => {
    const corner = Math.max(0, -cos(4 * a))
    const r = 0.313 + 0.053 * corner
    return [
      r * cos(a),
      0.16 + i * 0.014 - 0.062 * corner ** 2,
      r * sin(a),
      0xffbc1c,
    ]
  })
  g.profile(
    [
      [0.177, 0.298],
      [0.189, 0.343],
      [0.219, 0.344],
      [0.232, 0.313],
    ],
    24,
    0xee392b,
  )
  g.surface(4, 44, (i, a) => {
    const r = [0.306, 0.364, 0.36, 0.305][i] + 0.014 * cos(11 * a)
    return [
      r * cos(a),
      0.219 + 0.014 * i + 0.017 * sin(11 * a),
      r * sin(a),
      i === 1 ? 0x62b32a : 0xa0e642,
    ]
  })
  const dome = [
    [0.249, 0.293, 0.293, 0, 0, 0xffde8a],
    [0.274, 0.322, 0.322, 0, 0, 0xffb444],
    [0.324, 0.318],
    [0.388, 0.282],
    [0.446, 0.198],
    [0.472, 0.092],
    [0.477, 0.028],
  ]
  g.profile(dome, 28, bun)
  // Sample the actual dome so each seed sits on the curved bun.
  for (let i = 0; i < 16; i++) {
    const a = 2.4 * i,
      r = 0.256 * Math.sqrt((i + 0.4) / 16)
    const row = dome.findIndex(([, radius]) => radius < r)
    const [low, outer] = dome[row - 1],
      [high, inner] = dome[row]
    const slope = (high - low) / (outer - inner)
    const height = low + slope * (outer - r)
    const angle = i * 1.81
    g.surface(4, 6, (j, b) => {
      const t = (j - 1.5) * 0.96
      const u = 0.011 * cos(b) * cos(t),
        v = 0.023 * sin(t)
      const dx = u * cos(angle) - v * sin(angle),
        dz = u * sin(angle) + v * cos(angle)
      return [
        cos(a) * r + dx,
        height - 0.009 * sin(b) * cos(t) - slope * (dx * cos(a) + dz * sin(a)),
        sin(a) * r + dz,
        milk,
      ]
    })
  }
  for (let i = start; i < g.positions.length; i += 3) {
    const height = g.positions[i + 1]
    g.positions[i + 1] = g.positions[i + 2] - 0.031
    g.positions[i + 2] = -0.253 - height
  }
}

// Extrude a single orthogonal silhouette. Inset the caps by a small
// amount to bevel only the outline (including the holes for the eyes).
function relief(g, outline, holes, x, y, z, unit, depth, bevel, color) {
  const loops = [outline, ...holes].map((points, i) => {
    const loop = points.map(([u, v]) => new Vector2(x + unit * u, y + unit * v))
    const hole = i > 0
    if (ShapeUtils.isClockWise(loop) !== hole) loop.reverse()
    return loop
  })
  const inset = loops.map((loop) =>
    loop.map((v, i) => {
      const prev = loop[(i + loop.length - 1) % loop.length],
        next = loop[(i + 1) % loop.length]
      return new Vector2(
        v.x - bevel * Math.sign(next.y - prev.y),
        v.y + bevel * Math.sign(next.x - prev.x),
      )
    }),
  )
  // Sweep across the two eye holes vertically so the triangulator keeps
  // their aligned horizontal edges separate.
  const caps = inset.map((loop) => loop.map((v) => new Vector2(-v.y, v.x)))
  const triangles = ShapeUtils.triangulateShape(caps[0], caps.slice(1))
  const rings = [inset, loops, loops, inset].map((paths, i) => {
    const height = z + [-depth, bevel - depth, depth - bevel, depth][i]
    return paths.flatMap((loop) =>
      loop.map((v) => g.point(v.x, v.y, height, color)),
    )
  })
  for (const [a, b, c] of triangles) {
    g.indices.push(
      rings[0][c],
      rings[0][b],
      rings[0][a],
      rings[3][a],
      rings[3][b],
      rings[3][c],
    )
  }
  let offset = 0
  for (const loop of loops) {
    for (let i = 0; i < loop.length; i++) {
      const a = offset + i,
        b = offset + ((i + 1) % loop.length)
      for (let k = 1; k < rings.length; k++) {
        const lo = rings[k - 1],
          hi = rings[k]
        g.indices.push(lo[a], lo[b], hi[b], lo[a], hi[b], hi[a])
      }
    }
    offset += loop.length
  }
}

// A button and its dark rim share one low-profile circular section.
function button(g, x, y, z, r, color) {
  const rows = [
    [0, 1, ink],
    [0.2, 1, ink],
    [0.23, 0.79, ink],
    [0.27, 0.78, color],
    [0.47, 0.73, color],
    [0.53, 0.6, color],
  ]
  g.surface(rows.length, 16, (i, a) => {
    const [d, w, c] = rows[i]
    return [x + r * w * cos(a), y + r * w * sin(a), z - r * d, c]
  })
}

function arcade(g) {
  straps(g, 0x4c40bb)
  panel(g, 0, -0.026, -0.395, 0.29, 0.31, 0.133, 0x5e49dc)
  panel(g, 0, -0.022, -0.511, 0.278, 0.296, 0.054, 0xaf94ff)
  panel(g, 0, 0.069, -0.563, 0.239, 0.171, 0.026, ink)
  panel(g, 0, 0.074, -0.59, 0.212, 0.14, 0.009, 0x145474)
  const alien = [
    [-3, 3.5],
    [-2, 3.5],
    [-2, 2.5],
    [-1, 2.5],
    [-1, 1.5],
    [1, 1.5],
    [1, 2.5],
    [2, 2.5],
    [2, 3.5],
    [3, 3.5],
    [3, 2],
    [2, 2],
    [2, 1.5],
    [3, 1.5],
    [3, 0.5],
    [4, 0.5],
    [4, -1.5],
    [3, -1.5],
    [3, -0.5],
    [2.5, -0.5],
    [2.5, -2.5],
    [3.5, -2.5],
    [3.5, -3.5],
    [1.5, -3.5],
    [1.5, -1.5],
    [-1.5, -1.5],
    [-1.5, -3.5],
    [-3.5, -3.5],
    [-3.5, -2.5],
    [-2.5, -2.5],
    [-2.5, -0.5],
    [-3, -0.5],
    [-3, -1.5],
    [-4, -1.5],
    [-4, 0.5],
    [-3, 0.5],
    [-3, 1.5],
    [-2, 1.5],
    [-2, 2],
    [-3, 2],
  ]
  const eyes = sides.map((s) => [
    [s, -0.5],
    [2 * s, -0.5],
    [2 * s, 0.5],
    [s, 0.5],
  ])
  relief(g, alien, eyes, 0, 0.075, -0.6, 0.031, 0.006, 0.0017, 0x80ffce)
  relief(
    g,
    [
      [-1, 3],
      [1, 3],
      [1, 1],
      [3, 1],
      [3, -1],
      [1, -1],
      [1, -3],
      [-1, -3],
      [-1, -1],
      [-3, -1],
      [-3, 1],
      [-1, 1],
    ],
    [],
    0.139,
    -0.189,
    -0.574,
    0.03,
    0.019,
    0.004,
    ink,
  )
  for (const s of sides) {
    const x = -0.135 + 0.053 * s,
      y = -0.183 - 0.031 * s
    button(g, x, y, -0.559, 0.052, s === 1 ? 0xff4895 : gold)
  }
  panel(g, 0, -0.266, -0.567, 0.045, 0.012, 0.012, 0x6141bc)
}

function jetpack(g) {
  straps(g, ink)
  const metal = 0xd0e2ff,
    blue = 0x5480ff
  panel(g, 0, 0.013, -0.394, 0.269, 0.202, 0.102, ink)
  panel(g, 0, 0.014, -0.46, 0.14, 0.18, 0.086, blue)
  for (const s of sides) {
    const x = s * 0.209,
      z = -0.442
    g.profile(
      [
        [-0.32, 0.127, 0.127, x, z, ink],
        [-0.29, 0.129, 0.129, x, z, 0x505681],
        [-0.211, 0.074, 0.074, x, z, ink],
        [-0.198, 0.13, 0.13, x, z, blue],
        [-0.158, 0.14, 0.14, x, z, blue],
        [-0.15, 0.137, 0.137, x, z],
        [0.101, 0.137, 0.137, x, z],
        [0.114, 0.144, 0.144, x, z, 0xff6535],
        [0.179, 0.13, 0.13, x, z, 0xff6535],
        [0.264, 0.077, 0.077, x, z, 0xff9839],
        [0.302, 0.013, 0.013, x, z, gold],
      ],
      20,
      metal,
    )
    button(g, x, -0.019, z - 0.127, 0.078, 0x32faff)
    g.profile(
      [
        [-0.493, 0.009, 0.008, x, z, 0xff6130],
        [-0.381, 0.079, 0.075, x, z, gold],
        [-0.318, 0.084, 0.082, x, z, 0xffee82],
      ],
      14,
      gold,
    )
  }
  for (let i = -1; i <= 1; i++)
    panel(g, 0, 0.028 + 0.055 * i, -0.546, 0.063, 0.012, 0.012, 0x68fff3)
}

export function pixelGlasses() {
  const g = new Sculpt(),
    dark = 0x100f1e
  const right = [
    [10.5, 2.5],
    [10.5, 1],
    [9.5, 1],
    [9.5, 0],
    [8.5, 0],
    [8.5, -1],
    [7.5, -1],
    [7.5, -2],
    [3, -2],
    [3, -1],
    [2, -1],
    [2, 0],
    [1, 0],
    [1, 1],
  ]
  const left = right.map(([x, y]) => [-x, y]).reverse()
  relief(g, [...right, ...left], [], 0, 0.124, 0.462, 0.041, 0.021, 0.004, dark)
  for (const s of sides) {
    g.sweep(
      [
        [s * 0.405, 0.196, 0.46, 0.026],
        [s * 0.464, 0.168, 0.303, 0.021],
        [s * 0.472, 0.103, -0.095, 0.017],
      ],
      8,
      dark,
      [0, 1, 0],
      0.4,
    )
  }
  return g.geometry()
}
