import { wallShell } from './walls.js'
import * as T from 'three'
import { collection } from '../collection/pack.js'
import { addContactShadow } from '../collection/finish.js'
import { toonSun } from '../shadows.js'
import { props, walls, furniture, wings, stairCount } from '../../server/villa.js'
import {
  bake,
  group,
  box,
  disguise,
  furnish,
  navy,
  white,
  oak,
  oval,
  poolSurface,
} from './models.js'

// Bake parquet, tile joints, woven rugs and soft contact shadows into one floor map.
function floorMap(f) {
  const tile = document.createElement('canvas')
  tile.width = 44 * 48
  tile.height = (f ? 32 : 50) * 48
  const c = tile.getContext('2d')
  c.scale(48, 48)
  c.translate(22, 16)
  function rect(x, z, w, d, r, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, r)
    c.fill()
  }
  rect(0, 0, 44, 32, 0, '#c7cad5')
  for (let i = 0; i < 26; i++)
    for (let j = 0; j < 20; j++)
      rect(
        (i - 12.5) * 1.75,
        (j - 9.5) * 1.75,
        1.73,
        1.73,
        0.02,
        (i + j) % 3 ? '#ecebf1' : '#e6e7ef',
      )
  function wood(x, z, w, d) {
    c.save()
    c.beginPath()
    c.rect(x - w / 2, z - d / 2, w, d)
    c.clip()
    c.fillStyle = '#bd8761'
    c.fillRect(-22, -16, 44, 50)
    const colors = ['#edbc8c', '#f0c190', '#efbd8d', '#f5ca9d', '#f3c698']
    for (let i = 0; i < 102; i++)
      for (let j = 0; j < 15; j++) {
        const xx = -26 + j * 3.82 + ((i * 1.76) % 3.82),
          zz = -16 + i * 0.5
        rect(xx, zz, 3.8, 0.489, 0.013, colors[(i * 3 + j * 2) % 5])
        for (let k = 0; k < 5; k++)
          rect(xx + Math.sin(k + i), zz - 0.17 + k * 0.08, 0.92, 0.012, 0.005, '#ba6e3518')
      }
    c.restore()
  }
  wood(0, -5.5, 12, 21)
  for (const sign of [-1, 1]) wood(sign * 18, 0, 8, 32)
  wood(f ? -10 : 10, 0, 8, 32)
  if (f) wood(0, 10, 12, 12)
  else {
    rect(0, 25, 44, 18, 0, '#83c948')
    for (let i = 0; i < 22; i++)
      for (let j = 0; j < 9; j++) if ((i + j) % 2) rect(-21 + i * 2, 17 + j * 2, 2, 2, 0, '#8bd050')
    wood(1, 25, 17, 14)
    wood(15, 26, 10, 14)
    for (let i = 0; i < 6; i++) rect(-17, 17 + i * 1.25, 2.4, 1, 0.13, '#fff1c8')
  }
  function rug(x, z, w, d, color, line) {
    for (const [inset, fill] of [
      [0, '#59497844'],
      [0.065, color],
      [0.38, line],
      [0.45, color],
      [0.56, line],
      [0.6, color],
    ]) {
      rect(x, z, w - inset, d - inset, 0.48, fill)
    }
    for (let i = 0; i < w * 9; i++)
      rect(x - w * 0.5 + i / 9, z, 0.018, d - 0.63, 0.006, '#ffffff0d')
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        c.save()
        c.translate(x + s * (w / 2 - 0.63), z + t * (d / 2 - 0.62))
        c.rotate(Math.PI / 4)
        rect(0, 0, 0.24, 0.24, 0.02, line)
        c.restore()
      }
  }
  if (f) rug(0, -2.65, 8.34, 5.93, '#434270', '#a6cbfc')
  else rug(-3.41, -3.8, 4.6, 6.21, '#5471af', '#a6cbfc')
  if (f) for (const z of [-6.65, 6.65]) rug(-9.8, z, 6.7, 6, '#498eaa', '#9ee4e9')
  else rug(-9.53, 6.63, 6.8, 5.45, '#49a9a7', '#b8fff6')
  if (!f) rug(-9.15, -12.24, 1.66, 3.08, '#477880', '#f7d097')
  c.translate(-wings[f][0], -wings[f][1])
  for (const [x, z, w, d] of [...walls, ...furniture[f].map((a) => a.slice(1))]) {
    c.shadowColor = '#44305b99'
    c.shadowBlur = 29
    c.shadowOffsetX = 8
    c.shadowOffsetY = -4
    rect(x, z, w, d, Math.min(0.2, d / 2, w / 2), '#42304c45')
  }
  c.shadowColor = 'transparent'
  for (const { x, z, kind } of props[f])
    if (kind === 'light') {
      const glow = c.createRadialGradient(x, z, 0, x, z, 1.62)
      glow.addColorStop(0, '#fff09be6')
      glow.addColorStop(1, '#ffb31c00')
      rect(x, z, 3.4, 3.4, 0, glow)
    }
  const texture = new T.CanvasTexture(tile)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function buildVilla(scene) {
  const { models } = collection()
  const copies = {}
  const garden = group(scene)
  scene.add(toonSun())
  scene.background = new T.Color(0x76dce2)
  function place(parent, name, x, y, z, s = 1, yaw = 0) {
    const pivot = group(parent, x, z, yaw)
    pivot.position.y = y
    pivot.scale.setScalar(s)
    pivot.add(models[name].clone())
    return pivot
  }
  for (const p of props.flat()) {
    if (copies[p.kind]) continue
    if (p.kind === 'cat' || p.kind === 'bin') {
      const g = group()
      place(g, p.kind === 'cat' ? 'cat' : 'trashcan', 0, 0, 0, p.kind === 'cat' ? 1.32 : 0.74)
      copies[p.kind] = g
    } else {
      copies[p.kind] = disguise(p.kind)
      addContactShadow(copies[p.kind], 0.91, 0.76)
    }
  }

  const viewer = new T.Vector3()
  box(garden, 0x77c648, 0, -0.36, -7, 110, 0.5, 130)
  for (let i = -4; i <= 4; i++) {
    place(garden, 'trees', i * 5, -0.35, -51 + Math.sin(i), 1.6, i)
    place(garden, 'bushes', i * 5, 0, 35, 2.2)
  }
  for (const side of [-1, 1]) {
    for (let i = -9; i <= 6; i++) {
      place(
        garden,
        'palm',
        side * (25 + Math.sin(i)),
        0,
        i * 5 + Math.cos(i),
        1.58 + 0.3 * Math.sin(i),
        i,
      )
      place(garden, 'bushes', side * 23.65, 0, i * 5, 2)
    }
    box(garden, white, side * 22, 0.67, 25, 0.5, 1.4, 18, 0.13)
  }
  box(garden, white, 0, 0.67, 34, 44, 1.4, 0.5, 0.13)
  let updateWater
  const steps = group(scene)
  // Each oak tread carries the runner over its nose and down the riser.
  const runner = 0x136878,
    brass = 0xf5bd69
  const depth = 10 / stairCount,
    rise = 4 / stairCount
  for (let i = 0; i < stairCount; i++) {
    const z = -6 - (i + 0.5) * depth,
      y = rise * (i + 1),
      front = z + depth / 2
    const width = i === 0 ? 7.46 : i === 1 ? 7.12 : 6.84
    box(steps, 0x84462c, 0, (y - 0.18) / 2, z, width - 0.14, y - 0.16, depth)
    box(
      steps,
      [0xd48e51, 0xe7a25e, 0xd99754, 0xe4a869][i % 4],
      0,
      y - 0.095,
      z,
      width,
      0.19,
      depth + 0.065,
      0.072,
    )
    for (const side of [-1, 1]) {
      box(steps, 0xffdb8b, side * 2.52, y - 0.203, front + 0.004, 1.52, 0.05, 0.024)
      for (let j = 0; j < 7; j++) {
        const phase = i * 19 + j * 3.84 + side
        box(
          steps,
          j % 2 ? 0xc88047 : 0xf0b572,
          side * (2.44 + 0.39 * Math.sin(phase)),
          y + 0.001,
          z - depth * 0.37 + j * 0.102,
          0.48 + 0.34 * Math.cos(phase),
          0.003,
          0.014,
        )
      }
    }
    const strip = (x, width, c, top) => {
      box(steps, c, x, y + top - 0.018, z + 0.018, width, 0.038, depth + 0.034, 0.012)
      box(
        steps,
        c === runner ? 0x093c53 : c,
        x,
        y - rise / 2,
        front + top + 0.007,
        width,
        rise + 0.018,
        0.025,
        0.009,
      )
    }
    strip(0, 3.54, runner, 0.026)
    box(steps, 0x378891, 0, y + 0.03, front - 0.012, 2.84, 0.008, 0.047)
    for (const side of [-1, 1]) {
      strip(side * 1.592, 0.074, brass, 0.036)
      strip(side * 1.444, 0.032, 0xffe6a8, 0.036)
      box(steps, 0x2a8791, side * 1.2, y + 0.029, z, 0.136, 0.01, 0.136).rotation.y = Math.PI / 4
    }
  }
  const glass = new T.MeshBasicMaterial({
    color: 0x9fe5f8,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  })
  for (const side of [-1, 1]) {
    const x = side * 3.4
    const panel = new T.Mesh(new T.BoxGeometry(0.083, 0.78, 10.48), glass)
    panel.position.set(x, 2.77, -11)
    panel.rotation.x = Math.atan(0.4)
    scene.add(panel)
    for (let i = 0; i <= 4; i++) {
      const y = i,
        z = -6 - i * 2.5
      box(steps, navy, x, y + 0.62, z, 0.107, 1.24, 0.14, 0.026)
      box(steps, brass, x, y + 0.32, z, 0.185, 0.15, 0.2, 0.025)
      if (i === 0 || i === 4) {
        box(steps, navy, x, y + 0.58, z, 0.38, 1.15, 0.38, 0.064)
        box(steps, oak, x, y + 0.56, z, 0.405, 0.77, 0.405, 0.065)
        box(steps, brass, x, y + 1.16, z, 0.46, 0.085, 0.46, 0.036)
        box(steps, 0xffedb5, x, y + 1.38, z, 0.36, 0.38, 0.36, 0.078)
        box(steps, navy, x, y + 1.61, z, 0.44, 0.087, 0.44, 0.038)
      }
    }
    for (const [y, w, h, color] of [
      [3.26, 0.295, 0.185, 0x9e532f],
      [3.14, 0.21, 0.076, brass],
      [2.43, 0.17, 0.1, navy],
      [2.16, 0.33, 0.365, 0x914726],
    ]) {
      box(steps, color, x, y, -11, w, h, 10.81, 0.036).rotation.x = Math.atan(0.4)
    }
    // Wood battens frame the opening and continue the stair finish onto the landing.
    for (let j = 0; j < 9; j++)
      box(steps, j % 2 ? oak : 0xbc7747, side * (3.64 + j * 0.236), 2, -15.93, 0.15, 4, 0.17, 0.024)
    box(steps, navy, side * 4.65, 2.23, -15.76, 0.29, 1.78, 0.18, 0.055)
    box(steps, 0xffe2a2, side * 4.65, 2.23, -15.66, 0.16, 1.56, 0.06, 0.028)
  }
  bake(steps)
  for (const [f, [cx, cz]] of wings.entries()) {
    const level = group(scene)
    level.position.y = f * 4
    const floor = new T.Mesh(
      new T.PlaneGeometry(44, f ? 32 : 50),
      new T.MeshBasicMaterial({ map: floorMap(f) }),
    )
    floor.position.set(cx, 0, cz + (f ? 0 : 9))
    floor.rotation.x = -Math.PI / 2
    level.add(floor)
    box(level, 0xe5e3e5, cx, -2.14, cz, 44, 4.24, 32)
    level.add(
      wallShell(
        walls.filter((r) => r[4] === f),
        viewer,
        f * 4,
      ),
    )
    for (const [name, x, z, , , yaw] of furniture[f]) {
      const unit = group(level, x, z, yaw)
      if (name === 'planter') {
        box(unit, white, 0, 0.32, 0, 1.78, 0.68, 6.66, 0.14)
        box(unit, 0x634032, 0, 0.67, 0, 1.52, 0.06, 6.4, 0.03)
        for (let j = 0; j < 7; j++) {
          const z = j * 0.85 - 2.57,
            x = 0.24 * Math.sin(j * 12.64 + z),
            size = 0.46 + 0.24 * Math.cos(j * 3.75)
          for (let k = 0; k < 9; k++) {
            const a = k * 2.4 + j
            const leaf = oval(
              unit,
              [0x0b986c, 0x61c739, 0x429f37, 0x97d640][k % 4],
              x + 0.29 * Math.sin(a),
              0.75 + size * 0.64,
              z + 0.3 * Math.cos(a),
              0.17,
              size,
              0.1,
            )
            leaf.rotation.set(0.25 + 0.11 * k, a, 0, 'YXZ')
          }
        }
        bake(unit)
      } else if (['boxes', 'picnic', 'bar', 'palm'].includes(name)) {
        place(unit, name, 0, 0, 0, name === 'boxes' ? 0.7 : 1.27)
      } else {
        furnish(unit, name, f, place)
        if (name === 'pool') {
          unit.scale.set(2.1, 1, 1.8)
          updateWater = poolSurface(scene, x, z)
          updateWater(0)
        }
        bake(unit)
      }
    }
    for (const { kind, x, z } of props[f])
      group(
        level,
        x,
        z,
        Math.sin(x * 13 + z * 7) * (kind === 'cat' || kind === 'ball' ? 1.5 : 0.33),
      ).add(copies[kind].clone())
    level.updateMatrixWorld(true)
    level.traverse((n) => (n.matrixAutoUpdate = false))
  }
  return { copies, updateWater, viewer }
}
