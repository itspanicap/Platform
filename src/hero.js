import * as T from 'three'
import { paint, sin, cos, smooth } from './mesh.js'
import { santaHat } from './hat.js'

export function createRig(bytes, neighbor = false) {
  const count = new Uint16Array(bytes, 0, 1)[0]
  const pos = Float32Array.from(
    new Int16Array(bytes, 2, 3 * count),
    (i) => i / 12000,
  )
  // Tuck the hidden crown under the fixed cuff. This preserves the closed
  // surface and keeps the head inside the hat through every cloth pose.
  for (let j = 0; j < pos.length; j += 3) {
    const h = pos[j + 1]
    if (h <= 1.811) continue
    const f = smooth(1.811, 2.13, h)
    pos[j] *= 1 - 0.29 * f
    pos[j + 2] = 0.014 + (pos[j + 2] - 0.014) * (1 - 0.29 * f)
    pos[j + 1] = 1.811 + 0.129 * Math.tanh((h - 1.811) / 0.129)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes, 2 + count * 6), 1))
  geo.computeVertexNormals()
  const colors = []
  const body = new T.SkinnedMesh(
    geo,
    neighbor
      ? paint({ rim: 0.4, gloss: 0.18 })
      : paint({
          color: 0xffbe09,
          rim: 0.48,
          gloss: 0.23,
          fragment: `
    outgoingLight.g*=.75+.25*smoothstep(.25,1.,outgoingLight.r);
    outgoingLight+=vec3(.15,.026,.003)+edge*vec3(.14,.11,.014);
  `,
        }),
  )
  body.castShadow = body.receiveShadow = true
  body.frustumCulled = false
  const bones = []
  function joint(name, parent, x, y, z) {
    const b = new T.Bone()
    b.name = name
    b.position.set(x, y, z)
    parent.add(b)
    bones.push(b)
    return b
  }
  const hips = joint('Hips', body, 0, 0.68, 0)
  const spine = joint('Chest', hips, 0, 0.27, 0)
  const head = joint('Head', spine, 0, 0.446, 0)
  const sides = [-1, 1].map((s) => {
    const suffix = s < 0 ? '.R' : '.L'
    const arm = joint('UpperArm' + suffix, spine, s * 0.291, 0.217, 0)
    const elbow = joint('Elbow' + suffix, arm, s * 0.244, -0.196, -0.018)
    const thigh = joint('Thigh' + suffix, hips, s * 0.158, -0.016, 0)
    const knee = joint('Knee' + suffix, thigh, 0, -0.295, 0.026)
    const foot = joint('Foot' + suffix, knee, s * 0.014, -0.219, -0.035)
    return { s, arm, elbow, thigh, knee, foot }
  })
  const ids = [],
    weights = []
  for (let i = 0; i < pos.length; i += 3) {
    const x = Math.abs(pos[i]),
      y = pos[i + 1],
      base = pos[i] < 0 ? 3 : 8
    // Lock the ribs to the chest and start the blend only inside the socket.
    // The inside elbow and forearm are separated from the trunk in the bind pose.
    const arm =
      y < 0.5 ? 0 : smooth(0.306, 0.403, x) * (1 - smooth(1.247, 1.309, y))
    if (neighbor) {
      const c = new T.Color(arm > 0.5 && y < 0.882 ? 0xff4028 : 0x14cde4)
      colors.push(c.r, c.g, c.b)
    }
    const lower = 1 - smooth(0.58, 0.807, y)
    const neck = smooth(1.204, 1.37, y)
    const upper = smooth(0.72, 1.1, y)
    const elbow =
        1 -
        smooth(0.878, 0.951, y) *
          (1 - smooth(-0.096, 0.095, (x - 0.535) * 0.63 - (y - 0.971) * 0.78)),
      knee = 1 - smooth(0.26, 0.48, y),
      foot = 1 - smooth(0.103, 0.236, y)
    const torso = (1 - arm) * (1 - lower)
    const all = [
      [0, torso * (1 - upper)],
      [1, torso * upper * (1 - neck)],
      [2, torso * neck],
      [base, arm * (1 - elbow)],
      [base + 1, arm * elbow],
      [base + 2, lower * (1 - arm) * (1 - knee)],
      [base + 3, lower * (1 - arm) * knee * (1 - foot)],
      [base + 4, lower * (1 - arm) * knee * foot],
    ].sort((a, b) => b[1] - a[1])
    for (const [id, w] of all.slice(0, 4)) {
      ids.push(id)
      weights.push(w)
    }
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  if (neighbor)
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  body.normalizeSkinWeights()
  body.bind(new T.Skeleton(bones))
  return { body, hips, spine, head, sides }
}

export function createHero(bytes) {
  return animateRig(createRig(bytes))
}

export function animateRig({ body, hips, spine, head, sides }) {
  const flexHat = santaHat(head)
  const standingHeight = hips.position.y
  const swimArm = new T.Quaternion(),
    swimElbow = new T.Quaternion(),
    invSpine = new T.Quaternion()
  const bind = new T.Vector3(),
    direction = new T.Vector3()
  let stroke = 0
  const { damp } = T.MathUtils
  let step = 0,
    carry,
    turn = 0,
    pace = 0,
    previousSpeed = 0,
    kick = 0
  function animate(t, dt, speed, loaded, swim, yawVelocity, dx, dz, flight) {
    const ground = flight?.ground ?? (flight?.height ? 0 : 1)
    const acceleration = (speed - previousSpeed) / Math.max(0.001, dt)
    previousSpeed = speed
    kick = damp(kick, T.MathUtils.clamp(acceleration * 0.14, -1, 1), 15, dt)
    pace = damp(pace, speed, 23, dt)
    turn = damp(turn, T.MathUtils.clamp(yawVelocity * 0.074, -1, 1), 12, dt)
    carry = damp(carry ?? +loaded, +loaded, 17, dt)
    const run = pace * (1 - swim) * ground
    const drive = kick * ground
    if (!flight?.height)
      step += ground * dt * (6.5 * Math.sqrt(pace) + 7.25 * pace) * (1 - swim)
    stroke += dt * (2.8 + 3.82 * pace) * swim
    const push = sin(stroke),
      reach = cos(stroke)
    const swimming = swim * (0.34 + 0.66 * pace) * (1 - 0.74 * carry)
    const lean = swimming * (0.83 + 0.064 * reach)
    const idle = (1 - pace) * (1 - swim) * ground
    const breath = sin(t * 1.92),
      wave = sin(step),
      bounce = -cos(step * 2 - 0.31)
    const free = 1 - carry
    // At mid-stance the supporting knee compresses. At toe-off the hips lift.
    const lift =
      (0.061 * bounce + 0.012) * run -
      0.036 * Math.abs(drive) +
      swim * (0.037 * push + 0.017 * sin(t * 2.6))
    hips.position.set(-0.046 * run * cos(step), standingHeight + lift, 0)
    hips.rotation.set(
      0.023 * run * bounce + 0.72 * lean,
      -0.154 * wave * run * (0.4 + 0.6 * free),
      0.055 * run * cos(step) - 0.095 * turn,
    )
    spine.scale.set(
      1 + 0.015 * idle * breath,
      1 + 0.016 * idle * breath,
      1 + 0.023 * idle * breath,
    )
    spine.rotation.set(
      0.022 +
        0.216 * run -
        0.129 * carry +
        0.28 * lean +
        0.079 * swim +
        0.123 * drive +
        0.032 * run * bounce,
      0.36 * sin(step - 0.21) * run * (0.21 + 0.79 * free) +
        0.011 * idle * breath,
      -0.105 * cos(step - 0.3) * run - 0.164 * turn + 0.006 * idle * breath,
    )
    head.rotation.set(
      -0.076 -
        0.14 * run -
        (lean + 0.11 * swim) -
        0.09 * drive +
        0.045 * run * sin(2 * step - 0.92) +
        0.009 * idle * sin(t * 1.92 + 0.6),
      0.019 * sin(t * 0.94) * idle - 0.177 * wave * run * free + 0.24 * turn,
      0.004 * idle * breath + 0.064 * run * cos(step - 0.44) + 0.112 * turn,
    )
    if (swim > 0)
      invSpine.copy(hips.quaternion).multiply(spine.quaternion).invert()
    flexHat(dt, t, step, run, turn, drive, dx, dz)
    for (const { s, arm, elbow, thigh, knee, foot } of sides) {
      const stride = wave * s * run
      const swing = Math.max(0, s * cos(step - 0.08)) * run
      const bend = Math.max(0, s * cos(step + 0.36)) * run
      const plant = Math.max(0, -s * cos(step)) * run
      thigh.rotation.x =
        -0.82 * stride -
        0.65 * swing -
        0.168 * plant +
        swim * (0.19 + s * 0.32 * sin(stroke * 2))
      knee.rotation.x =
        0.045 +
        1.34 * bend +
        0.31 * plant +
        swim * (0.35 + 0.29 * s * cos(stroke * 2))
      foot.rotation.x =
        -0.04 - 0.37 * bend + 0.42 * stride - 0.17 * plant + 0.29 * swim
      const pump = s * sin(step - 0.18) * run
      arm.rotation.set(
        (0.88 * pump - 0.048 + 0.21 * run + 0.011 * idle * breath) * free -
          1.053 * carry -
          0.25 * swim,
        -s * (carry * 0.16 + run * free * 0.14),
        s * (-0.43 + 0.008 * idle * breath + 0.084 * run * free - 0.12 * carry),
      )
      elbow.rotation.y = elbow.rotation.z = 0
      elbow.rotation.x =
        -0.12 - (0.57 * run + 0.275 * Math.max(0, -pump)) * free - 0.6 * carry
      // Breaststroke: reach straight ahead, sweep out and back, fold the
      // elbows inward for recovery. A loaded swimmer holds the parcels high.
      if (swim > 0) {
        // Work in the swimmer's heading frame so body pitch doesn't drive
        // the wrists under the surface at the start of the pull.
        const spread = 0.5 + 0.5 * push
        const recover = Math.max(0, -push)
        const depth = 0.11 + 0.28 * recover + 0.08 * (1 - reach)
        direction
          .set(
            s * (0.38 + 0.52 * spread - 0.27 * reach),
            -depth,
            0.19 + 0.78 * reach,
          )
          .normalize()
          .applyQuaternion(invSpine)
        swimArm.setFromUnitVectors(
          bind.copy(elbow.position).normalize(),
          direction,
        )
        direction
          .set(
            s * (0.71 * push - 0.13),
            -0.08 + 0.19 * recover,
            0.82 + 0.11 * reach,
          )
          .normalize()
          .applyQuaternion(invSpine)
        direction.applyQuaternion(swimElbow.copy(swimArm).invert())
        swimElbow.setFromUnitVectors(
          bind.set(0.147 * s, -0.232, 0.088).normalize(),
          direction,
        )
        arm.quaternion.slerp(swimArm, swim * free)
        elbow.quaternion.slerp(swimElbow, swim * free)
      }
    }
    return {
      free,
      wave: wave * run,
      lift,
      step,
      turn,
      stroke,
      reach: swim * (0.23 + 0.14 * pace),
    }
  }
  return { body, animate }
}
