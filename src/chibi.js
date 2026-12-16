import * as T from 'three'
import { animateRig } from './hero.js'
import { Sculpt, paint, signed, smooth, sin, cos } from './mesh.js'

// Each outline describes height, half-width and depth. Curved transitions
// between sections give the vinyl pieces broad faces and soft bevels.
function shell(outline, power, shade) {
  const path = new T.CatmullRomCurve3(
    outline.map(([y, x, z = x]) => new T.Vector3(x, y, z)),
  )
  const rows = path.getPoints(outline === face ? 44 : 30)
  const gold = new T.Color(0xffbd09)
  const tone = new T.Color()
  return new Sculpt()
    .surface(rows.length, outline === face ? 56 : 36, (j, a) => {
      const { x, y, z } = rows[j]
      return [
        x * signed(cos(a), power),
        y,
        z * signed(sin(a), power),
        tone.copy(gold).multiplyScalar(shade(y)),
      ]
    })
    .geometry()
}

const face = [
  [-0.158, 0.047, 0.043],
  [-0.148, 0.176, 0.156],
  [-0.116, 0.286, 0.26],
  [-0.049, 0.384, 0.354],
  [0.058, 0.444, 0.407],
  [0.19, 0.463, 0.428],
  [0.31, 0.456, 0.423],
  [0.398, 0.43, 0.398],
  [0.494, 0.35, 0.315],
  [0.52, 0.05, 0.05],
]
const chest = [
  [-0.282, 0.044],
  [-0.276, 0.155, 0.138],
  [-0.243, 0.24, 0.204],
  [-0.18, 0.285, 0.246],
  [-0.076, 0.303, 0.254],
  [0.061, 0.287, 0.237],
  [0.172, 0.256, 0.212],
  [0.235, 0.207, 0.178],
  [0.267, 0.128, 0.108],
  [0.271, 0.035],
]
const sleeve = [
  [-0.451, 0.024],
  [-0.441, 0.072],
  [-0.41, 0.116],
  [-0.356, 0.145],
  [-0.271, 0.155, 0.16],
  [-0.185, 0.15, 0.158],
  [-0.091, 0.147, 0.154],
  [0.007, 0.144, 0.148],
  [0.078, 0.12],
  [0.116, 0.074],
  [0.13, 0.023],
]
const leg = [
  [-0.47, 0.04],
  [-0.465, 0.106, 0.115],
  [-0.44, 0.144, 0.155],
  [-0.389, 0.163, 0.177],
  [-0.291, 0.169, 0.179],
  [-0.165, 0.163, 0.168],
  [-0.042, 0.158, 0.163],
  [0.031, 0.137],
  [0.087, 0.087],
  [0.102, 0.024],
]
function joint(parent, name, x, y, z = 0) {
  const b = new T.Bone()
  b.name = name
  b.position.set(x, y, z)
  parent.add(b)
  return b
}

// A limb is a detachable mesh with a two-bone bend. Its local rest axis
// runs downwards, with a slight outward angle for the shoulders.
function limb(parent, hinge, name, geometry, material, angle) {
  const ids = [],
    weights = [],
    p = geometry.attributes.position
  const mid = hinge.position.length()
  for (let i = 0; i < p.count; i++) {
    const w = smooth(mid - 0.15, mid + 0.15, -p.getY(i))
    ids.push(0, 1, 0, 0)
    weights.push(1 - w, w, 0, 0)
  }
  geometry.rotateZ(angle)
  geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  const part = new T.SkinnedMesh(geometry, material)
  part.name = name
  part.castShadow = part.receiveShadow = true
  part.frustumCulled = false
  parent.add(part)
  parent.updateWorldMatrix(true, true)
  part.bind(new T.Skeleton([parent, hinge]))
  return part
}

export function createChibiRig() {
  const material = paint({
    rim: 0.35,
    gloss: 0.16,
    fragment: `
 outgoingLight.g*=.77+.23*smoothstep(.25,1.,outgoingLight.r);
 outgoingLight+=vec3(.12,.022,.002)+edge*vec3(.14,.11,.014);`,
  })
  const body = new T.Group()
  body.name = 'Rick'
  const hips = joint(body, 'Hips', 0, 0.5452)
  const spine = joint(hips, 'Chest', 0, 0.23)
  const head = joint(spine, 'Head', 0, 0.56)
  head.scale.setScalar(1.285)
  const parts = {}
  function solid(parent, name, profile, power, shade) {
    const mesh = new T.Mesh(shell(profile, power, shade), material)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    parts[name] = mesh
  }
  solid(head, 'HeadShell', face, 0.86, (y) => 1 - 0.36 * smooth(0.27, 0.413, y))
  solid(spine, 'Torso', chest, 0.87, (y) => 1 - 0.44 * smooth(0.04, 0.28, y))
  parts.Torso.scale.y = 1.055
  const sides = [-1, 1].map((s) => {
    const id = s === 1 ? '.L' : '.R'
    const arm = joint(spine, 'UpperArm' + id, s * 0.34, 0.14)
    const elbow = joint(arm, 'Elbow' + id, s * 0.15846, -0.1938)
    const thigh = joint(hips, 'Thigh' + id, s * 0.176, 0)
    const knee = joint(thigh, 'Knee' + id, 0, -0.26, 0.009)
    const foot = joint(knee, 'Foot' + id, 0, -0.2, -0.009)
    parts['Arm' + id] = limb(
      arm,
      elbow,
      'Arm' + id,
      shell(sleeve, 0.91, (y) => 1 - 0.32 * smooth(-0.15, 0.135, y)).scale(
        1,
        1.14,
        1,
      ),
      material,
      s * Math.atan2(0.139, 0.17),
    )
    parts['Leg' + id] = limb(
      thigh,
      knee,
      'Leg' + id,
      shell(leg, 0.83, (y) => 1 - 0.42 * smooth(-0.18, 0.08, y)).scale(
        1,
        1.16,
        1,
      ),
      material,
      0,
    )
    return { s, arm, elbow, thigh, knee, foot }
  })
  return { body, hips, spine, head, sides, parts }
}
export function createChibi() {
  const { body, hips, spine, head, sides, parts } = createChibiRig()
  const hero = animateRig({ body, hips, spine, head, sides })

  // Temporary wardrobe edits only change the preview meshes.
  const rest = new Map()
  function resize(part, angle, length, width) {
    const geo = part.geometry
    const key = length + ':' + width
    if (rest.get(part)?.key === key) return
    const original = rest.get(part)?.original ?? geo.clone()
    geo
      .copy(original)
      .rotateZ(-angle)
      .scale(width, length, width)
      .rotateZ(angle)
    rest.set(part, { original, key })
  }
  // The rib cage leads
  // the inhale; shoulders, head and sleeves follow on slightly later beats.
  function preview(t, dt, look = 0, quiet = false, options = {}) {
    hero.animate(t, dt, 0, false, 0, 0, 0, 0)
    const phase = t * 1.84 + 0.12 * sin(t * 0.84)
    const inhale = sin(phase)
    const shoulder = sin(phase - 0.34)
    const sway = sin(t * 0.91)
    const clock = t % 23
    const emote = quiet
      ? 0
      : smooth(14, 14.6, clock) * (1 - smooth(16.65, 17.45, clock))
    const beat = (clock - 14.5) * Math.PI * 1.88
    const groove = emote * sin(beat)
    const bounce = emote * cos(beat * 2)
    spine.scale.set(
      1 + 0.025 * inhale,
      1 + 0.044 * inhale + 0.034 * bounce,
      1 + 0.039 * inhale,
    )
    spine.position.y = 0.23 + 0.011 * shoulder - 0.009 * emote
    spine.rotation.set(
      0.025 - 0.027 * inhale + 0.054 * emote,
      0.041 * sway + 0.25 * groove,
      0.016 * sin(t * 1.16) + 0.123 * groove,
    )
    head.rotation.set(
      -0.061 + 0.029 * sin(phase - 0.64) + 0.074 * bounce,
      0.065 * sin(t * 0.81) + look * 0.69 - 0.14 * groove,
      0.021 * sin(t * 1.28) - 0.102 * emote * sin(beat - 0.65),
    )
    const {
      arms = 100,
      legs = 100,
      armWidth = 100,
      legWidth = 100,
      armAngle = 0,
      legAngle = 0,
      armOffset = 0,
      legOffset = 0,
      head: headSize = 100,
      torso = 100,
    } = options
    const spread = (legAngle * Math.PI) / 180
    parts.Torso.scale.y = (1.055 * torso) / 100
    spine.position.y += 0.0029 * (torso - 100)
    head.scale.setScalar((1.285 * headSize) / 100)
    head.position.y = 0.56 + 0.00285 * (torso - 100) + 0.002 * (headSize - 100)
    hips.position.x = 0.076 * groove
    hips.position.y =
      (0.5452 * legs) / 100 -
      0.37 * (1 - cos(spread)) -
      0.019 * emote * (1 + cos(2 * beat))
    for (const { s, arm, elbow, thigh, knee } of sides) {
      const id = s === 1 ? '.L' : '.R'
      resize(
        parts['Arm' + id],
        s * Math.atan2(0.139, 0.17),
        arms / 100,
        armWidth / 100,
      )
      resize(parts['Leg' + id], 0, legs / 100, legWidth / 100)
      thigh.position.x = (s * 0.176 * (legWidth + legOffset)) / 100
      const step = Math.max(0, -s * groove) ** 2
      const bend = 0.34 * emote * cos(beat) ** 2
      thigh.rotation.z = s * spread - 0.14 * groove + s * 0.22 * step
      thigh.rotation.x = -bend - 0.83 * step
      knee.rotation.x = 0.045 + 2 * bend + 1.06 * step
      thigh.position.y = 0.074 * step
      arm.position.y = 0.14 + 0.0014 * (torso - 100)
      arm.position.x =
        s * (0.34 + 0.0034 * armOffset + 0.0013 * (armWidth - 100))
      const lift = emote * (0.5 + 0.5 * s * sin(beat - 0.48))
      arm.rotation.z =
        s *
        ((armAngle * Math.PI) / 180 -
          0.432 +
          0.032 * shoulder +
          0.057 * s * sway +
          0.73 * lift)
      arm.rotation.x =
        -0.04 + 0.042 * sin(phase - 0.65) + 0.04 * s * sway - 0.51 * lift
      elbow.rotation.x = -0.14 - 0.04 * shoulder - 0.63 * lift
    }
  }
  return { ...hero, preview, parts }
}
