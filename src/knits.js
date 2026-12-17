import { Sculpt, signed, cos, sin, tint } from './mesh.js'

// Base, ribbing and colour block. A single indexed batch per rigid or
// skinned part keeps pockets, cuffs and drawstrings on the same skeleton.
export const knitwear = {
  plum: [0x8950ef, 0x6234bd, 0xd5bbff],
  mint: [0x3bc8ba, 0x208c96, 0xa5f5d5],
  ember: [0xf14b4e, 0xb12a43, 0xff9378],
  alpine: [0x214a83, 0x192e58, 0xfff5dd],
  sorbet: [0xff83a5, 0xc94970, 0xffe5b4],
  matcha: [0x53996b, 0x2c6248, 0xfff2cd],
}

export function knittedTop(id, arm = false) {
  const [base, trim, accent] = knitwear[id]
  const hood = ['plum', 'mint', 'ember'].includes(id)
  const g = new Sculpt()
  const rows = arm
    ? [
        [-0.414, 0.14, 0.146, trim],
        [-0.422, 0.17, 0.178, trim],
        [-0.405, 0.178, 0.18, trim],
        [-0.345, 0.182, 0.19, trim],
        [-0.332, 0.174, 0.18, trim],
        [-0.317, 0.202, 0.211],
        [-0.265, 0.211, 0.22],
        [-0.15, 0.205, 0.214],
        [0.001, 0.196, 0.203],
        [0.089, 0.173, 0.174],
        [0.15, 0.114, 0.119],
        [0.178, 0.032, 0.033],
      ]
    : [
        [-0.208, 0.289, 0.261, trim],
        [-0.226, 0.346, 0.304, trim],
        [-0.212, 0.362, 0.314, trim],
        [-0.159, 0.364, 0.315, trim],
        [-0.153, 0.353, 0.307, trim],
        [-0.139, 0.368, 0.318],
        [-0.092, 0.372, 0.322],
        [0.021, 0.364, 0.306],
        [0.15, 0.344, 0.271],
        [0.221, 0.312, 0.242],
        [0.266, 0.246, 0.204],
        [0.291, 0.15, 0.125],
      ]
  if (!hood) {
    // Duplicate the band boundaries for crisp colour changes. Offset the
    // start on sleeves by the shoulder's height above the chest.
    const offset = arm ? 0.14 : 0
    const bands =
      id === 'alpine'
        ? [
            [-0.087, -0.068],
            [0.094, 0.113],
          ]
        : [
            [-0.107, -0.033],
            [0.044, 0.118],
          ]
    for (const [lo, hi] of bands) {
      for (const y of [
        lo - offset - 0.002,
        lo - offset,
        hi - offset,
        hi - offset + 0.002,
      ]) {
        const j = rows.findIndex(([h]) => h > y)
        const [bottom, x, z] = rows[j - 1],
          [top, w, d] = rows[j]
        const t = (y - bottom) / (top - bottom)
        rows.splice(j, 0, [y, x + (w - x) * t, z + (d - z) * t])
      }
    }
    for (const row of rows) {
      if (
        bands.some(
          ([lo, hi]) =>
            row[0] + offset >= lo - 0.0001 && row[0] + offset <= hi + 0.0001,
        )
      )
        row[3] = accent
    }
  }
  g.surface(rows.length, 32, (i, a) => {
    const [y, w, d, c = base] = rows[i]
    const r = (i < 5 ? 0.002 : 0.004) * cos(8 * a + 5 * y)
    return [
      (w + r) * signed(cos(a), 0.84),
      y,
      (d + r) * signed(sin(a), 0.84),
      tint(c, i === 4 ? 0.68 : i === 0 ? 0.46 : 1),
    ]
  })
  if (arm) return g.geometry()
  if (!hood) {
    g.profile(
      [
        [0.215, 0.292, 0.248],
        [0.229, 0.306, 0.259],
        [0.292, 0.271, 0.225],
        [0.308, 0.247, 0.212],
        [0.3, 0.17, 0.132],
      ],
      32,
      trim,
    )
    if (id === 'alpine') {
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8
        const p = (angle, y) => [
          (0.372 - 0.08 * y) * signed(cos(angle), 0.84),
          y,
          (0.316 - 0.28 * y) * signed(sin(angle), 0.84),
          0.012,
        ]
        g.sweep(
          [p(a - 0.205, 0.004), p(a, 0.068), p(a + 0.205, 0.004)],
          6,
          accent,
          [0, 1, 0],
        )
      }
    }
  } else {
    // Folded hood and rolled lining tucked behind the neck.
    g.profile(
      [
        [0.003, 0.143, 0.068, 0, -0.271],
        [0.097, 0.297, 0.115, 0, -0.25],
        [0.227, 0.376, 0.164, 0, -0.195],
        [0.32, 0.354, 0.148, 0, -0.18],
        [0.351, 0.298, 0.126, 0, -0.16, accent],
        [0.288, 0.264, 0.079, 0, -0.167, trim],
      ],
      28,
      base,
    )
    g.profile(
      [
        [-0.151, 0.219, 0.035, 0, 0.293, trim],
        [-0.132, 0.235, 0.041, 0, 0.296],
        [-0.091, 0.226, 0.043, 0, 0.295],
        [0.002, 0.143, 0.031, 0, 0.291],
        [0.012, 0.139, 0.029, 0, 0.289],
      ],
      24,
      base,
      0.64,
    )
    for (const s of [-1, 1]) {
      g.sweep(
        [
          [s * 0.025, 0.203, 0.228, 0.058],
          [s * 0.183, 0.255, 0.179, 0.075],
          [s * 0.287, 0.291, 0.051, 0.081],
          [s * 0.314, 0.283, -0.17, 0.073],
          [s * 0.243, 0.235, -0.247, 0.046],
        ],
        12,
        base,
        [0, 1, 0],
      )
      g.sweep(
        [
          [s * 0.093, 0.232, 0.273, 0.012],
          [s * 0.099, 0.149, 0.298, 0.012],
          [s * 0.083, 0.097, 0.321, 0.012],
          [s * 0.097, 0.036 + s * 0.016, 0.331, 0.013],
          [s * 0.097, 0.012 + s * 0.016, 0.331, 0.014, 0.014, 0xffbc46],
        ],
        8,
        0xfff9e9,
      )
      g.sweep(
        [
          [s * 0.143, 0.006, 0.312, 0.008],
          [s * 0.228, -0.094, 0.319, 0.01],
        ],
        8,
        accent,
      )
    }
  }
  return g.geometry()
}
