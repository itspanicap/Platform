import * as T from 'three'
import { Sculpt, paint, snow, tint, signed, cos, sin } from './mesh.js'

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
    g.surface(rows.length, 28, (i, a) => {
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

// Round smoked lenses with a fine metallic rim and hooked temples.
export function rounds() {
  const g = new Sculpt()
  const metal = 0xada696
  const rings = [
    [-0.018, 0.16, 0x171529],
    [-0.009, 0.179, metal],
    [0.007, 0.18, 0xefe3c0],
    [0.014, 0.17, 0x766c60],
    [0.014, 0.164, 0x121329],
    [0.021, 0.14, 0x303865],
    [0.029, 0.084, 0x303b69],
    [0.032, 0.017, 0x303b69],
  ]
  for (const s of [-1, 1]) {
    g.surface(rings.length, 24, (i, a) => {
      const [z, r, c] = rings[i]
      const x = r * cos(a),
        y = -r * sin(a)
      return [
        s * 0.217 + x,
        0.128 + y,
        0.455 + z - s * x * 0.21,
        i < 5 ? c : tint(c, 1 + 5 * y),
      ]
    })
    g.sweep(
      [
        [s * 0.385, 0.13, 0.418, 0.016],
        [s * 0.422, 0.128, 0.398, 0.017],
        [s * 0.463, 0.126, 0.278, 0.012],
        [s * 0.482, 0.118, 0.079, 0.012],
        [s * 0.465, 0.098, -0.12, 0.012],
        [s * 0.436, 0.039, -0.184, 0.011],
      ],
      10,
      metal,
      [0, 1, 0],
    )
    g.sweep(
      [
        [s * 0.38, 0.133, 0.423, 0.017],
        [s * 0.38, 0.133, 0.448, 0.016],
      ],
      10,
      0xffedbb,
    )
  }
  g.sweep(
    [
      [-0.053, 0.138, 0.467, 0.012],
      [-0.032, 0.152, 0.477, 0.012],
      [0, 0.159, 0.481, 0.012],
      [0.032, 0.152, 0.477, 0.012],
      [0.053, 0.138, 0.467, 0.012],
    ],
    10,
    metal,
    [0, 1, 0],
  )
  return g.mesh(
    paint({
      rim: 0.15,
      gloss: 0.095,
      fragment: `
    // A wide softbox reflection on the curved glass.
    outgoingLight += vec3(.12,.14,.24)*smoothstep(.02,.8,normal.y)*smoothstep(.35,.8,normal.z);
  `,
    }),
  )
}

// The blade follows the convex front of the tee. Darker facets by the
// knot suggest folded silk and inherit the selected fabric colour.
export function tie() {
  const g = new Sculpt()
  const white = 0xffffff
  g.profile(
    [
      [-0.192, 0.005, 0.004, 0, 0.32, 0xababab],
      [-0.135, 0.079, 0.016, 0, 0.325],
      [-0.125, 0.08, 0.017, 0, 0.325],
      [-0.044, 0.073, 0.019, 0, 0.32],
      [0.055, 0.057, 0.021, 0, 0.302],
      [0.129, 0.044, 0.023, 0, 0.28, 0xb8b8bd],
      [0.18, 0.052, 0.021, 0, 0.262, 0x888890],
    ],
    16,
    white,
    0.42,
  )
  g.profile(
    [
      [0.122, 0.031, 0.022, 0, 0.28, 0x95959e],
      [0.132, 0.046, 0.03, 0, 0.28, 0xbcbcc1],
      [0.206, 0.081, 0.039, 0, 0.25],
      [0.223, 0.072, 0.035, 0, 0.246],
      [0.23, 0.048, 0.025, 0, 0.241, 0xd4d4d8],
    ],
    16,
    white,
    0.56,
  )
  for (const s of [-1, 1]) {
    g.sweep(
      [
        [0, 0.191, 0.233, 0.021, 0.014],
        [s * 0.108, 0.227, 0.2, 0.032, 0.015],
        [s * 0.19, 0.257, 0.103, 0.028, 0.014],
        [s * 0.195, 0.26, 0, 0.027, 0.013],
        [s * 0.14, 0.27, -0.118, 0.024, 0.014],
        [0, 0.274, -0.163, 0.023, 0.011],
      ],
      10,
      0xd4d4db,
      [0, 1, 0],
      0.55,
    )
  }
  return g.mesh(paint({ rim: 0.2, gloss: 0.079 }))
}

export function catEar() {
  const g = new Sculpt()
  // Rounded triangular shell and recessed pink centre in one batch.
  g.profile(
    [
      [-0.045, 0.128, 0.081],
      [0.016, 0.173, 0.098],
      [0.077, 0.154, 0.092],
      [0.19, 0.106, 0.064],
      [0.31, 0.049, 0.036],
      [0.353, 0.021, 0.018],
      [0.36, 0.006, 0.006],
    ],
    16,
    0xffffff,
    0.83,
  )
  g.profile(
    [
      [0.027, 0.078, 0.014, 0, 0.091],
      [0.051, 0.109, 0.018, 0, 0.087],
      [0.14, 0.078, 0.017, 0, 0.073],
      [0.265, 0.011, 0.009, 0, 0.045],
    ],
    12,
    0xff93ac,
    0.66,
  )
  // Three tiny tufts across the base of the pink inset.
  for (const side of [-1, 0, 1]) {
    g.profile(
      [
        [0.008, 0.032, 0.018, side * 0.046, 0.092],
        [0.047, 0.043, 0.021, side * 0.045, 0.101],
        [0.079, 0.032, 0.013, side * 0.053, 0.102],
        [side ? 0.11 : 0.144, 0.003, 0.003, side * 0.077, 0.094],
      ],
      8,
      0xffffff,
    )
  }
  const fur = { value: new T.Color() }
  const material = paint({
    rim: 0,
    gloss: 0,
    uniforms: { fur },
    declarations: 'uniform vec3 fur;',
    fragment: `
 float earLight = diffuseColor.g>.8 ? smoothstep(.004, .065, dot(fur, vec3(.25, .6, .15))) : 1.;
 outgoingLight += mix(.28, 1., earLight) * .22*edge*(diffuseColor.rgb+.28)*vec3(1.,.86,.69)
   + mix(.22, 1., earLight) * .056*shine*vec3(1.,.95,.8);
 if(diffuseColor.g>.8) {
   outgoingLight=outgoingLight*fur + mix(.28, 1., earLight)*.07*edge + mix(.22, 1., earLight)*.05*shine;
   ${snow('fur')}
 }`,
  })
  material.userData.fur = fur
  return g.mesh(material)
}
