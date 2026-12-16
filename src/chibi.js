import * as T from 'three'
import { paint, vec, sin, cos, smooth } from './mesh.js'
import { animateRig } from './hero.js'

// A single soft sleeve from socket to tip. Transport the cross section
// along the bend so the silhouette stays round when a joint flexes.
function sleeve(body, material, radius) {
  const rings = 24,
    sides = 16
  const geometry = new T.BufferGeometry()
  const pos = new T.BufferAttribute(
    new Float32Array((rings + 1) * sides * 3),
    3,
  )
  pos.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', pos)
  const triangles = []
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides)
      triangles.push(a, b, a + sides, b, b + sides, a + sides)
    }
  geometry.setIndex(triangles)
  const mesh = new T.Mesh(geometry, material)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  body.add(mesh)
  const a = vec(),
    b = vec(),
    c = vec(),
    tangent = vec(),
    center = vec(),
    u = vec(),
    v = vec(),
    p = vec()
  const curve = new T.QuadraticBezierCurve3(a, b, c)
  return (joint, hinge, tip, inverse, target) => {
    a.setFromMatrixPosition(joint.matrixWorld).applyMatrix4(inverse)
    b.setFromMatrixPosition(hinge.matrixWorld).applyMatrix4(inverse)
    if (target) c.copy(target)
    else c.setFromMatrixPosition(tip.matrixWorld).applyMatrix4(inverse)
    b.multiplyScalar(1.55).addScaledVector(a, -0.275).addScaledVector(c, -0.275)
    u.set(1, 0, 0)
    for (let i = 0; i <= rings; i++) {
      const t = T.MathUtils.clamp((i - 5) / (rings - 10), 0, 1)
      const cap =
        ((i < 5 ? i - 5 : i > rings - 5 ? i - rings + 5 : 0) * Math.PI) / 10
      curve.getPoint(t, center)
      tangent
        .subVectors(c, b)
        .multiplyScalar(t)
        .addScaledVector(b, 1 - t)
        .addScaledVector(a, t - 1)
        .normalize()
      if (Math.abs(u.dot(tangent)) > 0.98) u.set(0, 1, 0)
      v.crossVectors(tangent, u).normalize()
      u.crossVectors(v, tangent)
      const r = radius * (1 - 0.08 * t)
      center.addScaledVector(tangent, r * sin(cap))
      for (let j = 0; j < sides; j++) {
        const phi = (j * 2 * Math.PI) / sides
        p.copy(center)
          .addScaledVector(u, r * cos(phi) * cos(cap))
          .addScaledVector(v, r * sin(phi) * cos(cap))
        pos.setXYZ(i * sides + j, p.x, p.y, p.z)
      }
    }
    pos.needsUpdate = true
    geometry.computeVertexNormals()
  }
}

export function createChibi() {
  const body = new T.Group()
  const gold = paint({
    color: 0xffbc08,
    rim: 0.42,
    gloss: 0.17,
    fragment: `
 outgoingLight.g*=.78+.22*smoothstep(.24,1.,outgoingLight.r);
 outgoingLight+=vec3(.135,.022,.002)+edge*vec3(.13,.10,.01);`,
  })
  const dark = new T.MeshBasicMaterial({ color: 0x311a16 })
  function joint(parent, name, x, y, z = 0) {
    const node = new T.Bone()
    node.name = name
    parent.add(node)
    node.position.set(x, y, z)
    return node
  }
  function orb(parent, x, y, z, w, h, d, mat = gold) {
    const m = new T.Mesh(new T.SphereGeometry(1, 48, 32), mat)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  const hips = joint(body, 'Hips', 0, 0.68)
  const spine = joint(hips, 'Chest', 0, 0.24)
  const head = joint(spine, 'Head', 0, 0.419)
  orb(spine, 0, 0.023, 0, 0.236, 0.407, 0.202)
  head.scale.setScalar(1.105)
  orb(head, 0, 0.205, 0.012, 0.456, 0.421, 0.434)
  const sides = [-1, 1].map((s) => {
    const id = s < 0 ? '.R' : '.L'
    const eye = orb(head, s * 0.153, 0.158, 0.419, 0.037, 0.071, 0.023, dark)
    eye.rotation.y = s * 0.33
    const arm = joint(spine, 'UpperArm' + id, s * 0.219, 0.225)
    const elbow = joint(arm, 'Elbow' + id, s * 0.19, -0.213, -0.008)
    const end = joint(elbow, 'ArmTip' + id, s * 0.14, -0.228, 0.054)
    const thigh = joint(hips, 'Thigh' + id, s * 0.113, -0.016)
    const knee = joint(thigh, 'Knee' + id, 0, -0.278, 0.015)
    const foot = joint(knee, 'LegTip' + id, s * 0.063, -0.273, -0.021)
    return {
      s,
      arm,
      elbow,
      end,
      thigh,
      knee,
      foot,
      eye,
      armSkin: sleeve(body, gold, 0.099),
      legSkin: sleeve(body, gold, 0.124),
      plant: vec(),
    }
  })
  const base = animateRig({ body, hips, spine, head, sides })
  const inverse = new T.Matrix4()
  function skin(t, dancing) {
    body.updateMatrixWorld(true)
    inverse.copy(body.matrixWorld).invert()
    const blink = 1 - 0.93 * Math.pow(Math.max(0, cos(1.71 * t + 0.7)), 180)
    for (const part of sides) {
      const {
        arm,
        elbow,
        end,
        thigh,
        knee,
        foot,
        eye,
        armSkin,
        legSkin,
        plant,
      } = part
      eye.scale.y = 0.071 * blink
      armSkin(arm, elbow, end, inverse)
      legSkin(thigh, knee, foot, inverse, dancing ? plant : null)
    }
  }
  function animate(t, ...args) {
    const pose = base.animate(t, ...args)
    skin(t, false)
    return pose
  }
  // Eight bars at 108 BPM. Alternate a two-step, a shoulder groove,
  // and a high reach. Each planted leg stays anchored in model space.
  function dance(t, dt, look) {
    const count = t * 1.8,
      bar = count % 32,
      phase = count * Math.PI
    const sway = sin(phase),
      hit = 0.5 + 0.5 * cos(phase * 2 - 0.42)
    const phrase = (a, b) => smooth(a, a + 1, bar) * (1 - smooth(b - 1, b, bar))
    const reach = phrase(4, 12) + phrase(20, 26),
      shuffle = phrase(12, 20)
    const rest = phrase(26, 32)
    const energy = 1 - 0.68 * rest
    base.animate(t, dt, 0, false, 0, 0, 0, 0)
    hips.position.set(
      0.102 * sway * energy,
      0.685 - 0.078 * hit * energy,
      0.018 * sin(phase * 2),
    )
    hips.rotation.set(0, 0.15 * cos(phase) * energy, -0.058 * sway * energy)
    spine.rotation.set(
      0.045 + 0.085 * hit * energy,
      -0.34 * cos(phase - 0.38) * energy,
      0.19 * sin(phase - 0.35) * energy,
    )
    head.rotation.set(
      -0.102 + 0.09 * cos(phase * 2 - 1.16) * energy,
      0.16 * cos(phase - 0.8) + 0.21 * sin(phase * 0.25) + look,
      -0.17 * sin(phase - 0.92) * energy,
    )
    for (const { s, arm, elbow, thigh, knee, plant } of sides) {
      const up = Math.max(0, -s * sway) ** 2 * energy
      const accent = reach * up
      const wave = s * sin(phase - 0.42)
      arm.rotation.set(
        -0.22 + 0.47 * wave * energy - 0.35 * shuffle,
        -s * (0.1 + accent * 0.35),
        s * (-0.36 + 0.24 * wave * energy + 1.45 * accent + 0.35 * shuffle),
      )
      elbow.rotation.set(
        -0.48 - 0.45 * (1 - wave) * energy + 0.38 * accent,
        0,
        s * (0.08 + 0.32 * accent),
      )
      thigh.rotation.set(-0.21 * hit - 0.55 * up, 0, s * 0.06)
      knee.rotation.x = 0.44 * hit + 0.78 * up
      plant.set(
        s * (0.196 + 0.086 * up),
        0.114 + up * (0.115 + 0.085 * shuffle),
        0.04 + 0.16 * up - 0.085 * shuffle,
      )
    }
    skin(t, true)
  }
  return { body, animate, dance }
}
