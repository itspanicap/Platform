import { Sculpt, sin, cos, tint, TAU, signed, smooth } from './mesh.js'

const cream = 0xfff6db,
  gold = 0xffbe36,
  night = 0x252339
const styles = new Map()

// Anchors are in the hat's local frame. Dress scales and tilts both
// contact points with the same transform as the fabric.
const mounts = {
  ushanka: [0.35, 0.711, 0.14, 0.36],
  beanie: [0.35, 0.751, 0.132, 0.36],
  cap: [0.343, 0.644, 0.135, 0.34],
  bucket: [0.379, 0.664, 0.143, 0.32],
  frog: [0.402, 0.652, 0.015, 0.39],
  noir: [0.378, 0.697, 0.128, 0.34],
  hat: [0.317, 0.252, 0.177, 0.42],
}
function crownY(id, y) {
  const rise = id === 'beanie' ? 0 : id === 'cap' ? 0.14 : 0.21
  return y + rise * Math.max(0, y - 0.45)
}
export function mountEar(ear, hat, id, side) {
  const [x, y, z, angle] = mounts[id]
  ear.position
    .set(side * x, crownY(id, y), z)
    .multiply(hat.scale)
    .applyQuaternion(hat.quaternion)
    .add(hat.position)
  ear.userData.angle = angle - side * hat.rotation.z
}

export function fullCrown(hair) {
  return [
    'coils',
    'fluffy',
    'frost',
    'ringlets',
    'tails',
    'locs',
    'longlocs',
    'ribbon',
    'highfade',
    'static',
    'wolf',
  ].includes(hair)
}

export function fitHat(mesh, id, hair) {
  const full = fullCrown(hair)
  const scale = hair ? (full ? 1.108 : 1.037) : 0.855
  // Scale all three axes about the opening so thick hair never flattens a hat.
  mesh.scale.setScalar(scale)
  mesh.position.y = (hair ? (full ? 0.086 : 0.052) : -0.083) + 0.4 * (1 - scale)
  if (id === 'beanie') mesh.position.y -= 0.034
  mesh.rotation.z = id === 'noir' ? -0.088 : 0
}

function beanie(g) {
  const yarn = 0xff7025,
    shadow = 0xd84512
  // Soft rolled cuff, slightly dropped behind the ears. Vertical ribs taper smoothly
  // into the centre of a round crown.
  const rows = [
    [0.403, 0.433, shadow],
    [0.393, 0.507, shadow],
    [0.397, 0.55, yarn],
    [0.414, 0.572, yarn],
    [0.443, 0.58, yarn],
    [0.534, 0.574, yarn],
    [0.562, 0.568, yarn],
    [0.576, 0.55, yarn],
    [0.575, 0.529, shadow],
    [0.561, 0.517, shadow],
    [0.596, 0.522, yarn],
    [0.663, 0.509, yarn],
    [0.737, 0.48, yarn],
    [0.805, 0.429, yarn],
    [0.865, 0.354, yarn],
    [0.911, 0.259, yarn],
    [0.942, 0.147, yarn],
    [0.951, 0.069, yarn],
    [0.954, 0.017, yarn],
  ]
  g.surface(rows.length, 96, (i, a) => {
    const [y, w, c] = rows[i],
      stitch = cos(32 * a)
    const r = w * (1 + 0.009 * stitch)
    return [
      r * cos(a),
      y + 0.028 * (sin(a) - 1) * Math.max(0, Math.min(1, (0.8 - y) / 0.22)),
      0.972 * r * sin(a),
      tint(c, 1 + 0.085 * stitch),
    ]
  })
  g.profile(
    [
      [0.419, 0.077, 0.018, 0, 0.555],
      [0.429, 0.094, 0.022, 0, 0.556],
      [0.534, 0.094, 0.022, 0, 0.551],
      [0.544, 0.077, 0.018, 0, 0.55],
    ],
    20,
    cream,
    0.4,
  )
  for (const [x, r] of [
    [-0.013, 0.048],
    [0.036, 0.027],
  ]) {
    g.sweep(
      [
        [x - r, 0.461, 0.58, 0.008],
        [x, 0.46 + r, 0.579, 0.009],
        [x + r, 0.461, 0.58, 0.008],
      ],
      8,
      night,
      [0, 0, 1],
    )
  }
}

function cap(g) {
  const panels = [
    [0.406, 0.481, 0.454],
    [0.416, 0.566, 0.542],
    [0.472, 0.565, 0.541],
    [0.606, 0.521, 0.496],
    [0.706, 0.437, 0.415],
    [0.784, 0.284, 0.277],
    [0.815, 0.102, 0.096],
    [0.82, 0.011, 0.011],
  ]
  g.profile(panels, 48, 0x3252c7)
  g.profile(
    [
      [0.804, 0.069],
      [0.836, 0.058],
      [0.848, 0.017],
    ],
    16,
    cream,
  )
  g.surface(5, 40, (i, a) => {
    const r = [0.82, 0.99, 1, 0.99, 0.84][i]
    const x = 0.5 * r * cos(a)
    return [
      x,
      [0.432, 0.438, 0.457, 0.471, 0.478][i] - 0.23 * x * x,
      0.482 + 0.349 * r * sin(a),
      i < 2 ? night : 0x203780,
    ]
  })
  // Project seams and the whole patch onto the same elliptical panels.
  function front(x, y) {
    const j = panels.findIndex((row) => row[0] >= y)
    const [y0, w0, d0] = panels[j - 1],
      [y1, w1, d1] = panels[j]
    const f = (y - y0) / (y1 - y0),
      w = w0 + (w1 - w0) * f
    return (d0 + (d1 - d0) * f) * Math.sqrt(Math.max(0, 1 - (x / w) ** 2))
  }
  for (const side of [-1, 1]) {
    const seam = panels.slice(2).map(([y, w]) => {
      const x = side * w * 0.51
      return [x, y, front(x, y), 0.007]
    })
    g.sweep(seam, 6, 0x718afa)
  }
  const layers = [
    [0.099, -0.01],
    [0.103, 0.006],
    [0.096, 0.015],
    [0.081, 0.021],
    [0.052, 0.024],
    [0.009, 0.027],
  ]
  g.surface(layers.length, 32, (i, a) => {
    const [r, h] = layers[i],
      x = r * cos(a),
      y = 0.605 - r * sin(a)
    return [x, y, front(x, y) + h, gold]
  })
  const orbit = []
  for (let i = 0; i <= 48; i++) {
    const a = (TAU * i) / 48,
      x = 0.158 * cos(a),
      y = 0.605 + 0.05 * cos(a) + 0.037 * sin(a)
    orbit.push([x, y, front(x, y) + 0.013 + 0.021 * sin(a), 0.011])
  }
  g.sweep(orbit, 8, cream, [0, 1, 0])
}

function fedora(g) {
  const band = 0xce304b
  const rows = [
    [0.398, 0.438],
    [0.414, 0.558],
    [0.457, 0.553],
    [0.464, 0.564, band],
    [0.48, 0.562, band],
    [0.552, 0.548, band],
    [0.558, 0.535, 0x651532],
    [0.571, 0.532],
    [0.704, 0.501],
    [0.764, 0.479],
    [0.791, 0.427],
    [0.778, 0.358],
    [0.723, 0.263],
    [0.71, 0.119],
  ]
  g.surface(rows.length, 48, (i, a) => {
    const [y, r, c = night] = rows[i]
    const pinch = Math.max(0, y - 0.57) * Math.max(0, sin(a)) ** 2 * cos(4 * a)
    return [
      r * cos(a),
      y + 0.022 * cos(2 * a) * (i >= 8 ? 1 : 0.23),
      0.96 * r * sin(a) + 0.266 * pinch,
      c,
    ]
  })
  g.surface(6, 56, (i, a) => {
    const r = [0.425, 0.725, 0.765, 0.771, 0.755, 0.446][i]
    const roll = 0.079 * cos(2 * a) + 0.056 * cos(a) - 0.039 * sin(a)
    return [
      r * cos(a),
      [0.412, 0.414, 0.422, 0.438, 0.452, 0.456][i] + r * r * roll,
      0.94 * r * sin(a),
      i === 3 ? 0x614157 : night,
    ]
  })
  // Folded ribbon with a brass pin and two swept feather tips.
  for (const s of [-1, 1]) {
    g.sweep(
      [
        [0.294, 0.515, 0.447, 0.031, 0.021],
        [0.29 + s * 0.081, 0.517, 0.461 - s * 0.049, 0.066, 0.021],
        [0.29 + s * 0.112, 0.517, 0.452 - s * 0.071, 0.051, 0.019],
      ],
      10,
      band,
      [0, 1, 0],
      0.6,
    )
  }
  for (let i = 0; i < 2; i++) {
    g.sweep(
      [
        [0.327, 0.51, 0.439, 0.012, 0.008],
        [0.396, 0.602, 0.371, 0.048, 0.015],
        [0.477 + i * 0.052, 0.728 - i * 0.065, 0.282, 0.056, 0.017],
        [0.526 + i * 0.089, 0.846 - i * 0.106, 0.177, 0.007, 0.004],
      ],
      9,
      i ? 0xeca646 : 0xffefcd,
      [1, -0.7, 0],
    )
  }
  g.sweep(
    [
      [0.285, 0.515, 0.438, 0.046],
      [0.302, 0.517, 0.479, 0.048],
      [0.307, 0.518, 0.49, 0.036],
    ],
    12,
    gold,
  )
}

function bucket(g, frog) {
  const cloth = frog ? 0x6ace75 : 0xad82f8
  const edge = frog ? 0x309e74 : 0x704dc0
  g.profile(
    [
      [0.367, 0.462, 0.435],
      [0.354, 0.67, 0.64, 0, 0, edge],
      [0.368, 0.693, 0.661, 0, 0, edge],
      [0.387, 0.69, 0.658],
      [0.463, 0.598, 0.574],
      [0.511, 0.564, 0.546],
      [0.517, 0.555, 0.536, 0, 0, edge],
      [0.534, 0.554, 0.535],
      [0.697, 0.51, 0.492],
      [0.731, 0.498, 0.478],
      [0.742, 0.465, 0.445],
      [0.726, 0.406, 0.39],
    ],
    40,
    cloth,
  )
  if (frog) {
    for (const s of [-1, 1]) {
      const x = s * 0.277
      // Separate shells keep hard colour edges at every viewing distance.
      function disc(dx, dy, rows, color) {
        g.sweep(
          rows.map(([z, r]) => [x + dx, 0.773 + dy, z + 0.023, r]),
          28,
          color,
        )
      }
      disc(
        0,
        0,
        [
          [0.169, 0.088],
          [0.227, 0.144],
          [0.31, 0.164],
          [0.377, 0.15],
          [0.413, 0.123],
          [0.431, 0.078],
        ],
        cloth,
      )
      disc(
        0,
        0,
        [
          [0.398, 0.108],
          [0.418, 0.12],
          [0.436, 0.108],
          [0.451, 0.074],
          [0.454, 0.026],
        ],
        0xfffef6,
      )
      disc(
        -s * 0.009,
        0.004,
        [
          [0.438, 0.073],
          [0.45, 0.079],
          [0.46, 0.069],
          [0.465, 0.026],
        ],
        0x201932,
      )
      disc(
        -s * 0.009 - 0.024,
        0.032,
        [
          [0.461, 0.021],
          [0.469, 0.022],
          [0.474, 0.014],
        ],
        0xffffff,
      )
      disc(
        -s * 0.009 + 0.027,
        -0.016,
        [
          [0.462, 0.01],
          [0.47, 0.01],
        ],
        0xffefe0,
      )
      g.sweep(
        [
          [s * 0.179, 0.591, 0.506, 0.018],
          [s * 0.188, 0.594, 0.52, 0.034, 0.017],
        ],
        10,
        0xff8d96,
      )
    }
    g.sweep(
      [
        [-0.086, 0.637, 0.52, 0.012],
        [-0.048, 0.595, 0.529, 0.014],
        [0, 0.586, 0.535, 0.014],
        [0.048, 0.595, 0.529, 0.014],
        [0.086, 0.637, 0.52, 0.012],
      ],
      8,
      night,
      [0, 1, 0],
    )
  } else {
    for (let i = 0; i < 7; i++) {
      const a = (TAU * i) / 7
      g.sweep(
        [
          [0, 0.614, 0.519, 0.021],
          [
            0.074 * cos(a),
            0.614 + 0.074 * sin(a),
            0.53 - 0.016 * sin(a),
            0.042,
            0.023,
          ],
          [
            0.119 * cos(a),
            0.614 + 0.119 * sin(a),
            0.53 - 0.022 * sin(a),
            0.009,
            0.009,
          ],
        ],
        10,
        cream,
        [-sin(a), cos(a), 0],
      )
    }
    g.sweep(
      [
        [0, 0.614, 0.527, 0.054],
        [0, 0.614, 0.559, 0.048],
        [0, 0.614, 0.576, 0.026],
      ],
      14,
      gold,
    )
  }
}

function ushanka(g) {
  const denim = 0x364b82,
    shadow = 0x27345b,
    cream = 0xfff2dc
  // One closed surface runs down the lining, rolls over the earflaps
  // and returns over the crown. The same rim frames the whole face.
  // Rows on the roll use a fraction of the height from hem to fold.
  const roll = [
    [0.505, 0.48, shadow],
    [0.509, 0.21, cream],
    [0.54, 0.034, cream],
    [0.59, 0, cream],
    [0.652, 0.04, cream],
    [0.674, 0.26, cream],
    [0.672, 0.59, cream],
    [0.65, 0.863, cream],
    [0.615, 0.958, cream],
  ]
  const lining = [
    [0.07, 0.456, shadow],
    [0.451, 0.437, shadow],
  ]
  const crown = [
    [0.59, 0.47, denim, 0.221],
    [0.59, 0.533, denim, 0.163],
    [0.573, 0.635, denim, 0.077],
    [0.54, 0.719, denim, 0.005],
    [0.48, 0.776, denim],
    [0.382, 0.821, denim],
    [0.238, 0.846, denim],
    [0.058, 0.853, denim],
  ]
  const rows = [...lining, ...roll, ...crown]
  g.surface(rows.length, 64, (i, a) => {
    const u = sin(a),
      front = smooth(0.22, 0.73, u)
    const flap = 1 - smooth(0.075, 0.65, Math.abs(u - 0.066))
    const hem = 0.179 + 0.225 * front - 0.34 * flap
    const [r, y, c, rise = 0] = rows[i]
    const fold = smooth(0.16, 0.7, u)
    const onRoll = i >= lining.length && i < lining.length + roll.length
    const upper = 0.478 + 0.223 * fold
    const height = onRoll ? hem + (upper - hem) * y : y + rise * fold
    const panel = flap > 0.35 && i >= 7 && i <= 9
    const pile =
      onRoll && !panel
        ? (0.007 * cos(23 * a + i * 0.8) + 0.005 * sin(15 * a - 1.32 * i)) *
          (0.56 + 0.44 * fold)
        : 0
    const radius = r + pile + (onRoll ? 0.02 * flap : 0)
    return [
      radius * signed(cos(a), 0.88),
      height + pile,
      0.954 * radius * signed(u, 0.88),
      tint(panel ? denim : c, 1 + pile * 7 - (i === 11 ? 0.19 : 0)),
    ]
  })
  for (const s of [-1, 1]) {
    // Knotted cords and soft bobbles.
    g.sweep(
      [
        [s * 0.59, -0.115, 0.049, 0.017],
        [s * 0.603, -0.222, 0.075, 0.017],
        [s * 0.577, -0.302, 0.12, 0.018],
      ],
      8,
      shadow,
    )
    g.surface(8, 12, (j, a) => {
      const b = (j / 7 - 0.5) * 3.05,
        r = 0.082 + 0.005 * cos(6 * a + j)
      return [
        s * 0.577 + r * cos(a) * cos(b),
        -0.314 + r * sin(b),
        0.12 + r * sin(a) * cos(b),
        cream,
      ]
    })
    // Small embroidered eyes on the front fold.
    g.sweep(
      [
        [s * 0.129, 0.536, 0.58, 0.023],
        [s * 0.129, 0.536, 0.653, 0.025, 0.032],
        [s * 0.129, 0.536, 0.661, 0.018, 0.025],
      ],
      10,
      night,
    )
    g.sweep(
      [
        [s * 0.175, 0.49, 0.57, 0.029, 0.013],
        [s * 0.175, 0.49, 0.634, 0.031, 0.014],
      ],
      10,
      0xff958b,
    )
    g.sweep(
      [
        [0, 0.506, 0.65, 0.009],
        [s * 0.027, 0.48, 0.65, 0.009],
        [s * 0.048, 0.49, 0.649, 0.007],
      ],
      7,
      night,
      [0, 0, 1],
    )
  }
  g.sweep(
    [
      [0, 0.515, 0.606, 0.039, 0.023],
      [0, 0.515, 0.663, 0.035, 0.023],
      [0, 0.515, 0.67, 0.024, 0.014],
    ],
    10,
    night,
  )
}
export function headwear(id) {
  if (!styles.has(id)) {
    const g = new Sculpt()
    if (id === 'beanie') beanie(g)
    else if (id === 'cap') cap(g)
    else if (id === 'ushanka') ushanka(g)
    else if (id === 'noir') fedora(g)
    else bucket(g, id === 'frog')
    // Add rise above the band without moving the opening.
    for (let i = 1; i < g.positions.length; i += 3)
      g.positions[i] = crownY(id, g.positions[i])
    styles.set(id, g.geometry())
  }
  return styles.get(id)
}
