import * as T from 'three'
import { collection } from '../collection/pack.js'
import { addContactShadow } from '../collection/finish.js'
import { toonSun } from '../shadows.js'
import { props, walls, furniture, wings } from '../../server/villa.js'
import { bake, group, box, disguise, furnish, navy, white, aqua, poolSurface } from './models.js'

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
  rug(0, f ? -2.65 : -3.24, 8.34, 5.93, f ? '#434270' : '#5471af', '#a6cbfc')
  if (f) for (const z of [-6.65, 6.65]) rug(-9.8, z, 6.7, 6, '#498eaa', '#9ee4e9')
  else rug(-9.53, 6.63, 6.8, 5.45, '#49a9a7', '#b8fff6')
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

  box(garden, 0x77c648, 24, -0.36, 2, 142, 0.5, 108)
  for (const [x, z] of wings) {
    for (let i = -4; i <= 4; i++) {
      place(garden, 'trees', x + i * 5, -0.35, z - 19, 1.32, i)
      place(garden, 'bushes', x + i * 5, -0.15, z - 17.5, 1.8)
      if (!x) place(garden, 'bushes', i * 5, 0, 35, 2.2)
      if (x) place(garden, 'palm', x + i * 5, 0, z + 19, 1.4, i)
    }
    for (let i = -3; i <= (x ? 3 : 6); i++) {
      place(garden, 'palm', x + (x ? 25 : -25), 0, z + i * 5, 1.55, i)
      place(garden, 'bushes', x + (x ? 23.6 : -23.6), 0, z + i * 5, 2)
      if (Math.abs(z + i * 5) > 3) place(garden, 'bushes', x + (x ? -24 : 24), 0, z + i * 5, 2)
    }
  }
  let updateWater
  const steps = group(scene)
  for (let i = 0; i < 20; i++) {
    const x = 22.2 + i * 0.4,
      y = 0.2 * (i + 1)
    box(steps, navy, x, y / 2 - 0.07, 0, 0.4, y + 0.12, 4.9)
    box(steps, white, x, y - 0.06, 0, 0.418, 0.12, 4.92, 0.044)
    box(steps, aqua, x - 0.215, y - 0.085, 0, 0.018, 0.045, 4.75)
    for (const sign of [-1, 1])
      if (i % 3 === 0) box(steps, navy, x, y + 0.34, sign * 2.29, 0.085, 0.84, 0.085)
  }
  for (const sign of [-1, 1]) {
    box(steps, white, 26, 2.88, sign * 2.29, 9, 0.16, 0.22, 0.07).rotation.z = Math.atan(0.5)
    box(steps, aqua, 26, 2.78, sign * 2.29, 9, 0.07, 0.17).rotation.z = Math.atan(0.5)
    box(garden, white, sign * 22, 0.52, 25, 0.5, 1.1, 18, 0.13)
  }
  box(garden, white, 0, 0.52, 34, 44, 1.1, 0.5, 0.13)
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
    box(level, navy, cx, -2.14, cz, 44, 4.24, 32)
    if (f) for (const y of [-0.24, -3.65]) box(level, aqua, cx, y, cz, 44.1, 0.08, 32.1)
    for (const [x, z, w, d, outer] of walls) {
      if (x > 26 !== Boolean(f)) continue
      const segment = group(level, x, z)
      const h = outer ? (w > d && z > cz ? 1.18 : 2.22) : w > d ? 0.92 : 1.55
      box(segment, 0xf6faff, 0, h / 2, 0, w, h, d, outer ? 0.19 : 0.11)
      box(segment, navy, 0, 0.16, 0, w + 0.022, 0.26, d + 0.022, 0.06)
      box(segment, aqua, 0, 0.29, 0, w + 0.04, 0.05, d + 0.04, 0.024)
      if (outer && d > w)
        for (const sign of [-1, 1]) {
          box(segment, navy, 0, h / 2, (sign * d) / 2, 0.61, h - 0.3, 0.12, 0.06)
          box(segment, aqua, 0, h / 2, sign * (d / 2 + 0.065), 0.22, h - 0.66, 0.035)
        }
      bake(segment)
    }
    for (const [name, x, z, , , yaw] of furniture[f]) {
      const unit = group(level, x, z, yaw)
      if (['boxes', 'picnic', 'bar', 'palm'].includes(name)) {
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
    for (const { kind, x, z } of props[f]) group(level, x, z).add(copies[kind].clone())
    level.updateMatrixWorld(true)
    level.traverse((n) => (n.matrixAutoUpdate = false))
  }
  return { copies, updateWater }
}
