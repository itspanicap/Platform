import { Float32BufferAttribute, CatmullRomCurve3, Vector3 } from 'three'
import { fullCrown } from './headwear.js'
import { Sculpt, tint, signed, cos, sin, smooth } from './mesh.js'

const styles = new Map()
const white = 0xffffff

// Start at the crown inside the haircut, turn under the hairline and
// close over the outside. Previews show the lining behind the fringe.
function cap(g, lift, tied, id) {
  g.surface(tied ? 28 : 24, tied ? 56 : 28, (i, a) => {
    const inner = i < 9
    const t = inner ? (8 - i) / 8 : (i - 9) / (tied ? 18 : 14)
    const start =
      id === 'highfade'
        ? -0.69 + 0.995 * smooth(0.05, 0.73, sin(a))
        : -0.78 + 1.07 * Math.max(0, sin(a)) ** 2
    const lat = start + (1.55 - start) * t
    // Shallow comb lines on one continuous surface, fading at the crown.
    const sweep = tied ? smooth(0, 0.58, -sin(a)) : 0
    const flow = 13 * (a + Math.PI / 2) - 3.2 * sin(2 * a) * sin(lat + 0.3)
    const ripple =
      (1 - sweep) * cos(a * 11 + t * 3) +
      sweep *
        (1.32 * cos(flow) - 0.31 * cos(2 * flow)) *
        (1 - smooth(0.67, 1, t))
    // Extend the lining continuously down to the nape. A separate strip
    // would leave a horizontal seam through the empty opening of the card.
    const fall = smooth(-0.02, 0.36, -sin(a))
    const skirt =
      (id === 'ringlets'
        ? 0.218 + 0.025 * cos(9 * a)
        : id === 'silk'
          ? 0.245 + 0.029 * cos(11 * a)
          : tied
            ? 0.087 + 0.015 * cos(4 * a)
            : id === 'ribbon'
              ? 0.115
              : id === 'bob'
                ? 0.076
                : 0) * fall
    const extension = skirt * smooth(0, 0.78, -lat)
    const lining = inner
      ? 0.83 -
        (id === 'ringlets'
          ? 0.197 * fall
          : id === 'silk'
            ? 0.15 * fall
            : id === 'ribbon'
              ? 0.13 * fall
              : 0)
      : 1 + 0.027 * ripple
    const r =
      (cos(lat) + extension * 0.65) * lining * (id === 'highfade' ? 0.925 : 1)
    return [
      0.537 * r * signed(cos(a), 0.86),
      0.239 +
        0.423 * sin(lat) +
        lift * smooth(0.35, 1, sin(lat)) +
        (inner ? 0.044 - 0.128 * t : 0) -
        extension,
      0.508 * r * signed(sin(a), 0.86) - 0.016,
      tint(white, inner ? 0.24 + 0.1 * t : 0.81 + 0.18 * t + 0.035 * ripple),
    ]
  })
}

// Only tuck the crown into the cuff. The entire fringe, temples and
// lengths below the hat keep their original coordinates.
function underHat(source, brim, radius) {
  const shaped = source.clone()
  const p = shaped.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    const amount = smooth(brim - 0.088, brim + 0.008, y)
    if (!amount) continue
    const r = Math.hypot(p.getX(i), p.getZ(i))
    // Only tuck protruding points. Keep the hair full below the edge.
    const limit = radius - 0.096 * smooth(brim, 0.68, y)
    const scale = 1 - amount * Math.max(0, 1 - limit / Math.max(r, limit))
    p.setXYZ(
      i,
      p.getX(i) * scale,
      Math.min(y, 0.56 + 0.045 * (y - 0.56)),
      p.getZ(i) * scale,
    )
  }
  shaped.computeVertexNormals()
  return shaped
}

export function hairGeometry(id, hat = false) {
  if (hat) {
    const holiday = hat === true || hat === 'hat'
    const bucket = hat === 'bucket' || hat === 'frog'
    const full = fullCrown(id)
    const brim = holiday
      ? 0.485
      : (bucket ? 0.394 : 0.414) + (full ? 0.07 : 0.035)
    const radius = holiday
      ? 0.516
      : (bucket ? 0.588 : 0.512) * (full ? 1.09 : 1.025)
    const key = id + '-' + brim
    if (!styles.has(key))
      styles.set(key, underHat(hairGeometry(id), brim, radius))
    return styles.get(key)
  }
  if (styles.has(id)) return styles.get(id)
  const g = new Sculpt()
  const tied = id === 'tails' || id === 'braids'
  const long =
    tied ||
    ['silk', 'ringlets', 'bob', 'longlocs', 'wolf', 'ribbon'].includes(id)
  cap(g, id === 'frost' ? 0.088 : long ? 0.072 : 0, tied, id)
  // Control points are ordered from tip to root. Keep the strand shading
  // in vertex colours so it works with the whole palette in one draw.
  function lock(path, axis = [1, 0, 0]) {
    const curve = new CatmullRomCurve3(
      path.map(([x, y, z]) => new Vector3(x, y, z)),
    )
    const radii = new CatmullRomCurve3(
      path.map(([, , , w, h], i) => new Vector3(w, h, i)),
    )
    const spiky = id === 'frost' || id === 'static'
    const n = (id === 'quiff' ? 3 : 2) * (path.length - 1)
    const sizes = radii.getPoints(n)
    g.sweep(
      curve.getPoints(n).map((point, i) => {
        const t = i / n
        const tip = 1 - smooth(0, 0.35, t)
        const shade = 0.84 + 0.2 * sin(Math.PI * t) + 0.28 * tip
        const color = tint(white, shade)
        return [...point.toArray(), sizes[i].x, sizes[i].y, color]
      }),
      spiky ? 8 : 9,
      white,
      axis,
      spiky ? 1.46 : 1,
    )
  }
  const build = {
    wave,
    fluffy,
    frost,
    silk,
    tails,
    coils,
    quiff,
    bob,
    ringlets,
    braids,
    highfade: () => highTop(g),
    longlocs: () => locs(lock, true),
    locs,
    ribbon,
    wolf,
    static: spikes,
  }
  build[id](lock)
  const geometry = g.geometry()
  // Blend strand normals into the dome only where the roots meet it.
  if (long) {
    const { position, normal } = geometry.attributes
    const dome = new Vector3(),
      strand = new Vector3()
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i)
      if (y < 0.48) continue
      dome.set(position.getX(i), (y - 0.239) * 1.18, position.getZ(i) + 0.016)
      const weight =
        smooth(0.48, 0.65, y) * (1 - smooth(0.56, 0.64, dome.length()))
      strand
        .fromBufferAttribute(normal, i)
        .lerp(dome.normalize(), 0.86 * weight)
        .normalize()
      normal.setXYZ(i, strand.x, strand.y, strand.z)
    }
  }
  // Relative bends keep the roots stationary. Three also applies them
  // in its shadow pass, sharing the same buffers across players.
  if (long) {
    const p = geometry.attributes.position
    const sideways = [],
      back = []
    for (let i = 0; i < p.count; i++) {
      const tail =
        id === 'longlocs' ||
        (tied && p.getZ(i) < 0 && Math.abs(p.getX(i)) > 0.39) ||
        (id === 'ribbon' && p.getZ(i) < -0.54)
      const f = tail
        ? smooth(0, 0.87, 0.435 - p.getY(i))
        : smooth(0, 0.77, 0.18 - p.getY(i))
      // The outside braid swings forward as the inside one trails.
      sideways.push(0.142 * f, 0, tail ? -0.14 * p.getX(i) * f : 0)
      back.push(0, 0.052 * f, -0.185 * f)
    }
    geometry.morphTargetsRelative = true
    geometry.morphAttributes.position = [
      new Float32BufferAttribute(sideways, 3),
      new Float32BufferAttribute(back, 3),
    ]
  }
  styles.set(id, geometry)
  return geometry
}

function fluffy(lock) {
  // Stagger the ends of two layers of curls around the temples and nape.
  for (let i = 0; i < 11; i++) {
    const a = 0.59 - 0.432 * i
    const x = cos(a),
      z = sin(a)
    const p = (r, y, d, w, h) => [r * x - d * z, y, r * z + d * x, w, h]
    const lift = 0.052 * cos(4 * i + 0.5) + 0.037 * z
    const drift = 0.072 * sin(i * 2)
    const turn = i % 3 === 1 || i === 10 ? -1 : 1
    const axis = [-z, 0, x]
    lock(
      [
        p(
          0.526 + 0.025 * sin(i * 3.5),
          0.092 + lift,
          0.102 * turn + drift * 0.55,
          0.008,
          0.007,
        ),
        p(0.537, 0.102 + lift, 0.092 * turn + drift, 0.056, 0.04),
        p(0.519, 0.166 + lift, 0.005 + drift, 0.115, 0.094),
        p(0.49, 0.304 + lift, -0.05 * turn, 0.146, 0.116),
        p(0.434, 0.464, -0.016, 0.165, 0.135),
        p(0.292, 0.581, 0.049, 0.128, 0.108),
        p(0.15, 0.6, 0.095, 0.055, 0.063),
      ],
      axis,
    )
    const spread = 0.045 * cos(i * 1.73)
    const flick = sin(1.76 * i + 0.5)
    const arc = 0.095 * flick + 0.05 * cos(i * 4)
    const edge = 0.572 + spread * 0.5
    lock(
      [
        p(edge, 0.38 + arc + lift, 0.12 - 0.129 * turn, 0.007, 0.008),
        p(
          edge - 0.032,
          0.337 + lift + arc * 0.72,
          0.12 - 0.067 * turn,
          0.048,
          0.039,
        ),
        p(0.54, 0.345 + lift + arc * 0.45, 0.115, 0.105, 0.078),
        p(0.46, 0.463 + lift, 0.147 + 0.066 * flick, 0.144, 0.118),
        p(0.367, 0.594 + lift, 0.102 + 0.078 * flick, 0.163, 0.137),
        p(0.21, 0.635, 0.065, 0.161, 0.12),
        p(0.04, 0.617, 0.018, 0.088, 0.069),
      ],
      axis,
    )
  }
  // The fringe sweeps in opposing arcs, splitting into upturned ends.
  const front = [0, 0, 1]
  lock(
    [
      [-0.475, 0.234, 0.258, 0.016, 0.014],
      [-0.502, 0.258, 0.287, 0.046, 0.058],
      [-0.411, 0.28, 0.338, 0.095, 0.094],
      [-0.346, 0.409, 0.345, 0.12, 0.136],
      [-0.262, 0.556, 0.299, 0.122, 0.153],
      [-0.089, 0.624, 0.144, 0.109, 0.12],
    ],
    front,
  )
  lock(
    [
      [0.524, 0.36, 0.313, 0.008, 0.006],
      [0.499, 0.278, 0.314, 0.05, 0.057],
      [0.403, 0.249, 0.363, 0.084, 0.087],
      [0.299, 0.357, 0.426, 0.108, 0.134],
      [0.291, 0.51, 0.338, 0.154, 0.173],
      [0.174, 0.63, 0.219, 0.123, 0.129],
      [0.033, 0.62, 0.063, 0.09, 0.08],
    ],
    front,
  )
  lock(
    [
      [-0.35, 0.334, 0.424, 0.018, 0.016],
      [-0.328, 0.311, 0.431, 0.045, 0.058],
      [-0.258, 0.302, 0.5, 0.098, 0.102],
      [-0.14, 0.38, 0.484, 0.129, 0.138],
      [-0.114, 0.524, 0.405, 0.143, 0.155],
      [-0.207, 0.629, 0.28, 0.13, 0.14],
      [-0.32, 0.542, 0.142, 0.08, 0.068],
    ],
    front,
  )
  lock(
    [
      [0.311, 0.307, 0.451, 0.01, 0.008],
      [0.246, 0.277, 0.468, 0.046, 0.055],
      [0.175, 0.337, 0.508, 0.084, 0.092],
      [0.19, 0.472, 0.469, 0.122, 0.122],
      [0.13, 0.598, 0.389, 0.154, 0.163],
      [0.005, 0.647, 0.268, 0.129, 0.123],
      [-0.142, 0.584, 0.137, 0.06, 0.081],
    ],
    front,
  )
  lock(
    [
      [-0.135, 0.268, 0.538, 0.007, 0.005],
      [-0.045, 0.251, 0.568, 0.039, 0.048],
      [0.036, 0.346, 0.545, 0.084, 0.091],
      [0.01, 0.471, 0.529, 0.11, 0.141],
      [-0.071, 0.58, 0.458, 0.121, 0.145],
      [-0.064, 0.695, 0.295, 0.139, 0.149],
      [0.051, 0.679, 0.156, 0.099, 0.126],
    ],
    front,
  )
  // Round the crown into two soft, overlapping tufts.
  lock(
    [
      [-0.429, 0.56, 0.257, 0.014, 0.013],
      [-0.379, 0.613, 0.319, 0.062, 0.065],
      [-0.246, 0.64, 0.336, 0.104, 0.111],
      [-0.103, 0.733, 0.233, 0.127, 0.119],
      [0.032, 0.732, 0.129, 0.146, 0.137],
      [0.17, 0.627, 0.055, 0.106, 0.098],
    ],
    front,
  )
  lock(
    [
      [0.366, 0.62, -0.012, 0.01, 0.011],
      [0.302, 0.715, 0.028, 0.076, 0.057],
      [0.19, 0.716, 0.091, 0.127, 0.105],
      [0.073, 0.694, 0.096, 0.148, 0.128],
      [-0.082, 0.621, 0.013, 0.096, 0.085],
    ],
    front,
  )
}

function wave(lock) {
  // A single fan around the back avoids a pinched centre seam.
  for (let i = 0; i < 10; i++) {
    const a = 0.455 - (i * (Math.PI + 0.91)) / 9
    const x = cos(a),
      z = sin(a)
    const point = (r, y, d, w, h) => [
      x * r - z * d,
      y,
      z * r + x * d - 0.016,
      w,
      h,
    ]
    const offset = 0.054 * sin(i * 0.93)
    lock(
      [
        point(
          0.429,
          0.026 + 0.028 * cos(i * 2.8) + 0.071 * z,
          offset - 0.056,
          0.018,
          0.012,
        ),
        point(0.48, 0.089 + 0.045 * z, offset - 0.019, 0.104, 0.047),
        point(0.503, 0.219, offset + 0.016, 0.137, 0.063),
        point(0.457, 0.39, 0.063, 0.157, 0.088),
        point(0.344, 0.521, 0.068, 0.166, 0.096),
        point(0.189, 0.605, 0.04, 0.128, 0.074),
        point(0.045, 0.618, 0, 0.071, 0.031),
      ],
      [-z, 0, x],
    )
  }
  // Overlapping, side-swept sections soften the back of the cut.
  for (let i = -3; i <= 3; i++) {
    const a = -Math.PI / 2 + i * 0.381
    const x = cos(a),
      z = sin(a)
    const p = (r, y, d, w, h) => [r * x - d * z, y, r * z + d * x, w, h]
    lock(
      [
        p(0.58, 0.185 + 0.038 * cos(i * 2), -0.112, 0.008, 0.007),
        p(0.578, 0.26, -0.042, 0.083, 0.034),
        p(0.534, 0.365, 0.016, 0.129, 0.068),
        p(0.404, 0.511, 0.085, 0.146, 0.08),
        p(0.253, 0.605, 0.088, 0.121, 0.059),
        p(0.101, 0.63, 0.036, 0.069, 0.04),
      ],
      [-z, 0, x],
    )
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
}

// Pointed, blade-like layers flick out over a longer, separated fringe.
function frost(lock) {
  for (let i = 0; i < 13; i++) {
    const a = 0.69 - (i * (Math.PI + 1.38)) / 12
    const x = cos(a),
      z = sin(a)
    const p = (r, y, d, w, h) => [x * r - z * d, y, z * r + x * d, w, h]
    const axis = [-z, 0, x]
    const d = 0.04 * sin(i * 4.7)
    const tilt = 0.09 * x
    lock(
      [
        p(
          0.506 + d,
          0.055 + 0.143 * z + 0.045 * sin(i * 4),
          tilt,
          0.002,
          0.002,
        ),
        p(0.505, 0.196 + 0.067 * z, tilt * 0.4, 0.083, 0.056),
        p(0.467, 0.351, 0, 0.133, 0.08),
        p(0.368, 0.52, -tilt, 0.134, 0.103),
        p(0.18, 0.58, 0, 0.087, 0.068),
      ],
      axis,
    )
    lock(
      [
        p(0.718 + d, 0.22 + d * 1.7, tilt, 0.002, 0.002),
        p(0.599, 0.253 + d, tilt * 0.5, 0.069, 0.047),
        p(0.485, 0.345 + d, -tilt * 0.4, 0.142, 0.091),
        p(0.39, 0.512, -tilt, 0.126, 0.106),
        p(0.202, 0.611, 0.02, 0.098, 0.078),
      ],
      axis,
    )
    lock(
      [
        p(0.655 + d, 0.539 + d * 2, -tilt, 0.002, 0.002),
        p(0.53, 0.493 + d, -tilt * 0.4, 0.087, 0.064),
        p(0.392, 0.534 + d, tilt * 0.4, 0.144, 0.106),
        p(0.276, 0.631, tilt, 0.137, 0.093),
        p(0.076, 0.668, 0.02, 0.083, 0.055),
      ],
      axis,
    )
  }
  // Long staggered points over the brow.
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.102
    const z = 0.493 - 0.91 * x * x
    const end = [0.215, 0.144, 0.222, 0.112, 0.187, 0.127, 0.226, 0.153, 0.22][
      i + 4
    ]
    const sweep = 0.064 * sin(1.9 * i + 0.75)
    const lift = 0.028 * cos(i * 2.2)
    lock([
      [x + sweep, end + lift, z + 0.058 + lift, 0.002, 0.002],
      [x + sweep * 0.28, end + 0.092, z + 0.083 + lift, 0.049, 0.044],
      [x - sweep * 0.35, 0.373, z + 0.069, 0.082, 0.066],
      [x * 0.87, 0.483, z + 0.012, 0.104, 0.079],
      [x * 0.73, 0.576, z - 0.102, 0.11, 0.084],
      [x * 0.36, 0.626, 0.192, 0.088, 0.052],
    ])
  }
  for (const s of [-1, 1]) {
    const front = [0, 0, 1]
    lock(
      [
        [s * 0.518, 0.462, 0.36, 0.002, 0.002],
        [s * 0.372, 0.43, 0.404, 0.056, 0.068],
        [s * 0.211, 0.51, 0.427, 0.068, 0.117],
        [s * 0.081, 0.642, 0.354, 0.087, 0.127],
        [0, 0.679, 0.159, 0.077, 0.065],
      ],
      front,
    )
    lock(
      [
        [s * 0.475, 0.749, 0.149, 0.002, 0.002],
        [s * 0.363, 0.65, 0.22, 0.071, 0.069],
        [s * 0.231, 0.636, 0.292, 0.127, 0.095],
        [s * 0.074, 0.695, 0.22, 0.126, 0.088],
        [0, 0.625, 0.076, 0.06, 0.051],
      ],
      front,
    )
    lock(
      [
        [s * 0.244, 0.879, 0.056, 0.002, 0.002],
        [s * 0.206, 0.75, 0.102, 0.058, 0.061],
        [s * 0.115, 0.693, 0.176, 0.105, 0.112],
        [s * 0.023, 0.612, 0.108, 0.119, 0.106],
      ],
      front,
    )
  }
  lock([
    [-0.04, 0.918, 0.101, 0.002, 0.002],
    [-0.018, 0.771, 0.209, 0.074, 0.075],
    [0.054, 0.68, 0.279, 0.126, 0.088],
    [0.106, 0.573, 0.317, 0.105, 0.062],
  ])
  lock(
    [
      [-0.305, 0.568, 0.419, 0.002, 0.002],
      [-0.15, 0.557, 0.491, 0.05, 0.072],
      [-0.008, 0.644, 0.407, 0.09, 0.109],
      [0.109, 0.695, 0.232, 0.116, 0.11],
    ],
    [0, 0, 1],
  )
}

// Long, softly waved layers fall behind the shoulders. Shorter pieces
// frame the cheeks so the lenses and the neckline stay visible.
function silk(lock) {
  for (let i = 0; i < 11; i++) {
    const a = 0.18 - (i * (Math.PI + 0.36)) / 10
    const x = cos(a),
      z = sin(a)
    const axis = [-z, 0, x]
    const d = sin(i * 2.24) * 0.045
    const curl = cos(i * 2.63),
      length = 0.066 * sin(1.59 * i + 0.5)
    const width = 1 + 0.14 * cos(1.48 * i)
    const p = (r, y, shift, w, h) => [
      r * x - shift * z,
      y,
      r * z + shift * x,
      w,
      h,
    ]
    lock(
      [
        p(
          0.474 + 0.06 * curl,
          -0.411 + 0.21 * z + d + length,
          0.028 + 0.124 * curl,
          0.013,
          0.016,
        ),
        p(
          0.528 + 0.04 * curl,
          -0.36 + 0.126 * z + d + length,
          0.042 * curl,
          0.082 * width,
          0.058,
        ),
        p(
          0.561 - 0.027 * curl,
          -0.221 + 0.08 * z + length * 0.5,
          -0.05 * curl,
          0.124 * width,
          0.089,
        ),
        p(
          0.515 + 0.032 * sin(i * 2),
          -0.034 + length * 0.4,
          0.014 + d,
          0.124,
          0.096,
        ),
        p(0.516, 0.179, d, 0.133, 0.105),
        p(0.448, 0.405, -0.022, 0.158, 0.118),
        p(0.287, 0.55, -0.026, 0.151, 0.091),
        p(0.108, 0.589, 0, 0.127, 0.052),
      ],
      axis,
    )
  }
  for (const s of [-1, 1]) {
    lock([
      [s * 0.356, -0.311 + s * 0.067, 0.257, 0.009, 0.009],
      [s * 0.446, -0.248 + s * 0.055, 0.274, 0.063, 0.049],
      [s * 0.477, -0.098, 0.261, 0.087, 0.075],
      [s * 0.445, 0.113, 0.283, 0.095, 0.082],
      [s * 0.417, 0.333, 0.303, 0.111, 0.108],
      [s * 0.305, 0.524, 0.294, 0.138, 0.111],
      [s * 0.125, 0.564, 0.218, 0.13, 0.085],
    ])
    const part = 0.115
    lock([
      [s * 0.503, 0.09, 0.167, 0.012, 0.012],
      [s * 0.467, 0.239, 0.244, 0.074, 0.061],
      [s * 0.373, 0.35, 0.349, 0.113, 0.087],
      [s * 0.247, 0.429 + s * 0.036, 0.427, 0.124, 0.096],
      [part + s * 0.069, 0.535, 0.41, 0.129, 0.111],
      [part + s * 0.04, 0.59, 0.254, 0.135, 0.104],
      [part * 0.7 + s * 0.04, 0.65, 0.091, 0.109, 0.078],
      [s * 0.05, 0.613, -0.134, 0.079, 0.041],
    ])
  }
  lock(
    [
      [-0.432, 0.239, 0.326, 0.01, 0.011],
      [-0.341, 0.33, 0.404, 0.064, 0.064],
      [-0.152, 0.39, 0.47, 0.106, 0.079],
      [0.011, 0.484, 0.452, 0.135, 0.104],
      [0.105, 0.576, 0.317, 0.145, 0.097],
      [0.038, 0.639, 0.15, 0.114, 0.063],
    ],
    [0, 1, 0],
  )
}

function tails(lock) {
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const d = i * 0.093
      lock(
        [
          [
            s * (0.69 + 0.07 * i),
            -0.425 + 0.095 * i * i + 0.044 * i,
            -0.23 + d * 1.38,
            0.009,
            0.01,
          ],
          [
            s * (0.586 + 0.042 * i),
            -0.337 + 0.057 * i * i,
            -0.287 + d * 1.45,
            0.063,
            0.054,
          ],
          [
            s * (0.563 + 0.035 * i),
            -0.205 + 0.048 * i,
            -0.325 + d * 1.25,
            0.092,
            0.081,
          ],
          [
            s * (0.63 + 0.034 * i),
            -0.05 + 0.052 * i,
            -0.361 + d * 1.34,
            0.117,
            0.109,
          ],
          [
            s * (0.684 + 0.02 * i),
            0.171 + 0.019 * i,
            -0.349 + d * 1.28,
            0.124,
            0.106,
          ],
          [s * 0.65, 0.362, -0.305 + d * 1.14, 0.12, 0.114],
          [s * 0.568, 0.446 + 0.02 * i, -0.26 + d * 0.73, 0.087, 0.085],
          [s * 0.45, 0.432, -0.21 + d * 0.32, 0.056, 0.052],
        ],
        [0, 0, 1],
      )
    }
    lock(
      [
        [s * 0.474, 0.431, -0.223, 0.074, 0.074],
        [s * 0.495, 0.444, -0.234, 0.127, 0.119],
        [s * 0.53, 0.453, -0.244, 0.129, 0.118],
        [s * 0.554, 0.455, -0.255, 0.068, 0.068],
      ],
      [0, 1, 0],
    )
    lock([
      [s * 0.398, -0.115, 0.262, 0.01, 0.008],
      [s * 0.442, 0.072, 0.266, 0.071, 0.058],
      [s * 0.414, 0.295, 0.312, 0.102, 0.074],
      [s * 0.297, 0.49, 0.322, 0.149, 0.097],
      [s * 0.118, 0.59, 0.137, 0.124, 0.092],
    ])
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.102,
      z = 0.51 - 0.81 * x * x
    lock([
      [x - 0.037, 0.237 + 0.017 * cos(i * 3), z, 0.015, 0.01],
      [x, 0.287, z, 0.071, 0.043],
      [x, 0.427, z - 0.012, 0.098, 0.081],
      [x * 0.71, 0.566, z - 0.109, 0.125, 0.088],
      [x * 0.52, 0.642, 0.189, 0.099, 0.075],
      [x * 0.24, 0.678, 0.023, 0.06, 0.028],
    ])
  }
}

// Broad C-shaped locks overlap at the roots. The next row follows the
// spaces between their ends so the curls read as one continuous haircut.
function coils(lock) {
  for (const [count, radius, y, length, phase] of [
    [15, 0.468, 0.103, 0.43, 0.19],
    [13, 0.507, 0.303, 0.36, 0.42],
    [9, 0.397, 0.502, 0.24, 0.08],
    [5, 0.199, 0.631, 0.092, 0.57],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count + phase,
        x = cos(a),
        z = sin(a)
      const front = Math.max(0, z) ** 3
      const lift =
        count === 15 ? 0.189 * front + 0.083 * Math.min(0, z) : 0.038 * front
      const h = y + lift + 0.042 * sin(i * 3.72 + phase)
      const dir = i % 3 === 1 ? -1 : 1
      const drift = 0.024 * sin(i * 2.86)
      const p = (r, dy, d, w, v) => [
        x * (radius + r + drift) - z * dir * d,
        h + dy,
        z * (radius + r + drift) + x * dir * d,
        w,
        v,
      ]
      const upper = count < 10
      lock(
        [
          p(0.069, 0.031, 0.085, 0.009, 0.008),
          p(0.093, 0.005, 0.031, 0.041, 0.035),
          p(0.091, 0.036, -0.044, 0.077, 0.066),
          p(0.062, 0.109, -0.068, 0.108, 0.085),
          p(0.009, 0.166, 0.006, 0.138, 0.105),
          p(
            upper ? -0.104 : -0.044,
            Math.max(0.155, length * 0.75),
            0.077,
            0.13,
            0.092,
          ),
          p(upper ? -0.178 : -0.215, length, 0.025, 0.063, 0.041),
        ],
        [-z, 0, x],
      )
    }
  }
}

function quiff(lock) {
  // A low side part. Gradually fan the layers back from the temple.
  for (let i = 0; i < 12; i++) {
    const a = 0.53 - i * 0.38,
      x = cos(a),
      z = sin(a)
    const p = (r, y, d, w, h) => [x * r - z * d, y, z * r + x * d, w, h]
    lock(
      [
        p(0.452, 0.044 + 0.09 * z, -0.045, 0.01, 0.01),
        p(0.507, 0.164, 0.007, 0.101, 0.046),
        p(0.502, 0.314, 0.055, 0.126, 0.054),
        p(0.423, 0.476, 0.108, 0.136, 0.073),
        p(0.258, 0.609, 0.142, 0.137, 0.075),
        p(0.041, 0.627, 0.101, 0.064, 0.03),
      ],
      [-z, 0, x],
    )
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const d = i * 0.068,
        lift = i * 0.064
      const part = 0.119
      const side = s === 1
      lock(
        [
          [s * (0.359 + d * 0.53), 0.233 + lift, 0.356 - d, 0.007, 0.006],
          [s * (0.284 + d * 0.57), 0.23 + lift, 0.427 - d, 0.058, 0.044],
          [s * (0.16 + d * 0.63), 0.319 + lift, 0.478 - d * 0.89, 0.091, 0.068],
          [
            part + s * (0.116 + d * 0.58),
            0.467 + lift * 0.68,
            0.439 - d,
            0.101,
            0.079,
          ],
          [
            part + s * (0.059 + d * 0.52),
            0.56 + lift * 0.39,
            0.334 - d,
            0.109,
            0.082,
          ],
          [
            part + s * (0.043 + d * 0.66),
            0.612 + lift * 0.22,
            0.125 - d,
            0.104,
            0.073,
          ],
          [part + s * 0.054, 0.561, -0.129 - d * 0.45, 0.065, 0.039],
        ].map(([x, y, z, w, h], j) => [
          x + (side && j <= 2 ? 0.076 : 0),
          y + (side ? 0.063 : 0) * (1 - j / 6),
          z - (side && j <= 2 ? 0.069 : 0),
          w,
          h,
        ]),
        [0, 0, 1],
      )
    }
  }
  lock([
    [-0.113, 0.249, 0.516, 0.006, 0.005],
    [-0.058, 0.311, 0.505, 0.053, 0.039],
    [0.006, 0.438, 0.482, 0.081, 0.061],
    [0.045, 0.536, 0.385, 0.079, 0.067],
    [0.053, 0.601, 0.186, 0.059, 0.041],
  ])
}

// Centre part with a curl under each cheek.
function curtains(lock) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const d = i * 0.081
      lock([
        [s * (0.427 + d), 0.081 + d, 0.26 - d, 0.008, 0.008],
        [s * (0.39 + d), 0.217 + d, 0.317 - d, 0.063, 0.048],
        [s * (0.308 + d), 0.334 + d, 0.413 - d, 0.11, 0.077],
        [s * (0.166 + d), 0.438 + d, 0.481 - d, 0.117, 0.088],
        [s * (0.079 + d), 0.573 + d, 0.36 - d, 0.121, 0.09],
        [s * (0.058 + d), 0.665, 0.127, 0.113, 0.07],
        [s * 0.14, 0.553, -0.129, 0.084, 0.048],
      ])
    }
  }
}

function bob(lock) {
  for (let i = 0; i <= 12; i++) {
    const a = 0.464 - (i * (Math.PI + 0.928)) / 12
    const x = cos(a),
      z = sin(a)
    const p = (r, y, w, h) => [x * r, y, z * r, w, h]
    const end = -0.178 - 0.063 * z + 0.017 * sin(i * 2.7)
    lock(
      [
        p(0.415, end + 0.012, 0.068, 0.014),
        p(0.493, end, 0.103, 0.054),
        p(0.536, end + 0.079, 0.114, 0.077),
        p(0.542, 0.14, 0.126, 0.073),
        p(0.491, 0.37, 0.129, 0.083),
        p(0.36, 0.552, 0.14, 0.095),
        p(0.127, 0.657, 0.136, 0.069),
      ],
      [-z, 0, x],
    )
  }
  // A blunt fringe, subtly rounded at both temples.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.1,
      z = 0.51 - 0.92 * x * x
    const y = 0.273 + 0.012 * (i / 3) ** 2
    lock([
      [x, y, z - 0.016, 0.048, 0.025],
      [x, y + 0.022, z + 0.003, 0.063, 0.046],
      [x, 0.399, z - 0.002, 0.09, 0.068],
      [x * 0.84, 0.552, z - 0.088, 0.115, 0.091],
      [x * 0.56, 0.648, 0.178, 0.105, 0.078],
      [x * 0.3, 0.674, -0.044, 0.071, 0.044],
    ])
  }
}

function ringlets(lock) {
  curtains(lock)
  for (let i = 0; i <= 12; i++) {
    const a = 0.292 - (i * (Math.PI + 0.584)) / 12
    const x = cos(a),
      z = sin(a),
      path = []
    const end = -0.448 + 0.111 * z + 0.069 * sin(i * 3.9 + 0.34)
    // Alternate loose waves and tighter curls. Keep each root stable.
    const phase = 1.7 * sin(i * 2.18) + i * 0.97
    const pitch = 11.4 + 2.86 * cos(i * 2.47)
    const width = 1 + 0.15 * sin(i * 3.68 + 0.45)
    const radius = 0.062 + 0.022 * cos(i * 1.57)
    const direction = i % 3 === 1 ? -1 : 1
    for (let k = 0; k <= 15; k++) {
      const t = k / 15,
        angle = direction * t * pitch + phase
      const d = radius * sin(angle) * (1 - 0.42 * t)
      const r =
        0.561 +
        radius * 0.84 * cos(angle) -
        0.033 * t -
        0.043 * (1 - smooth(0, 0.19, t))
      const w =
        0.009 +
        0.105 *
          (width + (1 - width) * t) *
          smooth(0, 0.15 + 0.05 * cos(i * 1.71), t)
      path.push([
        x * r - z * d,
        end + (0.377 - end) * t,
        z * r + x * d,
        w,
        w * 0.84,
      ])
    }
    path.push(
      [x * 0.397, 0.502, z * 0.397, 0.139, 0.103],
      [x * 0.248, 0.607, z * 0.248, 0.125, 0.091],
      [x * 0.051, 0.638, z * 0.051, 0.061, 0.04],
    )
    lock(path, [-z, 0, x])
  }
}

function braids(lock) {
  curtains(lock)
  for (const s of [-1, 1]) {
    // Three strands weave around a common centreline, tapering to the tie.
    for (let strand = 0; strand < 3; strand++) {
      const path = []
      for (let k = 0; k <= 24; k++) {
        const t = k / 24,
          a = t * 13.5 + (strand * Math.PI * 2) / 3
        const w = 0.043 + 0.029 * t
        const x = 0.543 + 0.073 * sin(t * 3.46) - 0.086 * t ** 5
        path.push([
          s * (x + 1.03 * w * sin(a)),
          -0.432 + 0.788 * t,
          -0.242 - 0.061 * t + 0.61 * w * sin(2 * a),
          w,
          w * 1.16,
        ])
      }
      path.push([s * 0.337, 0.412, -0.25, 0.081, 0.086])
      lock(path)
    }
    lock([
      [s * 0.623, -0.675, -0.186, 0.006, 0.005],
      [s * 0.56, -0.584, -0.219, 0.066, 0.048],
      [s * 0.535, -0.527, -0.239, 0.083, 0.067],
      [s * 0.544, -0.447, -0.242, 0.045, 0.044],
      [s * 0.545, -0.423, -0.242, 0.058, 0.057],
    ])
    lock([
      [s * 0.545, -0.473, -0.242, 0.055, 0.055],
      [s * 0.545, -0.465, -0.242, 0.081, 0.08],
      [s * 0.548, -0.421, -0.242, 0.083, 0.081],
      [s * 0.55, -0.409, -0.242, 0.054, 0.054],
    ])
  }
}

function highTop(g) {
  // Tight curls across the squared crown, with a softer taper at the temples.
  const rows = [
    [0.303, 0.435, 0.423],
    [0.349, 0.487, 0.462],
    [0.422, 0.532, 0.49],
    [0.57, 0.548, 0.501],
    [0.727, 0.557, 0.51],
    [0.782, 0.546, 0.501],
    [0.809, 0.503, 0.463],
    [0.817, 0.39, 0.36],
    [0.818, 0.23, 0.2],
    [0.82, 0.065, 0.06],
  ]
  g.surface(rows.length, 80, (i, a) => {
    const [y, x, z] = rows[i],
      grain = sin(37 * a + 2 * i) * 0.007 + cos(23 * a - i) * 0.009
    return [
      (x + grain) * signed(cos(a), 0.78),
      y + grain,
      (z + grain) * signed(sin(a), 0.78) - 0.02,
      tint(white, (0.59 + 0.41 * smooth(0.26, 0.56, y)) * (1 + grain * 9)),
    ]
  })
}

function locs(lock, long = false) {
  const count = long ? 30 : 21
  if (long) {
    // A shorter underlayer fills in the nape behind the longer locs.
    for (let i = -5; i <= 5; i++) {
      const a = 0.236 * i,
        x = sin(a),
        z = -cos(a)
      lock(
        [
          [0.49 * x, -0.084 + 0.031 * cos(3 * i), 0.462 * z, 0.043, 0.036],
          [0.538 * x, 0.069, 0.52 * z, 0.09, 0.064],
          [0.537 * x, 0.291, 0.513 * z, 0.09, 0.064],
          [0.437 * x, 0.48, 0.442 * z, 0.103, 0.069],
          [0.243 * x, 0.63, 0.248 * z, 0.108, 0.076],
          [0.068 * x, 0.658, 0.067 * z, 0.087, 0.064],
        ],
        [-z, 0, x],
      )
    }
  }
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count,
      x = cos(a),
      z = sin(a)
    const front = smooth(0.22, 0.78, z)
    const hem = long
      ? -0.547 + 0.097 * sin(4.3 * i)
      : -0.022 + 0.081 * cos(i * 4.6)
    const end = hem * (1 - front) + (0.258 + 0.031 * cos(4 * i)) * front
    const tip = 0.529 + (long ? 0.047 - 0.032 * front : 0.022) * cos(i * 3.47)
    const path = []
    for (const t of [0, 0.045, 0.27, 0.52, 0.78, 1]) {
      const r = tip * (1 - t) + 0.508 * t + 0.046 * sin(t * 3.14)
      const d =
        (0.062 - 0.04 * front) * sin(i * 2.3 + 2 * t) +
        0.032 * (1 - t) +
        (long ? 0.037 * (1 - front) * sin(i + 6 * t) : 0)
      const w =
        (long ? 0.053 + 0.018 * t : 0.073) * (t === 0 ? 0.64 : 1) +
        0.007 * cos(i * 4 + t)
      // Keep an even pitch across the back, with only a little natural sway.
      const back = long ? smooth(0, 0.65, -z) : 0
      const drift = d * (1 - 0.78 * back)
      const radius = r + back * (0.058 * (1 - t) + 0.026 * cos(3 * i))
      path.push([
        x * radius - z * drift,
        end + (0.444 - end) * t,
        z * radius + x * drift,
        w + 0.009 * back,
        w,
      ])
    }
    path.push(
      [0.37 * x, 0.589, 0.37 * z, 0.092, 0.085],
      [0.183 * x, 0.676, 0.183 * z, 0.088, 0.08],
      [0.012 * x, 0.65, 0.012 * z, 0.045, 0.04],
    )
    lock(path, [-z, 0, x])
  }
}

// A high, fanned ponytail with a looped knot and loose temple curls.
function ribbon(lock) {
  curtains(lock)
  for (let i = 0; i < 15; i++) {
    const a = 0.27 - (i * (Math.PI + 0.54)) / 14
    const x = cos(a),
      z = sin(a)
    lock(
      [
        [0.412 * x, -0.072, 0.411 * z, 0.054, 0.02],
        [0.523 * x, 0.113, 0.522 * z, 0.11, 0.045],
        [0.519 * x, 0.344, 0.511 * z - 0.012, 0.115, 0.051],
        [0.391 * x, 0.539, 0.393 * z - 0.065, 0.113, 0.069],
        [0.207 * x, 0.647, 0.175 * z - 0.156, 0.079, 0.055],
        [0.088 * x, 0.672, -0.263, 0.056, 0.04],
      ],
      [-z, 0, x],
    )
  }
  // Wrap the locks around a rounded bundle. The outer locks turn in
  // towards the nape, while the centre arches over the knot.
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.426,
      x = sin(a),
      depth = cos(a),
      curl = sin(2.38 * i + 0.7),
      end = -0.214 - 0.214 * depth + 0.044 * curl
    lock([
      [
        0.299 * x - 0.064 + 0.034 * curl,
        end,
        -0.481 - 0.19 * depth,
        0.01,
        0.012,
      ],
      [0.287 * x - 0.018, end + 0.124, -0.603 - 0.226 * depth, 0.074, 0.077],
      [
        0.267 * x + 0.053,
        0.064 - 0.132 * depth,
        -0.64 - 0.219 * depth,
        0.115,
        0.122,
      ],
      [
        0.256 * x + 0.021,
        0.226 + 0.028 * curl,
        -0.628 - 0.171 * depth,
        0.129,
        0.15,
      ],
      [0.223 * x - 0.013, 0.501, -0.562 - 0.196 * depth, 0.136, 0.158],
      [0.201 * x, 0.605 + 0.152 * depth, -0.505 - 0.102 * depth, 0.132, 0.153],
      [0.117 * x, 0.671 + 0.174 * depth, -0.378, 0.115, 0.122],
      [0.062 * x, 0.628, -0.219, 0.077, 0.078],
    ])
  }
  for (const s of [-1, 1]) {
    lock([
      [s * 0.336, -0.157, 0.316, 0.007, 0.007],
      [s * 0.439, -0.056, 0.301, 0.042, 0.039],
      [s * 0.445, 0.109, 0.266, 0.064, 0.047],
      [s * 0.389, 0.286, 0.325, 0.076, 0.052],
      [s * 0.314, 0.46, 0.324, 0.083, 0.06],
    ])
    lock([
      [s * 0.038, 0.681, -0.288, 0.063, 0.076],
      [s * 0.182, 0.767, -0.244, 0.118, 0.111],
      [s * 0.233, 0.71, -0.32, 0.132, 0.131],
      [s * 0.178, 0.612, -0.309, 0.113, 0.092],
      [0, 0.642, -0.293, 0.058, 0.046],
    ])
  }
}

function wolf(lock) {
  // Three feathered layers, longer at the nape. Split the bangs off centre.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i <= 10; i++) {
      const a = 0.408 - (i * (Math.PI + 0.816)) / 10,
        x = cos(a),
        z = sin(a)
      const end = -0.287 + 0.144 * z + 0.204 * j + 0.043 * sin(4 * i + 2 * j)
      const p = (r, y, d, w, h) => [x * r - z * d, y, z * r + x * d, w, h]
      lock(
        [
          p(0.618 + 0.044 * cos(i + j), end, 0.077, 0.005, 0.005),
          p(0.547 + 0.031 * j, end + 0.081, 0.023, 0.066, 0.041),
          p(0.521 + 0.023 * j, end + 0.217, -0.015, 0.127, 0.071),
          p(0.471 + 0.022 * j, 0.396 + 0.026 * j, -0.046, 0.144, 0.09),
          p(0.32, 0.544 + 0.028 * j, -0.018, 0.161, 0.099),
          p(0.128, 0.599 + 0.033 * j, 0, 0.095, 0.078),
        ],
        [-z, 0, x],
      )
    }
  // Split fringe: long wings at the temples, shorter wisps above the eyes.
  for (const s of [-1, 1]) {
    const part = -0.054
    const bang = (points) =>
      lock(
        points.map(([x, y, z, w, h]) => [
          s * x + part * smooth(0.19, 0.59, y),
          y + (s < 0 ? 0.017 : 0),
          z,
          w,
          h,
        ]),
      )
    bang([
      [0.445, -0.072, 0.242, 0.006, 0.005],
      [0.412, 0.042, 0.301, 0.056, 0.046],
      [0.393, 0.192, 0.362, 0.086, 0.059],
      [0.307, 0.377, 0.426, 0.104, 0.081],
      [0.157, 0.595, 0.357, 0.119, 0.087],
      [0.086, 0.652, 0.111, 0.115, 0.079],
    ])
    bang([
      [0.491, 0.176, 0.319, 0.006, 0.005],
      [0.391, 0.228, 0.412, 0.064, 0.048],
      [0.301, 0.31, 0.485, 0.092, 0.062],
      [0.211, 0.472, 0.513, 0.103, 0.076],
      [0.154, 0.631, 0.356, 0.133, 0.083],
      [0.149, 0.665, 0.127, 0.115, 0.067],
    ])
    bang([
      [0.317, 0.235, 0.45, 0.005, 0.005],
      [0.229, 0.273, 0.517, 0.054, 0.043],
      [0.11, 0.398, 0.544, 0.097, 0.067],
      [0.071, 0.563, 0.466, 0.103, 0.083],
      [0.143, 0.666, 0.285, 0.119, 0.077],
      [0.205, 0.62, 0.055, 0.106, 0.069],
    ])
  }
  lock([
    [0.05, 0.246, 0.543, 0.005, 0.005],
    [0.032, 0.303, 0.562, 0.035, 0.03],
    [-0.026, 0.394, 0.564, 0.064, 0.048],
    [-0.047, 0.499, 0.516, 0.068, 0.055],
    [-0.079, 0.607, 0.389, 0.071, 0.067],
  ])
}

function spikes(lock) {
  // Wind-swept tufts with alternating long and short tips.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 13; i++) {
      const a = ((i + 0.46 * j) * Math.PI * 2) / 13,
        x = cos(a),
        z = sin(a)
      const lift = 0.053 * cos(3 * i + j)
      const tip = 0.663 - 0.103 * j + 0.063 * sin(7.3 * i - j)
      const y =
        0.22 + 0.298 * j + lift + (j === 0 ? 0.119 * smooth(0.14, 0.74, z) : 0)
      lock(
        [
          [tip * x + 0.098, y, tip * z - 0.066, 0.005, 0.005],
          [
            0.94 * tip * x + 0.063,
            y * 0.77 + 0.088,
            0.94 * tip * z,
            0.079,
            0.064,
          ],
          [
            (0.504 - 0.074 * j) * x,
            0.365 + 0.131 * j,
            (0.504 - 0.074 * j) * z,
            0.152,
            0.119,
          ],
          [0.25 * x - 0.057, 0.478 + 0.04 * j, 0.25 * z, 0.122, 0.107],
        ],
        [-z, 0, x],
      )
    }
  for (let i = -2; i <= 2; i++) {
    const u = i * 0.142
    lock([
      [
        u + 0.166,
        0.898 - 0.123 * u * u + 0.047 * sin(5 * i),
        0.083,
        0.005,
        0.005,
      ],
      [u + 0.049, 0.766, 0.128, 0.091, 0.079],
      [u - 0.027, 0.643, 0.16, 0.131, 0.107],
      [u - 0.023, 0.53, 0.105, 0.102, 0.091],
    ])
    const x = 0.135 * i,
      z = 0.552 - 0.75 * x * x
    lock([
      [x + 0.104, 0.229 + 0.041 * cos(i * 3), z, 0.006, 0.005],
      [x, 0.336, z + 0.029, 0.079, 0.068],
      [x - 0.083, 0.501, z - 0.016, 0.13, 0.108],
      [x - 0.15, 0.583, 0.182, 0.138, 0.12],
    ])
  }
}
