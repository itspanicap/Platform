import { Sculpt, sin, cos, tint, TAU } from './mesh.js'

const cream = 0xfff6db,
  gold = 0xffbe36,
  night = 0x252339
const styles = new Map()

// Anchors are in the hat's local frame. Dress scales and tilts both
// contact points with the same transform as the fabric.
const mounts = {
  beanie: [0.35, 0.684, 0.132, 0.36],
  cap: [0.343, 0.644, 0.135, 0.34],
  bucket: [0.379, 0.664, 0.143, 0.32],
  frog: [0.402, 0.652, 0.015, 0.39],
  noir: [0.378, 0.665, 0.128, 0.34],
  hat: [0.317, 0.252, 0.177, 0.42],
}
export function mountEar(ear, hat, id, side) {
  const [x, y, z, angle] = mounts[id]
  ear.position
    .set(side * x, y, z)
    .multiply(hat.scale)
    .applyQuaternion(hat.quaternion)
    .add(hat.position)
  ear.userData.angle = angle - side * hat.rotation.z
}

export function fullCrown(hair) {
  return ['coils', 'fluffy', 'frost', 'ringlets', 'tails'].includes(hair)
}

export function fitHat(mesh, id, hair) {
  const full = fullCrown(hair)
  const scale = hair ? (full ? 1.108 : 1.037) : 0.855
  mesh.scale.set(scale, 1, scale)
  mesh.position.y = hair ? (full ? 0.086 : 0.052) : -0.083
  mesh.rotation.z = id === 'noir' ? -0.088 : id === 'beanie' ? 0.022 : 0
}

function beanie(g) {
  const yarn = 0xff7025,
    shadow = 0xd84512
  // Soft rolled cuff, slightly dropped behind the ears. The crown slouches
  // towards the back and the ribs narrow into a gathered seam.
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
    [0.597, 0.52, yarn],
    [0.68, 0.479, yarn],
    [0.748, 0.421, yarn],
    [0.801, 0.332, yarn],
    [0.841, 0.239, yarn],
    [0.87, 0.122, yarn],
    [0.865, 0.018, shadow],
  ]
  g.surface(rows.length, 96, (i, a) => {
    const [y, w, c] = rows[i],
      t = Math.max(0, (y - 0.58) / 0.29)
    const stitch = cos(a * 32 + 0.7 * t)
    const r = w * (1 + 0.009 * stitch + 0.036 * t * cos(7 * a))
    return [
      r * cos(a) - 0.052 * t * t,
      y + 0.035 * (sin(a) - 1) * (1 - t) + 0.014 * t * cos(5 * a),
      0.972 * r * sin(a) - 0.089 * t,
      tint(c, 0.99 + 0.072 * stitch),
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
  g.profile(
    [
      [0.406, 0.481, 0.454],
      [0.416, 0.566, 0.542],
      [0.472, 0.565, 0.541],
      [0.606, 0.521, 0.496],
      [0.706, 0.437, 0.415],
      [0.784, 0.284, 0.277],
      [0.815, 0.102, 0.096],
      [0.82, 0.011, 0.011],
    ],
    40,
    0x3252c7,
  )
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
  for (const s of [-1, 1]) {
    g.sweep(
      [
        [s * 0.287, 0.472, 0.467, 0.008],
        [s * 0.258, 0.607, 0.435, 0.009],
        [s * 0.199, 0.73, 0.351, 0.009],
        [s * 0.118, 0.793, 0.211, 0.008],
        [0, 0.82, 0, 0.007],
      ],
      6,
      0x718afa,
    )
  }
  // Embroidered planet and tilted orbit.
  g.sweep(
    [
      [0, 0.613, 0.475, 0.096],
      [0, 0.617, 0.513, 0.1],
      [0, 0.62, 0.53, 0.084],
    ],
    20,
    gold,
  )
  const orbit = []
  for (let i = 0; i <= 28; i++) {
    const a = (TAU * i) / 28
    orbit.push([
      0.151 * cos(a),
      0.616 + 0.055 * cos(a),
      0.513 + 0.04 * sin(a) - 0.024 * cos(a),
      0.012,
    ])
  }
  g.sweep(orbit, 6, cream, [0, 1, 0])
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
      g.sweep(
        [
          [x, 0.717, 0.19, 0.133],
          [x, 0.731, 0.295, 0.161],
          [x, 0.739, 0.363, 0.157],
          [x, 0.739, 0.396, 0.125],
          [x, 0.739, 0.405, 0.101, 0.101, cream],
          [x, 0.739, 0.424, 0.081, 0.081, cream],
          [x, 0.739, 0.427, 0.064, 0.064, night],
          [x, 0.739, 0.431, 0.012, 0.012, night],
        ],
        20,
        cloth,
      )
      g.sweep(
        [
          [x - 0.02, 0.762, 0.431, 0.017],
          [x - 0.02, 0.762, 0.436, 0.017],
        ],
        10,
        cream,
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

export function headwear(id) {
  if (!styles.has(id)) {
    const g = new Sculpt()
    if (id === 'beanie') beanie(g)
    else if (id === 'cap') cap(g)
    else if (id === 'noir') fedora(g)
    else bucket(g, id === 'frog')
    styles.set(id, g.geometry())
  }
  return styles.get(id)
}
