import { createRig, animateRig } from './hero.js'
import { smooth, sin, cos } from './mesh.js'

// Preserve the original closed surface and weights. Adjust the rest shape
// before posing, blending each change out before it reaches the next joint.
function tailor(geometry) {
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const side = Math.sign(x),
      width = Math.abs(x)
    const trunk =
      smooth(0.36, 0.78, y) *
      (1 - smooth(1.09, 1.32, y)) *
      (1 - smooth(0.28, 0.46, width))
    const ankle = 1 - smooth(0.12, 0.31, y)
    const hand = smooth(0.48, 0.62, width) * (1 - smooth(0.75, 0.93, y))
    p.setXYZ(
      i,
      x * (1 - 0.135 * trunk) -
        ankle * (x - 0.17 * side) * 0.16 -
        hand * (x - 0.68 * side) * 0.23,
      y + hand * (0.025 * (0.72 - y) - 0.018),
      z * (1 - 0.16 * trunk) -
        ankle * (z * 0.43 + 0.034) -
        hand * (z - 0.066) * 0.31,
    )
  }
  // Relax the old boot and mitten ridges across their incident triangles.
  // No seams, extra limb meshes or changes to the bind weights.
  const triangles = geometry.index.array
  const neighbors = Array.from({ length: p.count }, () => [])
  for (let j = 0; j < triangles.length; j += 3) {
    const a = triangles[j],
      b = triangles[j + 1],
      c = triangles[j + 2]
    neighbors[a].push(b)
    neighbors[b].push(c)
    neighbors[c].push(a)
  }
  const tip = []
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      x = Math.abs(p.getX(i))
    const weight =
      0.48 * (1 - smooth(0.18, 0.38, y)) +
      0.33 * smooth(0.48, 0.64, x) * (1 - smooth(0.77, 0.97, y))
    if (weight > 0) tip.push({ i, weight })
  }
  const prev = p.array.slice()
  for (let pass = 0; pass < 9; pass++) {
    prev.set(p.array)
    for (const { i, weight } of tip) {
      const ring = neighbors[i]
      for (let k = 0; k < 3; k++) {
        let sum = 0
        for (const j of ring) sum += prev[3 * j + k]
        p.array[3 * i + k] += weight * (sum / ring.length - prev[3 * i + k])
      }
    }
  }
  let floor = Infinity
  for (const { i } of tip) floor = Math.min(floor, p.getY(i))
  for (const { i } of tip)
    p.setY(i, p.getY(i) - floor * (1 - smooth(0, 0.32, p.getY(i))))
  geometry.computeVertexNormals()
}

export function createChibi(bytes) {
  const rig = createRig(bytes)
  const { body, spine, head, sides } = rig
  tailor(body.geometry)
  head.scale.setScalar(1.07)
  const hero = animateRig(rig)

  // Keep the lower body in the grounded rest pose. The rib cage leads
  // the inhale; shoulders, head and sleeves follow on slightly later beats.
  function preview(t, dt, look = 0, quiet = false) {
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
    spine.position.y = 0.27 + 0.011 * shoulder - 0.009 * emote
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
    for (const { s, arm, elbow } of sides) {
      const lift = emote * (0.5 + 0.5 * s * sin(beat - 0.48))
      arm.rotation.z =
        s * (-0.432 + 0.032 * shoulder + 0.057 * s * sway + 0.73 * lift)
      arm.rotation.x =
        -0.04 + 0.042 * sin(phase - 0.65) + 0.04 * s * sway - 0.51 * lift
      elbow.rotation.x = -0.14 - 0.04 * shoulder - 0.63 * lift
    }
  }
  return { ...hero, preview }
}
