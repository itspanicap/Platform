import { faceMaterial } from './face.js'
import * as T from 'three'
import { createOutfit } from './outfit.js'
import { animateRig } from './hero.js'
import { Sculpt, paint, snow, signed, smooth, sin, cos } from './mesh.js'

// Each outline describes height, half-width and depth. Curved transitions
// between sections give the vinyl pieces broad faces and soft bevels.
function shell(outline, power, shade) {
  const path = new T.CatmullRomCurve3(
    outline.map(([y, x, z = x]) => new T.Vector3(x, y, z)),
  )
  const rows = path.getPoints(outline === face ? 32 : 20)
  const tone = new T.Color()
  return new Sculpt()
    .surface(rows.length, outline === face ? 40 : 24, (j, a) => {
      const { x, y, z } = rows[j]
      return [
        x * signed(cos(a), power),
        y,
        z * signed(sin(a), power),
        tone.setScalar(shade(y)),
      ]
    })
    .geometry()
}

const face = [
  [-0.158, 0.018, 0.016],
  [-0.14, 0.16, 0.146],
  [-0.102, 0.274, 0.248],
  [-0.036, 0.368, 0.34],
  [0.059, 0.434, 0.401],
  [0.177, 0.463, 0.428],
  [0.274, 0.456, 0.424],
  [0.364, 0.426, 0.397],
  [0.446, 0.368, 0.344],
  [0.509, 0.282, 0.264],
  [0.55, 0.18, 0.168],
  [0.57, 0.083, 0.077],
  [0.575, 0.012, 0.011],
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

// Put exposed skin first, including the cap at the wrist or foot. Dressing
// can then skip triangles inside the clothes with just a draw range change.
function splitSkin(geometry, cutoff) {
  const indices = geometry.index.array
  const p = geometry.attributes.position
  const covered = []
  let end = 0
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    if (Math.min(p.getY(a), p.getY(b), p.getY(c)) >= cutoff) {
      covered.push(a, b, c)
    } else {
      indices[end++] = a
      indices[end++] = b
      indices[end++] = c
    }
  }
  indices.set(covered, end)
  geometry.userData.exposed = end
}

// A limb is a detachable mesh with a two-bone bend. Its local rest axis
// runs downwards, with a slight outward angle for the shoulders.
function bend(geometry, hinge, angle) {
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
}

function limb(parent, hinge, name, geometry, material, angle) {
  splitSkin(geometry, name.startsWith('Arm') ? -0.17 : -0.36)
  bend(geometry, hinge, angle)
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
  const vinyl = {
    rim: 0,
    gloss: 0,
    fragment: `
      outgoingLight += diffuseColor.rgb * vec3(.12, .10, .14);
      // Fade white reflections with the base colour in linear space.
      float vinylLight = smoothstep(.005,.36,dot(diffuse,vec3(.25,.6,.15)));
      outgoingLight += mix(.095,1.,vinylLight) * (
          .32*edge*(diffuseColor.rgb+.28)*vec3(1.,.86,.69)
          + edge*edge * vec3(.33, .41, .58));
      outgoingLight += mix(.25,1.,vinylLight) * (
          .19*shine*vec3(1.,.95,.8) + .25*shine*shine*shine*vec3(1.,.97,.89));
      ${snow()}
    `,
  }
  const material = paint(vinyl)
  material.color.set(0xffbe09)
  const body = new T.Group()
  body.name = 'Rick'
  const hips = joint(body, 'Hips', 0, 0.5495)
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
  solid(head, 'HeadShell', face, 0.93, (y) => 1 - 0.08 * smooth(0.32, 0.56, y))
  parts.HeadShell.material = faceMaterial(vinyl)
  parts.HeadShell.material.color = material.color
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
    return {
      s,
      arm,
      elbow,
      thigh,
      knee,
      foot,
      armMesh: parts['Arm' + id],
      legMesh: parts['Leg' + id],
    }
  })
  return { body, hips, spine, head, sides, parts }
}
export function createChibi() {
  const { body, hips, spine, head, sides, parts } = createChibiRig()
  const hero = animateRig({ body, hips, spine, head, sides })

  const { dress, move } = createOutfit({ spine, head, sides, parts, bend })
  const spread = (4 * Math.PI) / 180
  const armSpread = (6 * Math.PI) / 180
  for (const { s, arm, thigh } of sides) {
    arm.position.x = s * 0.34 * 0.91
    thigh.position.x = s * 0.176 * 0.85
  }
  function animate(...args) {
    const pose = hero.animate(...args)
    const flight = args[8]
    // Tuck the leading knee on ascent, open out on the way down.
    // Keep loaded arms stable so the parcel stack follows the hands.
    if (flight && (flight.height || flight.compression || flight.reach)) {
      const air = flight.air ?? smooth(0, 0.46, flight.height)
      const fall = flight.fall ?? 1 - smooth(-4, 2, flight.velocity)
      const reach = flight.reach ?? air
      const spreadArms = reach * pose.free
      const squash = flight.compression
      const sink = 0.058 * squash
      hips.position.y -= sink
      pose.lift -= sink
      spine.rotation.x += reach * (fall * 0.19 - 0.095) + 0.085 * squash
      head.rotation.x += reach * (fall * 0.21 - 0.14)
      for (const { s, arm, elbow, thigh, knee, foot } of sides) {
        const lead = s === 1 ? 1 : 0
        const tuck = (0.26 + 0.76 * lead) * (1 - 0.76 * fall)
        thigh.rotation.x +=
          (0.08 - tuck - thigh.rotation.x) * air - 0.41 * squash
        knee.rotation.x +=
          (1.03 + 0.25 * lead - 0.68 * fall - knee.rotation.x) * air +
          0.82 * squash
        foot.rotation.x += 0.19 * air - 0.41 * squash
        if (spreadArms) {
          arm.rotation.z += s * (0.73 + 0.42 * fall) * spreadArms
          arm.rotation.x +=
            (-0.27 + s * 0.49 * (1 - fall) - arm.rotation.x) * spreadArms
          elbow.rotation.x -= 0.39 * spreadArms * (1 - fall)
        }
      }
    }
    for (const { s, arm, thigh } of sides) {
      arm.rotation.z += s * armSpread
      thigh.rotation.z = s * spread
    }
    parts.HeadShell.material.userData.look(args[0], pose.turn)
    move(args[0], args[1], args[2], pose.turn, 0)
    return pose
  }
  // The rib cage leads
  // the inhale; shoulders, head and sleeves follow on slightly later beats.
  function preview(t, dt, look = 0, quiet = false, turn = 0) {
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
    parts.HeadShell.material.userData.look(
      t,
      look * 2,
      emote * smooth(0.25, 0.9, cos(beat)),
      quiet,
    )
    move(t, dt, 0, turn + look * 0.3, emote, quiet)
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
    hips.position.x = 0.076 * groove
    hips.position.y =
      0.5495 - 0.37 * (1 - cos(spread)) - 0.019 * emote * (1 + cos(2 * beat))
    for (const { s, arm, elbow, thigh, knee } of sides) {
      const step = Math.max(0, -s * groove) ** 2
      const bend = 0.34 * emote * cos(beat) ** 2
      thigh.rotation.z = s * spread - 0.14 * groove + s * 0.22 * step
      thigh.rotation.x = -bend - 0.83 * step
      knee.rotation.x = 0.045 + 2 * bend + 1.06 * step
      thigh.position.y = 0.074 * step
      const lift = emote * (0.5 + 0.5 * s * sin(beat - 0.48))
      arm.rotation.z =
        s *
        (armSpread - 0.432 + 0.032 * shoulder + 0.057 * s * sway + 0.73 * lift)
      arm.rotation.x =
        -0.04 + 0.042 * sin(phase - 0.65) + 0.04 * s * sway - 0.51 * lift
      elbow.rotation.x = -0.14 - 0.04 * shoulder - 0.63 * lift
    }
  }
  return { body, animate, preview, parts, dress }
}
