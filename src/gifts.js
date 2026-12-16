import * as T from 'three'
import { Sculpt, TAU, sin, cos, enamel, disk, tint } from './mesh.js'

export const delivery = { x: -0.89, z: -4.18, r: 1.34 }
export const spawnPoints = [
  [1.42, -1.58, 0],
  [-2.14, 0.98, 1],
  [1.45, 2.84, 2],
  [-3.79, -3.76, 3],
  [-1.51, 4.52, 0],
  [2.54, -4.94, 1],
  [5.17, -0.61, 2],
  [-7.46, -2.69, 0],
  [7.4, 4.8, 3],
  [-7.93, 3.22, 2],
]
const styles = [
  [0xfc3157, 0xffd526],
  [0x06d5b6, 0xffd523],
  [0x9f52ff, 0xff8bcc],
  [0xffae0a, 0xf6325d],
]
function box([paper, ribbon]) {
  const b = new Sculpt()
  function block(w, h, base, c, depth = w) {
    b.profile(
      [
        [base, w - 0.049, depth - 0.049],
        [base + 0.009, w - 0.02, depth - 0.02],
        [base + 0.043, w, depth],
        [base + h - 0.043, w, depth],
        [base + h - 0.012, w - 0.013, depth - 0.013],
        [base + h, w - 0.052, depth - 0.052],
      ],
      16,
      c,
      0.22,
    )
  }
  block(0.378, 0.479, 0.005, tint(paper, 0.89))
  block(0.416, 0.197, 0.45, paper)
  for (const sign of [-1, 1]) {
    for (const swap of [true, false]) {
      const path = [
        [0.38, 0.01],
        [0.384, 0.14],
        [0.384, 0.438],
        [0.411, 0.448],
        [0.419, 0.47],
        [0.419, 0.618],
        [0.403, 0.645],
        [0.38, 0.652],
        [0.02, 0.652],
      ].map(([v, y]) => (swap ? [0, y, v * sign, 0.078, 0.007] : [v * sign, y, 0, 0.078, 0.007]))
      b.sweep(path, 5, ribbon, swap ? [1, 0, 0] : [0, 0, 1], 0.3)
    }
    const loop = [
      [0.016, 0.704],
      [0.103, 0.813],
      [0.211, 0.87],
      [0.293, 0.857],
      [0.332, 0.795],
      [0.307, 0.735],
      [0.211, 0.709],
      [0.046, 0.701],
    ]
    b.sweep(
      loop.map(([x, y]) => [sign * x, y, -0.058 * sign, 0.066, 0.022]),
      7,
      ribbon,
      [0, 0, 1],
      0.4,
    )
    b.sweep(
      [
        [0, 0.696, 0, 0.064, 0.019],
        [0.09 * sign, 0.721, 0.131, 0.068, 0.017],
        [0.17 * sign, 0.681, 0.239, 0.078, 0.016],
        [0.186 * sign, 0.672, 0.31, 0.073, 0.012],
      ],
      6,
      ribbon,
    )
  }
  b.organic(0, 0.735, 0, 0.111, 0.094, 0.115, ribbon, 10, 6, 0.018)
  return b.geometry()
}
const models = styles.map(box)
export function packages(scene) {
  return spawnPoints.map(([x, z, id], i) => {
    const mesh = new T.Mesh(models[id], enamel)
    mesh.castShadow = mesh.receiveShadow = true
    const shadow = disk(scene, x, 0.012, z, 0.78, 0.68, 0.46)
    const aura = disk(scene, x, 0.014, z, 0.97, 0.97, 0.21, styles[id][0], true)
    scene.add(mesh)
    return { mesh, shadow, aura, x, z, id, phase: i * 2.4, state: 'free', timer: 0 }
  })
}
export function star(g, x, y, z, r, color, n = 5, inner = 0.54) {
  const sections = [
    [0.82, -0.11],
    [1, -0.036],
    [1, 0.026],
    [0.89, 0.1],
    [0.13, 0.22],
  ]
  return g.surface(5, n * 2, (j, a, i) => {
    const [k, h] = sections[j],
      d = (i % 2 ? inner : 1) * r * k
    return [x + d * sin(a), y + h * r, z - d * cos(a), tint(color, j === 2 ? 0.72 : 1.06)]
  })
}

export function pad(scene) {
  const { x, z, r } = delivery
  const marks = new Sculpt()
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32
    const cx = r * cos(a),
      cz = r * sin(a)
    const center = marks.point(cx, 0, cz, 0xffffff)
    for (let k = 0; k < 12; k++) {
      const b = (TAU * k) / 12
      const id = marks.point(cx + 0.066 * cos(b), 0, cz + 0.066 * sin(b), 0xffffff)
      marks.indices.push(center, k === 11 ? center + 1 : id + 1, id)
    }
  }
  const hoop = marks.mesh(new T.MeshBasicMaterial({ color: 0xffffff }), false)
  hoop.position.set(x, 0.016, z)
  scene.add(hoop)
  // The three parcels in the circle are stationary receiving slots.
  const pile = [
    [-0.43, -0.15, 0.68, 0.21],
    [0.27, -0.47, 0.86, -0.19],
    [0.24, 0.14, 0.55, 0.34],
  ].map(([dx, dz, size, angle], i) => {
    const m = new T.Mesh(models[[1, 0, 3][i]], enamel)
    m.position.set(x + dx, 0.005, z + dz)
    m.rotation.y = angle
    m.scale.setScalar(size)
    m.castShadow = m.receiveShadow = true
    disk(scene, x + dx, 0.01, z + dz, size * 0.84, size * 0.79, 0.42)
    scene.add(m)
    return { mesh: m, size, bounce: 1, initial: m.geometry }
  })
  let cursor = 0
  return {
    reset() {
      cursor = 0
      for (const slot of pile) {
        slot.mesh.geometry = slot.initial
        slot.bounce = 1
      }
    },
    reserve() {
      return pile[cursor++ % pile.length]
    },
    land(slot, id) {
      slot.mesh.geometry = models[id]
      slot.bounce = 0
    },
    update(t, dt) {
      hoop.rotation.y = 0.34 * t
      for (const slot of pile) {
        slot.bounce = Math.min(1, slot.bounce + dt * 2.83)
        const squash = 0.2 * sin(slot.bounce * TAU) * (1 - slot.bounce)
        slot.mesh.scale.set(
          slot.size * (1 + squash * 0.54),
          slot.size * (1 - squash),
          slot.size * (1 + squash * 0.54),
        )
      }
    },
  }
}
