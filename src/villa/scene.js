import * as T from 'three'
import { collection } from '../collection/pack.js'
import { glass, addContactShadow } from '../collection/finish.js'
import { toonSun } from '../shadows.js'
import { props, walls, furniture, stairs } from '../../server/villa.js'
import { bake, group, box, disguise, furnish, navy, white, aqua, oak } from './models.js'

// Bake parquet, tile joints, woven rugs and soft contact shadows into one floor map.
function floorMap(f) {
  const tile = document.createElement('canvas')
  tile.width = 28 * 64
  tile.height = 20 * 64
  const c = tile.getContext('2d')
  c.scale(64, 64)
  c.translate(14, 10)
  function rect(x, z, w, d, r, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, r)
    c.fill()
  }
  rect(0, 0, 28, 20, 0, '#c7cad5')
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 12; j++)
      rect(
        (i - 7.5) * 1.75,
        (j - 5.5) * 1.75,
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
    c.fillRect(-14, -10, 28, 20)
    const colors = ['#edbc8c', '#f0c190', '#efbd8d', '#f5ca9d', '#f3c698']
    for (let i = 0; i < 42; i++)
      for (let j = 0; j < 10; j++) {
        const xx = -17 + j * 3.82 + ((i * 1.76) % 3.82),
          zz = -10 + i * 0.5
        rect(xx, zz, 3.8, 0.489, 0.013, colors[(i * 3 + j * 2) % 5])
        for (let k = 0; k < 5; k++)
          rect(xx + Math.sin(k + i), zz - 0.17 + k * 0.08, 0.92, 0.012, 0.005, '#ba6e3518')
      }
    c.restore()
  }
  wood(0, -3, 11, 14)
  wood(f ? -9.75 : 9.75, 0, 8.5, 20)
  if (f) wood(0, 7, 11, 6)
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
  for (const [x, z, w, d] of [
    ...walls,
    ...furniture[f].map((a) => a.slice(1)),
    [-14, 0, 0.2, 20],
    [14, 0, 0.2, 20],
    [0, -10, 28, 0.2],
    [0, 10, 28, 0.2],
  ]) {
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
  for (const s of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      place(garden, 'palm', s * 16, -1.2, i * 5.2, 1.42, i)
      place(garden, 'bushes', s * 15.25, -0.6, i * 5.2 + 2, 1.68, i)
      place(garden, 'bushes', i * 6.2, -0.54, s * 11.25, 1.92, i)
      place(garden, 'trees', i * 6.3, -1.55, s * 13.4, 1.45)
    }
    box(garden, 0x88cd59, 0, -1.5, s * 13.51, 35, 2.1, 6.8)
    box(garden, 0x88cd59, s * 17.51, -1.5, 0, 7, 2.1, 20.2)
  }
  const windowMat = glass()
  const floors = [0, 1].map((f) => {
    const level = group(scene)
    const floor = new T.Mesh(
      new T.PlaneGeometry(28, 20),
      new T.MeshBasicMaterial({ map: floorMap(f) }),
    )
    floor.rotation.x = -Math.PI / 2
    level.add(floor)
    const frame = group(level)
    box(frame, navy, 0, -0.55, 0, 28.52, 1, 20.56)
    box(frame, aqua, 0, -0.22, 0, 28.56, 0.09, 20.59)
    for (const [x, z, w, d] of walls) {
      const along = w > d,
        h = along ? 0.75 : 1.55
      box(frame, white, x, h / 2, z, w, h, d)
      box(frame, navy, x, h, z, w + 0.055, 0.125, d + 0.055)
      box(frame, aqua, x, 0.18, z, w + 0.014, 0.065, d + 0.014)
      if (!along)
        for (const s of [-1, 1]) {
          box(frame, navy, x, h * 0.5, z + s * (d / 2 - 0.07), 0.44, h + 0.1, 0.22)
          box(frame, aqua, x, h * 0.5, z + s * (d / 2 + 0.05), 0.22, h * 0.74, 0.035)
        }
    }
    for (const s of [-1, 1]) {
      for (const side of [true, false]) {
        const edge = group(frame, side ? s * 14 : 0, side ? 0 : s * 10, side ? Math.PI / 2 : 0)
        const length = side ? 20 : 28,
          h = !side && s < 0 ? 2.85 : 1.05
        box(edge, white, 0, 0.21, 0, length + 0.4, 0.42, 0.34)
        box(edge, navy, 0, h, 0, length + 0.25, 0.09, 0.16)
        const pane = new T.Mesh(new T.BoxGeometry(length, h - 0.4, 0.06), windowMat)
        pane.position.y = h / 2 + 0.2
        edge.add(pane)
        for (let i = -length / 2; i <= length / 2; i += 2)
          box(edge, navy, i, h / 2, 0, 0.09, h, 0.14)
      }
    }
    for (const x of stairs) {
      const steps = group(frame, x, 0, f ? Math.PI : 0)
      box(steps, navy, 0, 0.024, 0, 2.49, 0.045, 2.86)
      for (let i = 0; i < 8; i++) {
        const z = 1.19 - i * 0.34
        box(steps, 0x515e80, 0, i * 0.05, z, 2.24, 0.15, 0.337)
        box(steps, aqua, 0, i * 0.05 + 0.078, z + 0.12, 2.17, 0.01, 0.042)
      }
      for (const s of [-1, 1]) {
        box(steps, white, s * 1.19, 0.25, 0, 0.16, 0.5, 2.86)
        box(steps, navy, s * 1.19, 0.54, 0, 0.17, 0.09, 2.87)
        for (let i = 0; i < 2; i++)
          box(steps, white, s * 0.25, 0.55, i * 0.51, 0.69, 0.048, 0.155).rotation.y = -s * 0.53
      }
    }
    for (const [name, x, z, , , yaw] of furniture[f]) {
      const unit = group(frame, x, z, yaw)
      furnish(unit, name, f, place)
    }
    bake(frame)
    for (const { kind, x, z } of props[f]) group(level, x, z).add(copies[kind].clone())
    level.updateMatrixWorld(true)
    level.traverse((n) => (n.matrixAutoUpdate = false))
    return level
  })
  return { copies, floors }
}
