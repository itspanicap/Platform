import * as T from 'three'
import { group, box, tube, oval, bake } from './models.js'
import { graffiti, streets } from './paintwork.js'

const dark = 0x242747,
  steel = 0x525d87,
  white = 0xeaf6ff,
  cyan = 0x43faff,
  coral = 0xff504e,
  yellow = 0xffbb24
function ring(g, c, x, y, z, r, t) {
  const m = new T.Mesh(new T.TorusGeometry(r, t, 8, 48), new T.MeshBasicMaterial({ color: c }))
  g.add(m)
  m.position.set(x, y, z)
  m.rotation.x = Math.PI / 2
  return m
}

export function planet(g) {
  oval(g, 0x8844f2, 0, 0, 0, 1.12)
  for (const [h, r, c] of [
    [0.56, 0.982, 0xff67ad],
    [0.35, 1.07, 0xff918c],
    [-0.35, 1.074, 0x532cd1],
    [-0.59, 0.97, 0x6632bf],
  ])
    tube(g, c, 0, h, 0, r, 0.14, r + 0.04 * Math.sign(h))
  const belt = group(g)
  belt.rotation.z = 0.38
  ring(belt, 0xffc955, 0, 0, 0, 1.54, 0.105)
  ring(belt, 0xfff794, 0, 0, 0, 1.78, 0.034)
  oval(belt, cyan, -1.35, 0, 0.92, 0.23)
}

export function landmark(g, name, w, d, f) {
  switch (name) {
    case 'flightBench':
      for (const x of [-1.2, 0, 1.2]) {
        box(g, steel, x, 0.4, 0, 1, 0.8, 1.05, 0.16)
        box(g, white, x, 0.78, 0, 1.13, 0.34, 1.12, 0.15)
        box(g, 0xef6648, x, 1.24, -0.42, 1.13, 1.25, 0.35, 0.17).rotation.x = -0.18
        box(g, white, x, 1.66, -0.3, 0.72, 0.33, 0.16, 0.07)
      }
      break
    case 'railSeat':
      for (const x of [-1.5, 1.5]) box(g, dark, x, 0.38, 0, 0.18, 0.76, 1)
      for (const z of [-0.42, 0, 0.42]) box(g, 0x36c5ca, 0, 0.76, z, 4, 0.18, 0.36, 0.06)
      box(g, 0xffad49, 0, 1.22, -0.52, 4, 0.64, 0.18, 0.07)
      break
    case 'dumpster':
      box(g, 0x168678, 0, 0.94, 0, w, 1.82, d, 0.18)
      for (const x of [-1.66, -1, 1, 1.66]) box(g, 0x33b891, x, 0.95, 0, 0.16, 1.61, d + 0.12)
      box(g, 0x264864, 0, 1.92, 0, w + 0.1, 0.26, d + 0.14, 0.11)
      box(g, yellow, 0, 1.25, d / 2, 1.37, 0.55, 0.12)
      break
    case 'pallet':
      for (const s of [-1, 1]) {
        box(g, 0x8136bd, s * (w / 2 - 0.12), 1.04, 0.06, 0.37, 0.71, 1.42, 0.13)
        box(g, 0xffcb44, s * 0.71, 1.61, -0.36, 0.19, 0.19, 0.09, 0.03)
      }
      for (let j = 0; j < 2; j++)
        for (let i = -2; i <= 2; i++)
          box(g, 0xb56236, (i * w) / 5, 0.18 + j * 0.26, 0, w / 5 - 0.06, 0.21, d, 0.04)
      for (const s of [-1, 1]) {
        box(g, 0x7030aa, (s * w) / 4, 0.76, 0, w * 0.49, 0.52, d, 0.21)
        box(g, 0x9454e5, (s * w) / 4, 1.32, -0.63, w * 0.49, 1.38, 0.55, 0.21).rotation.x = -0.15
        box(
          g,
          s > 0 ? yellow : cyan,
          s * w * 0.34,
          1.26,
          -0.18,
          0.82,
          0.75,
          0.42,
          0.17,
        ).rotation.z = s * 0.28
      }
      break
    case 'board':
      for (const x of [-0.9, 0.9])
        for (const z of [-0.4, 0.4]) tube(g, coral, x, 0.28, z, 0.26, 0.21).rotation.x = 1.57
      box(g, 0xffb63b, 0, 0.59, 0, w, 0.2, d, 0.09)
      for (const s of [-1, 1]) {
        box(g, coral, s * 1.22, 0.64, 0, 0.45, 0.21, d, 0.09).rotation.z = s * 0.3
        tube(g, 0x24b4de, s * 0.7, 0.95, 0, 0.16, 0.5)
        tube(g, white, s * 0.7, 1.21, 0, 0.17, 0.07)
      }
      box(g, white, 0, 0.77, 0, 0.8, 0.12, 0.79, 0.04).rotation.y = 0.23
      break
    case 'dj':
      box(g, dark, 0, 0.73, 0, w, 1.46, d, 0.12)
      for (const s of [-1, 1]) {
        tube(g, steel, s, 1.5, 0, 0.8, 0.16)
        tube(g, dark, s, 1.62, 0, 0.7, 0.11)
        tube(g, s > 0 ? cyan : coral, s, 1.69, 0, 0.26, 0.08)
      }
      for (let i = -5; i <= 5; i++) {
        const h = 0.48 + 0.52 * Math.sin(i * 3.7) ** 2
        box(g, i % 2 ? cyan : 0xff36ae, i * 0.32, h / 2 + 0.2, 1, 0.22, h, 0.12)
      }
      break
    case 'foodCart':
      box(g, coral, 0, 0.75, 0, 3.8, 1.46, 2.5, 0.17)
      box(g, white, 0, 1.49, 0, 4, 0.19, 2.65, 0.07)
      for (const x of [-1.58, 1.58]) {
        tube(g, steel, x, 2.19, -1, 0.09, 1.4)
        tube(g, dark, x, 0.49, 1.27, 0.51, 0.19).rotation.x = 1.57
        tube(g, yellow, x, 0.49, 1.38, 0.28, 0.05).rotation.x = 1.57
      }
      for (let i = -4; i <= 4; i++)
        box(g, i % 2 ? yellow : coral, i * 0.46, 2.85, -0.58, 0.47, 0.24, 1.84, 0.1).rotation.x =
          0.2
      for (let i = -4; i <= 4; i++)
        box(g, i % 2 ? yellow : coral, i * 0.46, 2.55, 0.29, 0.46, 0.35, 0.11, 0.04)
      box(g, yellow, 0, 0.79, 1.265, 2.36, 0.65, 0.08, 0.04)
      for (let j = -2; j <= 2; j++)
        box(g, coral, 0.39 * j, 0.8, 1.32, 0.17, 0.49, 0.07).rotation.z = -0.43
      for (let i = -2; i <= 2; i++) {
        oval(g, 0xffbe56, i * 0.56, 1.72, 0.5, 0.24, 0.18, 0.48)
        oval(g, 0xca4833, i * 0.56, 1.85, 0.5, 0.1, 0.1, 0.5)
      }
      break
    case 'projector':
    case 'planet': {
      tube(g, dark, 0, 0.27, 0, 2, 0.53, 2.18)
      tube(g, cyan, 0, 0.54, 0, 1.95, 0.12)
      tube(g, steel, 0, 0.68, 0, 1.76, 0.17, 2)
      tube(g, dark, 0, 0.78, 0, 1.42, 0.08)
      ring(g, cyan, 0, 0.85, 0, 1.25, 0.035)
      for (let i = 0; i < 12; i++) {
        const panel = group(g, 0, 0, (i * Math.PI) / 6)
        box(panel, i % 3 ? white : yellow, 0, 0.76, 1.75, 0.61, 0.14, 0.35, 0.05)
      }
      if (name === 'projector') break
      const globe = group(g)
      globe.position.y = 2.38
      planet(globe)
      break
    }
    case 'console':
      box(g, steel, 0, 0.55, 0, w, 1.1, d, 0.2)
      box(g, white, 0, 1.1, 0, w, 0.24, d, 0.11)
      for (let i = -1; i <= 1; i++) {
        const a = group(g, i * w * 0.31, 0, -i * 0.14)
        box(a, dark, 0, 1.78, -0.44, w * 0.305, 1.22, 0.27, 0.11).rotation.x = -0.22
        box(a, i ? 0x2370c9 : 0x6436cc, 0, 1.78, -0.3, w * 0.268, 1, 0.06).rotation.x = -0.22
        for (let j = 0; j < 6; j++) {
          const h = 0.15 + Math.abs(Math.sin(j * 1.5 + i)) * 0.57
          box(
            a,
            i ? cyan : 0xff9beb,
            (j - 2.5) * 0.17,
            1.4 + h / 2,
            -0.16,
            0.11,
            h,
            0.04,
          ).rotation.x = -0.22
          box(a, [dark, cyan, coral][j % 3], (j - 2.5) * 0.18, 1.27, 0.5, 0.145, 0.09, 0.25, 0.025)
        }
      }
      break
    case 'cell':
    case 'pod':
    case 'engine': {
      const engine = name === 'engine',
        pod = name === 'pod'
      const glow = engine ? 0xff8734 : pod ? 0x83ff90 : cyan
      g.scale.set(w / 3, 1, w / 3)
      tube(g, dark, 0, 0.28, 0, 1.4, 0.56, 1.5)
      tube(g, glow, 0, 0.64, 0, 1.31, 0.22)
      tube(g, steel, 0, 0.86, 0, 1.44, 0.26)
      for (let i = 0; i < 8; i++) {
        const a = group(g, 0, 0, (i * Math.PI) / 4)
        box(a, i % 2 ? white : yellow, 0, 0.54, 1.33, 0.38, 0.92, 0.26, 0.07)
      }
      if (pod) {
        oval(g, 0x45e976, 0, 1.6, 0, 1.03, 0.98, 0.93)
        for (const s of [-1, 1]) {
          oval(g, dark, s * 0.41, 1.89, 0.74, 0.22, 0.33, 0.12).rotation.z = -s * 0.38
          oval(g, white, s * 0.41, 2, 0.85, 0.06)
          tube(g, 0x37bb84, s * 0.53, 2.45, 0, 0.055, 0.85).rotation.z = -s * 0.5
          oval(g, glow, s * 0.73, 2.82, 0, 0.15)
        }
        ring(g, cyan, 0, 1.05, 0, 1.22, 0.06)
      } else {
        for (let j = 0; j < 4; j++) tube(g, j % 2 ? steel : glow, 0, 1.1 + 0.25 * j, 0, 1.18, 0.25)
        tube(g, dark, 0, 2, 0, 1.31, 0.21)
        for (let i = 0; i < 10; i++) {
          const a = group(g, 0, 0, (i * Math.PI) / 5)
          box(a, white, 0, 2.09, 1.1, 0.56, 0.25, 0.38, 0.06)
        }
        ring(g, glow, 0, 2.15, 0, 0.9, 0.07)
        oval(g, glow, 0, 2.12, 0, 0.74, 0.4, 0.74)
        oval(g, 0xfff5b5, 0, 2.43, 0, 0.43, 0.17, 0.43)
      }
      break
    }
    case 'cargo':
      box(g, dark, 0, 0.86, 0, w, 1.72, d, 0.14)
      box(g, 0xef6d2e, 0, 0.96, 0, w - 0.14, 1.67, d + 0.06, 0.1)
      for (let i = -3; i <= 3; i++) box(g, yellow, (i * w) / 8, 0.96, 0, 0.17, 1.77, d + 0.13, 0.06)
      for (const x of [-1, 1]) box(g, steel, x * (w / 2 - 0.28), 1, 0, 0.32, 1.95, d + 0.16, 0.06)
      box(g, dark, 0, 1, d / 2 + 0.1, 0.86, 0.65, 0.21, 0.05)
      box(g, cyan, 0, 1, d / 2 + 0.22, 0.54, 0.16, 0.04)
      break
    case 'tower':
      for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, dark, x, 0.6, z, 0.27, 1.2, 0.27)
      tube(g, 0xcc5534, 0, 2, 0, 1.79, 2.4)
      for (let i = 0; i < 22; i++)
        box(
          group(g, 0, 0, (i * Math.PI) / 11),
          i % 2 ? 0xff9950 : 0xeb793a,
          0,
          2,
          1.77,
          0.46,
          2.3,
          0.12,
        )
      for (const y of [1, 2.7, 3.1]) tube(g, dark, 0, y, 0, 1.86, 0.14)
      tube(g, 0x258caa, 0, 3.62, 0, 0.22, 0.86, 2.01)
      for (const x of [-0.38, 0.38]) box(g, steel, x, 1.65, 1.9, 0.097, 3.3, 0.12)
      for (let i = 0; i < 9; i++) box(g, white, 0, 0.28 + 0.36 * i, 1.94, 0.83, 0.082, 0.1)
      for (let i = 0; i < 8; i++) {
        const seam = group(g, 0, 0, (Math.PI * i) / 4)
        box(seam, 0x56bace, 0, 3.65, 1.1, 0.065, 0.084, 1.81).rotation.x = 0.41
      }
      tube(g, cyan, 0, 4.07, 0, 0.25, 0.15)
      break
    case 'solar':
      box(g, steel, 0, 0.4, 0, w - 0.3, 0.8, d - 0.3, 0.14)
      box(g, white, 0, 1, 0, w, 0.23, d, 0.08).rotation.x = 0.22
      for (let i = -3; i <= 3; i++)
        for (let j = -1; j <= 1; j++)
          box(
            g,
            (i + j) % 3 ? 0x4058b7 : 0x4978dc,
            (i * w) / 7.15,
            1.13 - j * 0.21,
            j * 0.96,
            w / 7.6,
            0.05,
            0.92,
          ).rotation.x = 0.22
      break
    case 'fans':
      box(g, steel, 0, 0.8, 0, w, 1.6, d, 0.16)
      box(g, 0xc1d7ea, 0, 1.56, 0, w, 0.27, d, 0.1)
      for (const s of [-1, 1]) {
        const a = group(g, s * 1.18, 0)
        tube(a, dark, 0, 1.71, 0, 1, 0.06)
        for (let i = 0; i < 6; i++)
          oval(
            group(a, 0, 0, (i * Math.PI) / 3),
            0x859aba,
            0,
            1.76,
            0.53,
            0.17,
            0.04,
            0.43,
          ).rotation.y = 0.46
        tube(a, white, 0, 1.81, 0, 0.23, 0.1)
        for (let j = 0; j < 5; j++) box(a, dark, 0, 0.48 + j * 0.18, 1.5, 1.8, 0.085, 0.09)
      }
      break
    case 'hoop':
      box(g, dark, 0, 1.5, 0, 0.26, 3, 0.26)
      box(g, white, 0, 3.12, -0.15, 3, 1.85, 0.18, 0.08)
      box(g, coral, 0, 3, -0.26, 1.34, 0.94, 0.05)
      box(g, white, 0, 3, -0.3, 1.12, 0.74, 0.05)
      ring(g, coral, 0, 2.62, -0.91, 0.61, 0.08)
      for (let i = 0; i < 10; i++)
        box(
          group(g, 0, -0.91, (i * Math.PI) / 5),
          white,
          0,
          2.28,
          0.49,
          0.04,
          0.68,
          0.04,
        ).rotation.x = 0.31
      break
    case 'mural': {
      box(g, dark, 0, 2.08, 0, w, 4.16, d, 0.11)
      for (const s of [-1, 1]) {
        box(g, s > 0 ? cyan : 0xff479a, s * (w / 2 - 0.09), 2.1, 0.47, 0.11, 3.96, 0.05)
        for (let j = 0; j < 5; j++)
          box(
            g,
            j % 2 ? cyan : 0xff479a,
            s * (w / 2 - 0.21),
            0.48 + j * 0.79,
            0.5,
            0.21,
            0.16,
            0.05,
          )
      }
      const art = new T.Mesh(
        new T.PlaneGeometry(w - 0.3, Math.min(3.88, w * 0.46)),
        new T.MeshBasicMaterial({ map: graffiti(f ? 0 : 1), transparent: true, depthWrite: false }),
      )
      art.position.set(0, 2.1, 0.46)
      g.add(art)
      for (const x of [-w * 0.39, 0, w * 0.39])
        box(g, yellow, x, 4.22, 0.33, 1.25, 0.16, 0.38, 0.04)
      break
    }
    default:
      throw new Error('Unknown landmark: ' + name)
  }
}

export function surroundings(parent, id) {
  const orbit = id === 'orbit'
  const sky = group(parent)
  if (orbit) {
    const points = []
    for (let i = 1; i < 640; i++)
      points.push(
        46 * Math.sin(i * 78.3),
        4 + Math.sin(i * 2.84) * 11,
        -57 + 6 * Math.sin(i * 1.17),
      )
    const moon = group(sky, -5, -57)
    moon.position.y = 6.5
    oval(moon, 0x4966ce, 0, 0, 0, 3.9)
    for (const [x, y, r] of [
      [-1, 1, 0.81],
      [1.2, 1.2, 0.42],
      [0, 2.15, 0.46],
    ])
      oval(moon, 0x384eac, x, y, 3.58 - (x * x + y * y) * 0.12, r, r, r * 0.6)

    for (let i = 0; i < 2600; i++)
      points.push(
        65 * Math.sin(77.4 * i),
        -7 - 12 * Math.abs(Math.sin(i * 3)),
        80 * Math.sin(12.3 * i) - 15,
      )
    const stars = new T.BufferGeometry()
    stars.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    sky.add(new T.Points(stars, new T.PointsMaterial({ color: 0xc0eeff, size: 0.115 })))
    for (const [x, z, r] of [
      [-32, -40, 6],
      [31, 0, 5],
      [2, -60, 6],
      [-32, 25, 4],
    ]) {
      const g = group(sky, x, z)
      g.position.y = -5
      g.scale.setScalar(r)
      planet(g)
    }
  } else {
    for (let i = -6; i <= 6; i++) {
      const x = i * 4.5,
        y = 7.8 + 2.8 * Math.sin(i * 5.17 + 0.74),
        z = -56 - Math.cos(i * 2.1) * 2
      const color = [0x8173b3, 0x9d84c5, 0x7789c8][Math.abs(i) % 3]
      box(sky, color, x, y - 9, z, 4, 18, 4.5)
      box(sky, 0xe0b1d2, x, y, z, 4.16, 0.29, 4.69)
      box(sky, color, x - 0.32, y + 0.44, z, 2.15, 1.1, 2.42)
      for (let j = 1; j <= 5; j++)
        for (let k = -1; k <= 1; k++)
          box(
            sky,
            (i + j + k) % 3 ? 0x514c89 : 0xffce71,
            x + k * 1.1,
            y - j * 1.21,
            z + 2.26,
            0.66,
            0.74,
            0.06,
          )
    }
    box(sky, 0x7673aa, 0, -16, 0, 130, 1, 180)
    const roads = new T.Mesh(
      new T.PlaneGeometry(64, 96),
      new T.MeshBasicMaterial({ map: streets() }),
    )
    roads.rotation.x = -Math.PI / 2
    roads.position.set(0, -15.46, -7)
    parent.add(roads)
    const districts = new Map()
    for (let i = -5; i <= 5; i++)
      for (let j = -8; j <= 5; j++) {
        if (Math.abs(i) < 3 && j >= -5 && j <= 3) continue
        const x = i * 9.8,
          z = j * 9.8,
          h = 8 + 6 * Math.sin(i * 7 + j * 2.6)
        const key = Math.floor((i + 1) / 3) * 10 + Math.floor((j + 1) / 4)
        if (!districts.has(key)) districts.set(key, group(parent))
        const district = districts.get(key)
        const color = [0x7083bd, 0x9796cd, 0x6070a0, 0xc68baf][Math.abs(i + j) % 4]
        box(district, color, x, h / 2 - 16, z, 8, h, 8)
        box(district, 0xcab8d9, x, h - 16, z, 8.3, 0.45, 8.3)
        box(district, color, x + 1, h - 15.2, z, 3, 1.5, 4)
        for (let y = 2; y < h - 1; y += 2)
          for (let k = -2; k <= 2; k += 2) {
            const c = Math.sin(i * j + k + y) > 0.45 ? 0xffcd75 : 0x48437d
            box(district, c, x + k, y - 16, z + 4, 1.22, 1, 0.06)
            box(district, c, x - 4 * Math.sign(i), y - 16, z + k, 0.06, 1, 1.22)
          }
      }
    for (const d of districts.values()) bake(d)
  }
  bake(sky)
}
