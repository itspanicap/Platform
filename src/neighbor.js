import * as T from 'three'
import { createChibiRig } from './chibi.js'
import { Sculpt, cos, sin, disk, matte, vec, smooth } from './mesh.js'

export const neighborSite = { x: -2.02, z: -1.46, r: 0.69 }

function outfit(head) {
  const cap = new Sculpt(),
    beard = new Sculpt()
  const fleece = 0xffe0ac,
    leather = 0x88402c,
    wool = 0xfffcf0
  cap.profile(
    [
      [0.406, 0.444, 0.425],
      [0.485, 0.528, 0.463],
      [0.652, 0.505, 0.439],
      [0.764, 0.401, 0.349],
      [0.813, 0.261, 0.221],
      [0.826, 0.094, 0.081],
    ],
    24,
    leather,
    0.78,
  )
  // Fluffy front flap, two rounded earflaps and edge piping on a leather ushanka.
  cap.profile(
    [
      [0.473, 0.309, 0.072, 0, 0.409],
      [0.5, 0.399, 0.117, 0, 0.407],
      [0.563, 0.443, 0.141, 0, 0.401],
      [0.65, 0.427, 0.144, 0, 0.395],
      [0.729, 0.361, 0.112, 0, 0.377],
      [0.75, 0.293, 0.066, 0, 0.372],
    ],
    20,
    fleece,
    0.65,
  )
  for (const s of [-1, 1]) {
    cap.profile(
      [
        [0.031, 0.052, 0.105, s * 0.481, 0.007],
        [0.069, 0.1, 0.17, s * 0.487],
        [0.21, 0.112, 0.2, s * 0.477],
        [0.434, 0.102, 0.229, s * 0.461],
        [0.588, 0.076, 0.211, s * 0.447],
      ],
      16,
      leather,
      0.8,
    )
    cap.sweep(
      [
        [s * 0.488, 0.067, 0.045, 0.039],
        [s * 0.493, 0.128, 0.172, 0.033],
        [s * 0.47, 0.338, 0.219, 0.038],
        [s * 0.437, 0.534, 0.246, 0.045],
      ],
      7,
      fleece,
    )
    cap.sweep(
      [
        [0, 0.788, -0.28, 0.013],
        [s * 0.19, 0.804, -0.123, 0.012],
        [s * 0.25, 0.8, 0.124, 0.012],
        [s * 0.307, 0.742, 0.312, 0.014],
      ],
      6,
      0xb1663a,
    )
    cap.organic(
      s * 0.489,
      0.16,
      0.187,
      0.052,
      0.051,
      0.035,
      0xfbbb44,
      8,
      5,
      0.012,
    )
    // Tufts of beard taper along the cheeks, then curve into a split moustache.
    for (let j = 0; j < 4; j++) {
      const alpha = 0.19 + j * 0.311
      beard.organic(
        s * 0.404 * sin(alpha),
        0.003 + j * 0.057,
        0.417 * cos(alpha),
        0.14,
        0.204 - j * 0.011,
        0.132,
        wool,
        10,
        7,
        0.094,
        s * 0.026,
      )
    }
    beard.sweep(
      [
        [s * 0.006, 0.145, 0.498, 0.054],
        [s * 0.092, 0.142, 0.503, 0.078],
        [s * 0.194, 0.112, 0.47, 0.068],
        [s * 0.29, 0.129, 0.397, 0.041],
        [s * 0.321, 0.169, 0.363, 0.004],
      ],
      9,
      0xfff1cd,
      [0, 1, 0],
    )
  }
  cap.organic(0, 0.593, 0.543, 0.083, 0.082, 0.038, 0xe59423, 10, 7, 0.027)
  cap.organic(0, 0.6, 0.563, 0.06, 0.058, 0.025, 0xffcf49, 10, 7, 0.009)
  head.add(cap.mesh(matte), beard.mesh(matte))
}

export function neighbor(scene) {
  const { body, spine, head, sides, parts } = createChibiRig()
  for (const [name, part] of Object.entries(parts)) {
    if (part === parts.HeadShell) part.material.color.set(0xffffff)
    else part.material = matte
    const colors = part.geometry.attributes.color
    const tint = new T.Color(name.startsWith('Arm') ? 0xff5140 : 0x20cce1)
    for (let i = 0; i < colors.count; i++) {
      const v = colors.getX(i)
      colors.setXYZ(i, tint.r * v, tint.g * v, tint.b * v)
    }
  }
  const { x, z } = neighborSite
  body.name = 'Neighbor'
  body.scale.setScalar(1.04)
  body.position.set(x, 0.002, z)
  outfit(head)
  scene.add(body)
  disk(scene, x, 0.013, z, 0.76, 0.56, 0.52)
  const anchor = vec()
  const { damp, clamp } = T.MathUtils
  const restYaw = 0.29
  let facing = restYaw,
    gaze = Math.atan2(-x, -z),
    pitch = 0.06,
    visibility = 0
  let greetedAt = -Infinity,
    nearby = false
  const wrap = (angle) => Math.atan2(sin(angle), cos(angle))

  function animate(t, dt, px, pz, py = 0) {
    const dx = px - x,
      dz = pz - z,
      distance = Math.hypot(dx, dz)
    const attention = 1 - smooth(4.6, 7, distance)
    // Track the hero in world space. Let the feet catch up when looking
    // over a shoulder, taking the short path through the +/- pi seam.
    const bearing = Math.atan2(dx, dz)
    const offset = wrap(bearing - facing)
    const turn = offset - clamp(offset, -0.62, 0.62)
    const step = (1 - attention) * wrap(restYaw - facing) + attention * turn
    facing += clamp(damp(0, step, 5.2, dt), -2.85 * dt, 2.85 * dt)
    const target =
      facing + attention * clamp(wrap(bearing - facing), -1.07, 1.07)
    gaze += damp(0, wrap(target - gaze), 10, dt)
    const look = clamp(wrap(gaze - facing), -1.1, 1.1)
    // Eyes are 1.87 units above the pavement. Follow the player's face
    // even when their feet sink below the surface of the pond.
    pitch = damp(
      pitch,
      attention * clamp(Math.atan2(1.87 - (py + 1.755), distance), -0.18, 0.32),
      8,
      dt,
    )
    parts.HeadShell.material.userData.look(t + 1.25, look)
    body.rotation.y = facing
    spine.rotation.set(0, 0.22 * look, 0)
    spine.scale.y = 1 + 0.009 * sin(t * 2.34)
    head.rotation.set(
      pitch + 0.009 * sin(t * 2.34),
      0.78 * look,
      -0.018 + 0.014 * sin(t * 1.76),
      'YXZ',
    )

    // A short greeting on approach, followed by a long quiet interval.
    // Separate entry/exit radii avoid repeated waves near the boundary.
    const close = distance < (nearby ? 4.3 : 3.4)
    const elapsed = t - greetedAt
    if (close && elapsed >= (nearby ? 13 : 7)) greetedAt = t
    nearby = close
    const age = t - greetedAt
    const raise = smooth(0, 0.5, age) * (1 - smooth(1.93, 2.51, age))
    const fold = smooth(0.11, 0.57, age) * (1 - smooth(1.82, 2.31, age))
    const arc = clamp((age - 0.46) / 1.54, 0, 1)
    const swing =
      sin(arc * 4 * Math.PI) * smooth(0, 0.16, arc) * (1 - smooth(0.84, 1, arc))
    for (const { s, arm, elbow } of sides) {
      // Keep the shoulder steady through both arcs. Lead with the upper
      // arm on the way up and let the forearm unfold first on the way down.
      const lift = s < 0 ? raise : 0
      arm.rotation.set(
        -0.11 + 0.1 * lift,
        0.5 * lift,
        s * (-0.396 + 1.392 * lift),
        'YXZ',
      )
      elbow.rotation.set(
        -0.127 + 0.17 * lift,
        0,
        s < 0 ? -(0.91 * fold + 0.37 * swing) : 0,
        'ZYX',
      )
    }
    visibility = clamp(visibility + (nearby ? dt / 0.26 : -dt / 0.19), 0, 1)
    return visibility
  }
  function project(camera) {
    // A fixed point above the hat keeps the bubble steady during head turns.
    return anchor.set(x, 2.91, z).project(camera)
  }
  function reset() {
    facing = restYaw
    gaze = Math.atan2(-x, -z)
    pitch = 0.06
    visibility = 0
    greetedAt = -Infinity
    nearby = false
  }
  return { body, animate, project, reset }
}
