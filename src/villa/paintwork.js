import { bridges, rooftop } from './terrain.js'
import * as T from 'three'

// The transparent atlas contains three independent pieces of spray art.
let atlas
export function loadGraffiti() {
  if (!atlas) {
    atlas = new Image()
    atlas.src = new URL('./graffiti.png', import.meta.url).href
  }
  return atlas.decode()
}
const decals = []
export function graffiti(index) {
  if (decals[index]) return decals[index]
  const canvas = document.createElement('canvas')
  canvas.width = 1254
  canvas.height = 448
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  decals[index] = texture
  const draw = () => {
    const c = canvas.getContext('2d')
    // Route the cuts around the crown, lightning and paint drips in the gutters.
    const upper = [
      [0, 455],
      [166, 455],
      [230, 434],
      [780, 434],
      [815, 422],
      [970, 422],
      [1254, 452],
    ]
    const lower = [
      [0, 855],
      [185, 859],
      [270, 841],
      [420, 854],
      [616, 853],
      [695, 846],
      [1254, 840],
    ]
    const top = [0, 416, 836][index]
    c.translate(0, -top)
    c.beginPath()
    for (const [x, y] of index === 0
      ? [
          [0, 0],
          [1254, 0],
        ]
      : index === 1
        ? upper
        : lower)
      c.lineTo(x, y)
    for (const [x, y] of (index === 0
      ? upper
      : index === 1
        ? lower
        : [
            [0, 1254],
            [1254, 1254],
          ]
    ).reverse())
      c.lineTo(x, y)
    c.clip()
    c.drawImage(atlas, 0, 0)
    texture.needsUpdate = true
  }
  if (atlas?.complete && atlas.naturalWidth) draw()
  else loadGraffiti().then(draw)
  return texture
}

export function paintDeck(c, rect, f, id) {
  const ship = id === 'orbit'
  c.save()
  if (f) c.translate(0, 32)
  const start = f ? -48 : -16,
    end = f ? -16 : 34
  rect(0, (start + end) / 2, 44, end - start, 0, ship ? '#425079' : '#98819a')
  for (let i = -11; i < 11; i++)
    for (let z = start; z < end; z += 2) {
      const x = i * 2 + 1
      const tone = (i + z) % 3
      // Port and starboard labs use different floor colours for orientation.
      const lab = Math.abs(x) > 5 && (f ? z < -19 : z < 3)
      const deck = lab ? (x < 0 ? '#6aafbb' : '#a390bc') : tone ? '#839cbc' : '#899fc1'
      const block = ship ? null : rooftop(x, z + 1)
      const floor = block
        ? ['#a7b3cc', '#edb9a3', '#c7b3bd', '#a5c8ce'][Math.floor(block.y * 2.4) % 4]
        : '#cabac1'
      rect(x, z + 1, 1.98, 1.98, ship ? 0.12 : 0.025, ship ? deck : floor)
      if (ship) {
        rect(x, z + 0.18, 0.68, 0.08, 0.04, '#5c739b')
        for (const s of [-1, 1]) rect(x + s * 0.8, z + 1.8, 0.09, 0.09, 0.03, '#b2d3e3')
      }
    }
  function circle(x, z, r, color, width) {
    c.beginPath()
    c.arc(x, z, r, 0, Math.PI * 2)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  if (ship) {
    for (const s of [-1, 1]) {
      for (const x of [2.38, 19.94]) {
        rect(s * x, (start + end) / 2, 0.32, end - start, 0, '#334374')
        rect(s * x, (start + end) / 2, 0.1, end - start, 0, '#5ffbff')
      }
      for (const z of f ? [-34, -22] : [1.8, 18, 30]) {
        rect(s * 12, z, 19, 0.23, 0, '#38487a')
        rect(s * 12, z, 19, 0.09, 0, '#82ffff')
      }
      for (const z of f ? [-42] : [-10, 28]) {
        const r = z === 28 ? 3.65 : 2.64
        circle(14 * s, z, r, '#374672', 0.57)
        c.setLineDash([0.48, 0.43])
        circle(14 * s, z, r, '#ffbc39', 0.47)
        c.setLineDash([])
      }
    }
    for (const s of [-1, 1]) {
      for (const [x, z, label] of f
        ? [[8, -23, 'LAB']]
        : [
            [12, 10.7, 'CARGO'],
            [14, 23.1, 'THRUST'],
          ]) {
        rect(x * s, z, 4.6, 1.24, 0.19, '#405382')
        c.fillStyle = '#fff6d6'
        c.textAlign = 'center'
        c.font = 'bold .8px sans-serif'
        c.fillText(label, x * s, z + 0.29, 3.35)
        for (let i = -1; i <= 1; i++) rect(x * s + i * 1.4, z + 0.77, 1.15, 0.16, 0.02, '#ffb63e')
      }
      for (const [x, z] of f
        ? [
            [3.5, -26],
            [9, -25],
          ]
        : [
            [4.5, -5],
            [12, 8],
          ]) {
        rect(s * x, z, 4.4, 4.24, 0.35, '#54678e')
        for (let j = -3; j <= 3; j++) rect(s * x + j * 0.55, z + 1.85, 0.31, 0.25, 0.03, '#ffd259')
      }
    }
    const z = f ? -37 : 6
    rect(0, z, 8.6, 8.6, 4.3, '#374b7d')
    for (const r of [2.6, 3.76, 4.1]) circle(0, z, r, '#5be9ff', 0.105)
    for (let j = 0; j < 12; j++) {
      c.save()
      c.translate(0, z)
      c.rotate((j * Math.PI) / 6)
      rect(0, 3.14, 0.48, 0.61, 0.04, j % 3 ? '#7790bd' : '#ffb835')
      c.restore()
    }
    for (const z of f ? [-23, -24, -25] : [-6, -7, -8, 22, 23, 24])
      for (const s of [-1, 1]) {
        c.save()
        c.translate(s * 0.44, z)
        c.rotate(s * 0.52)
        rect(0, 0, 1.19, 0.26, 0.06, '#d7f8ff')
        c.restore()
      }
    c.fillStyle = '#d9f2ff'
    c.font = 'bold 1.36px sans-serif'
    c.textAlign = 'center'
    c.fillText(f ? 'BRIDGE' : '01  BAY', 0, f ? -27 : 20, 4.15)
  } else {
    if (!f) {
      c.translate(2, 0)
      rect(-3, 26, 14, 14, 0.3, '#1686a6')
      rect(-3, 26, 13.2, 13.2, 0.16, '#faf7de')
      rect(-3, 26, 13, 13, 0.12, '#35aeca')
      rect(-3, 29, 5.3, 7.2, 0.05, '#fff8db')
      rect(-3, 29, 5, 6.96, 0.04, '#fb8857')
      circle(-3, 25.6, 2.51, '#fff8db', 0.12)
      c.beginPath()
      c.arc(-3, 30, 5.67, Math.PI, 2 * Math.PI)
      c.stroke()
      for (const s of [-1, 1]) {
        rect(-3 + 5.42 * s, 26, 0.14, 13, 0, '#fff8db')
        for (let i = 0; i < 4; i++) rect(-3 + 3 * s, 28 + i * 1.13, 0.66, 0.14, 0, '#fff8db')
      }
      c.translate(-2, 0)
    } else {
      rect(0, -40, 15, 10, 0.6, '#847699')
      for (let i = -6; i <= 6; i++) rect(i, -40, 0.96, 9.9, 0.03, i % 2 ? '#e99b68' : '#f0ae75')
    }
    roofDetails(c, rect, f)
  }
  c.restore()
}

// A single unlit street atlas for the distant view through all seventeen gaps.
export function streets() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 1152
  const c = canvas.getContext('2d')
  c.scale(12, 12)
  c.translate(32, 55)
  c.fillStyle = '#565283'
  c.fillRect(-32, -55, 64, 96)
  for (const turn of [false, true]) {
    c.save()
    if (turn) c.rotate(Math.PI / 2)
    for (const x of turn ? [-51, -32, -13, 10.5, 36] : [-24, -9.6, 9.6, 24]) {
      c.fillStyle = '#383967'
      c.fillRect(x - 1.82, -60, 3.64, 125)
      c.fillStyle = '#aaa0c0'
      for (let z = -54; z < 55; z += 2.4) c.fillRect(x - 0.055, z, 0.11, 1.3)
    }
    c.restore()
  }
  for (const z of [-32, -13, 10.5, 36]) {
    for (const x of [-24, -9.6, 9.6, 24]) {
      c.fillStyle = '#383967'
      c.fillRect(x - 2, z - 1.85, 4, 3.7)
      for (let i = -3; i <= 3; i++) {
        c.fillStyle = '#8989b5'
        c.fillRect(x + i * 0.46 - 0.12, z + 2.15, 0.24, 0.88)
      }
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * 11 + 3 * Math.sin(i + z)
      c.fillStyle = ['#ffa43f', '#9493ce', '#b75b78'][Math.abs(i) % 3]
      c.fillRect(x - 1.1, z + 0.28, 2.32, 1.16)
      c.fillStyle = '#444777'
      c.fillRect(x - 0.72, z + 0.32, 1.29, 1.08)
      c.fillStyle = '#eee2c1'
      c.fillRect(x + 1, z + 0.32, 0.26, 0.29)
      c.fillRect(x + 1, z + 1.08, 0.26, 0.29)
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function roofDetails(c, rect, f) {
  for (const [x, z, size, color] of f
    ? [
        [-16, -43, 5.7, '#5b7396'],
        [15, -20, 5.7, '#5b7396'],
        [-18, -23, 5.8, '#4792ae'],
        [-2, -27, 5.7, '#ffb761'],
      ]
    : [
        [-16, 3, 5.7, '#5b7396'],
        [-16, 17, 5.7, '#5b7396'],
        [4, -6, 5.8, '#4792ae'],
        [-17, 27, 7, '#4792ae'],
        [17, 19, 5.7, '#ffb761'],
        [17, 31, 6, '#9c5ac6'],
      ]) {
    rect(x, z, size + 0.5, 4.38, 0.33, '#f5edda')
    rect(x, z, size + 0.29, 4.17, 0.24, color)
    for (let i = -2; i <= 2; i++) rect(x + i * 0.9, z + 1.78, 0.54, 0.12, 0.04, '#fff6eb')
  }
  for (const [x, z] of f
    ? [
        [-14, -35],
        [13, -29],
        [-5, -17],
        [4, -35],
      ]
    : [
        [-20, 6],
        [-5, 15],
        [19, -8],
        [19, 15],
        [-14, 30],
        [6, 6],
      ]) {
    rect(x, z, 1.64, 1.35, 0.13, '#9d8596')
    rect(x, z, 1.54, 1.25, 0.08, '#75677f')
    for (let i = -3; i <= 3; i++) rect(x + 0.19 * i, z, 0.09, 1.1, 0.03, '#413d5c')
  }
  for (const [x, z] of f
    ? [
        [0, -42],
        [0, -23],
      ]
    : [
        [-17, -4],
        [0, 0],
        [17, 24],
      ]) {
    for (let i = 0; i < 48; i++) {
      const a = i * 2.4,
        r = 1 + (i % 11) * 0.28
      const w = 0.025 + 0.071 * Math.sin(14 * i) ** 2
      rect(
        x + Math.sin(a) * r,
        z + Math.cos(a) * r * 0.64,
        w * 2,
        w * 2,
        w,
        ['#fff0bd', '#ed598f', '#8b4fa2'][i % 3],
      )
    }
  }
  for (const [x, z, color] of f
    ? [
        [-14, -20, '#f6d044'],
        [19, -23, '#fd6078'],
      ]
    : [
        [-20, -2, '#f8d143'],
        [20, -1, '#ef538d'],
        [-19.5, 15, '#f7ce43'],
        [17, 15, '#fadb4b'],
        [20, 25, '#ff5982'],
      ]) {
    for (let i = 0; i < 24; i++) {
      const w = i < 7 ? 0.32 : 0.035 + 0.056 * Math.sin(15 * i) ** 2,
        r = i < 7 ? 0.56 : 1.22
      rect(x + Math.sin(i * 8.4) * r, z + Math.cos(i * 6.98) * r, w * 2, w * 2, w, color)
    }
  }
  // Approach lines double as orientation cues for each flight.
  for (const b of bridges) {
    for (const end of [false, true]) {
      const x = b.horizontal ? (end ? b.end : b.start) : b.x,
        z = b.horizontal ? b.z : end ? b.end : b.start
      if (Number(z <= -16) !== f) continue
      c.save()
      c.translate(x, z)
      c.rotate((b.horizontal ? Math.PI / 2 : 0) + (end ? Math.PI : 0))
      rect(0, -0.64, b.width - 0.12, 0.49, 0.04, '#726986')
      for (let j = -3; j <= 3; j++) {
        c.save()
        c.translate(j * 0.5, -0.64)
        c.rotate(0.44)
        rect(0, 0, 0.26, 0.47, 0, '#ffdc66')
        c.restore()
      }
      c.restore()
    }
  }
}
