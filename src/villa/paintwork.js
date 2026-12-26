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
      const lab = Math.abs(x) > 8 && (f ? z < -34 : z < -4)
      const deck = lab ? (x < 0 ? '#6aafbb' : '#a390bc') : tone ? '#839cbc' : '#899fc1'
      rect(x, z + 1, 1.98, 1.98, ship ? 0.12 : 0.025, ship ? deck : tone ? '#c8b3ba' : '#cebac0')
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
    const z = f ? -37 : 7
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
    for (const s of [-1, 1]) {
      for (let i = start + 1; i < end; i += 2) rect(s * 21.1, i, 0.22, 1.56, 0.03, '#ffda66')
    }
    if (!f) {
      rect(-3, 26, 14, 14, 0.3, '#1686a6')
      rect(-3, 26, 13.2, 13.2, 0.16, '#faf7de')
      rect(-3, 26, 13, 13, 0.12, '#35aeca')
      rect(-3, 29, 5.3, 7.2, 0.05, '#fff8db')
      rect(-3, 29, 5, 6.96, 0.04, '#fb8857')
      circle(-3, 25.6, 2.51, '#fff8db', 0.12)
      c.beginPath()
      c.arc(-3, 30, 5.67, Math.PI, 2 * Math.PI)
      c.stroke()
    } else {
      rect(0, -40, 15, 10, 0.6, '#847699')
      for (let i = -6; i <= 6; i++) rect(i, -40, 0.96, 9.9, 0.03, i % 2 ? '#e99b68' : '#f0ae75')
    }
  }
  c.restore()
}
