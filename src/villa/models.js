import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { surface } from '../collection/finish.js'
import { batch } from '../collection/pack.js'

export const navy = 0x293153,
  white = 0xfff9ec,
  oak = 0xd49361,
  aqua = 0x44e6e5,
  pink = 0xff5d81,
  gold = 0xffb526
const finishes = new Map(),
  palette = new Map()
const ball = new T.SphereGeometry(1, 20, 14)
const smallOval = new T.SphereGeometry(1, 12, 8)
export function group(parent, x = 0, z = 0, yaw = 0) {
  const g = new T.Group()
  if (parent) parent.add(g)
  g.position.set(x, 0, z)
  g.rotation.y = yaw
  return g
}
export function bake(g) {
  g.updateMatrixWorld(true)
  batch(g, new Set(), null, palette)
  return g
}
function part(g, geo, c, x, y, z) {
  if (!finishes.has(c)) finishes.set(c, surface({ color: c }))
  const m = new T.Mesh(geo, finishes.get(c))
  g.add(m)
  m.position.set(x, y, z)
  return m
}
export function box(g, c, x, y, z, w, h, d, r = 0) {
  return part(
    g,
    r ? new RoundedBoxGeometry(w, h, d, r < 0.05 ? 1 : 2, r) : new T.BoxGeometry(w, h, d),
    c,
    x,
    y,
    z,
  )
}
export function oval(g, c, x, y, z, w, h = w, d = w) {
  const m = part(g, Math.max(w, d) < 0.25 ? smallOval : ball, c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function tube(g, c, x, y, z, r, h, bottom = r) {
  const maxR = Math.max(r, bottom)
  const segs = maxR < 0.1 ? 10 : maxR < 0.35 ? 14 : 20
  return part(g, new T.CylinderGeometry(r, bottom, h, segs), c, x, y, z)
}

export function disguise(kind) {
  const g = group()
  switch (kind) {
    case 'alien':
      oval(g, 0x26b995, 0, 0.35, 0, 0.4, 0.33, 0.35)
      oval(g, 0x88fa64, 0, 0.89, 0, 0.61, 0.54, 0.52)
      for (const s of [-1, 1]) {
        oval(g, navy, s * 0.25, 0.96, 0.44, 0.115, 0.178, 0.065).rotation.z = -s * 0.4
        oval(g, white, s * 0.25, 1.03, 0.496, 0.042)
        oval(g, 0x34bf93, s * 0.3, 0.15, 0.12, 0.18, 0.14, 0.24)
        tube(g, 0x34bf93, s * 0.28, 1.44, 0, 0.04, 0.4).rotation.z = -s * 0.48
        oval(g, gold, s * 0.38, 1.62, 0, 0.082)
      }
      break
    case 'hydro':
      tube(g, white, 0, 0.31, 0, 0.53, 0.6, 0.35)
      tube(g, navy, 0, 0.62, 0, 0.48, 0.09)
      for (let i = 0; i < 7; i++) {
        const a = group(g, 0, 0, i * 2.4)
        oval(a, i % 2 ? 0x23cfa1 : 0x80ed7b, 0, 0.94, 0.24, 0.135, 0.48, 0.12).rotation.x = 0.57
      }
      oval(g, pink, 0, 1.35, 0, 0.23, 0.32, 0.23)
      break
    case 'flux':
      box(g, navy, 0, 0.5, 0, 1.05, 1, 1.05, 0.15)
      for (let i = 0; i < 4; i++) {
        const a = group(g, 0, 0, (i * Math.PI) / 2)
        box(a, 0x7364ec, 0, 0.5, 0.5, 0.79, 0.8, 0.08, 0.04)
        box(a, aqua, 0, 0.5, 0.56, 0.4, 0.4, 0.07, 0.035).rotation.z = Math.PI / 4
      }
      tube(g, aqua, 0, 1, 0, 0.34, 0.06)
      break
    case 'medkit':
      box(g, white, 0, 0.47, 0, 1.13, 0.84, 0.8, 0.13)
      box(g, 0xf44568, 0, 0.63, 0, 1.18, 0.14, 0.83, 0.05)
      for (const angle of [0, Math.PI / 2])
        box(g, 0xf44568, 0, 0.91, 0, 0.5, 0.06, 0.17, 0.025).rotation.y = angle
      box(g, navy, 0, 0.58, 0.433, 0.39, 0.24, 0.065, 0.025)
      break
    case 'seat':
      tube(g, navy, 0, 0.1, 0, 0.31, 0.19, 0.49)
      tube(g, white, 0, 0.42, 0, 0.16, 0.7)
      oval(g, 0xff7547, 0, 0.81, 0, 0.54, 0.18, 0.54)
      oval(g, 0xff7547, 0, 1.09, -0.36, 0.49, 0.44, 0.19).rotation.x = -0.3
      for (const s of [-1, 1]) {
        box(g, navy, s * 0.48, 0.92, 0, 0.077, 0.39, 0.135)
        box(g, white, s * 0.48, 1.086, 0, 0.146, 0.106, 0.526, 0.043)
      }
      box(g, navy, 0, 1.21, -0.55, 0.45, 0.12, 0.107, 0.04).rotation.x = -0.3
      break
    case 'beacon':
      tube(g, navy, 0, 0.18, 0, 0.43, 0.35, 0.51)
      tube(g, white, 0, 0.66, 0, 0.22, 0.69, 0.35)
      tube(g, navy, 0, 1, 0, 0.43, 0.18)
      oval(g, 0xff4a51, 0, 1.25, 0, 0.365, 0.42, 0.365)
      oval(g, 0xffc285, 0, 1.37, 0.335, 0.19, 0.095, 0.05)
      break
    case 'rover':
      box(g, gold, 0, 0.42, 0, 0.91, 0.49, 1.14, 0.1)
      for (const s of [-1, 1])
        for (const z of [-0.33, 0.33]) {
          tube(g, navy, s * 0.46, 0.28, z, 0.28, 0.23).rotation.z = 1.57
          tube(g, white, s * 0.58, 0.28, z, 0.15, 0.04).rotation.z = 1.57
        }
      box(g, white, 0, 0.86, 0, 0.65, 0.42, 0.5, 0.07)
      oval(g, navy, 0, 0.88, 0.26, 0.2)
      oval(g, aqua, 0, 0.88, 0.42, 0.11)
      tube(g, navy, -0.29, 1.03, -0.39, 0.026, 0.87)
      box(g, 0xff4e40, -0.106, 1.39, -0.39, 0.361, 0.224, 0.05)
      for (let j = -1; j <= 1; j++) box(g, navy, j * 0.14, 0.4, 0.58, 0.062, 0.21, 0.037)
      for (const s of [-1, 1]) box(g, white, s * 0.313, 0.48, 0.58, 0.14, 0.12, 0.06)
      break
    case 'comm':
      tube(g, navy, 0, 0.24, 0, 0.35, 0.48, 0.52)
      tube(g, 0x5378a4, 0, 0.63, 0, 0.12, 0.67)
      {
        const dish = group(g)
        dish.position.y = 1
        dish.rotation.x = 0.59
        tube(dish, white, 0, 0, 0, 0.62, 0.38, 0.17)
        tube(dish, 0x4787d4, 0, 0.2, 0, 0.51, 0.03)
        tube(dish, navy, 0, 0.4, 0, 0.04, 0.4)
        oval(dish, gold, 0, 0.61, 0, 0.13)
      }
      break
    case 'sample':
      tube(g, 0x803de1, 0, 0.23, 0, 0.55, 0.44, 0.49)
      for (let i = 0; i < 6; i++) {
        const a = group(g, 0, 0, (i * Math.PI) / 3)
        tube(a, i % 2 ? pink : aqua, 0, 0.77, 0.28, 0.13, 0.77 + i * 0.05, 0.16).rotation.x = 0.16
      }
      tube(g, white, 0, 0.41, 0, 0.58, 0.1)
      break
    case 'hoops':
      oval(g, 0xff7021, 0, 0.5, 0, 0.51)
      for (const angle of [0, Math.PI / 2]) {
        const band = tube(g, navy, 0, 0.5, 0, 0.516, 0.036)
        band.rotation.z = angle
      }
      tube(g, navy, 0, 0.5, 0, 0.516, 0.036).rotation.x = 1.57
      break
    case 'cone':
      box(g, navy, 0, 0.09, 0, 0.91, 0.18, 0.91, 0.07)
      tube(g, 0xff580d, 0, 0.67, 0, 0.09, 1.05, 0.39)
      tube(g, white, 0, 0.7, 0, 0.21, 0.23, 0.28)
      break
    case 'paint':
      tube(g, 0x4371ee, 0, 0.44, 0, 0.5, 0.86, 0.43)
      for (const h of [0.1, 0.8]) tube(g, white, 0, h, 0, 0.51, 0.075)
      tube(g, 0xffd522, 0, 0.9, 0, 0.48, 0.09)
      for (const x of [-0.15, 0.08, 0.21])
        oval(g, 0xffd522, x, 0.78, 0.452, 0.105, x > 0 ? 0.18 : 0.32, 0.09)
      break
    case 'pigeon':
      for (const s of [-1, 1]) {
        oval(g, 0xff9736, s * 0.15, 0.1, 0.16, 0.13, 0.09, 0.24)
        oval(g, 0x555a81, s * 0.32, 0.46, -0.07, 0.17, 0.28, 0.46).rotation.x = 0.36
      }
      oval(g, 0xa2b9d2, 0, 0.48, 0, 0.39, 0.42, 0.54)
      oval(g, 0x168e9c, 0, 0.78, 0.21, 0.32, 0.32, 0.35)
      oval(g, 0x65759c, 0, 1.03, 0.26, 0.35)
      for (const s of [-1, 1]) {
        oval(g, white, s * 0.21, 1.07, 0.5, 0.114)
        oval(g, navy, s * 0.21, 1.09, 0.58, 0.061)
      }
      oval(g, gold, 0, 0.97, 0.65, 0.137, 0.083, 0.18)
      oval(g, 0xed3158, 0, 1.26, 0.2, 0.353, 0.218, 0.338)
      oval(g, 0xc62454, 0.065, 1.25, -0.1, 0.339, 0.045, 0.345)
      oval(g, gold, 0, 1.48, 0.19, 0.055)
      for (const x of [-0.09, 0.09])
        box(g, white, x, 1.32, 0.503, 0.05, 0.13, 0.046).rotation.z = -0.4
      break
    case 'boombox':
      box(g, navy, 0, 0.48, 0, 1.34, 0.87, 0.59, 0.1)
      box(g, 0xf82e81, 0, 0.48, 0.29, 1.27, 0.78, 0.07, 0.03)
      for (const s of [-1, 1]) {
        tube(g, navy, s * 0.34, 0.42, 0.35, 0.261, 0.1).rotation.x = 1.57
        oval(g, aqua, s * 0.34, 0.42, 0.41, 0.13, 0.13, 0.05)
        box(g, navy, s * 0.36, 1, 0, 0.1, 0.21, 0.11)
      }
      box(g, gold, 0, 1.12, 0, 0.81, 0.13, 0.16, 0.05)
      for (let i = -2; i <= 2; i++)
        box(g, i > 0 ? pink : aqua, i * 0.115, 0.93, 0.18, 0.078, 0.046, 0.15)
      box(g, white, 0, 0.754, 0.335, 0.42, 0.085, 0.04)
      tube(g, white, -0.52, 1.17, -0.13, 0.024, 0.72).rotation.z = 0.34
      for (const s of [-1, 1]) tube(g, navy, s * 0.34, 0.42, 0.46, 0.081, 0.04).rotation.x = 1.57
      break
    case 'cactus':
      tube(g, 0xff7645, 0, 0.31, 0, 0.43, 0.62, 0.33)
      tube(g, 0xffcf78, 0, 0.58, 0, 0.48, 0.15)
      oval(g, 0x13b373, 0, 1, 0, 0.28, 0.68, 0.29)
      for (const s of [-1, 1]) {
        oval(g, 0x52d75f, s * 0.34, 1 + s * 0.1, 0, 0.19, 0.36, 0.18).rotation.z = -s * 0.61
        oval(g, pink, s * 0.08, 1.64, 0, 0.13)
      }
      break
    case 'barrel':
      tube(g, 0x208dae, 0, 0.68, 0, 0.51, 1.34)
      for (const y of [0.1, 0.47, 0.9, 1.33]) tube(g, navy, 0, y, 0, 0.55, 0.09)
      tube(g, gold, 0.23, 1.37, 0, 0.12, 0.06)
      for (const s of [-1, 1]) {
        box(g, white, 0, 0.69, s * 0.509, 0.27, 0.27, 0.06).rotation.z = 0.78
        box(g, gold, 0, 0.69, s * 0.55, 0.15, 0.15, 0.037).rotation.z = 0.78
      }
      for (let j = -2; j <= 2; j++) box(g, 0x14698f, 0.158 * j, 1.366, 0, 0.048, 0.019, 0.57)
      break
    case 'tire':
      for (const y of [0.25, 0.72]) {
        part(g, new T.TorusGeometry(0.41, 0.22, 8, 24), 0x24223a, 0, y, 0).rotation.x = 1.57
        for (let i = 0; i < 14; i++)
          box(group(g, 0, 0, (i * Math.PI) / 7), 0x413956, 0, y, 0.59, 0.17, 0.26, 0.08)
      }
      break
    case 'crate':
      box(g, 0x902c58, 0, 0.4, 0, 1.02, 0.8, 0.88, 0.09)
      for (const y of [0.16, 0.49, 0.77]) box(g, 0xff5242, 0, y, 0, 1.12, 0.17, 0.99, 0.05)
      for (const x of [-0.3, 0, 0.3])
        for (const z of [-0.21, 0.21]) {
          tube(g, 0x19c587, x, 0.87, z, 0.089, 0.31, 0.128)
          tube(g, white, x, 1.06, z, 0.092, 0.06)
        }
      break
    case 'toolbox':
      box(g, 0xe5363b, 0, 0.38, 0, 1.1, 0.75, 0.74, 0.09)
      box(g, navy, 0, 0.58, 0, 1.14, 0.12, 0.77, 0.04)
      for (const x of [-0.32, 0.32]) box(g, white, x, 0.59, 0.4, 0.13, 0.23, 0.06, 0.03)
      box(g, gold, 0, 0.83, 0, 0.56, 0.21, 0.17, 0.065)
      break
    case 'bot':
      tube(g, navy, 0, 0.19, 0, 0.38, 0.34)
      box(g, white, 0, 0.67, 0, 1.1, 0.91, 0.88, 0.24)
      box(g, navy, 0, 0.71, 0.39, 0.9, 0.55, 0.22, 0.1)
      for (const side of [-1, 1]) {
        oval(g, aqua, side * 0.21, 0.73, 0.51, 0.077, 0.14, 0.04)
        oval(g, gold, side * 0.55, 0.72, 0, 0.12, 0.24, 0.21)
      }
      tube(g, navy, 0, 1.19, 0, 0.035, 0.25)
      oval(g, pink, 0, 1.34, 0, 0.105)
      for (let i = -1; i <= 1; i++) box(g, navy, 0.122 * i, 1.13, -0.17, 0.05, 0.03, 0.17)
      box(g, pink, 0, 0.55, 0.509, 0.163, 0.047, 0.04)
      break
    case 'tank':
      tube(g, navy, 0, 0.69, 0, 0.38, 1.32)
      tube(g, aqua, 0, 0.66, 0, 0.39, 0.88)
      for (const y of [0.17, 1.15]) tube(g, white, 0, y, 0, 0.445, 0.15)
      for (const side of [-1, 1]) box(g, navy, side * 0.35, 0.67, 0, 0.12, 1, 0.44, 0.05)
      tube(g, gold, 0, 1.39, 0, 0.25, 0.12)
      for (let i = 0; i < 4; i++)
        box(g, navy, 0, 0.43 + i * 0.14, 0.393, i === 3 ? 0.26 : 0.15, 0.049, 0.03)
      tube(g, navy, 0, 1.5, 0, 0.105, 0.15)
      box(g, 0xff473e, 0, 1.62, 0, 0.56, 0.092, 0.115, 0.031)
      break
    case 'spray':
      tube(g, navy, 0, 0.6, 0, 0.37, 1.16)
      tube(g, pink, 0, 0.6, 0, 0.38, 1)
      tube(g, white, 0, 1.23, 0, 0.2, 0.17, 0.36)
      tube(g, navy, 0, 1.4, 0, 0.15, 0.2)
      oval(g, gold, 0, 1.41, 0.145, 0.055)
      for (const z of [-0.36, 0.36])
        box(g, gold, 0, 0.62, z, 0.33, 0.33, 0.09, 0.04).rotation.z = 0.78
      for (const y of [0.15, 1.11]) tube(g, 0xffdb55, 0, y, 0, 0.395, 0.064)
      for (let i = -1; i <= 1; i++)
        box(g, white, 0.098 * i, 0.67, 0.419, 0.056, 0.125 + i * 0.056, 0.023).rotation.z = -0.23
      break
    case 'cooler':
      box(g, 0xf55054, 0, 0.4, 0, 1.2, 0.78, 0.87, 0.1)
      box(g, white, 0, 0.8, 0, 1.27, 0.21, 0.96, 0.09)
      box(g, navy, 0, 0.66, 0.467, 0.26, 0.24, 0.075, 0.03)
      box(g, white, 0, 0.4, 0.445, 0.56, 0.17, 0.03)
      for (const side of [-1, 1]) box(g, navy, 0.62 * side, 0.54, 0, 0.1, 0.15, 0.48, 0.045)
      break
    case 'citrus': {
      tube(g, 0xb56846, 0, 0.37, 0, 0.45, 0.69, 0.32)
      tube(g, 0xffb16d, 0, 0.68, 0, 0.475, 0.13)
      tube(g, 0x542a22, 0, 0.75, 0, 0.403, 0.017)
      tube(g, 0x90472c, 0, 1.15, 0, 0.062, 0.89, 0.087)
      for (let j = 0; j < 3; j++) {
        const a = 2.1 * j
        const x = Math.sin(a) * 0.28,
          z = Math.cos(a) * 0.28,
          y = 1.54 + j * 0.21
        oval(g, [0x168355, 0x2ba954, 0x7dbf38][j], x, y, z, 0.49, 0.48, 0.48)
        for (let i = 0; i < 4; i++) {
          const b = a + i * 1.58
          const u = x + 0.46 * Math.sin(b),
            v = z + 0.46 * Math.cos(b)
          const crown = b + j * 0.46
          oval(
            g,
            0x49b243,
            x + 0.32 * Math.sin(crown),
            y + 0.34,
            z + 0.32 * Math.cos(crown),
            0.125,
            0.088,
            0.235,
          ).rotation.set(0.58, crown, 0, 'YXZ')
          oval(g, i % 2 ? 0xff9912 : 0xffc521, u, y + 0.085 * i - 0.13, v, 0.127)
          oval(g, 0x247242, u + 0.05, y + 0.085 * i, v, 0.092, 0.032, 0.054).rotation.z = 0.34
        }
      }
      for (let j = 0; j < 3; j++) {
        const a = j * 2.1
        oval(g, 0xffac20, 0.28 * Math.sin(a) - 0.24, 2.364, 0.28 * Math.cos(a) - 0.12, 0.122)
      }
      break
    }
    case 'herbs': {
      box(g, 0x9a5432, 0, 0.34, 0, 0.97, 0.65, 0.76, 0.045)
      for (const z of [-0.38, 0.38])
        for (let i = 0; i < 3; i++) box(g, oak, 0, 0.14 + 0.21 * i, z, 1, 0.167, 0.056, 0.023)
      box(g, 0x543525, 0, 0.66, 0, 0.89, 0.065, 0.69)
      for (let i = 0; i < 22; i++) {
        const a = i * 2.39
        const leaf = oval(
          g,
          [0x7eb82f, 0x0d8751, 0x33b561][i % 3],
          0.38 * Math.sin(a),
          0.84 + 0.13 * Math.cos(i),
          0.25 * Math.cos(a),
          0.114,
          0.35,
          0.08,
        )
        leaf.rotation.set(0.65, a, 0, 'YXZ')
        if (i % 3 === 0) oval(g, 0xfb5041, 0.46 * Math.sin(a), 0.91, 0.37 * Math.cos(a), 0.104)
      }
      break
    }
    case 'plant':
      tube(g, white, 0, 0.37, 0, 0.44, 0.7, 0.33)
      tube(g, navy, 0, 0.71, 0, 0.37, 0.025)
      tube(g, 0xe68c47, 0, 0.16, 0, 0.365, 0.075)
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          r = i < 9 ? 0.36 : 0.17
        const leaf = oval(
          g,
          [0x21aa78, 0x68d644, 0x99de39, 0x1e9958][i % 4],
          r * Math.sin(a),
          1.08 + i * 0.033,
          r * Math.cos(a),
          0.18,
          0.52,
          0.11,
        )
        leaf.rotation.set(i < 9 ? 1 : 0.42, a, 0, 'YXZ')
      }
      break
    case 'speaker':
      box(g, navy, 0, 0.72, 0, 0.82, 1.44, 0.72, 0.1)
      for (const [y, r] of [
        [0.5, 0.32],
        [1.11, 0.21],
      ]) {
        for (const [i, c] of [0x11112b, aqua, 0x47436b, navy].entries())
          tube(g, c, 0, y, 0.36 + i * 0.026, r * [1, 0.88, 0.77, 0.39][i], 0.048).rotation.x =
            Math.PI / 2
      }
      box(g, aqua, 0, 1.442, 0, 0.32, 0.025, 0.05)
      break
    case 'pouf':
      tube(g, 0xb04650, 0, 0.17, 0, 0.54, 0.27, 0.48)
      tube(g, pink, 0, 0.4, 0, 0.57, 0.45, 0.54)
      tube(g, 0xffac87, 0, 0.57, 0, 0.576, 0.035)
      oval(g, 0xff7580, 0, 0.61, 0, 0.566, 0.14, 0.566)
      tube(g, 0xe33c63, 0, 0.75, 0, 0.067, 0.02)
      break
    case 'light':
      tube(g, navy, 0, 0.06, 0, 0.34, 0.12, 0.4)
      tube(g, oak, 0, 0.92, 0, 0.06, 1.78)
      tube(g, gold, 0, 1.61, 0, 0.38, 0.53, 0.55)
      tube(g, 0xffef9c, 0, 1.89, 0, 0.36, 0.04)
      for (let i = 0; i < 20; i++) {
        const angle = (i * Math.PI) / 10
        box(
          g,
          0xffd856,
          0.467 * Math.sin(angle),
          1.61,
          0.467 * Math.cos(angle),
          0.031,
          0.54,
          0.026,
        ).rotation.set(-0.31, angle, 0, 'YXZ')
      }
      tube(g, 0x91512f, 0, 1.34, 0, 0.56, 0.042)
      tube(g, 0xffedb5, 0, 1.31, 0, 0.51, 0.033)
      oval(g, white, 0, 1.88, 0, 0.17)
      break
    case 'parcel':
      box(g, 0xe09b55, 0, 0.43, 0, 1, 0.86, 0.87, 0.04)
      box(g, 0xffbb60, 0, 0.8, 0, 1.045, 0.22, 0.92, 0.035)
      box(g, 0xffe6a4, 0, 0.79, 0, 0.21, 0.25, 0.93)
      box(g, white, 0.21, 0.285, 0.437, 0.34, 0.21, 0.02)
      for (let i = 0; i < 6; i++) box(g, navy, 0.1 + 0.04 * i, 0.285, 0.453, 0.02, 0.135, 0.01)
      break
    case 'case':
      box(g, navy, 0, 1.38, 0, 0.53, 0.56, 0.07, 0.03)
      box(g, white, 0, 1.42, 0, 0.4, 0.34, 0.09)
      box(g, 0x8867ec, 0, 0.73, 0, 0.99, 1.26, 0.57, 0.13)
      for (let i = -2; i <= 2; i++)
        box(g, 0x9f87fe, i * 0.158, 0.73, 0.279, 0.08, 0.92, 0.067, 0.033)
      for (const x of [-0.32, 0.32]) oval(g, navy, x, 0.1, 0, 0.1)
      box(g, 0x433473, 0, 1.35, 0, 0.44, 0.12, 0.19, 0.04)
      for (const sign of [-1, 1])
        box(g, 0x5848a6, sign * 0.402, 0.74, 0.29, 0.066, 1.12, 0.06, 0.025)
      box(g, gold, 0.3, 1.12, 0.33, 0.2, 0.26, 0.04, 0.025).rotation.z = -0.25
      break
    case 'vacuum':
      tube(g, navy, 0, 0.13, 0, 0.55, 0.21)
      tube(g, white, 0, 0.26, 0, 0.54, 0.1, 0.56)
      tube(g, navy, 0, 0.35, -0.18, 0.17, 0.1)
      tube(g, aqua, 0, 0.403, -0.18, 0.11, 0.016)
      box(g, 0x10bfaf, 0, 0.317, 0.285, 0.23, 0.02, 0.06)
      break
    case 'stool':
      tube(g, navy, 0, 0.06, 0, 0.38, 0.095, 0.46)
      tube(g, navy, 0, 0.42, 0, 0.087, 0.73)
      part(g, new T.TorusGeometry(0.298, 0.029, 7, 24), 0xf0af52, 0, 0.39, 0).rotation.x =
        Math.PI / 2
      box(g, 0xf0af52, 0, 0.39, 0, 0.6, 0.046, 0.054)
      tube(g, oak, 0, 0.79, 0, 0.49, 0.11, 0.43)
      oval(g, 0x33c6bb, 0, 0.88, 0, 0.49, 0.16, 0.49)
      break
    case 'ball':
      for (let i = 0; i < 8; i++) {
        const section = part(
          g,
          new T.SphereGeometry(0.48, 6, 16, (i * Math.PI) / 4, Math.PI / 4),
          i % 2 ? white : [0xfc4758, 0x14b8fb, gold, 0x2dc79c][i / 2],
          0,
          0.48,
          0,
        )
        section.rotation.z = -0.53
      }
      oval(g, white, 0.24, 0.89, 0, 0.085)
      break
  }
  return bake(g)
}

function legs(g, w, d, h) {
  for (const x of [-w, w]) for (const z of [-d, d]) box(g, navy, x, h / 2, z, 0.135, h, 0.135)
}
export function furnish(g, name, f, place) {
  const tint = f ? 0x9372ff : 0x16bfb5
  switch (name) {
    case 'sofa':
      box(g, navy, 0, 0.18, 0, 4.93, 0.31, 1.39, 0.12)
      box(g, tint, 0, 0.4, 0, 5.25, 0.42, 1.62, 0.16)
      for (let i = -1; i <= 1; i++) {
        box(g, tint, i * 1.43, 1.04, -0.56, 1.42, 1.28, 0.6, 0.18).rotation.x = -0.14
        box(g, f ? 0xb39aff : 0x54d8cb, i * 1.43, 0.68, 0.18, 1.41, 0.4, 1.29, 0.135)
      }
      for (const s of [-1, 1]) {
        box(g, tint, s * 2.37, 0.78, 0, 0.5, 0.82, 1.68, 0.17)
        box(g, s < 0 ? gold : pink, s * 1.68, 1.13, 0.14, 0.83, 0.78, 0.34, 0.16).rotation.set(
          -0.37,
          0.18 * s,
          -0.26 * s,
        )
        box(g, white, s * 1.07, 1.05, 0.23, 0.64, 0.59, 0.26, 0.12).rotation.set(
          -0.25,
          -0.2 * s,
          0.24 * s,
        )
      }
      break
    case 'coffee':
      legs(g, 1, 0.38, 0.51)
      box(g, oak, 0, 0.49, 0, 2.64, 0.18, 1.32, 0.09)
      box(g, white, 0, 0.61, 0, 2.66, 0.14, 1.34, 0.07)
      place(g, f ? 'waffles' : 'fruits', -0.48, 0.69, -0.03, 1.16)
      place(g, 'iced', 0.77, 0.69, -0.17, 0.82)
      place(g, 'espresso', 0.39, 0.69, 0.22, 0.85)
      break
    case 'bench':
      legs(g, 1.9, 0.4, 0.58)
      box(g, oak, 0, 0.52, 0, 4.45, 0.22, 1.1, 0.07)
      for (let i = -1; i <= 1; i++) box(g, 0x3972ad, i * 1.39, 0.74, 0, 1.36, 0.3, 1.09, 0.1)
      break
    case 'media':
      box(g, navy, 0, 0.46, 0, 6.6, 0.77, 1, 0.05)
      for (let i = -2; i <= 2; i++) box(g, white, i * 1.29, 0.46, 0.51, 1.26, 0.67, 0.055, 0.025)
      box(g, oak, 0, 0.875, 0, 6.7, 0.1, 1.07)
      box(g, navy, 0, 2.23, -0.16, 4.33, 2.36, 0.17, 0.08)
      box(g, 0x5246a0, 0, 2.23, -0.061, 4.12, 2.16, 0.04)
      oval(g, 0xffb14d, 0.57, 2.46, 0, 0.73, 0.73, 0.04)
      for (let i = 0; i < 8; i++)
        box(
          g,
          [0x9567e7, 0xf58196, 0xffab77, 0x6944bf][i % 4],
          0,
          1.265 + i * 0.105,
          0.05,
          4.1,
          0.103,
          0.045,
        )
      place(g, 'pots', -2.69, 0.93, 0, 0.72)
      place(g, 'gummy', 2.7, 0.93, 0, 1.03)
      break
    case 'kitchen': {
      // The back wall is 7.28 units between the two inside faces.
      const slate = 0x20304a,
        mint = 0x36797e,
        brass = 0xf5bd69
      const x0 = -1.76
      box(g, slate, -2.7, 1.6, -0.06, 1.88, 3.2, 1.8, 0.032)
      const fridge = place(g, 'fridge', -2.7, 0.05, 0.22, 1.38)
      fridge.scale.z = 1.56
      box(g, oak, -2.7, 3.29, -0.04, 1.88, 0.27, 1.84, 0.045)
      // Continuous worktop, tiled backsplash, upper cupboards and hood.
      box(g, slate, 0.94, 0.675, -0.06, 5.4, 1.35, 1.78, 0.036)
      box(g, white, 0.94, 1.35, 0, 5.4, 0.18, 1.92, 0.048)
      box(g, 0x829caa, 0.94, 2.14, -0.91, 5.4, 1.51, 0.1)
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 12; i++)
          box(
            g,
            [0xafddda, 0xc0e5df, 0xb4dedb][(i + j * 2) % 3],
            x0 + 0.225 + i * 0.45,
            1.58 + j * 0.29,
            -0.841,
            0.437,
            0.279,
            0.055,
            0.012,
          )
      for (let i = 0; i < 4; i++) {
        const x = x0 + 0.675 + i * 1.35
        if (i !== 1) {
          box(g, 0x895137, x, 2.994, -0.462, 1.35, 0.86, 0.996)
          for (const s of [-1, 1]) {
            const u = x + s * 0.3375
            box(g, oak, u, 3, -0.001, 0.661, 0.84, 0.16, 0.022)
            box(g, brass, u - s * 0.245, 2.78, 0.098, 0.039, 0.24, 0.046, 0.015)
          }
          box(g, 0xffdd85, x, 2.55, -0.09, 1.31, 0.048, 0.22)
        } else {
          box(g, slate, x, 3, -0.63, 0.65, 0.89, 0.64, 0.04)
          box(g, navy, x, 2.66, -0.28, 1.35, 0.22, 1.36, 0.055)
          box(g, brass, x, 2.64, 0.41, 1.32, 0.045, 0.02)
        }
      }
      for (let i = 0; i < 3; i++) {
        const x = x0 + 0.65 + i * 1.25
        if (i === 1) {
          box(g, navy, x, 0.74, 0.85, 1.23, 1.09, 0.12, 0.04)
          box(g, 0x13182b, x, 0.63, 0.924, 1.06, 0.65, 0.05, 0.04)
          box(g, brass, x, 0.95, 0.986, 1.04, 0.067, 0.08, 0.025)
          for (const dx of [-0.42, 0.42])
            tube(g, white, x + dx, 1.13, 0.955, 0.074, 0.09).rotation.x = Math.PI / 2
          box(g, 0x171c30, x, 1.46, 0.06, 1.34, 0.052, 1.24, 0.024)
          for (const dx of [-0.32, 0.32])
            for (const dz of [-0.29, 0.29]) {
              tube(g, dx < 0 && dz > 0 ? 0xff653e : 0x9ea5b7, x + dx, 1.49, 0.06 + dz, 0.238, 0.012)
              tube(g, navy, x + dx, 1.5, 0.06 + dz, 0.208, 0.012)
            }
          place(g, 'kettle', x + 0.27, 1.51, -0.22, 0.93)
        } else
          for (let j = 0; j < 3; j++) {
            box(g, mint, x, 0.32 + j * 0.37, 0.85, 1.218, 0.351, 0.13, 0.025)
            box(g, brass, x, 0.41 + j * 0.37, 0.94, 0.59, 0.04, 0.055, 0.017)
          }
      }
      place(g, 'toaster', -1.09, 1.44, 0.05, 1)
      place(g, 'dishes', 1.62, 1.44, -0.05, 1.03)
      place(g, 'microwave', 2.93, 1.44, -0.18, 1.08)
      break
    }
    case 'sinkRun': {
      box(g, navy, 0.06, 0.65, 0, 1.58, 1.3, 3.28)
      box(g, white, 0, 1.35, 0, 1.7, 0.18, 3.3, 0.04)
      for (let i = 0; i < 4; i++) {
        const z = -1.23 + i * 0.82
        box(g, 0x36797e, -0.76, 0.71, z, 0.14, 1.1, 0.8, 0.025)
        box(g, 0xffc875, -0.85, 1.12, z, 0.065, 0.045, 0.41, 0.018)
      }
      box(g, 0x9eafbf, 0, 1.448, -0.31, 1.19, 0.04, 1.59, 0.02)
      box(g, navy, 0, 1.474, -0.31, 0.99, 0.032, 1.39, 0.015)
      box(g, 0x65819a, 0, 1.493, -0.31, 0.89, 0.012, 1.27)
      tube(g, navy, 0, 1.51, -0.31, 0.084, 0.02)
      tube(g, 0xd7e3ed, 0.66, 1.79, -0.31, 0.059, 0.72)
      box(g, 0xe6edf2, 0.405, 2.12, -0.31, 0.62, 0.11, 0.11, 0.05)
      tube(g, 0xb5c4d2, 0.14, 2.04, -0.31, 0.059, 0.18)
      place(g, 'fruits', 0, 1.45, 1.02, 0.96)
      break
    }
    case 'island':
      box(g, navy, 0, 0.67, 0, 3.8, 1.31, 1.22, 0.06)
      for (let i = -11; i <= 11; i++) box(g, oak, i * 0.16, 0.67, 0.62, 0.11, 1.22, 0.06)
      box(g, white, 0, 1.36, 0, 4.16, 0.16, 1.5, 0.06)
      place(g, 'blender', -1.47, 1.45, 0, 1.22)
      place(g, 'milkshake', -0.7, 1.45, 0.17)
      place(g, 'iced', -0.28, 1.45, -0.04)
      place(g, 'dango', 0.51, 1.51, 0.03)
      place(g, 'caesar', 1.42, 1.45, 0.04, 1.17)
      break
    case 'dinner':
      place(g, 'table', 0, 0, 0, 1.4)
      place(g, 'pizza', -0.35, 1.3, 0, 0.98)
      place(g, 'chips', 0.72, 1.3, 0.04, 0.66)
      break
    case 'parasol':
      parasol(g, pink)
      break
    case 'sunshade':
      parasol(g, 0x14c7c5)
      break
    case 'grill':
      legs(g, 1.18, 0.49, 0.8)
      box(g, navy, 0, 0.86, 0, 3.1, 0.28, 1.36, 0.08)
      box(g, 0xb2c1cc, 0, 1.01, 0, 1.87, 0.12, 1.16)
      for (let i = -6; i <= 6; i++) box(g, navy, i * 0.14, 1.09, 0, 0.065, 0.058, 1.16)
      box(g, 0xe34638, 0, 1.46, -0.55, 2.06, 0.97, 0.26, 0.13).rotation.x = -0.18
      for (const x of [-0.56, 0.21, 0.58]) tube(g, 0xc36331, x, 1.17, 0.2, 0.19, 0.113)
      for (const x of [-0.73, -0.33, 0.07, 0.47])
        tube(g, white, x, 0.86, 0.7, 0.09, 0.086).rotation.x = 1.57
      place(g, 'chips', 1.26, 1.04, 0, 0.54)
      break
    case 'pool': {
      // Coping is flush with the deck. The liner and shallow steps sit under translucent water.
      for (const side of [-1, 1]) {
        box(g, white, 0, -0.115, side * 4.31, 13, 0.23, 0.38, 0.046)
        box(g, white, side * 6.31, -0.115, 0, 0.38, 0.23, 8.24, 0.046)
        box(g, 0x0b87bc, 0, -1.36, side * 4.22, 12.45, 2.41, 0.2)
        box(g, 0x1388aa, side * 6.22, -1.36, 0, 0.2, 2.41, 8.24)
        for (let i = 0; i < 5; i++) {
          box(g, 0x69e3eb, 0, -0.32 - i * 0.5, side * 4.11, 12.24, 0.022, 0.024)
          box(g, 0x69e3eb, side * 6.11, -0.32 - i * 0.5, 0, 0.024, 0.022, 8.22)
        }
        for (let i = -12; i <= 12; i++)
          box(g, 0x61dfe3, i * 0.5, -1.36, side * 4.107, 0.018, 2.34, 0.018)
        for (let i = -8; i <= 8; i++)
          box(g, 0x61dfe3, side * 6.107, -1.36, i * 0.5, 0.018, 2.34, 0.018)
      }
      box(g, 0x086397, 0, -2.56, 0, 12.33, 0.14, 8.31)
      for (let i = -6; i <= 5; i++)
        for (let j = -4; j <= 3; j++)
          box(g, (i + j) % 2 ? 0x1ab5ce : 0x159bcb, i + 0.5, -2.49, j + 0.5, 0.96, 0.04, 0.96)
      for (let i = 0; i < 4; i++) {
        const y = -0.61 - i * 0.55,
          x = 5.67 - i * 0.76
        box(g, [0x87faf5, 0x40cbde, 0x1598bf, 0x0875ad][i], x, y, 0, 0.84, 0.28, 8.23, 0.055)
        box(g, 0xb6f7ff, x - 0.34, y + 0.145, 0, 0.068, 0.012, 8.19)
      }
      break
    }
    case 'lounger':
      legs(g, 0.62, 1.45, 0.48)
      box(g, oak, 0, 0.45, 0, 1.58, 0.22, 3.68, 0.1)
      for (let i = 0; i < 10; i++)
        box(
          g,
          i % 2 ? white : 0x2cbbe7,
          0,
          0.65 + (i < 4 ? (4 - i) * 0.15 : 0),
          i * 0.353 - 1.55,
          1.47,
          0.17,
          0.346,
          0.04,
        ).rotation.x = i < 4 ? 0.41 : 0
      box(g, white, 0, 1.33, -1.27, 1.18, 0.29, 0.62, 0.13).rotation.x = 0.4
      break
    case 'bed':
      box(g, oak, 0, 0.36, 0, 4.36, 0.61, 4.55, 0.14)
      box(g, navy, 0, 1.02, -2.14, 4.51, 1.98, 0.24, 0.11)
      box(g, white, 0, 0.81, 0.04, 4.27, 0.52, 4.29, 0.21)
      for (const s of [-1, 1])
        box(g, white, 0.99 * s, 1.25, -1.41, 1.73, 0.46, 1.04, 0.22).rotation.x = 0.14
      box(g, 0x957cf2, 0, 1.02, 0.71, 4.44, 0.37, 3.1, 0.18)
      box(g, 0xcac1ff, 0, 1.17, -0.55, 4.46, 0.21, 0.6, 0.1)
      box(g, f ? 0x524789 : 0x246378, 0, 1.227, 1.59, 4.42, 0.12, 0.83, 0.05)
      for (const z of [1.33, 1.84]) box(g, 0xffca7e, 0, 1.291, z, 4.32, 0.014, 0.049)
      for (const sign of [-1, 1])
        box(
          g,
          sign < 0 ? 0xffab69 : 0xffdc86,
          sign * 0.43,
          1.47,
          -1.1,
          0.78,
          0.28,
          0.64,
          0.12,
        ).rotation.y = sign * 0.21
      break
    case 'desk':
      legs(g, 2.51, 0.48, 1.22)
      box(g, navy, 0, 1.2, 0, 5.63, 0.18, 1.45, 0.07)
      box(g, aqua, 0, 1.21, 0.73, 5.44, 0.05, 0.04)
      place(g, 'gadgets', -0.25, 1.31, 0, 1.44)
      for (const s of [-1, 1]) {
        box(g, navy, s * 2.27, 1.81, -0.24, 0.62, 1.07, 0.72, 0.07)
        for (const y of [1.61, 2.02])
          tube(g, s > 0 ? pink : aqua, s * 2.27, y, 0.135, 0.185, 0.05).rotation.x = Math.PI / 2
      }
      break
    case 'chair':
      tube(g, navy, 0, 0.08, 0, 0.66, 0.13)
      tube(g, navy, 0, 0.49, 0, 0.125, 0.86)
      box(g, 0x6763e4, 0, 0.9, 0, 1.39, 0.31, 1.25, 0.14)
      box(g, navy, 0, 1.47, 0.55, 1.4, 1.54, 0.31, 0.14).rotation.x = 0.12
      box(g, aqua, 0, 1.95, 0.77, 0.62, 0.09, 0.04)
      break
    case 'poolTable':
      legs(g, 2.06, 1, 1.08)
      box(g, navy, 0, 0.91, 0, 4.95, 0.53, 2.67, 0.11)
      box(g, 0x229e88, 0, 1.18, 0, 4.59, 0.05, 2.34)
      for (const x of [-2.26, 0, 2.26])
        for (const z of [-1.12, 1.12]) tube(g, 0x181729, x, 1.21, z, 0.14, 0.026)
      for (let i = 0; i < 6; i++)
        oval(
          g,
          [gold, white, pink, navy, aqua, 0xff5f28][i],
          1.61 * Math.cos(4 * i),
          1.31,
          0.81 * Math.sin(i * 5),
          0.113,
        )
      box(g, oak, -0.42, 1.27, 0.53, 3.18, 0.055, 0.055).rotation.y = 0.24
      break
    case 'shelf': {
      // The back fits between the two end panels. Shelf boards terminate inside the frame.
      box(g, navy, -0.445, 1.36, 0, 0.11, 2.52, 3.84)
      for (const sign of [-1, 1]) box(g, navy, 0, 1.36, sign * 1.985, 1, 2.64, 0.13, 0.035)
      const colors = [0x2d8f94, white, 0xe58151, 0xf4b441, 0x566399, pink]
      for (let i = 0; i <= 3; i++) {
        const y = 0.16 + i * 0.82
        box(g, oak, 0.055, y, 0, 0.89, 0.12, 3.84, 0.016)
        if (i === 3) break
        for (let j = 0; j < 15; j++) {
          const h = 0.45 + ((i * 3 + j * 7) % 5) * 0.049
          const z = (j - 7) * 0.245
          if (j >= 10 && i === 1) continue
          box(g, colors[(j * 5 + i * 3) % 6], 0.015, y + 0.06 + h / 2, z, 0.66, h, 0.223, 0.013)
          if (j % 3 === 0) box(g, 0xffdb92, 0.349, y + 0.18, z, 0.014, 0.042, 0.19)
        }
        if (i === 1)
          for (let j = 0; j < 3; j++)
            box(g, colors[j], 0.016, y + 0.136 + j * 0.16, 1.27, 0.68, 0.15, 0.88, 0.016)
      }
      for (let i = 0; i < 3; i++)
        box(
          g,
          [navy, 0xd4744a, white][i],
          0,
          2.74 + i * 0.13,
          0.86,
          0.62,
          0.12,
          1.05,
          0.025,
        ).rotation.y = i * 0.11
      tube(g, white, 0, 2.87, -1.11, 0.255, 0.38, 0.19)
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4
        oval(
          g,
          i % 2 ? 0x49bf70 : 0x79ce48,
          0.17 * Math.sin(a),
          3.14,
          0.17 * Math.cos(a) - 1.11,
          0.09,
          0.29,
          0.084,
        ).rotation.set(0.89, a, 0, 'YXZ')
      }
      break
    }
    case 'sink':
      box(g, oak, 0, 0.58, 0, 1.28, 1.16, 3.88, 0.04)
      box(g, white, 0, 1.22, 0, 1.39, 0.18, 4, 0.07)
      for (const z of [-1, 1]) {
        tube(g, navy, -0.56, 1.62, z, 0.043, 0.64)
        box(g, navy, -0.42, 1.91, z, 0.36, 0.078, 0.084, 0.03)
        box(g, 0x366d82, 0.64, 0.64, z, 0.06, 0.96, 1.87, 0.028)
        box(g, 0xffcb89, 0.685, 1, z, 0.05, 0.065, 0.51)
      }
      box(g, navy, -0.69, 2.26, 0, 0.095, 1.54, 3.71, 0.042)
      box(g, 0xa2dbed, -0.629, 2.26, 0, 0.04, 1.38, 3.54, 0.018)
      for (const z of [-1.78, 1.78]) box(g, 0xffefbe, -0.58, 2.26, z, 0.07, 1.4, 0.067, 0.029)
      for (const sign of [-1, 1])
        box(g, sign > 0 ? white : aqua, 0, 1.38 + (sign + 1) * 0.072, 0, 0.82, 0.136, 0.63, 0.053)
      for (const z of [-1, 1]) {
        tube(g, white, 0, 1.41, z, 0.53, 0.28, 0.4)
        tube(g, 0x9de3fa, 0, 1.56, z, 0.462, 0.02)
      }
      break
    case 'tub': {
      // Continuous porcelain shell with a rolled lip and recessed waterline.
      const profile = [
        [1.76, 0.76, 0.035],
        [1.86, 0.84, 0.13],
        [2.08, 1.105, 1.12],
        [2.1, 1.125, 1.21],
        [2.07, 1.1, 1.29],
        [1.9, 0.94, 1.29],
        [1.86, 0.9, 1.21],
        [1.68, 0.73, 0.27],
      ]
      const points = [],
        indices = []
      const curve = (n) => Math.sign(n) * Math.pow(Math.abs(n), 0.69)
      for (const [row, [w, d, y]] of profile.entries())
        for (let i = 0; i < 64; i++) {
          const a = (i * Math.PI) / 32
          points.push(w * curve(Math.cos(a)), y, d * curve(Math.sin(a)))
          const n = row * 64 + i,
            m = row * 64 + ((i + 1) % 64)
          if (row) indices.push(n - 64, n, m, m, m - 64, n - 64)
        }
      const shell = new T.BufferGeometry()
      shell.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      shell.setIndex(indices)
      shell.computeVertexNormals()
      part(g, shell, white, 0, 0, 0)
      const water = new T.Shape()
      for (let i = 0; i <= 64; i++) {
        const a = (i * Math.PI) / 32
        water[i ? 'lineTo' : 'moveTo'](1.86 * curve(Math.cos(a)), 0.91 * curve(Math.sin(a)))
      }
      part(g, new T.ShapeGeometry(water).rotateX(-Math.PI / 2), 0x56dce6, 0, 1.045, 0)
      tube(g, navy, -0.53, 0.81, -1.17, 0.072, 1.6)
      part(
        g,
        new T.TorusGeometry(0.31, 0.071, 10, 24, Math.PI),
        0xd6e6ef,
        -0.53,
        1.61,
        -0.86,
      ).rotation.y = Math.PI / 2
      tube(g, navy, -0.53, 1.54, -0.55, 0.083, 0.16)
      for (const side of [-1, 1])
        tube(g, side > 0 ? pink : aqua, -0.53 + side * 0.24, 1.36, -1.06, 0.092, 0.12)
      box(g, 0x6592af, -1.72, 1.29, 0, 0.58, 0.22, 1.26, 0.1).rotation.z = -0.15
      const tray = group(g)
      tray.position.set(-0.11, -0.095, 0)
      tray.scale.z = 0.89
      {
        const g = tray
        box(g, oak, 1.06, 1.452, 0, 0.84, 0.095, 2.46, 0.04)
        for (const z of [-0.66, -0.15]) {
          tube(g, z < -0.4 ? pink : 0x25b9bd, 1.05, 1.68, z, 0.148, 0.36)
          tube(g, white, 1.05, 1.9, z, 0.083, 0.09)
        }
        tube(g, white, 1.1, 1.6, 0.56, 0.21, 0.2)
        oval(g, gold, 1.1, 1.77, 0.56, 0.069, 0.15, 0.069)
      }
      for (let i = 0; i < 32; i++) {
        const end = i < 16 ? -1 : 1
        oval(
          g,
          i % 3 ? white : 0xc0fcff,
          end * (1.28 + 0.28 * Math.cos(i * 2.4)),
          1.072,
          0.52 * Math.sin(i * 3.7),
          0.065 + (i % 4) * 0.041,
        )
      }
      for (let i = 0; i < 5; i++)
        oval(
          g,
          0xcaffff,
          -0.3 + 0.73 * Math.sin(4 * i),
          1.054,
          0.51 * Math.cos(i * 2.5),
          0.16,
          0.011,
          0.04,
        )
      break
    }
  }
}

// Keep the moving parts separate from the baked pool surround.
export function poolSurface(scene, x, z) {
  const surface = new T.Mesh(
    new T.PlaneGeometry(12.26, 8.26),
    new T.MeshBasicMaterial({
      color: 0x10dafa,
      transparent: true,
      opacity: 0.49,
      depthWrite: false,
    }),
  )
  surface.rotation.x = -Math.PI / 2
  surface.position.set(x, -0.145, z)
  scene.add(surface)
  const ring = group(scene, x, z)
  for (let i = 0; i < 8; i++) {
    const arc = new T.TorusGeometry(1.19, 0.34, 12, 10, Math.PI / 4)
    part(ring, arc, i % 2 ? white : pink, 0, 0, 0).rotation.set(-Math.PI / 2, 0, (i * Math.PI) / 4)
  }
  bake(ring)
  const duck = group(scene)
  oval(duck, gold, 0, 0, 0, 1.01, 0.57, 1.24)
  oval(duck, 0xffda29, 0, 0.72, 0.64, 0.72, 0.7, 0.68)
  oval(duck, 0xff7721, 0, 0.54, 1.26, 0.47, 0.15, 0.36)
  for (const sign of [-1, 1]) {
    oval(duck, 0xffcf20, 0.84 * sign, 0.1, -0.15, 0.32, 0.3, 0.72)
    oval(duck, navy, 0.365 * sign, 0.86, 1.21, 0.111, 0.15, 0.096)
    oval(duck, white, 0.365 * sign, 0.916, 1.29, 0.042)
  }
  bake(duck)
  const gleams = new T.InstancedMesh(
    smallOval,
    new T.MeshBasicMaterial({ color: 0xabf9ff, transparent: true, opacity: 0.61 }),
    72,
  )
  gleams.position.set(x, -0.125, z)
  scene.add(gleams)
  const dummy = new T.Object3D()
  return (t) => {
    duck.position.set(
      x - 2.81 + 0.7 * Math.sin(0.67 * t),
      0.125 + 0.065 * Math.sin(2.2 * t),
      z + 1.19 + 0.51 * Math.cos(0.92 * t),
    )
    duck.rotation.set(
      0.07 * Math.sin(t),
      0.73 + 0.38 * Math.cos(t * 0.81),
      0.07 * Math.cos(t * 1.61),
    )
    ring.position.set(
      x + 1.6 + Math.sin(0.81 * t) * 0.65,
      -0.052 + 0.045 * Math.sin(t * 2),
      z - 0.7 + 0.41 * Math.cos(t * 0.71),
    )
    ring.rotation.set(0.05 * Math.cos(2 * t), t * 0.23, 0.06 * Math.sin(1.8 * t))
    for (let i = 0; i < gleams.count; i++) {
      const phase = t * 1.77 + i * 3.71
      dummy.position.set(
        5.43 * Math.sin(i * 15.3) + 0.21 * Math.sin(phase),
        0,
        3.98 * Math.sin(i * 7.37) + 0.15 * Math.sin(0.84 * phase),
      )
      dummy.scale.set(0.24 + 0.19 * Math.sin(phase), 0.006, 0.052 + 0.033 * Math.cos(phase))
      dummy.updateMatrix()
      gleams.setMatrixAt(i, dummy.matrix)
    }
    gleams.instanceMatrix.needsUpdate = true
  }
}
// Garden features are baked in local space and reuse the villa finishes.
export function gardenDecor(scene, place) {
  const border = group(scene)
  const bed = group()
  box(bed, 0xf4e4d4, 0, 0.18, 0, 4.98, 0.52, 1.6, 0.1)
  box(bed, 0x236745, 0, 0.47, 0, 4.79, 0.14, 1.38)
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.36,
      z = 0.32 * Math.sin(i * 2.1)
    oval(
      bed,
      [0x219664, 0x6aba33, 0x27ac62][i % 3],
      x,
      0.62,
      z,
      0.48,
      0.38 + 0.12 * Math.sin(i),
      0.47,
    )
    for (let j = 0; j < 3; j++)
      oval(
        bed,
        [pink, 0xffc321, white, 0xff6f46][i % 4],
        x + 0.19 * Math.sin(j * 2.09),
        1 + 0.12 * Math.sin(i),
        z + 0.17 * Math.cos(j * 2.09),
        0.112,
        0.104,
        0.11,
      )
  }
  bake(bed)
  function row(x, z, count, yaw) {
    for (let i = 0; i < count; i++) {
      const g = group(border, x + Math.cos(yaw) * 5 * i, z - Math.sin(yaw) * 5 * i, yaw)
      g.add(bed.clone())
    }
  }
  row(-20, 34.93, 9, 0)
  row(-20, -49.33, 9, 0)
  for (const side of [-1, 1]) {
    row(23.46 * side, -45.5, 16, -Math.PI / 2)
    for (let i = 0; i < 11; i++) {
      const z = -46 + i * 7.7
      place(border, 'trees', side * (30 + Math.sin(i * 2)), 0, z, 1.7 + 0.5 * Math.cos(i), i)
      box(border, 0xfff2cc, side * 26.35, 0, z, 2.65, 0.12, 7.67)
    }
  }
  for (let i = -5; i <= 5; i++) place(border, 'trees', i * 5, 0, 39 + 1.7 * Math.sin(i * 7), 1.7, i)
  bake(border)
  border.updateMatrixWorld(true)
  border.traverse((n) => (n.matrixAutoUpdate = false))
  const deck = group(scene)
  for (const x of [-21.7, 21.7])
    for (const z of [17.5, 23, 28.5, 33.6]) {
      box(deck, white, x, 0.99, z, 0.68, 2, 0.68, 0.08)
      box(deck, navy, x, 2, z, 0.72, 0.14, 0.72, 0.04)
      box(deck, 0xffdd7a, x, 2.28, z, 0.48, 0.5, 0.48, 0.07)
      box(deck, navy, x, 2.55, z, 0.65, 0.1, 0.65, 0.04)
    }
  // Twin steel pool rails with submerged steps.
  for (const x of [-3.95, -2.83]) {
    tube(deck, 0xb8d8ed, x, 0.45, 21.54, 0.072, 0.9)
    tube(deck, 0xb8d8ed, x, -0.5, 22.46, 0.072, 2.8)
    part(deck, new T.TorusGeometry(0.46, 0.072, 8, 18, Math.PI), 0xe9f5ff, x, 0.9, 22).rotation.y =
      Math.PI / 2
    tube(deck, navy, x, 0.03, 21.54, 0.14, 0.06)
  }
  for (let i = 0; i < 3; i++)
    box(deck, 0x8df6ff, -3.39, -0.43 - i * 0.57, 22.46, 1.16, 0.035, 0.17, 0.017)
  bake(deck)
  deck.updateMatrixWorld(true)
  deck.traverse((n) => (n.matrixAutoUpdate = false))
}

function parasol(g, color) {
  tube(g, white, 0, 0.12, 0, 0.53, 0.23, 0.58)
  tube(g, oak, 0, 1.89, 0, 0.073, 3.61)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      c = i % 2 ? white : color
    part(g, new T.CylinderGeometry(0.08, 2.02, 0.77, 2, 1, true, a, Math.PI / 6), c, 0, 3.64, 0)
    part(g, new T.CylinderGeometry(2.02, 2.02, 0.18, 2, 1, true, a, Math.PI / 6), c, 0, 3.165, 0)
  }
  oval(g, gold, 0, 4.05, 0, 0.17, 0.12, 0.17)
}
