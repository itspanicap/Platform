import * as T from 'three'
import { Sculpt, paint, cos, sin, tint, vec } from './mesh.js'

// Procedural fleecy wool and knitted yarn in rest space, so the pattern
// follows the skinning. Suppress fine stitches at phone viewing distances.
const fleece = paint({
  rim: 0.32,
  gloss: 0.022,
  fragment: `
  float wool = smoothstep(.49,.65,min(diffuseColor.g,diffuseColor.b));
  float light = .215 + .84*dot(outgoingLight,vec3(.33,.34,.33));
  outgoingLight = mix(outgoingLight,light*vec3(1.065,1.,.932),wool);
  float grain=sin(pos.x*184.+pos.z*127.)*cos(pos.y*223.-pos.z*152.);
  outgoingLight*=1.+.052*grain*(1.-smoothstep(.005,.025,length(fwidth(pos))));
`,
})
const knit = paint({
  rim: 0.2,
  gloss: 0.045,
  fragment: `
  float a=atan(pos.z,pos.x);
  vec2 stitch=vec2(a*6.366,pos.y*31.);
  float detail=1.-smoothstep(.28,.8,length(fwidth(stitch)));
  float line=fract(stitch.y+.83*abs(fract(stitch.x)-.5));
  outgoingLight*=1.+detail*(.14*cos(line*6.283)-.06);
`,
})

function trim(head) {
  const g = new Sculpt(),
    snow = 0xf2f8ff
  const rows = [
    [0.086, 0.373],
    [0.097, 0.433],
    [0.119, 0.471],
    [0.158, 0.491],
    [0.212, 0.504],
    [0.26, 0.492],
    [0.306, 0.464],
    [0.324, 0.434],
    [0.32, 0.353],
  ]
  g.surface(rows.length, 112, (j, a) => {
    const f = j / (rows.length - 1)
    const [y, r] = rows[j]
    const phase = 15 * a + 0.59 * sin(3 * a) + 0.33 * cos(7 * a)
    const nap = cos(phase + 0.43 * sin(4 * a) + 0.7 * f)
    const tufts = 0.013 * sin(4 * a + 0.6) + 0.014 * cos(7 * a - 0.2) + 0.008 * sin(9 * a)
    const dr = r + 0.016 * nap + 0.007 * cos(2 * phase) + 0.012 * sin(3 * a + f)
    const wave = 0.013 * sin(2 * a) + tufts + (2 * f - 1) * (0.015 * nap + 0.006 * cos(22 * a))
    const shade = 0.82 + 0.125 * nap + 0.105 * f + 0.06 * sin(3 * a)
    return [dr * cos(a), y + wave, 0.958 * dr * sin(a), tint(snow, shade)]
  })
  g.leaf(-0.18, 0.195, 0.439, 2.94, 0.196, 0.114, 0.066, 0x008c53)
  g.leaf(-0.18, 0.205, 0.438, 2.03, 0.143, 0.17, 0.061, 0x39bd52)
  for (const [x, y, z] of [
    [-0.207, 0.193, 0.457],
    [-0.133, 0.207, 0.475],
    [-0.181, 0.258, 0.465],
  ]) {
    g.organic(x, y, z, 0.05, 0.05, 0.05, 0xff2941, 8, 6, 0.02)
  }
  const brim = g.mesh(fleece)
  brim.name = 'SantaHat'
  brim.position.set(0, 0.281, 0.014)
  brim.rotation.z = -0.057
  head.add(brim)
  return brim
}

export function santaHat(head) {
  const brim = trim(head)
  const red = 0xf71d37
  const path = [
    [0, 0.17, 0, 0.426, 0.426, 0xb81232],
    [0, 0.277, 0, 0.443, 0.443, 0xd91432],
    [0, 0.342, 0, 0.407, 0.407, red],
    [0, 0.426, 0, 0.368, 0.368, red],
    [0.023, 0.526, 0, 0.31, 0.31, red],
    [0.094, 0.624, 0, 0.245, 0.249, red],
    [0.217, 0.69, 0, 0.192, 0.191, red],
    [0.364, 0.676, 0, 0.153, 0.152, red],
    [0.489, 0.596, 0, 0.116, 0.12, 0xeb152d],
    [0.561, 0.469, 0, 0.079, 0.082, 0xd1112a],
    [0.578, 0.37, 0, 0.038, 0.04, 0xc31730],
  ]
  const n = 32
  const geometry = new Sculpt().sweep(path, n, red, [0, 0, 1]).geometry()
  const ids = [],
    weights = []
  const links = [0, 0, 0, 0.14, 0.65, 1.15, 1.67, 2.2, 2.76, 3.45, 4]
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    const link = links[Math.floor(i / n)]
    const k = Math.floor(link),
      f = link - k
    ids.push(k, Math.min(k + 1, 4), 0, 0)
    weights.push(1 - f, f, 0, 0)
  }
  geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  const hat = new T.SkinnedMesh(geometry, knit)
  hat.name = 'Stocking'
  hat.castShadow = hat.receiveShadow = true
  hat.frustumCulled = false
  const chain = []
  for (const [x, y, z] of [
    [0, 0, 0],
    [0, 0.36, 0],
    [0.114, 0.26, 0],
    [0.251, 0.045, 0],
    [0.193, -0.205, 0],
  ]) {
    const b = new T.Bone()
    b.name = 'Cap' + chain.length
    b.position.set(x, y, z)
    const parent = chain.at(-1) ?? hat
    parent.add(b)
    chain.push(b)
  }
  hat.bind(new T.Skeleton(chain))
  // The red stocking spins on its circular seat. The white trim stays put.
  brim.add(hat)
  const pom = new Sculpt()
  pom.surface(12, 21, (j, a) => {
    const lat = (j / 11 - 0.5) * 3.05
    const r =
      0.156 + 0.008 * cos(7 * a + lat * 2) + 0.009 * sin(4 * lat + 3 * a) + 0.006 * cos(13 * a - 7 * lat)
    return [
      0.024 + r * cos(a) * cos(lat),
      -0.13 + r * sin(lat),
      r * sin(a) * cos(lat),
      tint(0xf2f8ff, 0.92 + 0.11 * cos(a * 7 + lat)),
    ]
  })
  const ball = pom.mesh(fleece)
  ball.name = 'Pom'
  chain[4].add(ball)
  const pitch = new Float32Array(5),
    vel = new Float32Array(5)
  const direction = vec(),
    rotation = new T.Quaternion()
  let aim = 0,
    swivel = 0,
    inertia = 0
  return (dt, t, phase, run, turn, kick, dx, dz) => {
    if (!brim.visible) return
    // Convert the actual travel direction to head space, including body lean,
    // head turns, sliding along obstacles and the lag while changing direction.
    const speed = Math.hypot(dx, dz)

    brim.getWorldQuaternion(rotation)
    direction.set(-dx, 0, -dz).applyQuaternion(rotation.invert())
    const angle = Math.atan2(-direction.z, direction.x)
    // Hold the last heading after stopping. Ignore tiny residual velocities.
    if (speed > 0.39) aim = angle
    for (let remaining = dt; remaining > 0; remaining -= 1 / 120) {
      const h = Math.min(1 / 120, remaining)
      const delta = aim - swivel
      inertia += h * (Math.atan2(sin(delta), cos(delta)) * 184 - inertia * 21)
      swivel += inertia * h
      for (let i = 1; i <= 4; i++) {
        const delay = phase - 0.47 * i
        const target = 0.012 * sin(t * 2.4 - i * 0.63) + run * (0.081 + 0.124 * sin(delay * 2)) + 0.162 * kick
        vel[i] += h * ((target - pitch[i]) * (890 - 109 * i) - vel[i] * 25)
        pitch[i] += vel[i] * h
      }
    }
    hat.rotation.y = swivel
    for (let i = 1; i <= 4; i++) {
      const delay = phase - 0.47 * i
      chain[i].rotation.set(
        0.009 * sin(t * 2.4 - 0.6 * i) + 0.066 * run * sin(delay) + 0.053 * turn,
        0.104 * run * sin(delay) - 0.021 * inertia,
        pitch[i] + 0.043 * run * sin(delay) - 0.028 * turn,
      )
    }
  }
}
