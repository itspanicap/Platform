import { roofs, bridges, outline } from './terrain.js'
import { getPlan } from './layouts.js'
import { stairs } from './villa.js'
import { t } from '../i18n.js'

const scale = 8,
  width = 50,
  full = 88,
  local = 32,
  north = -51
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

// Draw once in world coordinates. Pan a square window over the cached plan.
function floorPlan({ id, walls, furniture }) {
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = full * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  c.translate(width / 2, -north)
  function rect(x, z, w, d, color, r = 0) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, r)
    c.fill()
  }
  rect(0, -7, width, full, '#192337')
  if (id === 'villa') {
    rect(0, 25, 44, 18, '#448e71', 1)
    rect(1, 25, 17, 14, '#bf9468', 0.6)
    rect(15, 26, 10, 14, '#bf9468', 0.6)
    for (const [z, room, hall] of [
      [-32, '#876ea0', '#b79abe'],
      [0, '#526e98', '#83a6c6'],
    ]) {
      rect(0, z, 44, 32, room)
      rect(0, z, 44, 4, hall)
      rect(0, z, 12, 32, hall)
    }
  } else if (id === 'roofs') {
    for (const { left, right, top, bottom, y } of roofs) {
      rect(
        (left + right) / 2,
        (top + bottom) / 2,
        right - left,
        bottom - top,
        `hsl(${204 + y * 13} 37% ${40 + y * 6}%)`,
        0.2,
      )
    }
    for (const b of bridges) {
      const { x, z, horizontal, run, width } = b
      c.save()
      c.translate(x, z)
      if (horizontal) c.rotate(Math.PI / 2)
      rect(0, 0, width, run, '#824d31')
      for (let i = 0; i < run; i++) rect(0, i - run / 2 + 0.5, width, 0.79, '#ffda52')
      c.restore()
    }
    rect(-1, 26, 13, 14, '#35aeca')
  } else {
    c.beginPath()
    for (const [x, z] of outline) c.lineTo(x, z)
    c.closePath()
    c.fillStyle = '#416693'
    c.fill()
    c.strokeStyle = '#7ffeff'
    c.lineWidth = 0.36
    c.stroke()
    for (const z of [-37, 6]) rect(0, z, 8, 8, '#4abedb', 4)
  }
  for (const [key, x, z, w, d] of furniture.flat()) {
    if (key === 'pool') {
      rect(x, z, w, d, '#d1fbff', 0.6)
      rect(x, z, w - 1, d - 1, '#15c9fa', 0.36)
      for (let i = 0; i < 3; i++) rect(x - 2 + i * 2, z - 1 + i, 3, 0.28, '#8feaff')
    } else if (key === 'palm') {
      rect(x, z, 2.3, 2.3, '#226c58', 1.15)
      rect(x, z, 1.5, 1.5, '#a1d758', 0.75)
    } else rect(x, z, w, d, key === 'planter' ? '#58b580' : '#2734519e', 0.26)
  }
  for (const [x, z, w, d] of walls)
    rect(x, z, Math.max(w, 0.69), Math.max(d, 0.69), '#faf7ed', 0.13)
  if (id === 'roofs') return canvas
  const half = stairs.halfWidth
  rect(0, (stairs.top + stairs.bottom) / 2, half * 2, stairs.bottom - stairs.top, '#784429')
  for (let z = stairs.top; z < stairs.bottom; z += 1.2)
    rect(0, z + 0.54, half * 2, 0.84, '#ffd34c', 0.12)
  return canvas
}
export function minimap(button) {
  let plan, currentMap
  const canvas = button.firstChild
  const ctx = canvas.getContext('2d')
  let expanded = false,
    previous = '',
    lastTick = -1
  function resize(open) {
    expanded = open
    button.setAttribute('aria-expanded', String(open))
    button.setAttribute('aria-label', t(open ? 'Свернуть карту' : 'Развернуть карту'))
    canvas.width = (open ? width : local) * scale
    canvas.height = (open ? full : local) * scale
    previous = ''
    lastTick = -1
  }
  resize(false)
  button.onclick = () => resize(!expanded)
  function draw(me, scan, tick, signals, id) {
    if (!plan || currentMap !== id) {
      plan = floorPlan(getPlan(id))
      currentMap = id
      previous = ''
    }
    const frame = [
      Math.round(me.x * 10),
      Math.round(me.z * 10),
      Math.round(me.yaw * 10),
      !!scan,
      signals.length,
    ].join('/')
    if (!scan && !signals.length && previous === frame) return
    if (previous !== '' && tick - lastTick < 0.05 && tick >= lastTick) return
    lastTick = tick
    previous = frame
    const depth = expanded ? full : local
    const span = expanded ? width : local
    const left = expanded ? -width / 2 : clamp(me.x - span / 2, -width / 2, width / 2 - span)
    const start = expanded ? north : clamp(me.z - depth / 2, north, north + full - depth)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(plan, (-width / 2 - left) * scale, (north - start) * scale)
    ctx.setTransform(scale, 0, 0, scale, -scale * left, -start * scale)
    ctx.lineJoin = 'round'
    function disc(x, z, r, color) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, z, r, 0, 2 * Math.PI)
      ctx.fill()
    }
    const size = expanded ? 0.68 : 0.7
    for (const pin of signals) {
      const x = clamp(pin.x, left + 2, left + span - 2),
        z = clamp(pin.z, start + 2, start + depth - 2)
      disc(x, z, 1.7 + 1.25 * ((tick * 1.8) % 1), '#ff123988')
      disc(x, z, 1.35, '#421747')
      disc(x, z, 1, '#ff2041')
      disc(x, z, 0.48, '#fff')
    }
    if (scan) {
      const x = clamp(scan.x, left + 2, left + span - 2)
      const z = clamp(scan.z, start + 3, start + depth - 3)
      const radius = size * (3.7 + 0.85 * Math.sin(tick * 6))
      disc(x, z, radius, '#ff385d88')
      disc(x, z, 2.54 * size, '#38132b')
      disc(x, z, 1.97 * size, '#ff405d')
      disc(x, z, 0.88 * size, '#fff4b8')
    }
    ctx.save()
    ctx.translate(me.x, me.z)
    ctx.rotate(-me.yaw)
    ctx.scale(size, size)
    disc(0, 0, 3.57, '#6aff9d45')
    ctx.beginPath()
    ctx.moveTo(0, 3.05)
    ctx.lineTo(-2.22, -1.98)
    ctx.lineTo(0, -1.19)
    ctx.lineTo(2.22, -1.98)
    ctx.closePath()
    ctx.strokeStyle = '#132338'
    ctx.lineWidth = 1.65
    ctx.stroke()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 0.68
    ctx.stroke()
    ctx.fillStyle = '#51ff82'
    ctx.fill()
    ctx.restore()
  }
  return { draw, collapse: () => resize(false) }
}
