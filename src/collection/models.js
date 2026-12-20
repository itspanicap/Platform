// Procedural geometry and hand-drawn texture recipes from Stylized 3D Collection (10).
import * as THREE from 'three'
import { surface, glass, addContactShadow } from './finish.js'

export function makeModels() {
  function createDiagonalStripeTexture(colorA, colorB, repeatsU, repeatsV, slope) {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')

    const img = ctx.createImageData(size, size)
    const cA = new THREE.Color(colorA).convertLinearToSRGB()
    const cB = new THREE.Color(colorB).convertLinearToSRGB()
    const rA = Math.round(cA.r * 255),
      gA = Math.round(cA.g * 255),
      bA = Math.round(cA.b * 255)
    const rB = Math.round(cB.r * 255),
      gB = Math.round(cB.g * 255),
      bB = Math.round(cB.b * 255)
    const s = slope || 1

    for (let y = 0; y < size; y++) {
      const v = y / size
      for (let x = 0; x < size; x++) {
        const u = x / size
        let phase = (u * s + v) % 1.0
        if (phase < 0) phase += 1.0
        const useB = phase < 0.48
        const idx = (y * size + x) * 4
        img.data[idx] = useB ? rB : rA
        img.data[idx + 1] = useB ? gB : gA
        img.data[idx + 2] = useB ? bB : bA
        img.data[idx + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatsU, repeatsV)
    tex.anisotropy = 4
    return tex
  }

  function createCoffeeTexture(layers, specksConfig) {
    const w = 512
    const h = 512
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = layers[0].color
    ctx.fillRect(0, 0, w, h)

    for (let i = 1; i < layers.length; i++) {
      const layer = layers[i]
      ctx.fillStyle = layer.color
      ctx.beginPath()
      ctx.moveTo(0, 0)
      for (let x = 0; x <= w; x += 8) {
        const t = (x / w) * Math.PI * 2
        const wave =
          Math.sin(t + (layer.phase || 0)) * (layer.amp || 18) +
          Math.sin(t * 2 + (layer.phase || 0) * 1.4) * (layer.amp2 || 5)
        const y = h * (1 - layer.height) + wave
        ctx.lineTo(x, y)
      }
      ctx.lineTo(w, 0)
      ctx.closePath()
      ctx.fill()
    }

    let seed = specksConfig.seed || 42
    function rand() {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let i = 0; i < (specksConfig.count || 65); i++) {
      const sx = rand() * w
      const sy = (0.12 + rand() * 0.78) * h
      const sr = 1.8 + rand() * 4.0
      const isLight = rand() < (specksConfig.lightRatio || 0.3)
      ctx.fillStyle = isLight
        ? specksConfig.lightColor || 'rgba(245, 206, 165, 0.58)'
        : specksConfig.darkColor || 'rgba(48, 26, 14, 0.88)'
      ctx.beginPath()
      ctx.arc(sx, sy, sr, 0, Math.PI * 2)
      ctx.fill()
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.ClampToEdgeWrapping
    tex.anisotropy = 4
    return tex
  }

  const smallCoffeeTex = createCoffeeTexture(
    [
      { color: '#472817', height: 0.0 },
      { color: '#5c3620', height: 0.45, amp: 8, phase: 0.6 },
      { color: '#6e4227', height: 0.76, amp: 6, phase: 2.1 },
      { color: '#f4ca9e', height: 0.88, amp: 4, phase: 1.0 },
    ],
    { count: 35, seed: 101, lightRatio: 0.45, lightColor: 'rgba(240,190,140,0.52)' },
  )
  const smallLiquidMat = surface({
    map: smallCoffeeTex,

    transparent: true,
    opacity: 0.84,
  })
  const smallFoamTopMat = surface({
    color: 0xfad4aa,
  })
  const redStrawTexLong = createDiagonalStripeTexture('#fbd6d2', '#ee2c2c', 5.5, 1, 1)
  const redStrawMatLong = surface({
    map: redStrawTexLong,
  })
  const strawHoleMat = new THREE.MeshBasicMaterial({ color: 0xa81616, side: THREE.DoubleSide })

  const shakeCoffeeTex = createCoffeeTexture(
    [
      { color: '#42281a', height: 0.0 },
      { color: '#533522', height: 0.44, amp: 26, phase: 0.4 },
      { color: '#ad632a', height: 0.54, amp: 28, phase: 0.55 },
      { color: '#6b4e38', height: 0.64, amp: 24, phase: 0.7 },
      { color: '#91745d', height: 0.8, amp: 18, phase: 1.2 },
      { color: '#ad8f76', height: 0.91, amp: 10, phase: 1.6 },
    ],
    {
      count: 75,
      seed: 202,
      lightRatio: 0.25,
      lightColor: 'rgba(225, 180, 135, 0.5)',
      darkColor: 'rgba(38, 20, 10, 0.88)',
    },
  )
  const shakeLiquidMat = surface({
    map: shakeCoffeeTex,

    transparent: true,
    opacity: 0.86,
  })
  const yellowStrawTex = createDiagonalStripeTexture('#fce2dc', '#f7bc2a', 7.5, 1, 1)
  const yellowStrawMat = surface({
    map: yellowStrawTex,
  })
  const creamMat = surface({
    color: 0xfcd5ae,
  })
  const chipMat = surface({
    color: 0x4c2d1d,
  })
  const waferTex = createDiagonalStripeTexture('#c68848', '#5d3e2c', 1, 4.2, 1)
  const waferMat = surface({
    map: waferTex,
  })

  const icedCoffeeTex = createCoffeeTexture(
    [
      { color: '#543019', height: 0.0 },
      { color: '#6b4022', height: 0.34, amp: 32, phase: 0.9 },
      { color: '#ab6e37', height: 0.56, amp: 28, phase: 0.95 },
      { color: '#f2c088', height: 0.78, amp: 14, phase: 1.3 },
      { color: '#fad5a8', height: 0.92, amp: 6, phase: 1.5 },
    ],
    {
      count: 60,
      seed: 303,
      lightRatio: 0.2,
      lightColor: 'rgba(255, 224, 185, 0.55)',
      darkColor: 'rgba(58, 30, 15, 0.88)',
    },
  )
  const icedLiquidMat = surface({
    map: icedCoffeeTex,

    transparent: true,
    opacity: 0.84,
  })
  const icedTopMat = surface({
    color: 0xfad7ab,
  })
  const greenStrawTex = createDiagonalStripeTexture('#fbe1dc', '#18a862', 7.2, 1, 1)
  const greenStrawMat = surface({
    map: greenStrawTex,
  })

  function addOptGlass(parent, geo) {
    const gMat = glass()
    const gMesh = new THREE.Mesh(geo, gMat)
    gMesh.renderOrder = 10
    parent.add(gMesh)
  }

  const optEspresso = new THREE.Group()
  optEspresso.scale.setScalar(0.24)

  addContactShadow(optEspresso, 0.72, 0.58)

  const optSmallPts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.38, 0.02),
    new THREE.Vector2(0.46, 0.14),
    new THREE.Vector2(0.62, 1.24),
    new THREE.Vector2(0.56, 1.26),
  ]
  addOptGlass(optEspresso, new THREE.LatheGeometry(optSmallPts, 12), 1.26, 0.044)

  const optSmallLiqGeo = new THREE.CylinderGeometry(0.52, 0.39, 0.86, 12)
  const optSmallLiq = new THREE.Mesh(optSmallLiqGeo, smallLiquidMat)
  optSmallLiq.position.y = 0.52
  optSmallLiq.renderOrder = 5
  optEspresso.add(optSmallLiq)

  const optSmallFoam = new THREE.Mesh(new THREE.CylinderGeometry(0.522, 0.515, 0.1, 12), smallFoamTopMat)
  optSmallFoam.position.y = 0.93
  optSmallFoam.renderOrder = 5
  optEspresso.add(optSmallFoam)

  const optStrawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.18, 0.12),
    new THREE.Vector3(-0.22, 1.35, 0.04),
    new THREE.Vector3(-0.35, 2.02, 0.0),
    new THREE.Vector3(-0.47, 2.22, 0.0),
    new THREE.Vector3(-0.76, 2.24, 0.0),
    new THREE.Vector3(-1.3, 2.24, 0.0),
  ])
  const optStrawSegs = 14
  const optStrawRadSegs = 8
  const optStrawGeo = new THREE.TubeGeometry(optStrawCurve, optStrawSegs, 0.112, optStrawRadSegs, false)

  const spPos = optStrawGeo.attributes.position
  const strideS = optStrawRadSegs + 1
  for (let i = 0; i <= optStrawSegs; i++) {
    const t = i / optStrawSegs
    const center = optStrawCurve.getPointAt(t)
    const bendWeight = Math.exp(-Math.pow((t - 0.63) / 0.09, 2.0))
    if (bendWeight > 0.02) {
      const shrink = 1.0 - 0.22 * bendWeight
      for (let j = 0; j < strideS; j++) {
        const idx = i * strideS + j
        const vx = center.x + (spPos.getX(idx) - center.x) * shrink
        const vy = center.y + (spPos.getY(idx) - center.y) * shrink
        const vz = center.z + (spPos.getZ(idx) - center.z) * (shrink * 0.9)
        spPos.setXYZ(idx, vx, vy, vz)
      }
    }
  }
  optStrawGeo.computeVertexNormals()
  const optStraw = new THREE.Mesh(optStrawGeo, redStrawMatLong)
  optStraw.renderOrder = 3
  optEspresso.add(optStraw)

  const optTipHole = new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), strawHoleMat)
  optTipHole.position.set(-1.306, 2.24, 0.0)
  optTipHole.rotation.y = -Math.PI / 2
  optTipHole.renderOrder = 4
  optEspresso.add(optTipHole)

  const optMilkshake = new THREE.Group()
  optMilkshake.scale.setScalar(0.2)

  addContactShadow(optMilkshake, 0.9, 0.66)

  const optTulipPts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.68, 0.04),
    new THREE.Vector2(0.64, 0.16),
    new THREE.Vector2(0.28, 0.34),
    new THREE.Vector2(0.69, 0.78),
    new THREE.Vector2(0.59, 1.56),
    new THREE.Vector2(0.89, 2.66),
    new THREE.Vector2(0.81, 2.68),
  ]
  addOptGlass(optMilkshake, new THREE.LatheGeometry(optTulipPts, 12), 2.7, 0.048)

  const optShakeLiqPts = [
    new THREE.Vector2(0.0, 0.62),
    new THREE.Vector2(0.54, 0.78),
    new THREE.Vector2(0.49, 1.56),
    new THREE.Vector2(0.76, 2.6),
    new THREE.Vector2(0.0, 2.6),
  ]
  const optShakeLiq = new THREE.Mesh(new THREE.LatheGeometry(optShakeLiqPts, 12), shakeLiquidMat)
  optShakeLiq.renderOrder = 5
  optMilkshake.add(optShakeLiq)

  const optYellowGeo = new THREE.TubeGeometry(
    new THREE.LineCurve3(new THREE.Vector3(0.1, 0.72, 0.28), new THREE.Vector3(-0.56, 3.88, -0.05)),
    2,
    0.12,
    8,
    false,
  )
  const optYellowStraw = new THREE.Mesh(optYellowGeo, yellowStrawMat)
  optYellowStraw.renderOrder = 3
  optMilkshake.add(optYellowStraw)

  const optCreamGroup = new THREE.Group()
  optCreamGroup.position.set(0, 2.62, 0)
  optMilkshake.add(optCreamGroup)

  const creamTiers = [
    { rBot: 0.86, rTop: 0.72, h: 0.3, y: 0.14, tiltZ: 0.04 },
    { rBot: 0.7, rTop: 0.5, h: 0.3, y: 0.4, tiltZ: -0.05 },
    { rBot: 0.48, rTop: 0.26, h: 0.28, y: 0.64, tiltZ: 0.07 },
    { rBot: 0.24, rTop: 0.03, h: 0.26, y: 0.86, tiltZ: -0.14 },
  ]
  creamTiers.forEach((tier) => {
    const tGeo = new THREE.CylinderGeometry(tier.rTop, tier.rBot, tier.h, 10, 1)
    const tMesh = new THREE.Mesh(tGeo, creamMat)
    tMesh.position.y = tier.y
    tMesh.rotation.z = tier.tiltZ
    tMesh.renderOrder = 6
    optCreamGroup.add(tMesh)
  })

  const optChipGeo = new THREE.OctahedronGeometry(0.068, 0)
  ;[
    [-0.64, 0.22, 0.4],
    [0.22, 0.44, 0.54],
    [-0.26, 0.64, 0.38],
    [0.48, 0.24, 0.44],
    [0.06, 0.76, 0.24],
    [-0.46, 0.38, -0.44],
  ].forEach(([cx, cy, cz]) => {
    const ch = new THREE.Mesh(optChipGeo, chipMat)
    ch.position.set(cx, cy, cz)
    ch.rotation.set(cx, cy * 2, cz)
    ch.renderOrder = 7
    optCreamGroup.add(ch)
  })

  const waferCapMat = surface({
    color: 0x4b2c1d,
  })
  const optWaferGeo1 = new THREE.CylinderGeometry(0.12, 0.11, 1.34, 8)
  const optW1 = new THREE.Mesh(optWaferGeo1, [waferMat, waferCapMat, waferCapMat])
  optW1.position.set(0.36, 3.58, -0.12)
  optW1.rotation.set(0.05, 0.2, -0.12)
  optW1.renderOrder = 7
  optMilkshake.add(optW1)

  const optWaferGeo2 = new THREE.CylinderGeometry(0.115, 0.105, 1.18, 8)
  const optW2 = new THREE.Mesh(optWaferGeo2, [waferMat, waferCapMat, waferCapMat])
  optW2.position.set(0.62, 3.42, -0.04)
  optW2.rotation.set(-0.04, -0.15, -0.35)
  optW2.renderOrder = 7
  optMilkshake.add(optW2)

  const optIced = new THREE.Group()
  optIced.scale.setScalar(0.22)

  addContactShadow(optIced, 0.78, 0.62)

  const optTakePts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.46, 0.04),
    new THREE.Vector2(0.56, 0.2),
    new THREE.Vector2(0.73, 1.94),
    new THREE.Vector2(0.88, 2.02),
    new THREE.Vector2(0.75, 2.12),
    new THREE.Vector2(0.68, 2.42),
    new THREE.Vector2(0.44, 2.68),
    new THREE.Vector2(0.16, 2.76),
  ]
  addOptGlass(optIced, new THREE.LatheGeometry(optTakePts, 12), 2.8, 0.046)

  const optIcedLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 1.54, 12), icedLiquidMat)
  optIcedLiq.position.y = 0.97
  optIcedLiq.renderOrder = 5
  optIced.add(optIcedLiq)

  const optIcedTop = new THREE.Mesh(new THREE.CylinderGeometry(0.622, 0.618, 0.09, 12), icedTopMat)
  optIcedTop.position.y = 1.72
  optIcedTop.renderOrder = 5
  optIced.add(optIcedTop)

  const optGreenGeo = new THREE.TubeGeometry(
    new THREE.LineCurve3(new THREE.Vector3(-0.08, 0.18, 0.22), new THREE.Vector3(0.06, 3.22, -0.02)),
    2,
    0.108,
    8,
    false,
  )
  const optGreenStraw = new THREE.Mesh(optGreenGeo, greenStrawMat)
  optGreenStraw.renderOrder = 3
  optIced.add(optGreenStraw)

  const dangoRoot = new THREE.Group()
  dangoRoot.scale.setScalar(0.28)

  addContactShadow(dangoRoot, 1.46, 0.4)

  const dangoGroup = new THREE.Group()
  dangoGroup.position.set(0, 0.47, 0)
  dangoGroup.rotation.z = 0
  dangoRoot.add(dangoGroup)

  function createDangoFaceTexture(baseColor, faceType, lineColor, blushColor) {
    const w = 1024
    const h = 512
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = baseColor
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = lineColor
    ctx.fillStyle = lineColor
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    const cx = w * 0.5
    const cy = h * 0.54

    if (faceType === 'green') {
      ctx.beginPath()
      ctx.ellipse(cx - 56, cy + 8, 17, 13, -0.1, 0, Math.PI * 2)
      ctx.fill()

      ctx.lineWidth = 11
      ctx.beginPath()
      ctx.moveTo(cx + 38, cy - 10)
      ctx.quadraticCurveTo(cx + 50, cy - 28, cx + 68, cy - 26)
      ctx.stroke()

      ctx.lineWidth = 8.5
      ctx.beginPath()
      ctx.moveTo(cx - 10, cy + 14)
      ctx.quadraticCurveTo(cx - 2, cy + 28, cx + 8, cy + 12)
      ctx.quadraticCurveTo(cx + 18, cy + 22, cx + 26, cy + 2)
      ctx.stroke()

      ctx.fillStyle = 'rgba(255,255,255,0.65)'
      ctx.beginPath()
      ctx.arc(cx + 76, cy - 2, 7, 0, Math.PI * 2)
      ctx.fill()
    } else if (faceType === 'white') {
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.moveTo(cx - 72, cy + 4)
      ctx.quadraticCurveTo(cx - 54, cy - 16, cx - 34, cy + 2)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(cx + 32, cy - 2)
      ctx.quadraticCurveTo(cx + 52, cy - 20, cx + 70, cy - 4)
      ctx.stroke()

      ctx.lineWidth = 8.5
      ctx.beginPath()
      ctx.moveTo(cx - 22, cy + 16)
      ctx.lineTo(cx - 12, cy + 36)
      ctx.lineTo(cx, cy + 18)
      ctx.lineTo(cx + 12, cy + 34)
      ctx.lineTo(cx + 22, cy + 14)
      ctx.stroke()

      ctx.fillStyle = blushColor || 'rgba(255, 200, 195, 0.45)'
      ctx.beginPath()
      ctx.ellipse(cx - 78, cy + 24, 15, 10, 0, 0, Math.PI * 2)
      ctx.ellipse(cx + 78, cy + 20, 15, 10, 0, 0, Math.PI * 2)
      ctx.fill()
    } else if (faceType === 'pink') {
      const px = cx - 42
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.moveTo(px - 56, cy - 18)
      ctx.quadraticCurveTo(px - 44, cy - 4, px - 52, cy + 12)
      ctx.stroke()

      ctx.beginPath()
      ctx.ellipse(px + 28, cy + 20, 14, 11, 0.1, 0, Math.PI * 2)
      ctx.fill()

      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(px - 22, cy + 14)
      ctx.quadraticCurveTo(px - 12, cy + 2, px - 4, cy + 20)
      ctx.stroke()

      ctx.fillStyle = 'rgba(255, 130, 145, 0.35)'
      ctx.beginPath()
      ctx.ellipse(px + 50, cy + 26, 14, 9, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.strokeStyle = lineColor
    ctx.globalAlpha = 0.55
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.arc(w - 28, h * 0.52, 34, -0.8, 0.9)
    ctx.stroke()
    ctx.globalAlpha = 1.0

    const tex = new THREE.CanvasTexture(canvas)
    tex.anisotropy = 4
    return tex
  }

  function buildCatEarGeometry() {
    const geo = new THREE.SphereGeometry(0.155, 22, 18)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i)
      let y = pos.getY(i)
      let z = pos.getZ(i)

      const u = Math.max(0, Math.min(1, (y + 0.155) / 0.31))
      const widthProfile = 1.18 - 0.54 * Math.pow(u, 1.35)
      const depthProfile = 0.72 - 0.26 * Math.pow(u, 1.35)

      x *= widthProfile
      z *= depthProfile
      y = (y + 0.03) * 1.12
      z += Math.sin(u * Math.PI) * 0.012

      pos.setXYZ(i, x, y, z)
    }
    geo.computeVertexNormals()
    return geo
  }

  const catEarGeo = buildCatEarGeometry()

  function buildSquishedDangoGeometry(squish) {
    const R = 0.47
    const geo = new THREE.SphereGeometry(R, 40, 30)
    const pos = geo.attributes.position

    for (let i = 0; i < pos.count; i++) {
      let lx = pos.getX(i)
      let ly = pos.getY(i)
      let lz = pos.getZ(i)

      const wx = -lz / R
      const wy = ly / R
      const wz = lx / R

      const cheekBand = Math.exp(-Math.pow((wy + 0.2) / 0.45, 2.0))
      const puff = (squish.cheekPuff || 0.045) * cheekBand
      lz *= 1.0 + puff
      lx *= 1.0 + puff * 0.4

      if (squish.pressRight && wx > 0.52) {
        const k = (wx - 0.52) / 0.48
        const smoothK = k * k * (3 - 2 * k)
        lz += smoothK * squish.pressRight * R
        const bulge = Math.sin(k * Math.PI) * squish.pressRight * 0.18 * R
        ly += wy * bulge * 0.45
        lx += wz * bulge * 0.45
      }

      if (squish.pressLeft && wx < -0.52) {
        const k = (-wx - 0.52) / 0.48
        const smoothK = k * k * (3 - 2 * k)
        lz -= smoothK * squish.pressLeft * R
        const bulge = Math.sin(k * Math.PI) * squish.pressLeft * 0.18 * R
        ly += wy * bulge * 0.45
        lx += wz * bulge * 0.45
      }

      pos.setXYZ(i, lx, ly, lz)
    }

    geo.computeVertexNormals()
    return geo
  }

  function createDangoBall(cfg) {
    const g = new THREE.Group()
    g.position.set(cfg.x, cfg.y, cfg.z || 0)

    const faceTex = createDangoFaceTexture(cfg.baseHexStr, cfg.faceType, cfg.lineHexStr, cfg.blush)

    const bodyGeo = buildSquishedDangoGeometry(cfg.squish || {})
    const bodyMat = surface({
      map: faceTex,

      specStrength: 0.72,
    })
    const body = new THREE.Mesh(bodyGeo, bodyMat)
    body.scale.set(0.96, 0.99, 0.98)
    body.rotation.y = -Math.PI / 2
    body.renderOrder = 5
    g.add(body)

    const earMat = surface({
      color: cfg.earColor,
    })

    cfg.ears.forEach((eCfg) => {
      const ear = new THREE.Mesh(catEarGeo, earMat)
      ear.position.set(eCfg.x, eCfg.y, eCfg.z)
      ear.scale.set(eCfg.sx || 1.0, eCfg.sy || 1.0, eCfg.sz || 1.0)
      ear.rotation.set(eCfg.rx || 0, eCfg.ry || 0, eCfg.rz || 0)
      ear.renderOrder = 5
      g.add(ear)
    })

    return g
  }

  function buildRoundedStickGeometry(length, radius) {
    const pts = []
    const hemiSteps = 10

    for (let i = 0; i <= hemiSteps; i++) {
      const a = (i / hemiSteps) * (Math.PI / 2)
      pts.push(new THREE.Vector2(Math.sin(a) * radius, radius - Math.cos(a) * radius))
    }

    pts.push(new THREE.Vector2(radius, length - radius))

    for (let i = 1; i <= hemiSteps; i++) {
      const a = (i / hemiSteps) * (Math.PI / 2)
      pts.push(new THREE.Vector2(Math.cos(a) * radius, length - radius + Math.sin(a) * radius))
    }
    return new THREE.LatheGeometry(pts, 20)
  }

  const stickGeo = buildRoundedStickGeometry(2.42, 0.064)
  const stickMat = surface({
    color: 0xd99e66,
  })
  const stick = new THREE.Mesh(stickGeo, stickMat)

  stick.rotation.z = -Math.PI / 2
  stick.position.set(-1.68, -0.05, 0)
  stick.renderOrder = 4
  dangoGroup.add(stick)

  const greenDango = createDangoBall({
    x: -0.75,
    y: 0.0,
    baseHexStr: '#c8ea82',
    earColor: 0xc8ea82,
    lineHexStr: '#415726',

    faceType: 'green',
    squish: { cheekPuff: 0.045, pressRight: 0.16 },
    ears: [
      { x: -0.26, y: 0.38, z: 0.01, rz: 0.56, sx: 0.95, sy: 0.92, sz: 0.9 },
      { x: 0.2, y: 0.41, z: 0.01, rz: -0.36, sx: 1.02, sy: 1.02, sz: 0.92 },
    ],
  })
  dangoGroup.add(greenDango)

  const whiteDango = createDangoBall({
    x: 0.03,
    y: 0.01,
    baseHexStr: '#fffaf2',
    earColor: 0xfff7ec,
    lineHexStr: '#704d3c',

    faceType: 'white',
    blush: 'rgba(255, 206, 198, 0.48)',
    squish: { cheekPuff: 0.055, pressLeft: 0.15, pressRight: 0.15 },
    ears: [
      { x: -0.24, y: 0.41, z: 0.01, rz: 0.46, sx: 1.0, sy: 0.98, sz: 0.9 },
      { x: 0.24, y: 0.41, z: 0.01, rz: -0.44, sx: 1.0, sy: 1.0, sz: 0.9 },
    ],
  })
  dangoGroup.add(whiteDango)

  const pinkDango = createDangoBall({
    x: 0.81,
    y: 0.01,
    baseHexStr: '#ffb6b9',
    earColor: 0xffb6b9,
    lineHexStr: '#783641',

    faceType: 'pink',
    squish: { cheekPuff: 0.045, pressLeft: 0.16 },
    ears: [
      { x: -0.24, y: 0.4, z: 0.01, rz: 0.5, sx: 1.0, sy: 0.98, sz: 0.9 },
      { x: 0.24, y: 0.39, z: 0.01, rz: -0.46, sx: 0.98, sy: 0.96, sz: 0.9 },
    ],
  })
  dangoGroup.add(pinkDango)

  function createSparkleTexture() {
    const size = 128
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    const c = size / 2

    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.moveTo(c, 8)
    ctx.quadraticCurveTo(c, c, size - 16, c)
    ctx.quadraticCurveTo(c, c, c, size - 8)
    ctx.quadraticCurveTo(c, c, 16, c)
    ctx.quadraticCurveTo(c, c, c, 8)
    ctx.closePath()
    ctx.fill()

    return new THREE.CanvasTexture(canvas)
  }

  const sparkleTex = createSparkleTexture()
  const dangoSparkles = []
  const sparkleCoords = [
    [-1.18, 0.44, 0.32, 0.26, 0.0],
    [-1.3, 0.22, 0.26, 0.18, 1.1],
    [-0.38, 0.56, 0.24, 0.2, 2.2],
    [0.88, 0.56, 0.3, 0.28, 0.7],
    [0.74, 0.38, 0.38, 0.19, 1.8],
    [0.9, 0.22, 0.42, 0.16, 3.0],
    [0.54, -0.62, 0.22, 0.26, 2.6],
    [-0.98, -0.64, 0.2, 0.22, 1.5],
  ]
  sparkleCoords.forEach(([sx, sy, sz, sc, phase]) => {
    const spMat = new THREE.SpriteMaterial({
      map: sparkleTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    })
    const sp = new THREE.Sprite(spMat)
    sp.position.set(sx, sy, sz)
    sp.scale.set(sc * 0.82, sc * 1.15, 1)
    sp.userData = { baseScale: sc, phase: phase }
    sp.renderOrder = 14
    dangoGroup.add(sp)
    dangoSparkles.push(sp)
  })

  const wafflesGroup = new THREE.Group()
  wafflesGroup.scale.setScalar(0.5)

  addContactShadow(wafflesGroup, 1.05, 0.85)

  const platePts = [
    new THREE.Vector2(0.0, 0.01),
    new THREE.Vector2(0.62, 0.01),
    new THREE.Vector2(0.74, 0.07),
    new THREE.Vector2(0.96, 0.18),
    new THREE.Vector2(0.99, 0.22),
    new THREE.Vector2(0.92, 0.23),
    new THREE.Vector2(0.66, 0.11),
    new THREE.Vector2(0.0, 0.1),
  ]
  const plateGeo = new THREE.LatheGeometry(platePts, 16)
  const plateMat = surface({
    color: 0xfff6ea,
  })
  const plateMesh = new THREE.Mesh(plateGeo, plateMat)
  plateMesh.renderOrder = 5
  wafflesGroup.add(plateMesh)

  const waffleRidgeMat = surface({
    color: 0xf7bd5c,
  })
  const wafflePocketMat = surface({
    color: 0xd47e32,
  })
  const waffleSideMat = surface({
    color: 0xe89c45,
  })

  function build3DWaffleGeometries(size = 0.96, height = 0.16, cells = 4) {
    const rim = 0.075
    const rib = 0.052
    const pocketW = (size - 2 * rim - (cells - 1) * rib) / cells
    const half = size * 0.5
    const halfH = height * 0.5
    const pocketDepth = 0.034
    const pocketTaper = 0.012
    const cornerChamfer = 0.055

    const stops = [-half]
    let cur = -half
    cur += rim
    stops.push(cur)
    for (let i = 0; i < cells; i++) {
      cur += pocketW
      stops.push(cur)
      if (i < cells - 1) {
        cur += rib
        stops.push(cur)
      }
    }
    cur += rim
    stops.push(half)
    const N = stops.length - 1

    function getGridPt(ix, iz, y) {
      let x = stops[ix]
      let z = stops[iz]
      const isOuterX = ix === 0 || ix === N
      const isOuterZ = iz === 0 || iz === N
      if (isOuterX && isOuterZ) {
        x -= Math.sign(x) * cornerChamfer
        z -= Math.sign(z) * cornerChamfer
      }
      return [x, y, z]
    }

    const posG0 = []
    const posG1 = []

    function pushTri(arr, a, b, c) {
      arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    }

    function pushQuad(arr, a, b, c, d) {
      pushTri(arr, a, b, c)
      pushTri(arr, a, c, d)
    }

    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        const p00 = getGridPt(ix, iz, halfH)
        const p10 = getGridPt(ix + 1, iz, halfH)
        const p11 = getGridPt(ix + 1, iz + 1, halfH)
        const p01 = getGridPt(ix, iz + 1, halfH)

        const isPocket = ix % 2 === 1 && iz % 2 === 1
        if (!isPocket) {
          pushQuad(posG0, p00, p01, p11, p10)
        } else {
          const fy = halfH - pocketDepth
          const f00 = [p00[0] + pocketTaper, fy, p00[2] + pocketTaper]
          const f10 = [p10[0] - pocketTaper, fy, p10[2] + pocketTaper]
          const f11 = [p11[0] - pocketTaper, fy, p11[2] - pocketTaper]
          const f01 = [p01[0] + pocketTaper, fy, p01[2] - pocketTaper]

          pushQuad(posG1, f00, f01, f11, f10)

          pushQuad(posG1, p00, f00, f10, p10)

          pushQuad(posG1, p10, f10, f11, p11)

          pushQuad(posG1, p11, f11, f01, p01)

          pushQuad(posG1, p01, f01, f00, p00)
        }
      }
    }

    const perimCoords = []
    for (let ix = 0; ix < N; ix++) perimCoords.push([ix, 0])
    for (let iz = 0; iz < N; iz++) perimCoords.push([N, iz])
    for (let ix = N; ix > 0; ix--) perimCoords.push([ix, N])
    for (let iz = N; iz > 0; iz--) perimCoords.push([0, iz])

    const perimTop = perimCoords.map(([ix, iz]) => getGridPt(ix, iz, halfH))

    const perimMid = perimTop.map(([x, _, z]) => {
      const len = Math.hypot(x, z) || 1
      return [x + (x / len) * 0.022, 0.0, z + (z / len) * 0.022]
    })
    const perimBot = perimTop.map(([x, _, z]) => {
      const len = Math.hypot(x, z) || 1
      return [x - (x / len) * 0.028, -halfH, z - (z / len) * 0.028]
    })

    const posSides = []
    const P = perimTop.length
    for (let i = 0; i < P; i++) {
      const j = (i + 1) % P

      pushQuad(posSides, perimTop[i], perimTop[j], perimMid[j], perimMid[i])

      pushQuad(posSides, perimMid[i], perimMid[j], perimBot[j], perimBot[i])
    }

    const botCenter = [0, -halfH, 0]
    for (let i = 0; i < P; i++) {
      const j = (i + 1) % P
      pushTri(posSides, botCenter, perimBot[i], perimBot[j])
    }

    const allPos = new Float32Array(posG0.length + posG1.length + posSides.length)
    allPos.set(posG0, 0)
    allPos.set(posG1, posG0.length)
    allPos.set(posSides, posG0.length + posG1.length)

    const waffleGeo = new THREE.BufferGeometry()
    waffleGeo.setAttribute('position', new THREE.BufferAttribute(allPos, 3))
    const v0 = posG0.length / 3
    const v1 = posG1.length / 3
    const v2 = posSides.length / 3
    waffleGeo.addGroup(0, v0, 0)
    waffleGeo.addGroup(v0, v1, 1)
    waffleGeo.addGroup(v0 + v1, v2, 2)
    waffleGeo.computeVertexNormals()

    const hullPos = []
    const topCenter = [0, halfH, 0]
    for (let i = 0; i < P; i++) {
      const j = (i + 1) % P
      pushTri(hullPos, topCenter, perimTop[j], perimTop[i])
      pushQuad(hullPos, perimTop[i], perimTop[j], perimMid[j], perimMid[i])
      pushQuad(hullPos, perimMid[i], perimMid[j], perimBot[j], perimBot[i])
      pushTri(hullPos, botCenter, perimBot[i], perimBot[j])
    }
    const hullGeo = new THREE.BufferGeometry()
    hullGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hullPos), 3))
    hullGeo.computeVertexNormals()

    return { waffleGeo, hullGeo }
  }

  const waffleGeos = build3DWaffleGeometries(0.96, 0.16, 4)

  function createWaffleMesh() {
    const mesh = new THREE.Mesh(waffleGeos.waffleGeo, [waffleRidgeMat, wafflePocketMat, waffleSideMat])
    mesh.renderOrder = 6
    const g = new THREE.Group()
    g.add(mesh)

    return g
  }

  const waffle1 = createWaffleMesh()
  waffle1.position.set(-0.04, 0.19, 0.02)
  waffle1.rotation.y = 0.24
  wafflesGroup.add(waffle1)

  const waffle2 = createWaffleMesh()
  waffle2.position.set(0.05, 0.35, -0.02)
  waffle2.rotation.set(0.03, -0.34, -0.045)
  wafflesGroup.add(waffle2)

  const syrupPoolMat = surface({
    color: 0xc25b1c,

    specStrength: 0.0,
  })

  function createOrganicPuddleGeometry(topR, botR, height, seed, sx, sz) {
    const geo = new THREE.CylinderGeometry(topR, botR, height, 14, 1)
    const sp = geo.attributes.position
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i)
      const y = sp.getY(i)
      const z = sp.getZ(i)
      const r = Math.hypot(x, z)
      if (r > 0.01) {
        const ang = Math.atan2(z, x)
        const lobe = 1.0 + 0.11 * Math.sin(ang * 3.0 + seed) + 0.06 * Math.cos(ang * 2.0 - seed * 1.4)
        sp.setXYZ(i, x * lobe * sx, y, z * lobe * sz)
      }
    }
    geo.computeVertexNormals()
    return geo
  }

  const syrupPoolGeo = createOrganicPuddleGeometry(0.3, 0.34, 0.036, 0.5, 1.06, 0.94)
  const syrupPool = new THREE.Mesh(syrupPoolGeo, syrupPoolMat)
  syrupPool.position.set(0.04, 0.438, 0.0)
  syrupPool.renderOrder = 7
  wafflesGroup.add(syrupPool)

  const platePuddleGeo = createOrganicPuddleGeometry(0.18, 0.21, 0.022, 2.1, 1.15, 0.86)
  const platePuddle = new THREE.Mesh(platePuddleGeo, syrupPoolMat)
  platePuddle.position.set(0.41, 0.118, 0.28)
  platePuddle.rotation.y = -0.35
  platePuddle.renderOrder = 6
  wafflesGroup.add(platePuddle)

  const butterGeo = new THREE.BoxGeometry(0.28, 0.11, 0.28, 3, 2, 3)
  {
    const bp = butterGeo.attributes.position
    for (let i = 0; i < bp.count; i++) {
      let x = bp.getX(i)
      let y = bp.getY(i)
      let z = bp.getZ(i)
      const ang = Math.atan2(z, x)
      const r = Math.hypot(x, z)
      const isTop = y > 0.01
      const isBot = y < -0.01

      const meltWave = 1.0 + 0.09 * Math.sin(ang * 2.0 + 0.7) + 0.06 * Math.cos(ang * 3.0 - 0.4)
      if (isBot) {
        x *= 1.14 * meltWave
        z *= 1.12 * meltWave
      } else if (isTop) {
        const cornerPull = r > 0.15 ? 0.9 : 0.98
        x *= cornerPull * (1.0 + 0.05 * Math.sin(ang + 1.1))
        z *= cornerPull * (1.0 - 0.04 * Math.cos(ang * 2.0))
        y += 0.012 * Math.sin(x * 16.0 + z * 12.0) - (r > 0.15 ? 0.012 : 0.0)
      } else {
        x *= 1.05 * meltWave
        z *= 1.04 * meltWave
      }
      bp.setXYZ(i, x, y, z)
    }
    butterGeo.computeVertexNormals()
  }
  const butterMat = surface({
    color: 0xffe478,

    specStrength: 0.45,
  })
  const butter = new THREE.Mesh(butterGeo, butterMat)
  butter.position.set(0.02, 0.5, -0.02)
  butter.rotation.set(0.06, 0.44, -0.08)
  butter.renderOrder = 8
  wafflesGroup.add(butter)

  const berryRedMat = surface({
    color: 0xf24458,

    specStrength: 0.6,
  })
  const leafGreenMat = surface({
    color: 0x4ec260,
  })
  const blueberryMat = surface({
    color: 0x5468c8,

    specStrength: 0.8,
  })

  const strawbGroup = new THREE.Group()
  strawbGroup.position.set(0.29, 0.5, 0.15)
  strawbGroup.rotation.set(0.38, 0.42, -0.48)
  wafflesGroup.add(strawbGroup)

  const strawbPts = [
    new THREE.Vector2(0.0, -0.135),
    new THREE.Vector2(0.042, -0.122),
    new THREE.Vector2(0.086, -0.07),
    new THREE.Vector2(0.118, 0.005),
    new THREE.Vector2(0.126, 0.062),
    new THREE.Vector2(0.105, 0.104),
    new THREE.Vector2(0.055, 0.118),
    new THREE.Vector2(0.0, 0.102),
  ]
  const strawbGeo = new THREE.LatheGeometry(strawbPts, 12)
  const strawb = new THREE.Mesh(strawbGeo, berryRedMat)
  strawb.renderOrder = 8
  strawbGroup.add(strawb)

  const calyxGroup = new THREE.Group()
  calyxGroup.position.y = 0.108
  strawbGroup.add(calyxGroup)

  const petalPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.02),
    new THREE.Vector2(0.042, 0.052),
    new THREE.Vector2(0.026, 0.09),
    new THREE.Vector2(0.0, 0.11),
  ]
  const petalGeo = new THREE.LatheGeometry(petalPts, 6)
  petalGeo.rotateX(Math.PI * 0.5)
  {
    const pp = petalGeo.attributes.position
    for (let i = 0; i < pp.count; i++) {
      pp.setY(i, pp.getY(i) * 0.42)
    }
    petalGeo.computeVertexNormals()
  }

  for (let k = 0; k < 5; k++) {
    const ang = (k / 5) * Math.PI * 2 + 0.2
    const leaf = new THREE.Mesh(petalGeo, leafGreenMat)
    leaf.rotation.y = ang
    leaf.rotation.x = 0.34
    leaf.renderOrder = 8
    calyxGroup.add(leaf)
  }

  const stemGeo = new THREE.CylinderGeometry(0.015, 0.022, 0.065, 6)
  const stem = new THREE.Mesh(stemGeo, leafGreenMat)
  stem.position.set(0.006, 0.032, 0)
  stem.rotation.z = -0.22
  stem.renderOrder = 8
  calyxGroup.add(stem)

  const bbGeo = new THREE.DodecahedronGeometry(0.085, 1)
  ;[
    [-0.22, 0.47, 0.18, 1.0],
    [-0.34, 0.45, 0.04, 0.86],
  ].forEach(([bx, by, bz, bs]) => {
    const bb = new THREE.Mesh(bbGeo, blueberryMat)
    bb.position.set(bx, by, bz)
    bb.scale.set(bs, bs * 0.88, bs)
    bb.renderOrder = 8
    wafflesGroup.add(bb)
  })

  const boxesGroup = new THREE.Group()
  boxesGroup.scale.setScalar(0.82)

  const boxOuterMat = surface({
    color: 0xffba85,
  })

  const boxInnerMat = surface({
    color: 0xdf8265,
  })

  function createLabelTexture(style) {
    const w = 128
    const h = 64
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')

    if (style === 'white') {
      ctx.fillStyle = '#fff7f2'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#c29992'
      ctx.fillRect(10, 12, 58, 12)
      ctx.fillRect(10, 30, 86, 8)
      ctx.fillRect(10, 44, 42, 8)
      ctx.fillStyle = '#8b6363'
      for (let x = 84; x < 118; x += 5) {
        ctx.fillRect(x, 12, x % 2 === 0 ? 3 : 2, 38)
      }
    } else {
      ctx.fillStyle = '#ffe0b8'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#d17b5a'
      ctx.lineWidth = 6
      ctx.strokeRect(8, 8, w - 16, h - 16)
      ctx.fillStyle = '#d17b5a'
      ctx.fillRect(20, 22, w - 40, 10)
      ctx.fillRect(20, 38, w - 58, 8)
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.anisotropy = 4
    return tex
  }

  const labelWhiteMat = new THREE.MeshBasicMaterial({ map: createLabelTexture('white') })
  const labelKraftMat = new THREE.MeshBasicMaterial({ map: createLabelTexture('kraft') })

  function buildStylizedBoxGeometry(w, h, d, wallT, style) {
    const s = style || {}
    const t = wallT || 0.032
    const flareX = s.flareX !== undefined ? s.flareX : 1.11
    const flareZ = s.flareZ !== undefined ? s.flareZ : 1.09
    const leanX = s.leanX || 0.0
    const leanZ = s.leanZ || 0.0
    const wobble = s.wobble || [0, 0, 0, 0]

    const bw = w * 0.5,
      bd = d * 0.5
    const tw = bw * flareX,
      td = bd * flareZ

    const ob = [
      new THREE.Vector3(-bw, 0, bd),
      new THREE.Vector3(bw, 0, bd),
      new THREE.Vector3(bw, 0, -bd),
      new THREE.Vector3(-bw, 0, -bd),
    ]

    const ot = [
      new THREE.Vector3(-tw + leanX, h + wobble[0], td + leanZ),
      new THREE.Vector3(tw + leanX, h + wobble[1], td + leanZ),
      new THREE.Vector3(tw + leanX, h + wobble[2], -td + leanZ),
      new THREE.Vector3(-tw + leanX, h + wobble[3], -td + leanZ),
    ]

    const it = [
      new THREE.Vector3(-tw + t + leanX, h + wobble[0], td - t + leanZ),
      new THREE.Vector3(tw - t + leanX, h + wobble[1], td - t + leanZ),
      new THREE.Vector3(tw - t + leanX, h + wobble[2], -td + t + leanZ),
      new THREE.Vector3(-tw + t + leanX, h + wobble[3], -td + t + leanZ),
    ]

    const ib = [
      new THREE.Vector3(-bw + t, t, bd - t),
      new THREE.Vector3(bw - t, t, bd - t),
      new THREE.Vector3(bw - t, t, -bd + t),
      new THREE.Vector3(-bw + t, t, -bd + t),
    ]

    const positions = []
    const uvs = []
    const indices = []
    let vOffset = 0

    function addQuad(p0, p1, p2, p3, groupIdx) {
      positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z)
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1)
      const idxStart = indices.length
      indices.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3)
      vOffset += 4
      return { start: idxStart, count: 6, groupIdx: groupIdx }
    }

    const groups = []

    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      groups.push(addQuad(ob[i], ob[j], ot[j], ot[i], 0))
    }

    groups.push(addQuad(ob[3], ob[2], ob[1], ob[0], 0))

    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      groups.push(addQuad(ot[i], ot[j], it[j], it[i], 0))
    }

    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      groups.push(addQuad(it[i], it[j], ib[j], ib[i], 1))
    }

    groups.push(addQuad(ib[0], ib[1], ib[2], ib[3], 1))

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()

    let curGroup = groups[0].groupIdx
    let runStart = groups[0].start
    let runCount = 0
    for (let k = 0; k < groups.length; k++) {
      if (groups[k].groupIdx === curGroup) {
        runCount += groups[k].count
      } else {
        geo.addGroup(runStart, runCount, curGroup)
        curGroup = groups[k].groupIdx
        runStart = groups[k].start
        runCount = groups[k].count
      }
    }
    geo.addGroup(runStart, runCount, curGroup)

    return { geo: geo, ot: ot, ob: ob }
  }

  function createStylizedBoxMesh(w, h, d, wallT, style) {
    const built = buildStylizedBoxGeometry(w, h, d, wallT, style)
    const mesh = new THREE.Mesh(built.geo, [boxOuterMat, boxInnerMat])
    mesh.renderOrder = 5
    const g = new THREE.Group()
    g.add(mesh)

    g.userData.ot = built.ot
    g.userData.ob = built.ob
    return g
  }

  function addStylizedFlap(parent, fw, fd, t, pivotPos, axis, angleRad, offsetDir, skewAmt, flareTip) {
    const pivot = new THREE.Group()
    pivot.position.copy(pivotPos)
    if (axis === 'x') pivot.rotation.x = angleRad
    if (axis === 'z') pivot.rotation.z = angleRad
    parent.add(pivot)

    const geo = new THREE.BoxGeometry(fw, t, fd, 1, 1, 1)
    const pos = geo.attributes.position
    const dir = offsetDir || 1
    const skew = skewAmt !== undefined ? skewAmt : 0.04
    const flare = flareTip !== undefined ? flareTip : 1.09

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i)
      let y = pos.getY(i)
      let z = pos.getZ(i)

      if (axis === 'x') {
        z += fd * 0.5 * dir
        const isTip = Math.abs(z) > fd * 0.5
        if (isTip) {
          x *= flare
          x += skew
          y += x > 0 ? skew * 0.35 : -skew * 0.25
        }
      } else {
        x += fw * 0.5 * dir
        const isTip = Math.abs(x) > fw * 0.5
        if (isTip) {
          z *= flare
          z += skew
          y += z > 0 ? skew * 0.35 : -skew * 0.25
        }
      }
      pos.setXYZ(i, x, y, z)
    }
    geo.computeVertexNormals()

    const mesh = new THREE.Mesh(geo, boxOuterMat)
    mesh.renderOrder = 5
    pivot.add(mesh)

    return pivot
  }

  function addFrontWallSticker(parent, boxShell, uX, uY, sw, sh, type) {
    const ob = boxShell.userData.ob
    const ot = boxShell.userData.ot

    const pBot = new THREE.Vector3().lerpVectors(ob[0], ob[1], uX)
    const pTop = new THREE.Vector3().lerpVectors(ot[0], ot[1], uX)
    const p = new THREE.Vector3().lerpVectors(pBot, pTop, uY)

    const edgeRight = new THREE.Vector3().subVectors(ob[1], ob[0]).normalize()
    const edgeUp = new THREE.Vector3().subVectors(pTop, pBot).normalize()
    const normal = new THREE.Vector3().crossVectors(edgeRight, edgeUp).normalize()
    if (normal.z < 0) normal.negate()

    const geo = new THREE.PlaneGeometry(sw, sh)
    const mesh = new THREE.Mesh(geo, type === 'white' ? labelWhiteMat : labelKraftMat)
    mesh.position.copy(p).addScaledVector(normal, 0.012)
    const m = new THREE.Matrix4().makeBasis(edgeRight, edgeUp, normal)
    mesh.quaternion.setFromRotationMatrix(m)
    mesh.renderOrder = 6
    parent.add(mesh)
  }

  const box1 = new THREE.Group()
  box1.position.set(-2.22, 0, 0.42)
  box1.rotation.y = 0.28
  boxesGroup.add(box1)
  addContactShadow(box1, 0.78, 0.66)

  const b1w = 1.02,
    b1h = 0.62,
    b1d = 0.86
  const b1Shell = createStylizedBoxMesh(b1w, b1h, b1d, 0.032, {
    flareX: 1.17,
    flareZ: 1.14,
    leanX: -0.06,
    leanZ: 0.03,
    wobble: [0.035, -0.015, 0.04, -0.01],
  })
  box1.add(b1Shell)
  const b1ot = b1Shell.userData.ot
  addStylizedFlap(
    box1,
    b1w * 1.12,
    0.48,
    0.026,
    new THREE.Vector3().lerpVectors(b1ot[2], b1ot[3], 0.5).add(new THREE.Vector3(0, 0.01, -0.01)),
    'x',
    -1.04,
    -1,
    0.06,
    1.08,
  )
  addStylizedFlap(
    box1,
    b1w * 1.12,
    0.48,
    0.026,
    new THREE.Vector3().lerpVectors(b1ot[0], b1ot[1], 0.5).add(new THREE.Vector3(0, 0.01, 0.01)),
    'x',
    0.28,
    1,
    -0.05,
    1.1,
  )
  addStylizedFlap(
    box1,
    0.46,
    b1d * 1.1,
    0.026,
    new THREE.Vector3().lerpVectors(b1ot[0], b1ot[3], 0.5).add(new THREE.Vector3(-0.01, 0.01, 0)),
    'z',
    -0.4,
    -1,
    0.07,
    1.06,
  )
  addStylizedFlap(
    box1,
    0.46,
    b1d * 1.1,
    0.026,
    new THREE.Vector3().lerpVectors(b1ot[1], b1ot[2], 0.5).add(new THREE.Vector3(0.01, 0.01, 0)),
    'z',
    1.06,
    1,
    0.05,
    1.08,
  )
  addFrontWallSticker(box1, b1Shell, 0.24, 0.26, 0.22, 0.12, 'kraft')

  const box2 = new THREE.Group()
  box2.position.set(-0.62, 0, -0.82)
  box2.rotation.y = -0.07
  boxesGroup.add(box2)
  addContactShadow(box2, 0.86, 0.68)

  const b2w = 1.22,
    b2h = 0.54,
    b2d = 0.9
  const b2Shell = createStylizedBoxMesh(b2w, b2h, b2d, 0.032, {
    flareX: 1.09,
    flareZ: 1.08,
    leanX: 0.04,
    leanZ: -0.02,
    wobble: [-0.01, 0.02, 0.01, -0.02],
  })
  box2.add(b2Shell)
  const b2ot = b2Shell.userData.ot

  addStylizedFlap(
    box2,
    b2w * 1.05,
    0.47,
    0.026,
    new THREE.Vector3().lerpVectors(b2ot[2], b2ot[3], 0.5).add(new THREE.Vector3(0, 0.01, 0)),
    'x',
    0.14,
    1,
    0.06,
    1.03,
  )
  addStylizedFlap(
    box2,
    b2w * 1.05,
    0.46,
    0.026,
    new THREE.Vector3().lerpVectors(b2ot[0], b2ot[1], 0.5).add(new THREE.Vector3(0, 0.04, 0)),
    'x',
    -0.18,
    -1,
    0.05,
    1.04,
  )
  addStylizedFlap(
    box2,
    0.5,
    b2d * 1.02,
    0.026,
    new THREE.Vector3().lerpVectors(b2ot[0], b2ot[3], 0.5).add(new THREE.Vector3(0, 0.07, 0)),
    'z',
    0.34,
    1,
    0.09,
    1.05,
  )
  addFrontWallSticker(box2, b2Shell, 0.52, 0.44, 0.3, 0.14, 'white')
  addFrontWallSticker(box2, b2Shell, 0.17, 0.68, 0.18, 0.1, 'kraft')

  const box3 = new THREE.Group()
  box3.position.set(-0.68, 0, 0.92)
  box3.rotation.y = 0.2
  boxesGroup.add(box3)
  addContactShadow(box3, 0.64, 0.44)

  const b3w = 0.66,
    b3h = 0.25,
    b3d = 0.48
  const b3Shell = createStylizedBoxMesh(b3w, b3h, b3d, 0.024, {
    flareX: 1.12,
    flareZ: 1.12,
    leanX: -0.02,
    wobble: [0.01, 0, 0.01, 0],
  })
  box3.add(b3Shell)
  addFrontWallSticker(box3, b3Shell, 0.34, 0.48, 0.16, 0.08, 'white')

  const box3Lid = new THREE.Group()
  box3Lid.position.set(0.44, 0.25, 0.03)
  box3Lid.rotation.set(0.08, -0.2, -0.56)
  box3.add(box3Lid)
  const lid3Shell = createStylizedBoxMesh(b3w + 0.05, 0.13, b3d + 0.05, 0.022, {
    flareX: 1.05,
    flareZ: 1.05,
  })
  lid3Shell.rotation.x = Math.PI
  lid3Shell.position.y = 0.07
  box3Lid.add(lid3Shell)

  const box4 = new THREE.Group()
  box4.position.set(1.08, 0, -0.84)
  box4.rotation.y = -0.11
  boxesGroup.add(box4)
  addContactShadow(box4, 0.86, 0.68)

  const b4w = 1.18,
    b4h = 0.96,
    b4d = 0.9
  const b4Shell = createStylizedBoxMesh(b4w, b4h, b4d, 0.034, {
    flareX: 1.16,
    flareZ: 1.13,
    leanX: -0.07,
    leanZ: 0.04,
    wobble: [0.035, -0.025, 0.045, 0.01],
  })
  box4.add(b4Shell)
  const b4ot = b4Shell.userData.ot
  addStylizedFlap(
    box4,
    b4w * 1.11,
    0.38,
    0.028,
    new THREE.Vector3().lerpVectors(b4ot[2], b4ot[3], 0.5).add(new THREE.Vector3(0, 0.01, -0.01)),
    'x',
    -1.52,
    -1,
    0.05,
    1.07,
  )
  addStylizedFlap(
    box4,
    b4w * 1.11,
    0.36,
    0.028,
    new THREE.Vector3().lerpVectors(b4ot[0], b4ot[1], 0.5).add(new THREE.Vector3(0, 0.01, 0.01)),
    'x',
    1.42,
    1,
    -0.04,
    1.06,
  )
  addStylizedFlap(
    box4,
    0.38,
    b4d * 1.09,
    0.028,
    new THREE.Vector3().lerpVectors(b4ot[0], b4ot[3], 0.5).add(new THREE.Vector3(-0.01, 0.01, 0)),
    'z',
    -1.24,
    -1,
    0.06,
    1.08,
  )
  addStylizedFlap(
    box4,
    0.38,
    b4d * 1.09,
    0.028,
    new THREE.Vector3().lerpVectors(b4ot[1], b4ot[2], 0.5).add(new THREE.Vector3(0.01, 0.01, 0)),
    'z',
    1.38,
    1,
    0.05,
    1.07,
  )

  const box5 = new THREE.Group()
  box5.position.set(0.92, 0, 0.86)
  box5.rotation.y = -0.18
  boxesGroup.add(box5)
  addContactShadow(box5, 0.54, 0.46)

  const b5w = 0.66,
    b5h = 0.4,
    b5d = 0.6
  const b5Shell = createStylizedBoxMesh(b5w, b5h, b5d, 0.024, {
    flareX: 1.14,
    flareZ: 1.12,
    leanX: 0.02,
    wobble: [0, 0.01, 0.02, 0.01],
  })
  box5.add(b5Shell)
  const b5ot = b5Shell.userData.ot
  const b5LidPivot = addStylizedFlap(
    box5,
    b5w * 1.12,
    b5d * 1.1,
    0.024,
    new THREE.Vector3().lerpVectors(b5ot[2], b5ot[3], 0.5).add(new THREE.Vector3(0, 0.01, 0)),
    'x',
    -1.16,
    1,
    0.05,
    1.04,
  )

  addStylizedFlap(
    b5LidPivot,
    b5w * 1.14,
    0.14,
    0.022,
    new THREE.Vector3(0, 0.04, b5d * 1.1),
    'x',
    1.25,
    1,
    0.01,
    0.94,
  )

  addStylizedFlap(
    box5,
    0.22,
    b5d * 0.84,
    0.022,
    new THREE.Vector3().lerpVectors(b5ot[0], b5ot[3], 0.5).add(new THREE.Vector3(-0.01, 0.01, 0)),
    'z',
    -0.92,
    -1,
    0.04,
    1.05,
  )
  addStylizedFlap(
    box5,
    0.22,
    b5d * 0.84,
    0.022,
    new THREE.Vector3().lerpVectors(b5ot[1], b5ot[2], 0.5).add(new THREE.Vector3(0.01, 0.01, 0)),
    'z',
    0.92,
    1,
    0.04,
    1.05,
  )
  addFrontWallSticker(box5, b5Shell, 0.72, 0.28, 0.16, 0.08, 'white')
  addFrontWallSticker(box5, b5Shell, 0.26, 0.46, 0.16, 0.08, 'kraft')

  const box6 = new THREE.Group()
  box6.position.set(2.42, 0, 0.24)
  box6.rotation.y = -0.34
  boxesGroup.add(box6)
  addContactShadow(box6, 0.78, 0.66)

  const b6w = 1.02,
    b6h = 0.5,
    b6d = 0.88
  const b6Shell = createStylizedBoxMesh(b6w, b6h, b6d, 0.03, {
    flareX: 1.13,
    flareZ: 1.11,
    leanX: 0.04,
    leanZ: 0.02,
    wobble: [0.01, 0.02, -0.01, 0.0],
  })
  box6.add(b6Shell)
  const b6ot = b6Shell.userData.ot

  const b6LidPivot = new THREE.Group()
  b6LidPivot.position.copy(
    new THREE.Vector3().lerpVectors(b6ot[2], b6ot[3], 0.5).add(new THREE.Vector3(0, 0.015, -0.01)),
  )
  b6LidPivot.rotation.x = -1.0
  box6.add(b6LidPivot)

  const b6LidShell = createStylizedBoxMesh(b6w * 1.13, 0.17, b6d * 1.11, 0.024, {
    flareX: 1.04,
    flareZ: 1.04,
  })
  b6LidShell.rotation.x = Math.PI
  b6LidShell.position.set(0, 0.09, b6d * 0.56)
  b6LidPivot.add(b6LidShell)

  addFrontWallSticker(box6, b6Shell, 0.32, 0.54, 0.22, 0.13, 'white')
  addFrontWallSticker(box6, b6Shell, 0.72, 0.3, 0.2, 0.12, 'kraft')

  const trashBagGroup = new THREE.Group()
  trashBagGroup.scale.setScalar(0.92)

  addContactShadow(trashBagGroup, 0.72, 0.66)

  const trashBagMat = surface({
    color: 0x4a4f66,

    specStrength: 0.45,
  })
  const bagKnotMat = surface({
    color: 0x3c4054,

    specStrength: 0.35,
  })

  const bagPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.01),
    new THREE.Vector2(0.56, 0.14),
    new THREE.Vector2(0.58, 0.36),
    new THREE.Vector2(0.5, 0.62),
    new THREE.Vector2(0.3, 0.83),
    new THREE.Vector2(0.115, 0.94),
    new THREE.Vector2(0.105, 0.99),
    new THREE.Vector2(0.18, 1.11),
    new THREE.Vector2(0.22, 1.21),
    new THREE.Vector2(0.11, 1.15),
    new THREE.Vector2(0.0, 1.07),
  ]
  const bagGeo = new THREE.LatheGeometry(bagPts, 14)
  {
    const bp = bagGeo.attributes.position
    for (let i = 0; i < bp.count; i++) {
      let x = bp.getX(i)
      let y = bp.getY(i)
      let z = bp.getZ(i)
      const r = Math.hypot(x, z)
      if (r > 0.008 && y > 0.03) {
        const ang = Math.atan2(z, x)
        if (y <= 0.98) {
          const hNorm = Math.min(1, y / 0.98)
          const bellyEnv = Math.sin(hNorm * Math.PI)
          const lump =
            1.0 +
            bellyEnv * (0.12 * Math.sin(ang * 3.0 + 0.6) + 0.08 * Math.cos(ang * 2.0 - 0.9)) +
            hNorm * 0.07 * Math.sin(ang * 5.0 + 0.3)
          x = x * lump + bellyEnv * 0.045
          z = z * lump - bellyEnv * 0.025
        } else {
          const topT = Math.min(1, (y - 0.98) / 0.25)
          const ruffle =
            1.0 + topT * (0.24 * Math.sin(ang * 5.0 + 0.4) + 0.14 * Math.cos(ang * 3.0 - 0.7))
          const yWave = topT * (0.045 * Math.sin(ang * 3.0 + 0.9) + 0.025 * Math.cos(ang * 5.0))
          x = x * ruffle + topT * 0.03
          z = z * ruffle - topT * 0.015
          y += yWave
        }
        bp.setXYZ(i, x, y, z)
      }
    }
    bagGeo.computeVertexNormals()
  }
  const bagMesh = new THREE.Mesh(bagGeo, trashBagMat)
  bagMesh.renderOrder = 5
  trashBagGroup.add(bagMesh)

  const bagKnotGeo = new THREE.TorusGeometry(0.112, 0.024, 7, 12)
  const bagKnot = new THREE.Mesh(bagKnotGeo, bagKnotMat)
  bagKnot.rotation.x = Math.PI * 0.5
  bagKnot.position.set(0.008, 0.96, -0.004)
  bagKnot.renderOrder = 6
  trashBagGroup.add(bagKnot)

  const pizzaBoxGroup = new THREE.Group()
  pizzaBoxGroup.scale.setScalar(0.76)
  pizzaBoxGroup.rotation.y = -0.22

  addContactShadow(pizzaBoxGroup, 0.9, 0.86)

  function createPizzaBoxLidTexture() {
    const size = 512
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#f7e7cf'
    ctx.fillRect(0, 0, size, size)

    const cx = size * 0.5,
      cy = size * 0.5
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(Math.PI + 0.14)

    const ink = '#c94938'
    const bg = '#f7e7cf'

    ctx.strokeStyle = ink
    ctx.lineWidth = 38
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(0, 115, 210, -Math.PI * 0.68, -Math.PI * 0.32)
    ctx.stroke()

    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.moveTo(-98, -42)
    ctx.quadraticCurveTo(0, -76, 98, -42)
    ctx.quadraticCurveTo(108, -36, 96, -12)
    ctx.lineTo(18, 124)
    ctx.quadraticCurveTo(0, 152, -18, 124)
    ctx.lineTo(-96, -12)
    ctx.quadraticCurveTo(-108, -36, -98, -42)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = bg
    ;[
      [-34, -4, 21],
      [34, 14, 19],
      [-4, 68, 17],
    ].forEach(([px, py, pr]) => {
      ctx.beginPath()
      ctx.arc(px, py, pr, 0, Math.PI * 2)
      ctx.fill()
    })

    ctx.restore()

    const tex = new THREE.CanvasTexture(canvas)
    tex.anisotropy = 4
    return tex
  }

  const pizzaCardMat = surface({
    color: 0xf7e7cf,
  })
  const pizzaLidTopMat = surface({
    map: createPizzaBoxLidTexture(),
  })
  const pizzaCardInnerMat = surface({
    color: 0xe6cfa8,
  })

  const pbw = 1.16,
    pbh = 0.145,
    pbd = 1.16
  const pbShell = createStylizedBoxMesh(pbw, pbh, pbd, 0.024, {
    flareX: 1.07,
    flareZ: 1.06,
    leanX: 0.04,
    leanZ: 0.015,
    wobble: [0.014, -0.008, 0.012, -0.006],
  })
  pbShell.children.forEach((child) => {
    if (child.isMesh && Array.isArray(child.material)) {
      child.material = [pizzaCardMat, pizzaCardInnerMat]
    }
  })
  pizzaBoxGroup.add(pbShell)

  const pbOt = pbShell.userData.ot
  const pbLidPivot = new THREE.Group()
  pbLidPivot.position.copy(
    new THREE.Vector3().lerpVectors(pbOt[2], pbOt[3], 0.5).add(new THREE.Vector3(0, 0.008, -0.005)),
  )
  pbLidPivot.rotation.x = -0.72
  pizzaBoxGroup.add(pbLidPivot)

  const pbLidShell = createStylizedBoxMesh(pbw * 1.07, 0.11, pbd * 1.06, 0.02, {
    flareX: 1.04,
    flareZ: 1.03,
    leanX: -0.02,
    wobble: [0.006, -0.006, 0.008, -0.004],
  })
  pbLidShell.children.forEach((child) => {
    if (child.isMesh && Array.isArray(child.material)) {
      child.material = [pizzaCardMat, pizzaCardInnerMat]
    }
  })
  pbLidShell.rotation.x = Math.PI
  pbLidShell.position.set(0, 0.055, pbd * 0.54)
  pbLidPivot.add(pbLidShell)

  const lidGraphicGeo = new THREE.PlaneGeometry(pbw * 1.02, pbd * 1.01)
  lidGraphicGeo.rotateX(-Math.PI * 0.5)
  const lidGraphic = new THREE.Mesh(lidGraphicGeo, pizzaLidTopMat)
  lidGraphic.position.set(-0.01, 0.059, pbd * 0.54)
  lidGraphic.renderOrder = 7
  pbLidPivot.add(lidGraphic)

  function createGreaseStainTexture() {
    const s = 256
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, s, s)
    const blobs = [
      [118, 126, 62, 0.34],
      [156, 112, 42, 0.28],
      [88, 150, 34, 0.26],
      [166, 168, 22, 0.24],
      [72, 92, 18, 0.2],
    ]
    blobs.forEach(([bx, by, br, alpha]) => {
      const g = ctx.createRadialGradient(bx, by, br * 0.15, bx, by, br)
      g.addColorStop(0, `rgba(148, 96, 42, ${alpha})`)
      g.addColorStop(0.7, `rgba(164, 110, 52, ${alpha * 0.65})`)
      g.addColorStop(1, 'rgba(164, 110, 52, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(bx, by, br, 0, Math.PI * 2)
      ctx.fill()
    })
    return new THREE.CanvasTexture(c)
  }
  const greaseMat = new THREE.MeshBasicMaterial({
    map: createGreaseStainTexture(),
    transparent: true,
    depthWrite: false,
  })
  const greaseGeo = new THREE.PlaneGeometry(0.86, 0.86)
  greaseGeo.rotateX(-Math.PI * 0.5)
  const greaseMesh = new THREE.Mesh(greaseGeo, greaseMat)
  greaseMesh.position.set(0.0, 0.031, 0.02)
  greaseMesh.renderOrder = 6
  pizzaBoxGroup.add(greaseMesh)

  const cheeseMat = surface({
    color: 0xffd147,
  })
  const sauceMat = surface({
    color: 0xd93c2b,
  })
  const crustMat = surface({
    color: 0xe69f48,
  })
  const pepMat = surface({
    color: 0xc92c28,
  })
  const basilMat = surface({
    color: 0x4db85c,
  })
  const mozzMat = surface({
    color: 0xfff7df,
  })

  function buildCurvedPizzaSlice(radius, halfAngle) {
    const g = new THREE.Group()

    const sauceShape = new THREE.Shape()
    sauceShape.moveTo(0, 0)
    const arcSteps = 10
    for (let i = 0; i <= arcSteps; i++) {
      const a = -halfAngle + (i / arcSteps) * (halfAngle * 2)
      sauceShape.lineTo(Math.sin(a) * (radius - 0.02), Math.cos(a) * (radius - 0.02))
    }
    sauceShape.closePath()
    const sauceGeo = new THREE.ExtrudeGeometry(sauceShape, {
      depth: 0.022,
      bevelEnabled: false,
    })
    sauceGeo.rotateX(Math.PI * 0.5)
    sauceGeo.translate(0, 0.022, 0)
    const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat)
    sauceMesh.renderOrder = 7
    g.add(sauceMesh)

    const cheeseShape = new THREE.Shape()
    cheeseShape.moveTo(0, 0.018)
    for (let i = 0; i <= arcSteps; i++) {
      const a = -halfAngle * 0.94 + (i / arcSteps) * (halfAngle * 1.88)
      const wobbleR = radius - 0.055 + 0.01 * Math.sin(i * 1.9)
      cheeseShape.lineTo(Math.sin(a) * wobbleR, Math.cos(a) * wobbleR)
    }
    cheeseShape.closePath()
    const cheeseGeo = new THREE.ExtrudeGeometry(cheeseShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.006,
      bevelSegments: 1,
    })
    cheeseGeo.rotateX(Math.PI * 0.5)
    cheeseGeo.translate(0, 0.038, 0)
    const cheeseMesh = new THREE.Mesh(cheeseGeo, cheeseMat)
    cheeseMesh.renderOrder = 7
    g.add(cheeseMesh)

    function createClosedCurvedCrustGeo(pts, rad, tubularSegs, radialSegs) {
      const curve = new THREE.CatmullRomCurve3(pts)
      const frames = curve.computeFrenetFrames(tubularSegs, false)
      const rings = []
      for (let i = 0; i <= tubularSegs; i++) {
        const u = i / tubularSegs
        const c = curve.getPointAt(u)
        const N = frames.normals[i]
        const B = frames.binormals[i]

        let r = rad
        if (i === 0 || i === tubularSegs) r = rad * 0.18
        else if (i === 1 || i === tubularSegs - 1) r = rad * 0.78
        const ring = []
        for (let j = 0; j < radialSegs; j++) {
          const theta = (j / radialSegs) * Math.PI * 2
          const cos = Math.cos(theta),
            sin = Math.sin(theta)
          ring.push([
            c.x + r * (cos * N.x + sin * B.x),
            c.y + r * (cos * N.y + sin * B.y),
            c.z + r * (cos * N.z + sin * B.z),
          ])
        }
        rings.push(ring)
      }
      const pos = []
      const pushTri = (a, b, c) => pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
      for (let i = 0; i < tubularSegs; i++) {
        for (let j = 0; j < radialSegs; j++) {
          const jn = (j + 1) % radialSegs
          const a = rings[i][j],
            b = rings[i + 1][j],
            c = rings[i + 1][jn],
            d = rings[i][jn]

          pushTri(a, c, b)
          pushTri(a, d, c)
        }
      }

      const pStart = curve.getPointAt(0)
      const pEnd = curve.getPointAt(1)
      const sC = [pStart.x, pStart.y, pStart.z]
      const eC = [pEnd.x, pEnd.y, pEnd.z]
      for (let j = 0; j < radialSegs; j++) {
        const jn = (j + 1) % radialSegs
        pushTri(sC, rings[0][jn], rings[0][j])
        pushTri(eC, rings[tubularSegs][j], rings[tubularSegs][jn])
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
      geo.computeVertexNormals()
      return geo
    }
    g.userData.createClosedCurvedCrustGeo = createClosedCurvedCrustGeo

    const crustPts = []
    for (let i = 0; i <= 8; i++) {
      const a = -halfAngle * 1.03 + (i / 8) * (halfAngle * 2.06)
      crustPts.push(new THREE.Vector3(Math.sin(a) * radius, 0.036, Math.cos(a) * radius))
    }
    const crustGeo = createClosedCurvedCrustGeo(crustPts, 0.044, 12, 8)
    const crustMesh = new THREE.Mesh(crustGeo, crustMat)
    crustMesh.renderOrder = 8
    g.add(crustMesh)

    const pepGeo = new THREE.CylinderGeometry(0.046, 0.048, 0.012, 8)
    ;[
      { x: -0.085, z: 0.28, s: 1.05 },
      { x: 0.075, z: 0.29, s: 0.96 },
      { x: -0.025, z: 0.17, s: 0.92 },
      { x: 0.045, z: 0.12, s: 0.78 },
    ].forEach(({ x, z, s }) => {
      const p = new THREE.Mesh(pepGeo, pepMat)
      p.position.set(x, 0.046, z)
      p.scale.set(s, 1, s)
      p.renderOrder = 8
      g.add(p)
    })

    const mozzGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.01, 7)
    ;[
      [-0.01, 0.3],
      [0.06, 0.2],
    ].forEach(([mx, mz]) => {
      const m = new THREE.Mesh(mozzGeo, mozzMat)
      m.position.set(mx, 0.044, mz)
      m.renderOrder = 8
      g.add(m)
    })

    const basilGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.008, 4)
    basilGeo.scale(1.45, 1.0, 0.72)
    ;[
      [-0.06, 0.22, 0.5],
      [0.01, 0.24, -0.4],
    ].forEach(([bx, bz, rot]) => {
      const b = new THREE.Mesh(basilGeo, basilMat)
      b.position.set(bx, 0.048, bz)
      b.rotation.y = rot
      b.renderOrder = 9
      g.add(b)
    })

    return g
  }

  const pizzaSlice = buildCurvedPizzaSlice(0.46, 0.46)
  pizzaSlice.position.set(0.1, 0.032, 0.16)
  pizzaSlice.rotation.y = 2.52
  pizzaBoxGroup.add(pizzaSlice)

  function createRealisticCurvedCrust(radius, arcAngle) {
    const g = new THREE.Group()
    const pts = []
    for (let i = 0; i <= 6; i++) {
      const a = -arcAngle * 0.5 + (i / 6) * arcAngle
      pts.push(new THREE.Vector3(Math.sin(a) * radius, 0.036, Math.cos(a) * radius - radius))
    }
    const geo = pizzaSlice.userData.createClosedCurvedCrustGeo(pts, 0.04, 10, 8)
    const m = new THREE.Mesh(geo, crustMat)
    m.renderOrder = 7
    g.add(m)

    const bitPts = []
    for (let i = 0; i <= 5; i++) {
      const a = -arcAngle * 0.42 + (i / 5) * (arcAngle * 0.84)
      bitPts.push(
        new THREE.Vector3(
          Math.sin(a) * (radius - 0.042),
          0.022,
          Math.cos(a) * (radius - 0.042) - radius,
        ),
      )
    }
    const bitCurve = new THREE.CatmullRomCurve3(bitPts)
    const bitGeo = new THREE.TubeGeometry(bitCurve, 6, 0.016, 5, false)
    const bitMesh = new THREE.Mesh(bitGeo, sauceMat)
    bitMesh.renderOrder = 7
    g.add(bitMesh)

    return g
  }

  const crust1 = createRealisticCurvedCrust(0.45, 0.72)
  crust1.position.set(0.32, 0.034, 0.24)
  crust1.rotation.y = 0.78
  pizzaBoxGroup.add(crust1)

  const crust2 = createRealisticCurvedCrust(0.45, 0.58)
  crust2.position.set(-0.34, 0.034, 0.28)
  crust2.rotation.y = -0.95
  pizzaBoxGroup.add(crust2)

  const coneGroup = new THREE.Group()
  coneGroup.scale.setScalar(0.98)
  coneGroup.rotation.y = 0.28

  addContactShadow(coneGroup, 0.62, 0.58)

  const coneOrangeMat = surface({
    color: 0xff6b26,
  })
  const coneWhiteMat = surface({
    color: 0xfff7ee,
  })

  function createRoundedSquareBase(size, cornerR, height) {
    const hs = size * 0.5
    const r = Math.min(cornerR, hs * 0.45)
    const shape = new THREE.Shape()
    shape.moveTo(-hs + r, -hs)
    shape.lineTo(hs - r, -hs)
    shape.quadraticCurveTo(hs, -hs, hs, -hs + r)
    shape.lineTo(hs, hs - r)
    shape.quadraticCurveTo(hs, hs, hs - r, hs)
    shape.lineTo(-hs + r, hs)
    shape.quadraticCurveTo(-hs, hs, -hs, hs - r)
    shape.lineTo(-hs, -hs + r)
    shape.quadraticCurveTo(-hs, -hs, -hs + r, -hs)

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.024,
      bevelSegments: 2,
      curveSegments: 3,
    })
    geo.rotateX(Math.PI * 0.5)
    geo.translate(0, height + 0.022, 0)
    geo.computeVertexNormals()
    return geo
  }

  const coneBaseGeo = createRoundedSquareBase(0.62, 0.11, 0.055)
  const coneBase = new THREE.Mesh(coneBaseGeo, coneOrangeMat)
  coneBase.renderOrder = 5
  coneGroup.add(coneBase)

  const coneBands = [
    { y0: 0.075, y1: 0.34, r0: 0.275, r1: 0.218, mat: coneOrangeMat },
    { y0: 0.34, y1: 0.52, r0: 0.218, r1: 0.178, mat: coneWhiteMat },
    { y0: 0.52, y1: 0.68, r0: 0.178, r1: 0.142, mat: coneOrangeMat },
    { y0: 0.68, y1: 0.84, r0: 0.142, r1: 0.106, mat: coneWhiteMat },
    { y0: 0.84, y1: 1.06, r0: 0.106, r1: 0.058, mat: coneOrangeMat },
  ]
  const coneShaftGroup = new THREE.Group()
  coneShaftGroup.rotation.z = -0.03
  coneGroup.add(coneShaftGroup)

  coneBands.forEach((b, idx) => {
    const h = b.y1 - b.y0
    const g = new THREE.CylinderGeometry(b.r1, b.r0, h, 10, 1, idx < coneBands.length - 1)
    const m = new THREE.Mesh(g, b.mat)
    m.position.y = b.y0 + h * 0.5
    m.renderOrder = 6
    coneShaftGroup.add(m)
  })
  const coneHullGeo = new THREE.CylinderGeometry(0.058, 0.275, 1.06 - 0.075, 10, 1, false)
  coneHullGeo.translate(0, 0.075 + (1.06 - 0.075) * 0.5, 0)

  const trashCanGroup = new THREE.Group()
  trashCanGroup.scale.setScalar(1.12)
  trashCanGroup.rotation.y = 0.22

  addContactShadow(trashCanGroup, 0.74, 0.7)

  const metalGrayMat = surface({
    color: 0x9aa4b2,

    specStrength: 0.3,
  })
  const metalGrooveMat = surface({
    color: 0x6f7a8a,
  })

  function applySmoothShading(geo) {
    if (!geo.attributes.normal) geo.computeVertexNormals()
    const pos = geo.attributes.position
    const norm = geo.attributes.normal
    const accum = new Map()
    const keyOf = (i) =>
      Math.round(pos.getX(i) * 5000) +
      ',' +
      Math.round(pos.getY(i) * 5000) +
      ',' +
      Math.round(pos.getZ(i) * 5000)
    for (let i = 0; i < pos.count; i++) {
      const k = keyOf(i)
      let v = accum.get(k)
      if (!v) {
        v = new THREE.Vector3()
        accum.set(k, v)
      }
      v.x += norm.getX(i)
      v.y += norm.getY(i)
      v.z += norm.getZ(i)
    }
    accum.forEach((v) => {
      if (v.lengthSq() > 1e-8) v.normalize()
    })
    const smooth = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const v = accum.get(keyOf(i))
      smooth[i * 3] = v.x
      smooth[i * 3 + 1] = v.y
      smooth[i * 3 + 2] = v.z
    }
    geo.setAttribute('normal', new THREE.BufferAttribute(smooth, 3))
    return geo
  }

  function buildCrookedTrashCanGeometries() {
    const panels = 8
    const subPerPanel = 6
    const segs = panels * subPerPanel
    const rings = [
      [0.0, 0.42, 0.0],
      [0.1, 0.435, 0.0],
      [0.17, 0.45, 0.0],
      [0.24, 0.465, 1.0],
      [0.98, 0.565, 1.0],
      [1.06, 0.578, 0.0],
      [1.16, 0.592, 0.0],
      [1.22, 0.625, 0.0],
      [1.25, 0.595, 0.0],
      [1.21, 0.545, 0.0],
    ]
    const cutoutDepth = 0.052

    function crookOffset(y, ang) {
      const hT = Math.min(1, y / 1.25)
      const leanX = hT * hT * 0.04
      const leanZ = hT * 0.014
      const rimWobbleY = hT * 0.011 * Math.sin(ang + 0.5)
      const flareBoost = 1.0 + hT * 0.022 * Math.cos(ang * 2.0 - 0.6)
      return { leanX, leanZ, rimWobbleY, flareBoost }
    }

    const ringPts = []
    const hullRingPts = []
    for (let r = 0; r < rings.length; r++) {
      const [y, baseR, depthF] = rings[r]
      const row = []
      const hRow = []
      for (let s = 0; s < segs; s++) {
        const ang = (s / segs) * Math.PI * 2
        const mod = s % subPerPanel

        const indent = mod === 3 || mod === 4 ? cutoutDepth * depthF : 0.0
        const { leanX, leanZ, rimWobbleY, flareBoost } = crookOffset(y, ang)
        const rFull = baseR * flareBoost
        const rCut = (baseR - indent) * flareBoost
        row.push([Math.cos(ang) * rCut + leanX, y + rimWobbleY, Math.sin(ang) * rCut + leanZ])
        hRow.push([Math.cos(ang) * rFull + leanX, y + rimWobbleY, Math.sin(ang) * rFull + leanZ])
      }
      ringPts.push(row)
      hullRingPts.push(hRow)
    }

    const posBody = []
    const posGroove = []
    const posHull = []
    function pushTri(arr, a, b, c) {
      arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    }
    function pushQuad(arr, a, b, c, d) {
      pushTri(arr, a, b, c)
      pushTri(arr, a, c, d)
    }

    for (let r = 0; r < rings.length - 1; r++) {
      const isCutoutBand = r === 3
      for (let s = 0; s < segs; s++) {
        const sn = (s + 1) % segs
        const a = ringPts[r][s],
          b = ringPts[r][sn],
          c = ringPts[r + 1][sn],
          d = ringPts[r + 1][s]
        const mod = s % subPerPanel
        const targetArr = isCutoutBand && (mod === 2 || mod === 3 || mod === 4) ? posGroove : posBody
        pushQuad(targetArr, a, d, c, b)

        if (r < rings.length - 2) {
          pushQuad(
            posHull,
            hullRingPts[r][s],
            hullRingPts[r + 1][s],
            hullRingPts[r + 1][sn],
            hullRingPts[r][sn],
          )
        }
      }
    }

    const botC = [0, 0.0, 0]
    const topC = [0.04, 1.24, 0.014]
    for (let s = 0; s < segs; s++) {
      const sn = (s + 1) % segs
      pushTri(posBody, botC, ringPts[0][s], ringPts[0][sn])
      pushTri(posHull, botC, hullRingPts[0][s], hullRingPts[0][sn])
      pushTri(posHull, topC, hullRingPts[rings.length - 2][sn], hullRingPts[rings.length - 2][s])
    }

    const all = new Float32Array(posBody.length + posGroove.length)
    all.set(posBody, 0)
    all.set(posGroove, posBody.length)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(all, 3))
    geo.addGroup(0, posBody.length / 3, 0)
    geo.addGroup(posBody.length / 3, posGroove.length / 3, 1)
    geo.computeVertexNormals()
    applySmoothShading(geo)

    const hullGeo = new THREE.BufferGeometry()
    hullGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(posHull), 3))
    hullGeo.computeVertexNormals()

    return { geo, hullGeo }
  }

  const canGeos = buildCrookedTrashCanGeometries()
  const canMesh = new THREE.Mesh(canGeos.geo, [metalGrayMat, metalGrooveMat])
  canMesh.renderOrder = 5
  trashCanGroup.add(canMesh)

  const sideHandleGeo = new THREE.TorusGeometry(0.11, 0.026, 8, 12, Math.PI)
  ;[
    { side: -1, x: -0.53, y: 0.91, z: 0.012 },
    { side: 1, x: 0.58, y: 0.92, z: 0.012 },
  ].forEach(({ side, x, y, z }) => {
    const h = new THREE.Mesh(sideHandleGeo, metalGrayMat)
    h.position.set(x, y, z)
    h.rotation.z = side > 0 ? -Math.PI * 0.5 - 0.03 : Math.PI * 0.5 - 0.03
    h.renderOrder = 6
    trashCanGroup.add(h)
  })

  const lidGroup = new THREE.Group()
  lidGroup.position.set(0.04, 1.23, 0.014)
  lidGroup.rotation.set(0.01, 0.0, -0.035)
  trashCanGroup.add(lidGroup)

  const lidPts = [
    new THREE.Vector2(0.64, -0.02),
    new THREE.Vector2(0.65, 0.06),
    new THREE.Vector2(0.59, 0.085),
    new THREE.Vector2(0.45, 0.165),
    new THREE.Vector2(0.2, 0.21),
    new THREE.Vector2(0.0, 0.22),
  ]
  const lidGeo = new THREE.LatheGeometry(lidPts, 20)
  applySmoothShading(lidGeo)
  const lidMesh = new THREE.Mesh(lidGeo, metalGrayMat)
  lidMesh.renderOrder = 6
  lidGroup.add(lidMesh)

  const topHandleGeo = new THREE.TorusGeometry(0.125, 0.028, 8, 12, Math.PI)
  const topHandle = new THREE.Mesh(topHandleGeo, metalGrayMat)
  topHandle.position.set(0, 0.2, 0)
  topHandle.renderOrder = 7
  lidGroup.add(topHandle)

  const tiresGroup = new THREE.Group()
  tiresGroup.scale.setScalar(1.1)

  addContactShadow(tiresGroup, 1.38, 0.94)

  const tireRubberMat = surface({
    color: 0x52576b,

    specStrength: 0.24,
  })
  const tireTreadMat = surface({
    color: 0x434759,
  })

  function buildStylizedTireAssets() {
    const prof = [
      new THREE.Vector2(0.28, -0.14),
      new THREE.Vector2(0.318, -0.162),
      new THREE.Vector2(0.35, -0.155),
      new THREE.Vector2(0.438, -0.174),
      new THREE.Vector2(0.506, -0.146),
      new THREE.Vector2(0.52, -0.095),
      new THREE.Vector2(0.514, -0.014),
      new THREE.Vector2(0.514, 0.014),
      new THREE.Vector2(0.52, 0.095),
      new THREE.Vector2(0.506, 0.146),
      new THREE.Vector2(0.438, 0.174),
      new THREE.Vector2(0.35, 0.155),
      new THREE.Vector2(0.318, 0.162),
      new THREE.Vector2(0.28, 0.14),
      new THREE.Vector2(0.272, 0.0),
      new THREE.Vector2(0.28, -0.14),
    ]
    const carcassGeo = new THREE.LatheGeometry(prof, 20)
    applySmoothShading(carcassGeo)

    const lugGeo = new THREE.BoxGeometry(0.048, 0.105, 0.088, 1, 1, 1)
    {
      const lp = lugGeo.attributes.position
      for (let i = 0; i < lp.count; i++) {
        if (lp.getX(i) > 0) {
          lp.setY(i, lp.getY(i) * 0.84)
          lp.setZ(i, lp.getZ(i) * 0.84)
        }
      }
      lugGeo.computeVertexNormals()
    }
    return { carcassGeo, lugGeo }
  }

  const tireAssets = buildStylizedTireAssets()

  function createStylizedTireMesh() {
    const g = new THREE.Group()
    const carcass = new THREE.Mesh(tireAssets.carcassGeo, tireRubberMat)
    carcass.renderOrder = 5
    g.add(carcass)

    const lugCount = 16
    for (let i = 0; i < lugCount; i++) {
      const ang1 = (i / lugCount) * Math.PI * 2
      const ang2 = ((i + 0.5) / lugCount) * Math.PI * 2

      const lugTop = new THREE.Mesh(tireAssets.lugGeo, tireTreadMat)
      lugTop.position.set(Math.cos(ang1) * 0.52, 0.068, Math.sin(ang1) * 0.52)
      lugTop.rotation.y = -ang1
      lugTop.rotation.x = 0.28
      lugTop.renderOrder = 6
      g.add(lugTop)

      const lugBot = new THREE.Mesh(tireAssets.lugGeo, tireTreadMat)
      lugBot.position.set(Math.cos(ang2) * 0.52, -0.068, Math.sin(ang2) * 0.52)
      lugBot.rotation.y = -ang2
      lugBot.rotation.x = -0.28
      lugBot.renderOrder = 6
      g.add(lugBot)
    }
    return g
  }

  ;[
    { pos: [-0.36, 0.174, 0.02], rot: [0, 0.15, 0] },
    { pos: [-0.31, 0.516, -0.03], rot: [0.02, 0.72, -0.02] },
    { pos: [-0.39, 0.858, 0.03], rot: [-0.02, 1.35, 0.03] },
  ].forEach(({ pos, rot }) => {
    const t = createStylizedTireMesh()
    t.position.set(pos[0], pos[1], pos[2])
    t.rotation.set(rot[0], rot[1], rot[2])
    tiresGroup.add(t)
  })

  const leaningTire = createStylizedTireMesh()
  leaningTire.position.set(0.36, 0.495, 0.14)
  leaningTire.rotation.set(0.14, -0.32, Math.PI * 0.5 + 0.34)
  tiresGroup.add(leaningTire)

  const lampGroup = new THREE.Group()
  lampGroup.scale.setScalar(1.28)

  addContactShadow(lampGroup, 0.56, 0.54)

  const lampMetalMat = surface({
    color: 0x525b70,

    specStrength: 0.26,
  })
  const lampGlowMat = surface({
    color: 0xfff3b8,
  })

  const lampPolePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.285, 0.0),
    new THREE.Vector2(0.27, 0.11),
    new THREE.Vector2(0.185, 0.17),
    new THREE.Vector2(0.168, 0.44),
    new THREE.Vector2(0.096, 0.52),
    new THREE.Vector2(0.082, 2.08),
    new THREE.Vector2(0.125, 2.13),
    new THREE.Vector2(0.115, 2.2),
    new THREE.Vector2(0.155, 2.24),
    new THREE.Vector2(0.0, 2.24),
  ]
  const lampPoleGeo = new THREE.LatheGeometry(lampPolePts, 8)
  const lampPole = new THREE.Mesh(lampPoleGeo, lampMetalMat)
  lampPole.renderOrder = 5
  lampGroup.add(lampPole)

  const lanternGlassGeo = new THREE.CylinderGeometry(0.225, 0.145, 0.38, 6)
  const lanternGlass = new THREE.Mesh(lanternGlassGeo, lampGlowMat)
  lanternGlass.position.y = 2.43
  lanternGlass.renderOrder = 6
  lampGroup.add(lanternGlass)

  const barGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 5)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6
    const bar = new THREE.Mesh(barGeo, lampMetalMat)
    const midR = 0.188
    bar.position.set(Math.cos(a) * midR, 2.43, Math.sin(a) * midR)

    bar.rotation.z = -Math.cos(a) * 0.2
    bar.rotation.x = Math.sin(a) * 0.2
    bar.renderOrder = 7
    lampGroup.add(bar)
  }

  const roofPts = [
    new THREE.Vector2(0.0, 2.6),
    new THREE.Vector2(0.285, 2.6),
    new THREE.Vector2(0.295, 2.65),
    new THREE.Vector2(0.21, 2.74),
    new THREE.Vector2(0.08, 2.83),
    new THREE.Vector2(0.048, 2.88),
    new THREE.Vector2(0.065, 2.93),
    new THREE.Vector2(0.0, 2.98),
  ]
  const roofGeo = new THREE.LatheGeometry(roofPts, 6)
  const roofMesh = new THREE.Mesh(roofGeo, lampMetalMat)
  roofMesh.renderOrder = 7
  lampGroup.add(roofMesh)

  function createBillboardGlowTexture() {
    const size = 256
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    const cx = size * 0.5
    const grad = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx)
    grad.addColorStop(0.0, 'rgba(255, 252, 224, 0.92)')
    grad.addColorStop(0.18, 'rgba(255, 234, 150, 0.62)')
    grad.addColorStop(0.42, 'rgba(255, 198, 92,  0.28)')
    grad.addColorStop(0.72, 'rgba(255, 168, 68,  0.09)')
    grad.addColorStop(1.0, 'rgba(255, 155, 58,  0.00)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
    return new THREE.CanvasTexture(c)
  }

  const glowTex = createBillboardGlowTexture()
  const glowOuterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffd97a,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
  })
  const lampGlowOuter = new THREE.Sprite(glowOuterMat)
  lampGlowOuter.position.set(0, 2.44, 0)
  lampGlowOuter.scale.set(2.15, 2.15, 1)
  lampGlowOuter.renderOrder = 14
  lampGroup.add(lampGlowOuter)

  const glowCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff8d6,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  })
  const lampGlowCore = new THREE.Sprite(glowCoreMat)
  lampGlowCore.position.set(0, 2.44, 0)
  lampGlowCore.scale.set(0.95, 0.95, 1)
  lampGlowCore.renderOrder = 15
  lampGroup.add(lampGlowCore)

  const trafficLightGroup = new THREE.Group()
  trafficLightGroup.scale.setScalar(1.26)

  addContactShadow(trafficLightGroup, 0.62, 0.58)

  const tlMetalMat = surface({
    color: 0x4e576b,

    specStrength: 0.25,
  })
  const tlHousingMat = surface({
    color: 0x464d61,
  })
  const tlTrimMat = surface({
    color: 0x4b5366,
  })

  const tlPolePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.265, 0.1),
    new THREE.Vector2(0.18, 0.16),
    new THREE.Vector2(0.162, 0.4),
    new THREE.Vector2(0.092, 0.48),
    new THREE.Vector2(0.08, 1.96),
    new THREE.Vector2(0.125, 2.02),
    new THREE.Vector2(0.0, 2.02),
  ]
  const tlPoleGeo = new THREE.LatheGeometry(tlPolePts, 8)
  const tlPole = new THREE.Mesh(tlPoleGeo, tlMetalMat)
  tlPole.rotation.z = -0.022
  tlPole.renderOrder = 5
  trafficLightGroup.add(tlPole)

  const tlHeadGroup = new THREE.Group()
  tlHeadGroup.position.set(0.045, 2.5, 0)
  tlHeadGroup.rotation.set(-0.02, 0.0, 0.065)
  trafficLightGroup.add(tlHeadGroup)

  const tlBoxGeo = new THREE.BoxGeometry(0.4, 1.0, 0.34, 2, 3, 2)
  {
    const p = tlBoxGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i)
      let y = p.getY(i)
      let z = p.getZ(i)
      const hT = (y + 0.5) / 1.0

      const flareX = 0.88 + hT * 0.28
      const flareZ = 0.9 + hT * 0.2
      x *= flareX
      z *= flareZ

      const belly = Math.sin(hT * Math.PI) * 0.018
      x += Math.sign(x) * belly + hT * 0.014

      if (Math.abs(x) > 0.16 && Math.abs(z) > 0.14) {
        x *= 0.95
        z *= 0.95
      }
      p.setXYZ(i, x, y, z)
    }
    tlBoxGeo.computeVertexNormals()
  }
  const tlBox = new THREE.Mesh(tlBoxGeo, tlHousingMat)
  tlBox.renderOrder = 5
  tlHeadGroup.add(tlBox)

  const tlCapGeo = new THREE.BoxGeometry(0.54, 0.082, 0.42, 2, 1, 1)
  {
    const cp = tlCapGeo.attributes.position
    for (let i = 0; i < cp.count; i++) {
      let x = cp.getX(i)
      let y = cp.getY(i)
      let z = cp.getZ(i)
      if (y > 0) {
        x *= 0.84
        z *= 0.84
      }
      cp.setXYZ(i, x, y, z)
    }
    tlCapGeo.computeVertexNormals()
  }
  const tlCap = new THREE.Mesh(tlCapGeo, tlTrimMat)
  tlCap.position.set(0.014, 0.525, 0.0)
  tlCap.renderOrder = 6
  tlHeadGroup.add(tlCap)

  const tlCollarGeo = new THREE.CylinderGeometry(0.13, 0.1, 0.12, 8)
  const tlCollar = new THREE.Mesh(tlCollarGeo, tlTrimMat)
  tlCollar.position.set(-0.01, -0.52, 0)
  tlCollar.renderOrder = 5
  tlHeadGroup.add(tlCollar)

  const lensSpecs = [
    {
      y: 0.3,
      zFace: 0.19,
      color: 0xbf3434,
      shadow: 0x701919,
      hi: 0xeb5656,
      outline: 0x4d1010,
      lit: false,
    },
    {
      y: 0.0,
      zFace: 0.18,
      color: 0xd19b28,
      shadow: 0x7d5714,
      hi: 0xf7c94f,
      outline: 0x573c0d,
      lit: false,
    },
    {
      y: -0.3,
      zFace: 0.17,
      color: 0x4eff88,
      shadow: 0x22cc5c,
      hi: 0xc9ffdc,
      outline: 0x157a36,
      lit: true,
    },
  ]
  const lensGeo = new THREE.SphereGeometry(0.118, 10, 8)
  {
    const lp = lensGeo.attributes.position
    for (let i = 0; i < lp.count; i++) lp.setZ(i, lp.getZ(i) * 0.46)
    lensGeo.computeVertexNormals()
  }

  const visorGeo = new THREE.CylinderGeometry(
    0.138,
    0.146,
    0.105,
    10,
    1,
    true,
    -Math.PI * 0.52,
    Math.PI * 1.04,
  )
  visorGeo.rotateX(-Math.PI * 0.5)

  const visorMat = surface({
    color: 0x272b36,
  })
  visorMat.side = THREE.DoubleSide

  lensSpecs.forEach((ls) => {
    const lMat = surface({
      color: ls.color,
      specStrength: ls.lit ? 0.45 : 0.55,
    })
    const lx = (ls.y + 0.5) * 0.022
    const lens = new THREE.Mesh(lensGeo, lMat)
    lens.position.set(lx, ls.y, ls.zFace)
    lens.renderOrder = 7
    tlHeadGroup.add(lens)

    const visor = new THREE.Mesh(visorGeo, visorMat)
    visor.position.set(lx, ls.y + 0.008, ls.zFace + 0.036)
    visor.rotation.x = 0.12
    visor.renderOrder = 7
    tlHeadGroup.add(visor)
  })

  const tlGlowOuterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x45ff82,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  })
  const tlGreenGlowOuter = new THREE.Sprite(tlGlowOuterMat)
  tlGreenGlowOuter.position.set(0.005, -0.3, 0.24)
  tlGreenGlowOuter.scale.set(1.42, 1.42, 1)
  tlGreenGlowOuter.renderOrder = 14
  tlHeadGroup.add(tlGreenGlowOuter)

  const tlGlowCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xd9ffe6,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  })
  const tlGreenGlowCore = new THREE.Sprite(tlGlowCoreMat)
  tlGreenGlowCore.position.set(0.005, -0.3, 0.25)
  tlGreenGlowCore.scale.set(0.58, 0.58, 1)
  tlGreenGlowCore.renderOrder = 15
  tlHeadGroup.add(tlGreenGlowCore)

  const litterGroup = new THREE.Group()
  litterGroup.scale.setScalar(0.62)

  addContactShadow(litterGroup, 1.35, 0.95)

  const aluminumMat = surface({
    color: 0xcbd2dc,

    specStrength: 0.55,
  })

  function createSodaCanTexture(brand) {
    const w = 256,
      h = 128
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')

    if (brand === 'cola') {
      ctx.fillStyle = '#e32b34'
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = '#fff5ee'
      ctx.lineWidth = 14
      ctx.beginPath()
      ctx.moveTo(0, 74)
      ctx.bezierCurveTo(64, 42, 128, 96, 192, 62)
      ctx.bezierCurveTo(224, 48, 240, 62, 256, 74)
      ctx.stroke()

      ctx.fillStyle = '#fff5ee'
      ctx.font = '800 32px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('COLA', 128, 44)
    } else if (brand === 'fizz') {
      ctx.fillStyle = '#2458d6'
      ctx.fillRect(0, 0, w, h)

      const cx = 128,
        cy = 64,
        r = 34
      ctx.fillStyle = '#fff6f0'
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e8333a'
      ctx.beginPath()
      ctx.arc(cx, cy, r - 3, Math.PI, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#1d44a8'
      ctx.beginPath()
      ctx.arc(cx, cy, r - 3, 0.18, Math.PI - 0.18)
      ctx.fill()

      ctx.strokeStyle = '#fff6f0'
      ctx.lineWidth = 9
      ctx.beginPath()
      ctx.moveTo(cx - r, cy + 4)
      ctx.quadraticCurveTo(cx, cy - 10, cx + r, cy + 4)
      ctx.stroke()
    } else {
      ctx.fillStyle = '#32b850'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#ffe047'
      ctx.beginPath()
      ctx.arc(128, 64, 30, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#32b850'
      ctx.beginPath()
      ctx.arc(138, 56, 14, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff9d6'
      ctx.fillRect(0, 14, w, 10)
      ctx.fillRect(0, 104, w, 10)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const canMats = {
    cola: surface({ map: createSodaCanTexture('cola'), specStrength: 0.45 }),
    fizz: surface({ map: createSodaCanTexture('fizz'), specStrength: 0.45 }),
    lime: surface({ map: createSodaCanTexture('lime'), specStrength: 0.45 }),
  }
  const canOutlines = { cola: 0x7d161b, fizz: 0x162d70, lime: 0x1b632c }

  function createSodaCan(brand, crushed) {
    const g = new THREE.Group()
    const r = 0.088,
      h = 0.28
    const geo = new THREE.CylinderGeometry(r, r, h, 10, crushed ? 5 : 1)
    if (crushed) {
      const p = geo.attributes.position
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i)
        let y = p.getY(i)
        let z = p.getZ(i)
        const hNorm = y / (h * 0.5)
        const midEnv = Math.max(0, 1.0 - hNorm * hNorm)

        z *= 1.0 - midEnv * 0.58
        x *= 1.0 + midEnv * 0.16
        x += midEnv * 0.025 * Math.sin(hNorm * 4.5)
        y *= 0.84
        p.setXYZ(i, x, y, z)
      }
      geo.computeVertexNormals()
    }
    const mesh = new THREE.Mesh(geo, [canMats[brand], aluminumMat, aluminumMat])
    mesh.renderOrder = 6
    g.add(mesh)

    return g
  }

  const can1 = createSodaCan('cola', true)
  can1.position.set(-0.48, 0.068, 0.24)
  can1.rotation.set(Math.PI * 0.5, 0.45, 0.65)
  litterGroup.add(can1)

  const can2 = createSodaCan('fizz', true)
  can2.position.set(0.32, 0.068, 0.34)
  can2.rotation.set(Math.PI * 0.5, -0.3, -0.82)
  litterGroup.add(can2)

  const can3 = createSodaCan('lime', false)
  can3.position.set(-0.08, 0.088, 0.42)
  can3.rotation.set(Math.PI * 0.5, 0.12, 1.15)
  litterGroup.add(can3)

  const can4 = createSodaCan('cola', false)
  can4.position.set(0.56, 0.14, -0.1)
  can4.rotation.y = -0.6
  litterGroup.add(can4)

  const paperWhiteMat = surface({
    color: 0xf7f2e8,
  })
  const paperKraftMat = surface({
    color: 0xd9a873,
  })
  const cupStripeMat = surface({
    color: 0xf56e56,
  })

  function createCrumpledPaper(radius, mat, outlineHex, seed) {
    const g = new THREE.IcosahedronGeometry(radius, 0)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const n = 0.8 + 0.32 * Math.sin(x * 19 + seed) * Math.cos(z * 17 - seed)
      p.setXYZ(i, x * n, y * n * 0.85, z * n)
    }
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, mat)
    m.renderOrder = 6
    const wrap = new THREE.Group()
    wrap.add(m)

    return wrap
  }

  ;[
    { x: -0.22, y: 0.085, z: -0.12, r: 0.115, mat: paperWhiteMat, out: 0x7a7066, seed: 1.2 },
    { x: -0.04, y: 0.072, z: -0.22, r: 0.095, mat: paperKraftMat, out: 0x6e4728, seed: 3.4 },
    { x: -0.34, y: 0.062, z: -0.24, r: 0.08, mat: paperWhiteMat, out: 0x7a7066, seed: 5.1 },
    { x: 0.14, y: 0.065, z: -0.06, r: 0.088, mat: paperWhiteMat, out: 0x7a7066, seed: 2.7 },
    { x: 0.46, y: 0.058, z: 0.14, r: 0.075, mat: paperKraftMat, out: 0x6e4728, seed: 4.2 },
  ].forEach((pb) => {
    const ball = createCrumpledPaper(pb.r, pb.mat, pb.out, pb.seed)
    ball.position.set(pb.x, pb.y, pb.z)
    litterGroup.add(ball)
  })

  const cupGeo = new THREE.CylinderGeometry(0.115, 0.082, 0.28, 10, 2)
  {
    const p = cupGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      p.setZ(i, p.getZ(i) * 0.72)
    }
    cupGeo.computeVertexNormals()
  }
  const squashedCup = new THREE.Mesh(cupGeo, [cupStripeMat, paperWhiteMat, paperWhiteMat])
  squashedCup.position.set(0.18, 0.082, -0.24)
  squashedCup.rotation.set(Math.PI * 0.5, 0.22, -0.55)
  squashedCup.renderOrder = 6
  litterGroup.add(squashedCup)

  const scrapGeo = new THREE.BoxGeometry(0.38, 0.022, 0.26, 2, 1, 1)
  {
    const p = scrapGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      if (p.getX(i) > 0.05) p.setY(i, p.getY(i) + 0.055)
    }
    scrapGeo.computeVertexNormals()
  }
  const scrapMesh = new THREE.Mesh(scrapGeo, paperKraftMat)
  scrapMesh.position.set(-0.36, 0.018, 0.04)
  scrapMesh.rotation.y = 0.52
  scrapMesh.renderOrder = 5
  litterGroup.add(scrapMesh)

  const strayCan = createSodaCan('fizz', true)
  strayCan.position.set(0.74, 0.072, 0.32)
  strayCan.scale.setScalar(0.62)
  strayCan.rotation.set(Math.PI * 0.5, 0.2, 0.9)

  const caesarGroup = new THREE.Group()
  caesarGroup.scale.setScalar(0.56)

  addContactShadow(caesarGroup, 0.8, 0.74)

  const bowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.48, 0.09),
    new THREE.Vector2(0.62, 0.25),
    new THREE.Vector2(0.67, 0.41),
    new THREE.Vector2(0.63, 0.43),
    new THREE.Vector2(0.57, 0.39),
    new THREE.Vector2(0.46, 0.2),
    new THREE.Vector2(0.0, 0.14),
  ]
  const bowlGeo = new THREE.LatheGeometry(bowlPts, 16)
  const bowlMat = surface({
    color: 0xfff5e8,
  })
  const bowlMesh = new THREE.Mesh(bowlGeo, bowlMat)
  bowlMesh.renderOrder = 5
  caesarGroup.add(bowlMesh)

  function createLettuceMoundTexture() {
    const s = 256
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#74d463'
    ctx.fillRect(0, 0, s, s)

    const patches = [
      [42, 54, 48, 30, 0.4, '#a6f07d'],
      [148, 44, 54, 34, -0.5, '#c9f79c'],
      [214, 96, 44, 28, 0.8, '#9ce874'],
      [78, 128, 58, 36, -0.3, '#c4f595'],
      [184, 152, 50, 32, 0.6, '#58ba4e'],
      [116, 204, 52, 34, -0.7, '#aef285'],
      [34, 188, 40, 26, 0.2, '#5cc252'],
      [206, 214, 44, 30, -0.4, '#d1faab'],
      [128, 92, 36, 22, 0.5, '#d6fcb3'],
      [62, 22, 34, 20, -0.2, '#54b54a'],
    ]
    patches.forEach(([x, y, rx, ry, rot, col]) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.anisotropy = 4
    return tex
  }

  const lettuceMoundMat = surface({
    map: createLettuceMoundTexture(),
  })

  const saladBaseGeo = new THREE.SphereGeometry(0.51, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)
  {
    const p = saladBaseGeo.attributes.position
    const baseY = 0.285
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const ang = Math.atan2(z, x)
      const rad = Math.hypot(x, z)
      const edgeEnv = Math.min(1, rad / 0.46)

      const rWave =
        1.0 + edgeEnv * (0.065 * Math.sin(ang * 7.0 + 0.5) + 0.035 * Math.cos(ang * 4.0 - 0.8))
      const yWave = 0.028 * Math.sin(ang * 6.0 + rad * 5.5) + 0.018 * Math.cos(ang * 9.0 - 0.4) * edgeEnv
      let nx = x * rWave
      let ny = y * 0.45 + yWave
      let nz = z * rWave
      const worldY = baseY + ny

      const tWall = Math.max(0, Math.min(1, (worldY - 0.2) / 0.19))
      const maxR = 0.46 + tWall * 0.11 - 0.042
      const curR = Math.hypot(nx, nz)
      if (curR > maxR && curR > 0.001) {
        const sc = maxR / curR
        nx *= sc
        nz *= sc
      }
      p.setXYZ(i, nx, ny, nz)
    }
    saladBaseGeo.computeVertexNormals()
  }
  const saladBase = new THREE.Mesh(saladBaseGeo, lettuceMoundMat)
  saladBase.position.y = 0.285
  saladBase.renderOrder = 6
  caesarGroup.add(saladBase)

  const chickenMat = surface({
    color: 0xeba965,
  })
  const chickenGeo = new THREE.BoxGeometry(0.18, 0.062, 0.08, 2, 1, 1)
  {
    const p = chickenGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const taper = Math.abs(x) > 0.06 ? 0.84 : 1.0
      p.setXYZ(i, x, y * taper + 0.01 * Math.cos(x * 16), z * taper)
    }
    chickenGeo.computeVertexNormals()
  }
  ;[
    [-0.24, 0.48, 0.14, 0.1, 0.48, -0.14],
    [0.25, 0.49, -0.1, -0.08, -0.62, 0.14],
    [-0.02, 0.5, -0.24, -0.12, 0.92, 0.1],
  ].forEach(([cx, cy, cz, rx, ry, rz]) => {
    const ch = new THREE.Mesh(chickenGeo, chickenMat)
    ch.position.set(cx, cy, cz)
    ch.rotation.set(rx, ry, rz)
    ch.renderOrder = 7
    caesarGroup.add(ch)
  })

  const croutonMat = surface({
    color: 0xf2b552,
  })
  const croutonGeo = new THREE.BoxGeometry(0.08, 0.068, 0.08, 1, 1, 1)
  ;[
    [0.02, 0.52, 0.04, 0.22, 0.6, 0.16],
    [-0.3, 0.45, -0.14, 0.16, 1.2, -0.2],
    [0.24, 0.46, 0.24, -0.2, 0.9, -0.16],
  ].forEach(([x, y, z, rx, ry, rz]) => {
    const cr = new THREE.Mesh(croutonGeo, croutonMat)
    cr.position.set(x, y, z)
    cr.rotation.set(rx, ry, rz)
    cr.renderOrder = 8
    caesarGroup.add(cr)
  })

  const tomatoMat = surface({
    color: 0xf2414d,

    specStrength: 0.72,
  })
  const tomatoGeo = new THREE.SphereGeometry(0.066, 9, 7)
  ;[
    [-0.28, 0.46, 0.24],
    [0.32, 0.46, 0.06],
    [0.14, 0.49, -0.26],
  ].forEach(([tx, ty, tz]) => {
    const tm = new THREE.Mesh(tomatoGeo, tomatoMat)
    tm.position.set(tx, ty, tz)
    tm.renderOrder = 8
    caesarGroup.add(tm)
  })

  const parmMat = surface({
    color: 0xfff3c9,
  })
  const parmGeo = new THREE.BoxGeometry(0.11, 0.014, 0.055, 2, 1, 1)
  {
    const p = parmGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      p.setY(i, p.getY(i) + x * x * 4.5)
    }
    parmGeo.computeVertexNormals()
  }
  ;[
    [-0.12, 0.51, 0.16, 0.16, 0.4, 0.12],
    [0.14, 0.5, 0.04, -0.14, 1.3, -0.16],
    [-0.14, 0.49, -0.14, 0.2, -0.7, 0.1],
  ].forEach(([px, py, pz, rx, ry, rz]) => {
    const pm = new THREE.Mesh(parmGeo, parmMat)
    pm.position.set(px, py, pz)
    pm.rotation.set(rx, ry, rz)
    pm.renderOrder = 8
    caesarGroup.add(pm)
  })

  const dumpsterGroup = new THREE.Group()
  dumpsterGroup.scale.setScalar(1.18)
  dumpsterGroup.rotation.y = -0.18

  addContactShadow(dumpsterGroup, 1.62, 1.08)

  const dumpsterGreenMat = surface({
    color: 0x52bd74,

    specStrength: 0.0,
  })
  const dumpsterRecessMat = surface({
    color: 0x3fa160,
  })
  const dumpsterInnerMat = surface({
    color: 0x327d4c,
  })
  const dumpsterLidMat = surface({
    color: 0x4b5166,
  })

  function buildCustomDumpsterBody(w, hBack, hFront, d, wall) {
    const hw = w * 0.5,
      hd = d * 0.5

    function shapePt(x, yFrac, z, extraScale) {
      const flareX = 1.0 + yFrac * 0.08
      const flareZ = 1.0 + yFrac * 0.06
      const leanX = yFrac * 0.045
      const yTop = hBack + ((z + hd) / d) * (hFront - hBack)
      const y = 0.16 + yFrac * (yTop - 0.16) + yFrac * (x > 0 ? 0.015 : -0.01)
      return [x * flareX * extraScale + leanX, y, z * flareZ * extraScale]
    }

    function makeRing(yFrac, extraScale, panelIndent) {
      const pts = []
      const frontStops = [-hw, -0.78, -0.7, -0.26, -0.18, 0.18, 0.26, 0.7, 0.78, hw]

      for (let i = 0; i < frontStops.length; i++) {
        const x = frontStops[i]
        const isRec = i === 2 || i === 3 || i === 6 || i === 7
        const z = hd - (isRec ? panelIndent : 0)
        pts.push(shapePt(x, yFrac, z, extraScale))
      }

      const sideStops = [0.36, 0.28, -0.28, -0.36]
      for (let i = 0; i < sideStops.length; i++) {
        const z = sideStops[i]
        const isRec = i === 1 || i === 2
        const x = hw - (isRec ? panelIndent : 0)
        pts.push(shapePt(x, yFrac, z, extraScale))
      }

      for (let i = frontStops.length - 1; i >= 0; i--) {
        const x = frontStops[i]
        const isRec = i === 2 || i === 3 || i === 6 || i === 7
        const z = -hd + (isRec ? panelIndent : 0)
        pts.push(shapePt(x, yFrac, z, extraScale))
      }

      for (let i = sideStops.length - 1; i >= 0; i--) {
        const z = sideStops[i]
        const isRec = i === 1 || i === 2
        const x = -hw + (isRec ? panelIndent : 0)
        pts.push(shapePt(x, yFrac, z, extraScale))
      }
      return pts
    }

    const outerRings = [
      makeRing(0.0, 0.99, 0.0),
      makeRing(0.08, 1.02, 0.0),
      makeRing(0.14, 1.0, 0.0),
      makeRing(0.18, 1.0, 0.045), // panel recess bottom
      makeRing(0.84, 1.0, 0.045), // panel recess top
      makeRing(0.89, 1.0, 0.0),
      makeRing(0.92, 1.045, 0.0), // integral rolled upper bumper lip!
      makeRing(1.0, 1.045, 0.0),
    ]

    const it = [
      shapePt(-hw + wall, 1.0, hd - wall, 1.0),
      shapePt(hw - wall, 1.0, hd - wall, 1.0),
      shapePt(hw - wall, 1.0, -hd + wall, 1.0),
      shapePt(-hw + wall, 1.0, -hd + wall, 1.0),
    ]
    const ib = [
      shapePt(-hw + wall, 0.08, hd - wall, 1.0),
      shapePt(hw - wall, 0.08, hd - wall, 1.0),
      shapePt(hw - wall, 0.08, -hd + wall, 1.0),
      shapePt(-hw + wall, 0.08, -hd + wall, 1.0),
    ]

    const posOut = [],
      posRec = [],
      posIn = []
    const pushTri = (arr, a, b, c) => arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    const pushQuad = (arr, a, b, c, d) => {
      pushTri(arr, a, b, c)
      pushTri(arr, a, c, d)
    }

    const P = outerRings[0].length
    for (let r = 0; r < outerRings.length - 1; r++) {
      const isPanelBand = r === 3
      for (let i = 0; i < P; i++) {
        const j = (i + 1) % P
        const a = outerRings[r][i],
          b = outerRings[r][j],
          c = outerRings[r + 1][j],
          d = outerRings[r + 1][i]

        const segInPanel =
          isPanelBand && (i === 2 || i === 6 || i === 11 || i === 16 || i === 20 || i === 25)
        pushQuad(segInPanel ? posRec : posOut, a, b, c, d)
      }
    }

    const botC = [0, 0.16, 0]
    for (let i = 0; i < P; i++) {
      const j = (i + 1) % P
      pushTri(posOut, botC, outerRings[0][j], outerRings[0][i])
    }

    const topRing = outerRings[outerRings.length - 1]

    const cornerIdx = [0, 9, 14, 23]
    for (let side = 0; side < 4; side++) {
      const iStart = cornerIdx[side]
      const iEnd = cornerIdx[(side + 1) % 4]
      const inA = it[side]
      const inB = it[(side + 1) % 4]
      const count = (iEnd - iStart + P) % P
      for (let k = 0; k < count; k++) {
        const idx0 = (iStart + k) % P
        const idx1 = (iStart + k + 1) % P
        const t0 = k / count,
          t1 = (k + 1) / count
        const pIn0 = [
          inA[0] + (inB[0] - inA[0]) * t0,
          inA[1] + (inB[1] - inA[1]) * t0,
          inA[2] + (inB[2] - inA[2]) * t0,
        ]
        const pIn1 = [
          inA[0] + (inB[0] - inA[0]) * t1,
          inA[1] + (inB[1] - inA[1]) * t1,
          inA[2] + (inB[2] - inA[2]) * t1,
        ]
        pushQuad(posOut, topRing[idx0], topRing[idx1], pIn1, pIn0)
      }

      pushQuad(posIn, it[side], it[(side + 1) % 4], ib[(side + 1) % 4], ib[side])
    }
    pushQuad(posIn, ib[0], ib[1], ib[2], ib[3])

    const all = new Float32Array(posOut.length + posRec.length + posIn.length)
    all.set(posOut, 0)
    all.set(posRec, posOut.length)
    all.set(posIn, posOut.length + posRec.length)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(all, 3))
    const c0 = posOut.length / 3,
      c1 = posRec.length / 3,
      c2 = posIn.length / 3
    geo.addGroup(0, c0, 0)
    geo.addGroup(c0, c1, 1)
    geo.addGroup(c0 + c1, c2, 2)
    geo.computeVertexNormals()

    const hullRings = [
      makeRing(0.0, 0.99, 0),
      makeRing(0.08, 1.02, 0),
      makeRing(0.92, 1.045, 0),
      makeRing(1.0, 1.045, 0),
    ]
    const hPos = []
    for (let r = 0; r < hullRings.length - 1; r++) {
      for (let i = 0; i < P; i++) {
        const j = (i + 1) % P
        pushQuad(hPos, hullRings[r][i], hullRings[r][j], hullRings[r + 1][j], hullRings[r + 1][i])
      }
    }
    const topC = [0.045, (hBack + hFront) * 0.5, 0]
    for (let i = 0; i < P; i++) {
      const j = (i + 1) % P
      pushTri(hPos, botC, hullRings[0][j], hullRings[0][i])
      pushTri(hPos, topC, hullRings[hullRings.length - 1][i], hullRings[hullRings.length - 1][j])
    }
    const hullGeo = new THREE.BufferGeometry()
    hullGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hPos), 3))
    hullGeo.computeVertexNormals()

    return { geo, hullGeo }
  }

  const dW = 2.12,
    dHBack = 1.32,
    dHFront = 1.04,
    dD = 1.26
  const dumpGeos = buildCustomDumpsterBody(dW, dHBack, dHFront, dD, 0.072)
  const dumpBody = new THREE.Mesh(dumpGeos.geo, [dumpsterGreenMat, dumpsterRecessMat, dumpsterInnerMat])
  dumpBody.renderOrder = 5
  dumpsterGroup.add(dumpBody)

  const sleeveShape = new THREE.Shape()
  sleeveShape.moveTo(-0.26, -0.09)
  sleeveShape.lineTo(0.26, -0.09)
  sleeveShape.lineTo(0.2, 0.09)
  sleeveShape.lineTo(-0.2, 0.09)
  sleeveShape.closePath()
  const sleeveGeo = new THREE.ExtrudeGeometry(sleeveShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  })
  sleeveGeo.rotateY(Math.PI * 0.5)
  sleeveGeo.center()
  ;[-1, 1].forEach((side) => {
    const sl = new THREE.Mesh(sleeveGeo, dumpsterRecessMat)
    sl.position.set(side * (dW * 0.545) + 0.02, 0.62, 0.02)
    sl.rotation.z = side * -0.06
    sl.renderOrder = 6
    dumpsterGroup.add(sl)
  })

  const wheelGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.08, 10)
  wheelGeo.rotateZ(Math.PI * 0.5)
  ;[
    [-0.8, 0.095, 0.45],
    [0.8, 0.095, 0.45],
    [-0.8, 0.095, -0.45],
    [0.8, 0.095, -0.45],
  ].forEach(([wx, wy, wz]) => {
    const wh = new THREE.Mesh(wheelGeo, dumpsterLidMat)
    wh.position.set(wx, wy, wz)
    wh.renderOrder = 5
    dumpsterGroup.add(wh)
  })

  const lidSlope = Math.atan2(dHBack - dHFront, dD * 1.06)
  const lidLen = Math.hypot(dD * 1.12, dHBack - dHFront) + 0.06
  const lidW = dW * 0.535
  const lidProf = new THREE.Shape()
  lidProf.moveTo(-lidW * 0.5, 0.0)
  lidProf.lineTo(lidW * 0.5, 0.0)
  lidProf.lineTo(lidW * 0.48, 0.075)
  lidProf.lineTo(lidW * 0.28, 0.115)
  lidProf.lineTo(-lidW * 0.28, 0.115)
  lidProf.lineTo(-lidW * 0.48, 0.075)
  lidProf.closePath()
  const customLidGeo = new THREE.ExtrudeGeometry(lidProf, {
    depth: lidLen,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 1,
  })

  function buildCustomDumpsterLid(pivotX, rotX) {
    const piv = new THREE.Group()
    piv.position.set(pivotX + 0.045, dHBack + 0.01, -dD * 0.54)
    piv.rotation.x = rotX
    dumpsterGroup.add(piv)

    const lid = new THREE.Mesh(customLidGeo, dumpsterLidMat)
    lid.renderOrder = 7
    piv.add(lid)

    return piv
  }

  buildCustomDumpsterLid(-dW * 0.285, lidSlope)
  buildCustomDumpsterLid(dW * 0.285, -0.78)

  function addDumpsterTrashBag(x, y, z, scale, rx, ry, rz) {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    g.rotation.set(rx, ry, rz)
    g.scale.setScalar(scale)
    const bm = new THREE.Mesh(bagGeo, trashBagMat)
    bm.renderOrder = 6
    g.add(bm)

    const bk = new THREE.Mesh(bagKnotGeo, bagKnotMat)
    bk.rotation.x = Math.PI * 0.5
    bk.position.set(0.008, 0.96, -0.004)
    bk.renderOrder = 6
    g.add(bk)
    dumpsterGroup.add(g)
  }
  addDumpsterTrashBag(0.48, 0.34, 0.1, 0.62, 0.1, 0.5, -0.14)
  addDumpsterTrashBag(0.14, 0.3, -0.14, 0.58, -0.08, -0.9, 0.1)
  addDumpsterTrashBag(-0.28, 0.28, 0.04, 0.56, 0.06, 1.2, -0.08)

  ;[
    { brand: 'cola', crushed: true, pos: [0.58, 0.88, 0.22], rot: [1.35, 0.4, 0.8], s: 0.78 },
    { brand: 'fizz', crushed: true, pos: [0.22, 0.86, 0.24], rot: [1.48, -0.5, -0.7], s: 0.78 },
    { brand: 'lime', crushed: false, pos: [0.46, 0.9, -0.12], rot: [1.15, 0.3, 1.2], s: 0.76 },
    { brand: 'cola', crushed: false, pos: [0.06, 0.82, 0.18], rot: [1.5, 0.1, -0.4], s: 0.76 },
  ].forEach(({ brand, crushed, pos, rot, s }) => {
    const c = createSodaCan(brand, crushed)
    c.position.set(pos[0], pos[1], pos[2])
    c.rotation.set(rot[0], rot[1], rot[2])
    c.scale.setScalar(s)
    dumpsterGroup.add(c)
  })

  const chipsGroup = new THREE.Group()
  chipsGroup.scale.setScalar(0.88)

  addContactShadow(chipsGroup, 0.96, 0.62)

  function createChipsBagTexture(isOpen) {
    const w = isOpen ? 512 : 434
    const h = isOpen ? 476 : 512
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')

    const bgLin = ctx.createLinearGradient(0, 0, 0, h)
    bgLin.addColorStop(0.0, '#fff27a')
    bgLin.addColorStop(0.32, '#ffd62b')
    bgLin.addColorStop(0.72, '#f5a812')
    bgLin.addColorStop(1.0, '#de760b')
    ctx.fillStyle = bgLin
    ctx.fillRect(0, 0, w, h)

    const cx = w * 0.5
    const cy = isOpen ? h * 0.44 : h * 0.42
    const glow = ctx.createRadialGradient(cx, cy, 14, cx, cy, w * 0.56)
    glow.addColorStop(0.0, 'rgba(255, 252, 205, 0.72)')
    glow.addColorStop(0.55, 'rgba(255, 232, 110, 0.25)')
    glow.addColorStop(1.0, 'rgba(255, 200, 40, 0.0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)

    ctx.save()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.beginPath()
    ctx.moveTo(w * 0.08, 0)
    ctx.lineTo(w * 0.3, 0)
    ctx.lineTo(w * 0.05, h)
    ctx.lineTo(-w * 0.12, h)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)'
    ctx.beginPath()
    ctx.moveTo(w * 0.72, 0)
    ctx.lineTo(w * 0.84, 0)
    ctx.lineTo(w * 0.58, h)
    ctx.lineTo(w * 0.46, h)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    ctx.fillStyle = '#c86c08'
    ctx.fillRect(0, h - 28, w, 28)
    if (!isOpen) {
      ctx.fillStyle = '#e5a415'
      ctx.fillRect(0, 0, w, 28)
    } else {
      const cuffBand = ctx.createLinearGradient(0, 0, 0, 62)
      cuffBand.addColorStop(0.0, '#ffef85')
      cuffBand.addColorStop(0.65, '#f7c124')
      cuffBand.addColorStop(1.0, '#d9880c')
      ctx.fillStyle = cuffBand
      ctx.fillRect(0, 0, w, 62)
      const foldShadow = ctx.createLinearGradient(0, 62, 0, 96)
      foldShadow.addColorStop(0.0, 'rgba(145, 68, 5, 0.38)')
      foldShadow.addColorStop(1.0, 'rgba(145, 68, 5, 0.0)')
      ctx.fillStyle = foldShadow
      ctx.fillRect(0, 62, w, 34)
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)'
    for (let x = 8; x < w; x += 18) {
      ctx.fillRect(x, h - 24, 5, 20)
      if (!isOpen) ctx.fillRect(x, 4, 5, 20)
    }

    const sunR = isOpen ? 92 : 84
    const sunGrad = ctx.createRadialGradient(cx, cy - sunR * 0.18, 10, cx, cy, sunR * 1.05)
    sunGrad.addColorStop(0.0, '#fff9c4')
    sunGrad.addColorStop(0.62, '#ffd026')
    sunGrad.addColorStop(1.0, '#eb920e')
    ctx.fillStyle = sunGrad
    ctx.beginPath()
    ctx.arc(cx, cy, sunR, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 7
    ctx.strokeStyle = '#ffffff'
    ctx.stroke()

    ctx.save()
    ctx.translate(cx, cy + 4)
    ctx.rotate(-0.07)
    const bw = sunR * 2.55
    const bh = sunR * 0.72
    const redGrad = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5)
    redGrad.addColorStop(0.0, '#f53b31')
    redGrad.addColorStop(0.55, '#dc1f26')
    redGrad.addColorStop(1.0, '#ad121c')
    ctx.fillStyle = redGrad
    ctx.beginPath()
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 18)
    ctx.fill()
    ctx.lineWidth = 5.5
    ctx.strokeStyle = '#fff9e6'
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = `900 ${Math.round(bh * 0.74)}px Inter, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('CRISP', 0, 2)
    ctx.restore()

    ctx.save()
    ctx.translate(cx, isOpen ? h * 0.79 : h * 0.75)
    const cs = isOpen ? 0.92 : 0.88
    ;[
      [-44 * cs, 8 * cs, -0.35],
      [44 * cs, 12 * cs, 0.42],
      [0, -2 * cs, 0.08],
    ].forEach(([ox, oy, rot]) => {
      ctx.save()
      ctx.translate(ox, oy)
      ctx.rotate(rot)
      ctx.fillStyle = '#f7c244'
      ctx.strokeStyle = '#b86c0e'
      ctx.lineWidth = 5.5
      ctx.beginPath()
      ctx.ellipse(0, 0, 40 * cs, 27 * cs, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#ffe994'
      ctx.beginPath()
      ctx.ellipse(-9 * cs, -6 * cs, 14 * cs, 7 * cs, -0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
    ctx.restore()

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const chipsBagClosedFrontMat = surface({
    map: createChipsBagTexture(false),

    specStrength: 0.24,
  })
  const chipsBagOpenFrontMat = surface({
    map: createChipsBagTexture(true),

    specStrength: 0.24,
  })
  const chipsBagBackMat = surface({
    color: 0xfac320,

    specStrength: 0.22,
  })
  const chipsFoilInnerMat = surface({
    color: 0xd9ccb0,
  })
  chipsFoilInnerMat.side = THREE.DoubleSide

  const potatoChipMat = surface({
    color: 0xf7c552,
  })

  function createChipBagGeometry(isOpen, seed) {
    const w = 0.56
    const h = isOpen ? 0.52 : 0.66
    const d = 0.24
    const geo = new THREE.BoxGeometry(w, h, d, 10, isOpen ? 16 : 10, 4)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i)
      let y = p.getY(i)
      let z = p.getZ(i)
      const u = x / (w * 0.5)
      const v = Math.max(0, Math.min(1, (y + h * 0.5) / h))

      let zScale
      let xFold = 1.0
      let yOffset = 0.0
      if (!isOpen) {
        const pinch = Math.max(0, Math.sin(v * Math.PI))
        zScale = 0.1 + Math.pow(pinch, 0.7) * 1.15
      } else {
        const botPinch = Math.min(1, v * 2.35)
        zScale = 0.1 + Math.sin(botPinch * Math.PI * 0.5) * 1.06
        if (v > 0.78) {
          const ft = (v - 0.78) / 0.22

          const cuffBell = Math.sin(ft * Math.PI)
          zScale += cuffBell * 0.26 + ft * 0.08
          xFold = 1.0 + cuffBell * 0.09 + ft * 0.03

          yOffset = 0.012 * Math.sin(u * 4.2 + seed) * ft - Math.pow(ft, 2.2) * 0.012
        }
      }
      const xRound = Math.sqrt(Math.max(0.08, 1.0 - u * u * 0.7))
      z *= zScale * xRound

      const waist = (1.0 - Math.sin(v * Math.PI) * 0.06) * xFold
      x *= waist

      const crinkleEnv = Math.sin(v * Math.PI)
      const dent =
        crinkleEnv *
        (0.015 * Math.sin(u * 5.2 + v * 6.5 + seed) + 0.01 * Math.cos(u * 3.1 - v * 8.2 + seed))
      z += dent
      x += crinkleEnv * 0.012 * Math.sin(v * 5.0 + seed)

      p.setXYZ(i, x, y + h * 0.5 + yOffset, z)
    }
    geo.computeVertexNormals()
    return geo
  }

  function createCrispyChipGeo() {
    const geo = new THREE.CylinderGeometry(0.072, 0.072, 0.014, 10, 1)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const saddle = (x * x - z * z) * 3.6
      p.setXYZ(i, x * 1.18, y + saddle, z * 0.88)
    }
    geo.computeVertexNormals()
    return geo
  }
  const crispyChipGeo = createCrispyChipGeo()

  const bagClosedGeo = createChipBagGeometry(false, 0.8)
  const bagClosedMats = [
    chipsBagBackMat,
    chipsBagBackMat,
    chipsBagBackMat,
    chipsBagBackMat,
    chipsBagClosedFrontMat,
    chipsBagBackMat,
  ]
  const bagClosed = new THREE.Mesh(bagClosedGeo, bagClosedMats)
  bagClosed.position.set(-0.34, 0.0, 0.04)
  bagClosed.rotation.set(-0.08, 0.24, 0.06)
  bagClosed.renderOrder = 6
  chipsGroup.add(bagClosed)

  const openBagGroup = new THREE.Group()
  openBagGroup.position.set(0.36, 0.0, -0.02)
  openBagGroup.rotation.set(0.06, -0.22, -0.07)
  chipsGroup.add(openBagGroup)

  const bagOpenGeo = createChipBagGeometry(true, 2.3)
  const bagOpenMats = [
    chipsBagBackMat,
    chipsBagBackMat,
    chipsFoilInnerMat,
    chipsBagBackMat,
    chipsBagOpenFrontMat,
    chipsBagBackMat,
  ]

  {
    const p = bagOpenGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      const x = p.getX(i)
      const z = p.getZ(i)

      const rimDist = Math.hypot(x / 0.27, z / 0.14)
      if (y > 0.485 && rimDist < 0.84) {
        const depth = (1.0 - rimDist / 0.84) * 0.14 + 0.03
        p.setY(i, y - depth)
      }
    }
    bagOpenGeo.computeVertexNormals()
  }
  const bagOpen = new THREE.Mesh(bagOpenGeo, bagOpenMats)
  bagOpen.renderOrder = 6
  openBagGroup.add(bagOpen)

  ;[
    [-0.12, 0.5, 0.02, 0.45, 0.3, 0.35],
    [0.02, 0.54, -0.01, -0.35, 0.9, -0.25],
    [0.13, 0.5, 0.03, 0.55, -0.6, -0.4],
    [-0.05, 0.48, 0.05, 0.75, 1.2, 0.2],
    [0.08, 0.48, -0.04, -0.6, 0.2, 0.5],
    [-0.02, 0.57, 0.01, 0.25, -0.8, 0.15],
  ].forEach(([cx, cy, cz, rx, ry, rz]) => {
    const ch = new THREE.Mesh(crispyChipGeo, potatoChipMat)
    ch.position.set(cx, cy, cz)
    ch.rotation.set(rx, ry, rz)
    ch.renderOrder = 7
    openBagGroup.add(ch)
  })

  ;[
    [0.24, 0.022, 0.28, 0.08, 0.55, 0.1],
    [0.44, 0.024, 0.24, -0.1, 1.45, -0.08],
  ].forEach(([cx, cy, cz, rx, ry, rz]) => {
    const ch = new THREE.Mesh(crispyChipGeo, potatoChipMat)
    ch.position.set(cx, cy, cz)
    ch.rotation.set(rx, ry, rz)
    ch.renderOrder = 7
    chipsGroup.add(ch)
  })

  const bricksGroup = new THREE.Group()
  bricksGroup.scale.setScalar(1.02)

  addContactShadow(bricksGroup, 1.35, 1.05)

  const brickShadeHexes = [
    [0xc76b4c, 0x91452d, 0xe38f6e],
    [0xd47a57, 0x9c4f34, 0xeda07e],
    [0xb55d42, 0x823a25, 0xd17c5e],
    [0xcc7150, 0x94482f, 0xe89574],
  ]
  const brickMats = brickShadeHexes.map(([base, sh, hi]) =>
    surface({
      color: base,

      specStrength: 0.0,
    }),
  )

  const redMortarMat = surface({
    color: 0x874534,

    specStrength: 0.0,
  })

  function createStylizedBrickGeo(bw, bh, bd, chipCorner, seed) {
    const geo = new THREE.BoxGeometry(bw, bh, bd, 2, 1, 1)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i)
      let y = p.getY(i)
      let z = p.getZ(i)

      if (y > 0) {
        x *= 0.965
        z *= 0.96
      }
      y += 0.0025 * Math.sin(x * 14.0 + z * 10.0 + seed)

      if (chipCorner > 0 && y > 0) {
        const sx = chipCorner === 1 || chipCorner === 3 ? 1 : -1
        const sz = chipCorner === 1 || chipCorner === 2 ? 1 : -1
        if (x * sx > bw * 0.28 && z * sz > bd * 0.24) {
          x -= sx * bw * 0.065
          y -= bh * 0.13
          z -= sz * bd * 0.075
        }
      }
      p.setXYZ(i, x, y, z)
    }
    geo.computeVertexNormals()
    return geo
  }

  const floorPatchGroup = new THREE.Group()
  floorPatchGroup.position.set(-0.34, 0, 0.24)
  floorPatchGroup.rotation.y = 0.16
  bricksGroup.add(floorPatchGroup)

  const mortarShape = new THREE.Shape()
  mortarShape.moveTo(-0.56, -0.22)
  mortarShape.lineTo(-0.2, -0.4)
  mortarShape.lineTo(0.42, -0.36)
  mortarShape.lineTo(0.58, -0.08)
  mortarShape.lineTo(0.48, 0.28)
  mortarShape.lineTo(0.12, 0.38)
  mortarShape.lineTo(-0.44, 0.34)
  mortarShape.lineTo(-0.62, 0.08)
  mortarShape.closePath()
  const floorMortarGeo = new THREE.ExtrudeGeometry(mortarShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.012,
    bevelSegments: 1,
  })
  floorMortarGeo.rotateX(Math.PI * 0.5)
  const floorMortar = new THREE.Mesh(floorMortarGeo, redMortarMat)
  floorMortar.position.y = 0.03
  floorMortar.renderOrder = 5
  floorPatchGroup.add(floorMortar)

  const floorTiles = [
    [-0.36, -0.22, 0.3, 0.16, 0, 0, 0.03, 0.002],
    [0.0, -0.23, 0.3, 0.16, 1, 0, -0.02, 0.0],
    [0.34, -0.2, 0.26, 0.16, 2, 1, 0.04, 0.002],
    [-0.44, -0.02, 0.24, 0.16, 3, 0, -0.03, 0.001],
    [-0.12, -0.01, 0.31, 0.16, 2, 0, 0.02, 0.003],
    [0.24, -0.01, 0.31, 0.16, 0, 0, -0.02, 0.0],
    [0.49, 0.02, 0.16, 0.15, 1, 0, 0.04, 0.002],
    [-0.32, 0.19, 0.3, 0.16, 1, 2, 0.03, 0.002],
    [0.04, 0.19, 0.3, 0.16, 3, 0, -0.02, 0.001],
    [0.36, 0.18, 0.24, 0.15, 2, 0, -0.03, 0.002],
    [-0.1, 0.34, 0.24, 0.13, 0, 3, 0.03, 0.0],
  ]
  floorTiles.forEach(([tx, tz, tw, td, shIdx, chip, ry, yj], idx) => {
    const geo = createStylizedBrickGeo(tw, 0.054, td, chip, idx * 1.7)
    const mesh = new THREE.Mesh(geo, brickMats[shIdx])
    mesh.position.set(tx, 0.032 + yj, tz)
    mesh.rotation.set(((idx % 3) - 1) * 0.018, ry, (((idx + 1) % 3) - 1) * 0.015)
    mesh.renderOrder = 6
    floorPatchGroup.add(mesh)
  })

  const miniWallGroup = new THREE.Group()
  miniWallGroup.position.set(0.42, 0, -0.24)
  miniWallGroup.rotation.y = -0.26
  bricksGroup.add(miniWallGroup)

  const wallMortarShape = new THREE.Shape()
  wallMortarShape.moveTo(-0.56, 0.0)
  wallMortarShape.lineTo(0.56, 0.0)
  wallMortarShape.lineTo(0.56, 0.34)
  wallMortarShape.lineTo(0.24, 0.34)
  wallMortarShape.lineTo(0.24, 0.52)
  wallMortarShape.lineTo(-0.08, 0.52)
  wallMortarShape.lineTo(-0.08, 0.68)
  wallMortarShape.lineTo(-0.56, 0.68)
  wallMortarShape.closePath()
  const wallMortarGeo = new THREE.ExtrudeGeometry(wallMortarShape, {
    depth: 0.2,
    bevelEnabled: false,
  })
  wallMortarGeo.translate(0, 0, -0.1)
  const wallMortar = new THREE.Mesh(wallMortarGeo, redMortarMat)
  wallMortar.renderOrder = 5
  miniWallGroup.add(wallMortar)

  const wallCourses = [
    [
      [-0.41, 0.09, 0.32, 0, 0],
      [-0.05, 0.09, 0.32, 2, 0],
      [0.31, 0.09, 0.32, 1, 0],
      [0.54, 0.09, 0.14, 3, 0],
    ],

    [
      [-0.49, 0.265, 0.18, 1, 0],
      [-0.21, 0.265, 0.32, 3, 0],
      [0.15, 0.265, 0.32, 0, 0],
      [0.47, 0.265, 0.24, 2, 1],
    ],

    [
      [-0.41, 0.44, 0.32, 2, 0],
      [-0.05, 0.44, 0.32, 1, 0],
      [0.22, 0.44, 0.18, 3, 1],
    ],

    [
      [-0.48, 0.615, 0.2, 0, 0],
      [-0.21, 0.615, 0.28, 3, 1],
    ],
  ]
  let wbIdx = 0
  wallCourses.forEach((course) => {
    course.forEach(([bx, by, bw, shIdx, chip]) => {
      wbIdx++
      const geo = createStylizedBrickGeo(bw, 0.152, 0.245, chip, wbIdx * 2.1)
      const mesh = new THREE.Mesh(geo, brickMats[shIdx])

      const zPop = ((wbIdx % 3) - 1) * 0.01
      mesh.position.set(bx, by, zPop)
      mesh.rotation.set(0, ((wbIdx % 5) - 2) * 0.014, ((wbIdx % 3) - 1) * 0.012)
      mesh.renderOrder = 6
      miniWallGroup.add(mesh)
    })
  })

  const looseBrickGeo = createStylizedBrickGeo(0.26, 0.125, 0.16, 1, 9.4)
  const looseBrick = new THREE.Mesh(looseBrickGeo, brickMats[1])
  looseBrick.position.set(0.68, 0.062, 0.2)
  looseBrick.rotation.set(0.02, 0.58, -0.03)
  looseBrick.renderOrder = 6
  bricksGroup.add(looseBrick)

  const concreteGroup = new THREE.Group()
  concreteGroup.scale.setScalar(1.0)

  addContactShadow(concreteGroup, 1.25, 1.15)

  function createConcreteTexture() {
    const s = 512
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')

    const img = ctx.createImageData(s, s)
    const data = img.data
    let rng = 1337
    for (let i = 0; i < data.length; i += 4) {
      rng = (rng * 1664525 + 1013904223) >>> 0
      const n = ((rng >>> 24) / 255 - 0.5) * 14
      data[i] = Math.max(0, Math.min(255, 180 + n))
      data[i + 1] = Math.max(0, Math.min(255, 184 + n))
      data[i + 2] = Math.max(0, Math.min(255, 190 + n))
      data[i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)

    for (let i = 0; i < 180; i++) {
      rng = (rng * 1664525 + 1013904223) >>> 0
      const sx = (rng >>> 16) % s
      rng = (rng * 1664525 + 1013904223) >>> 0
      const sy = (rng >>> 16) % s
      ctx.fillStyle = i % 2 === 0 ? 'rgba(98, 104, 112, 0.14)' : 'rgba(232, 236, 240, 0.14)'
      ctx.fillRect(sx, sy, 2, 2)
    }

    function drawSubtleCrack(pts, width) {
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = 'rgba(96, 102, 112, 0.44)'
      ctx.lineWidth = width
      ctx.beginPath()
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)))
      ctx.stroke()
    }
    drawSubtleCrack(
      [
        [74, 62],
        [112, 98],
        [136, 134],
        [164, 152],
      ],
      2.0,
    )
    drawSubtleCrack(
      [
        [112, 98],
        [146, 92],
      ],
      1.3,
    )
    drawSubtleCrack(
      [
        [432, 396],
        [398, 372],
        [374, 380],
      ],
      1.7,
    )

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const concreteMat = surface({
    map: createConcreteTexture(),

    specStrength: 0.0,
  })

  const slabShape = new THREE.Shape()
  const sw = 0.74,
    sh = 0.66,
    cr = 0.1
  slabShape.moveTo(-sw + cr, -sh)
  slabShape.lineTo(sw - cr, -sh)
  slabShape.quadraticCurveTo(sw, -sh, sw, -sh + cr)
  slabShape.lineTo(sw, sh - cr)
  slabShape.quadraticCurveTo(sw, sh, sw - cr, sh)
  slabShape.lineTo(-sw + cr, sh)
  slabShape.quadraticCurveTo(-sw, sh, -sw, sh - cr)
  slabShape.lineTo(-sw, -sh + cr)
  slabShape.quadraticCurveTo(-sw, -sh, -sw + cr, -sh)

  const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.068,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.018,
    bevelSegments: 2,
  })
  slabGeo.rotateX(Math.PI * 0.5)

  {
    const pos = slabGeo.attributes.position
    const uv = slabGeo.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      uv.setXY(i, (x + 0.78) / 1.56, 1.0 - (z + 0.78) / 1.56)
    }
    uv.needsUpdate = true
  }
  const concreteSlab = new THREE.Mesh(slabGeo, concreteMat)
  concreteSlab.position.y = 0.084
  concreteSlab.renderOrder = 5
  concreteGroup.add(concreteSlab)

  const puddleSpotMat = new THREE.MeshBasicMaterial({
    color: 0x5d6e7c,
    transparent: true,
    opacity: 0.58,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  const puddleGlintMat = new THREE.MeshBasicMaterial({
    color: 0xa8bac7,
    transparent: true,
    opacity: 0.34,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  })

  const puddleShape = new THREE.Shape()
  puddleShape.moveTo(-0.24, -0.05)
  puddleShape.bezierCurveTo(-0.28, -0.19, -0.06, -0.26, 0.12, -0.19)
  puddleShape.bezierCurveTo(0.3, -0.12, 0.34, 0.04, 0.22, 0.14)
  puddleShape.bezierCurveTo(0.1, 0.24, -0.04, 0.19, -0.14, 0.13)
  puddleShape.bezierCurveTo(-0.22, 0.08, -0.21, 0.02, -0.24, -0.05)

  const puddleGeo = new THREE.ShapeGeometry(puddleShape, 18)
  puddleGeo.rotateX(-Math.PI * 0.5)
  const puddleSpot1 = new THREE.Mesh(puddleGeo, puddleSpotMat)
  puddleSpot1.position.set(0.14, 0.1, 0.08)
  puddleSpot1.renderOrder = 6
  concreteGroup.add(puddleSpot1)

  const glintGeo = new THREE.CircleGeometry(0.055, 14)
  glintGeo.rotateX(-Math.PI * 0.5)
  const puddleGlint = new THREE.Mesh(glintGeo, puddleGlintMat)
  puddleGlint.position.set(0.08, 0.102, 0.02)
  puddleGlint.scale.set(1.5, 1, 0.65)
  puddleGlint.rotation.y = 0.45
  puddleGlint.renderOrder = 7
  concreteGroup.add(puddleGlint)

  const spot2Geo = new THREE.CircleGeometry(0.085, 16)
  spot2Geo.rotateX(-Math.PI * 0.5)
  const puddleSpot2 = new THREE.Mesh(spot2Geo, puddleSpotMat)
  puddleSpot2.position.set(-0.26, 0.1, 0.22)
  puddleSpot2.scale.set(1.25, 1, 0.82)
  puddleSpot2.rotation.y = -0.3
  puddleSpot2.renderOrder = 6
  concreteGroup.add(puddleSpot2)

  const picnicTableGroup = new THREE.Group()
  picnicTableGroup.scale.setScalar(1.14)
  picnicTableGroup.rotation.y = -0.16

  addContactShadow(picnicTableGroup, 1.95, 1.48)

  function createPicnicWoodTexture(baseHex, grainHex, seed) {
    const w = 256,
      h = 128
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.fillStyle = baseHex
    ctx.fillRect(0, 0, w, h)

    const tone = ctx.createLinearGradient(0, 0, w, h * 0.6)
    tone.addColorStop(0.0, 'rgba(255, 232, 196, 0.08)')
    tone.addColorStop(0.5, 'rgba(110, 56, 20, 0.06)')
    tone.addColorStop(1.0, 'rgba(255, 226, 185, 0.06)')
    ctx.fillStyle = tone
    ctx.fillRect(0, 0, w, h)

    const knotX = 76 + ((seed * 53) % 110)
    const knotY = 34 + ((seed * 37) % 60)
    ctx.lineCap = 'round'
    const fiberOffsets = [9, 21, 31, 47, 58, 73, 86, 97, 114]
    fiberOffsets.forEach((fy, idx) => {
      const distY = fy - knotY
      const deflect = Math.exp(-(distY * distY) / 420) * (distY >= 0 ? 11 : -11)
      ctx.strokeStyle = idx % 3 === 0 ? 'rgba(255, 236, 206, 0.11)' : grainHex
      ctx.lineWidth = idx % 2 === 0 ? 1.8 : 2.6
      ctx.beginPath()
      const startY = fy + Math.sin(seed + idx) * 3
      ctx.moveTo(0, startY)
      ctx.bezierCurveTo(
        knotX * 0.55,
        startY + Math.cos(idx * 1.7 + seed) * 3.5,
        knotX,
        fy + deflect,
        w,
        fy + Math.sin(idx * 2.1 + seed) * 4,
      )
      ctx.stroke()
    })

    ctx.strokeStyle = grainHex
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.ellipse(knotX, knotY, 13, 5.5, 0.08, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(110, 58, 22, 0.09)'
    ctx.beginPath()
    ctx.ellipse(knotX, knotY, 7, 3, 0.08, 0, Math.PI * 2)
    ctx.fill()

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const picnicWoodMats = [
    surface({
      map: createPicnicWoodTexture('#cf8c52', 'rgba(115, 60, 22, 0.13)', 1),

      specStrength: 0.0,
    }),
    surface({
      map: createPicnicWoodTexture('#c27d44', 'rgba(105, 52, 18, 0.13)', 2),

      specStrength: 0.0,
    }),
    surface({
      map: createPicnicWoodTexture('#d6965c', 'rgba(120, 64, 24, 0.12)', 3),

      specStrength: 0.0,
    }),
  ]

  const picnicFrameMat = surface({
    color: 0xa86634,

    specStrength: 0.0,
  })

  const picnicBoltMat = surface({
    color: 0x454b57,
  })

  const PICNIC_OUTLINE = 0x5c3216

  function createUnevenPlankGeo(pw, ph, pd, seed) {
    const geo = new THREE.BoxGeometry(pw, ph, pd, 4, 1, 1)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const nx = x / (pw * 0.5)

      const bowY = (1.0 - nx * nx) * 0.01 * Math.sin(seed * 2.1)
      const taperZ = 1.0 + nx * 0.035 * Math.cos(seed * 1.7)
      const bevel = y > 0 ? 0.96 : 1.0
      p.setXYZ(
        i,
        x * (y > 0 ? 0.99 : 1.0),
        y + bowY + 0.004 * Math.sin(nx * 3.0 + seed),
        z * taperZ * bevel,
      )
    }
    geo.computeVertexNormals()
    return geo
  }

  const topZ = [-0.39, -0.13, 0.13, 0.39]
  topZ.forEach((tz, idx) => {
    const plankLen = 2.08 + (idx % 2 === 0 ? 0.03 : -0.02)
    const geo = createUnevenPlankGeo(plankLen, 0.072, 0.225, idx + 1.2)
    const plank = new THREE.Mesh(geo, picnicWoodMats[idx % picnicWoodMats.length])
    plank.position.set((idx - 1.5) * 0.008, 0.92 + (idx === 1 || idx === 2 ? 0.004 : -0.003), tz)
    plank.rotation.set(((idx % 2) - 0.5) * 0.016, ((idx % 3) - 1) * 0.008, ((idx % 2) - 0.5) * 0.01)
    plank.renderOrder = 6
    picnicTableGroup.add(plank)
  })

  const legBeamGeo = createUnevenPlankGeo(0.115, 0.91, 0.102, 5.4)
  const benchBeamGeo = createUnevenPlankGeo(0.11, 0.095, 1.78, 7.1)
  const topCleatGeo = createUnevenPlankGeo(0.105, 0.082, 0.96, 3.8)

  ;[-0.68, 0.68].forEach((lx, sideIdx) => {
    const tiltJitter = sideIdx === 0 ? 0.016 : -0.014

    ;[-1, 1].forEach((dirZ) => {
      const leg = new THREE.Mesh(legBeamGeo, picnicFrameMat)
      leg.position.set(lx, 0.425, dirZ * 0.4)
      leg.rotation.set(dirZ * -0.42, 0, tiltJitter)
      leg.renderOrder = 5
      picnicTableGroup.add(leg)
    })

    const benchBeam = new THREE.Mesh(benchBeamGeo, picnicFrameMat)
    benchBeam.position.set(lx, 0.43, 0)
    benchBeam.rotation.z = tiltJitter * 0.7
    benchBeam.renderOrder = 5
    picnicTableGroup.add(benchBeam)

    const cleat = new THREE.Mesh(topCleatGeo, picnicFrameMat)
    cleat.position.set(lx, 0.842, 0)
    cleat.renderOrder = 5
    picnicTableGroup.add(cleat)
  })

  const stretcherGeo = createUnevenPlankGeo(1.38, 0.082, 0.088, 9.2)
  const stretcher = new THREE.Mesh(stretcherGeo, picnicFrameMat)
  stretcher.position.set(0, 0.43, 0)
  stretcher.renderOrder = 5
  picnicTableGroup.add(stretcher)

  ;[-1, 1].forEach((sideZ, sIdx) => {
    ;[0.64, 0.85].forEach((zOff, pIdx) => {
      const bLen = 2.02 + (pIdx === 0 ? 0.025 : -0.02)
      const bGeo = createUnevenPlankGeo(bLen, 0.068, 0.185, sIdx * 3.1 + pIdx * 1.9)
      const benchPlank = new THREE.Mesh(bGeo, picnicWoodMats[(sIdx + pIdx + 1) % picnicWoodMats.length])
      benchPlank.position.set((pIdx - 0.5) * 0.01, 0.505 + (pIdx === 0 ? 0.003 : -0.003), sideZ * zOff)
      benchPlank.rotation.set(sideZ * 0.014, (pIdx - 0.5) * 0.01, sIdx === 0 ? 0.01 : -0.008)
      benchPlank.renderOrder = 6
      picnicTableGroup.add(benchPlank)
    })
  })

  const boltGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.03, 6)
  boltGeo.rotateZ(Math.PI * 0.5)
  ;[-0.74, 0.74].forEach((bx) => {
    ;[-0.48, 0.48].forEach((bz) => {
      const bolt = new THREE.Mesh(boltGeo, picnicBoltMat)
      bolt.position.set(bx, 0.43, bz)
      bolt.renderOrder = 7
      picnicTableGroup.add(bolt)
    })
  })

  const signsGroup = new THREE.Group()
  signsGroup.scale.setScalar(1.16)

  addContactShadow(signsGroup, 0.38, 0.34, -0.9, 0.06)
  addContactShadow(signsGroup, 0.38, 0.34, 0, -0.05)
  addContactShadow(signsGroup, 0.38, 0.34, 0.9, 0.05)

  const signPoleMat = surface({
    color: 0x8d95a3,

    specStrength: 0.16,
  })
  const signBaseMat = surface({
    color: 0x585f6b,
  })
  const signBackMat = surface({
    color: 0x9aa2b0,
  })

  function createRoundedPolygonShape(pts, cornerRadius) {
    const shape = new THREE.Shape()
    const n = pts.length
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n]
      const curr = pts[i]
      const next = pts[(i + 1) % n]
      const v1x = prev[0] - curr[0],
        v1y = prev[1] - curr[1]
      const v2x = next[0] - curr[0],
        v2y = next[1] - curr[1]
      const l1 = Math.hypot(v1x, v1y),
        l2 = Math.hypot(v2x, v2y)
      const r = Math.min(cornerRadius, l1 * 0.4, l2 * 0.4)
      const p1x = curr[0] + (v1x / l1) * r
      const p1y = curr[1] + (v1y / l1) * r
      const p2x = curr[0] + (v2x / l2) * r
      const p2y = curr[1] + (v2y / l2) * r
      if (i === 0) shape.moveTo(p1x, p1y)
      else shape.lineTo(p1x, p1y)
      shape.quadraticCurveTo(curr[0], curr[1], p2x, p2y)
    }
    shape.closePath()
    return shape
  }

  function createStopSignTexture() {
    const s = 512
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#e03c3c'
    ctx.fillRect(0, 0, s, s)

    const cx = s * 0.5,
      cy = s * 0.5,
      r = s * 0.42
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 22
    ctx.lineJoin = 'round'
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = '900 124px "Arial Rounded MT Bold", "Nunito", Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('STOP', cx, cy + 4)

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  function createTriangleSignTexture() {
    const s = 512
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#e03c3c'
    ctx.fillRect(0, 0, s, s)

    const cx = s * 0.5,
      cy = s * 0.5
    const rInner = s * 0.31
    ctx.fillStyle = '#ffd845'
    ctx.strokeStyle = '#ffd845'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 42
    ctx.beginPath()
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI * 0.5 + (i * Math.PI * 2) / 3
      const x = cx + Math.cos(a) * rInner
      const y = cy + Math.sin(a) * rInner
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()
    ctx.fill()

    ctx.fillStyle = '#2d313d'
    ctx.beginPath()
    ctx.roundRect(cx - 24, cy - 102, 48, 124, 24)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(cx, cy + 62, 26, 0, Math.PI * 2)
    ctx.fill()

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  function createBlueCircleSignTexture() {
    const s = 512
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#3484e0'
    ctx.fillRect(0, 0, s, s)

    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 22
    ctx.beginPath()
    ctx.arc(s * 0.5, s * 0.5, s * 0.42, 0, Math.PI * 2)
    ctx.stroke()

    ctx.save()
    ctx.translate(s * 0.5, s * 0.5)
    ctx.strokeStyle = '#ffffff'
    ctx.fillStyle = '#ffffff'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.lineWidth = 54
    ctx.beginPath()
    ctx.moveTo(-102, 0)
    ctx.lineTo(74, 0)
    ctx.stroke()

    ctx.lineWidth = 48
    ctx.beginPath()
    ctx.moveTo(14, -76)
    ctx.lineTo(96, 0)
    ctx.lineTo(14, 76)
    ctx.stroke()
    ctx.restore()

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  function buildRoadSign(kind, xPos, zPos, rotY, tiltZ, height) {
    const g = new THREE.Group()
    g.position.set(xPos, 0, zPos)
    g.rotation.set(0, rotY, tiltZ)
    signsGroup.add(g)

    const signCenterY = height + 0.06

    const baseGeo = new THREE.CylinderGeometry(0.1, 0.14, 0.14, 8)
    const base = new THREE.Mesh(baseGeo, signBaseMat)
    base.position.y = 0.07
    base.renderOrder = 5
    g.add(base)

    const poleTopY = signCenterY + 0.18
    const poleLen = poleTopY - 0.06
    const poleGeo = new THREE.CylinderGeometry(0.036, 0.044, poleLen, 8)
    const pole = new THREE.Mesh(poleGeo, signPoleMat)
    pole.position.y = 0.06 + poleLen * 0.5
    pole.renderOrder = 5
    g.add(pole)

    let boardGeo,
      frontGeo,
      tex,
      outlineHex,
      uvRadius = 0.36

    if (kind === 'stop') {
      boardGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.032, 8, 1)
      boardGeo.rotateX(Math.PI * 0.5)
      boardGeo.rotateZ(Math.PI / 8)
      frontGeo = new THREE.CircleGeometry(0.36, 8)
      frontGeo.rotateZ(Math.PI / 8)
      tex = createStopSignTexture()
      outlineHex = 0x6e1818
      uvRadius = 0.36
    } else if (kind === 'triangle') {
      const pts = []
      const r = 0.44
      for (let i = 0; i < 3; i++) {
        const a = Math.PI * 0.5 + (i * Math.PI * 2) / 3
        pts.push([Math.cos(a) * r, Math.sin(a) * r])
      }
      const triShape = createRoundedPolygonShape(pts, 0.085)
      boardGeo = new THREE.ExtrudeGeometry(triShape, {
        depth: 0.032,
        bevelEnabled: false,
        curveSegments: 3,
      })
      boardGeo.translate(0, 0, -0.016)
      frontGeo = new THREE.ShapeGeometry(triShape, 3)
      tex = createTriangleSignTexture()
      outlineHex = 0x6e1818
      uvRadius = 0.44
    } else {
      boardGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.032, 14, 1)
      boardGeo.rotateX(Math.PI * 0.5)
      frontGeo = new THREE.CircleGeometry(0.35, 14)
      tex = createBlueCircleSignTexture()
      outlineHex = 0x184275
      uvRadius = 0.35
    }

    {
      const pos = frontGeo.attributes.position
      const uv = frontGeo.attributes.uv
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        uv.setXY(i, (x + uvRadius) / (uvRadius * 2), (y + uvRadius) / (uvRadius * 2))
      }
      uv.needsUpdate = true
    }

    const faceMat = surface({
      map: tex,

      specStrength: 0.12,
    })
    faceMat.polygonOffset = true
    faceMat.polygonOffsetFactor = -2
    faceMat.polygonOffsetUnits = -2

    const boardMesh = new THREE.Mesh(boardGeo, signBackMat)
    boardMesh.position.set(0, signCenterY, 0.052)
    boardMesh.renderOrder = 6
    g.add(boardMesh)

    const frontFace = new THREE.Mesh(frontGeo, faceMat)
    frontFace.position.set(0, signCenterY, 0.069)
    frontFace.renderOrder = 7
    g.add(frontFace)

    const clampGeo = new THREE.BoxGeometry(0.11, 0.045, 0.055)
    ;[-0.14, 0.09].forEach((cy) => {
      const clamp = new THREE.Mesh(clampGeo, signBaseMat)
      clamp.position.set(0, signCenterY + cy, 0.018)
      clamp.renderOrder = 6
      g.add(clamp)
    })
  }

  buildRoadSign('stop', -0.9, 0.06, 0.14, 0.032, 1.88)
  buildRoadSign('triangle', 0.0, -0.05, -0.04, -0.025, 1.98)
  buildRoadSign('circle', 0.9, 0.05, -0.15, 0.028, 1.84)

  const chocolateGroup = new THREE.Group()
  chocolateGroup.scale.setScalar(0.6)

  addContactShadow(chocolateGroup, 0.4, 0.28)

  function createChocSquaresTexture(cols, rows) {
    const w = cols * 128,
      h = rows * 128
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')

    ctx.fillStyle = '#2d1308'
    ctx.fillRect(0, 0, w, h)

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * 128,
          y = r * 128

        ctx.fillStyle = '#4e2614'
        ctx.beginPath()
        ctx.roundRect(x + 8, y + 8, 112, 112, 12)
        ctx.fill()

        const g = ctx.createLinearGradient(x + 18, y + 18, x + 110, y + 110)
        g.addColorStop(0.0, '#854a2b')
        g.addColorStop(0.45, '#69371e')
        g.addColorStop(1.0, '#4f2613')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.roundRect(x + 20, y + 20, 88, 88, 10)
        ctx.fill()

        ctx.strokeStyle = 'rgba(225, 165, 120, 0.38)'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(x + 26, y + 88)
        ctx.lineTo(x + 26, y + 26)
        ctx.lineTo(x + 92, y + 26)
        ctx.stroke()
      }
    }
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const chocolateSideMat = surface({
    color: 0x5c301c,

    specStrength: 0.24,
  })
  const chocolateTopMat3x4 = surface({
    map: createChocSquaresTexture(3, 4),

    specStrength: 0.28,
  })
  const chocolateTopMat2x1 = surface({
    map: createChocSquaresTexture(2, 1),

    specStrength: 0.28,
  })

  const chocFoilMat = surface({
    color: 0xdce2eb,

    specStrength: 0.34,
  })

  function createChocWrapperTexture() {
    const w = 512,
      h = 440
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')

    const bg = ctx.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0.0, '#783ca8')
    bg.addColorStop(0.5, '#592487')
    bg.addColorStop(1.0, '#3d1563')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = '#f5c85b'
    ctx.beginPath()
    ctx.moveTo(0, h * 0.72)
    ctx.bezierCurveTo(w * 0.32, h * 0.56, w * 0.68, h * 0.86, w, h * 0.66)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#5c2d18'
    ctx.beginPath()
    ctx.moveTo(0, h * 0.82)
    ctx.bezierCurveTo(w * 0.36, h * 0.68, w * 0.7, h * 0.94, w, h * 0.76)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)'
    ctx.beginPath()
    ctx.moveTo(w * 0.12, 0)
    ctx.lineTo(w * 0.3, 0)
    ctx.lineTo(w * 0.08, h)
    ctx.lineTo(-w * 0.08, h)
    ctx.closePath()
    ctx.fill()

    ctx.save()
    ctx.translate(w * 0.5, h * 0.38)
    ctx.rotate(-0.09)
    ctx.font = 'italic 900 106px Georgia, "Times New Roman", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'

    ctx.fillStyle = '#2a0d45'
    ctx.fillText('Choco', 7, 10)

    ctx.lineWidth = 18
    ctx.strokeStyle = '#4a1d0d'
    ctx.strokeText('Choco', 0, 0)

    const txtGrad = ctx.createLinearGradient(0, -48, 0, 46)
    txtGrad.addColorStop(0.0, '#fffdf0')
    txtGrad.addColorStop(0.55, '#ffe38a')
    txtGrad.addColorStop(1.0, '#f2b035')
    ctx.fillStyle = txtGrad
    ctx.fillText('Choco', 0, 0)

    ctx.strokeStyle = '#ffd666'
    ctx.lineWidth = 9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-132, 54)
    ctx.bezierCurveTo(-45, 72, 58, 42, 140, 56)
    ctx.stroke()
    ctx.restore()

    function drawStar(sx, sy, r) {
      ctx.fillStyle = '#ffe285'
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        const rad = i % 2 === 0 ? r : r * 0.38
        const px = sx + Math.cos(a) * rad
        const py = sy + Math.sin(a) * rad
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fill()
    }
    drawStar(86, 86, 18)
    drawStar(426, 98, 14)
    drawStar(410, 252, 16)

    ctx.fillStyle = '#f2be42'
    ctx.fillRect(0, 0, w, 14)

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const chocWrapFrontMat = surface({
    map: createChocWrapperTexture(),

    specStrength: 0.16,
  })
  const chocWrapBackMat = surface({
    color: 0x562382,

    specStrength: 0.14,
  })

  function createSculptedChocBarGeo(cols, rows, sqW, sqH, baseD, bumpD) {
    const totalW = cols * sqW
    const totalH = rows * sqH
    const geo = new THREE.BoxGeometry(totalW, totalH, baseD, cols * 5, rows * 5, 2)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)

      if (z > baseD * 0.15) {
        const nx = Math.abs(x) / (totalW * 0.5)
        const ny = Math.abs(y) / (totalH * 0.5)
        if (nx > 0.94) x *= 0.955
        if (ny > 0.94) y *= 0.962
      }
      if (z > baseD * 0.35) {
        const u = ((x + totalW * 0.5) / sqW) % 1
        const v = ((y + totalH * 0.5) / sqH) % 1
        const lu = u < 0 ? u + 1 : u
        const lv = v < 0 ? v + 1 : v
        const edgeDist = Math.min(lu, 1 - lu, lv, 1 - lv)

        const plateau = Math.min(1, Math.max(0, (edgeDist - 0.09) / 0.17))
        z += plateau * bumpD
      }
      p.setXYZ(i, x, y, z)
    }
    geo.computeVertexNormals()
    return geo
  }

  const chocBarPivot = new THREE.Group()
  chocBarPivot.position.set(-0.08, 0.04, 0.0)
  chocBarPivot.rotation.set(-0.34, 0.24, 0.08)
  chocolateGroup.add(chocBarPivot)

  const mainBarGeo = createSculptedChocBarGeo(3, 4, 0.16, 0.18, 0.044, 0.032)
  const mainBar = new THREE.Mesh(mainBarGeo, [
    chocolateSideMat,
    chocolateSideMat,
    chocolateSideMat,
    chocolateSideMat,
    chocolateTopMat3x4,
    chocolateSideMat,
  ])
  mainBar.position.set(0, 0.39, 0)
  mainBar.renderOrder = 6
  chocBarPivot.add(mainBar)

  const foilSleeveGeo = new THREE.BoxGeometry(0.515, 0.44, 0.1, 10, 6, 3)
  {
    const p = foilSleeveGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const v = (y + 0.22) / 0.44
      const u = x / 0.2625
      z += 0.006 * Math.sin(u * 7.0 + v * 6.0) * Math.sin(v * Math.PI)
      if (v > 0.72) {
        const t = (v - 0.72) / 0.28
        y += t * (0.045 * Math.sin(u * 5.2 + 0.8) + 0.022 * Math.cos(u * 9.5))
        z *= 1.0 + t * 0.2
        x *= 1.0 + t * 0.05
      }
      p.setXYZ(i, x, y, z)
    }
    foilSleeveGeo.computeVertexNormals()
  }
  const foilSleeve = new THREE.Mesh(foilSleeveGeo, chocFoilMat)
  foilSleeve.position.set(0, 0.24, 0.014)
  foilSleeve.renderOrder = 7
  chocBarPivot.add(foilSleeve)

  const wrapGeo = new THREE.BoxGeometry(0.532, 0.39, 0.114, 8, 6, 3)
  {
    const p = wrapGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const v = (y + 0.195) / 0.39
      const u = x / 0.2725
      const bulge = 1.0 + Math.sin(v * Math.PI) * 0.05
      z *= bulge
      if (v > 0.8) {
        const t = (v - 0.8) / 0.2
        y += t * (u * 0.028 + 0.01 * Math.cos(u * 4.0))
      }
      p.setXYZ(i, x, y, z)
    }
    wrapGeo.computeVertexNormals()
  }
  const wrapMats = [
    chocWrapBackMat,
    chocWrapBackMat,
    chocWrapBackMat,
    chocWrapBackMat,
    chocWrapFrontMat,
    chocWrapBackMat,
  ]
  const chocWrap = new THREE.Mesh(wrapGeo, wrapMats)
  chocWrap.position.set(0, 0.205, 0.016)
  chocWrap.renderOrder = 8
  chocBarPivot.add(chocWrap)

  const brokenChunkGeo = createSculptedChocBarGeo(2, 1, 0.155, 0.175, 0.042, 0.03)
  const brokenChunk = new THREE.Mesh(brokenChunkGeo, [
    chocolateSideMat,
    chocolateSideMat,
    chocolateSideMat,
    chocolateSideMat,
    chocolateTopMat2x1,
    chocolateSideMat,
  ])
  brokenChunk.position.set(0.36, 0.042, 0.24)
  brokenChunk.rotation.set(-Math.PI * 0.5 + 0.05, 0.12, -0.42)
  brokenChunk.renderOrder = 6
  chocolateGroup.add(brokenChunk)

  const croissantGroup = new THREE.Group()
  croissantGroup.scale.setScalar(0.56)
  croissantGroup.rotation.y = Math.PI - 0.22

  addContactShadow(croissantGroup, 0.42, 0.3)

  function createCroissantTexture() {
    const s = 256
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    const g = ctx.createLinearGradient(0, 0, 0, s)
    g.addColorStop(0.0, '#c46c1e')
    g.addColorStop(0.38, '#e89d3a')
    g.addColorStop(0.75, '#f5c05b')
    g.addColorStop(1.0, '#f7d586')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const croissantMat = surface({
    map: createCroissantTexture(),

    specStrength: 0.2,
  })

  const croissantArcR = 0.42
  const lobeSpecs = [
    [-1.08, 0.095, 0.072, 1.35, 0.078],
    [-0.74, 0.135, 0.105, 1.28, 0.106],
    [-0.38, 0.178, 0.14, 1.22, 0.138],
    [0.0, 0.215, 0.168, 1.18, 0.165],
    [0.38, 0.178, 0.14, 1.22, 0.138],
    [0.74, 0.135, 0.105, 1.28, 0.106],
    [1.08, 0.095, 0.072, 1.35, 0.078],
  ]
  lobeSpecs.forEach(([ang, rXZ, rY, stretch, cy], idx) => {
    const lobeGeo = new THREE.SphereGeometry(1.0, 10, 8)
    const p = lobeGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)

      if (y < 0) y *= 0.72
      const crest = Math.max(0, y) * 0.12 * Math.cos(z * Math.PI)

      const taper = 1.0 - Math.abs(x) * 0.14
      p.setXYZ(i, x * rXZ * stretch, (y + crest) * rY, z * rXZ * taper)
    }
    lobeGeo.computeVertexNormals()

    const lobe = new THREE.Mesh(lobeGeo, croissantMat)

    const px = Math.sin(ang) * croissantArcR
    const pz = (Math.cos(ang) - 0.78) * croissantArcR * 0.92
    lobe.position.set(px, cy, pz)

    lobe.rotation.set(0.08, -ang * 0.88, -ang * 0.1)
    lobe.renderOrder = 6 + (idx === 3 ? 1 : 0)
    croissantGroup.add(lobe)
  })

  const gummyBearGroup = new THREE.Group()
  gummyBearGroup.scale.setScalar(0.88)
  gummyBearGroup.rotation.y = -0.18

  addContactShadow(gummyBearGroup, 0.56, 0.44)

  function createGummyBearGeo() {
    function smin(a, b, k) {
      const h = Math.max(k - Math.abs(a - b), 0.0) / k
      return Math.min(a, b) - h * h * k * 0.25
    }
    function smax(a, b, k) {
      return -smin(-a, -b, k)
    }
    function sdEllipsoid(px, py, pz, cx, cy, cz, rx, ry, rz) {
      const dx = (px - cx) / rx,
        dy = (py - cy) / ry,
        dz = (pz - cz) / rz
      const k0 = Math.hypot(dx, dy, dz)
      if (k0 < 1e-6) return -Math.min(rx, ry, rz)
      const k1 = Math.hypot(dx / rx, dy / ry, dz / rz)
      return (k0 * (k0 - 1.0)) / k1
    }

    function sdf(x, y, z) {
      const ax = Math.abs(x)

      let d = sdEllipsoid(x, y, z, 0.0, 0.215, 0.0, 0.165, 0.185, 0.118)

      const head = sdEllipsoid(x, y, z, 0.0, 0.455, 0.005, 0.15, 0.132, 0.115)
      d = smin(d, head, 0.048)

      const ear = sdEllipsoid(ax, y, z, 0.106, 0.558, -0.004, 0.056, 0.056, 0.048)
      d = smin(d, ear, 0.028)

      const earIndent = sdEllipsoid(ax, y, z, 0.108, 0.556, 0.04, 0.026, 0.026, 0.024)
      d = smax(d, -earIndent, 0.012)

      const snout = sdEllipsoid(x, y, z, 0.0, 0.428, 0.095, 0.072, 0.058, 0.056)
      d = smin(d, snout, 0.028)

      const nose = sdEllipsoid(x, y, z, 0.0, 0.448, 0.146, 0.022, 0.016, 0.018)
      d = smin(d, nose, 0.012)

      const mouth = sdEllipsoid(x, y, z, 0.0, 0.398, 0.142, 0.024, 0.01, 0.014)
      d = smax(d, -mouth, 0.008)

      const eye = sdEllipsoid(ax, y, z, 0.056, 0.488, 0.108, 0.02, 0.022, 0.02)
      d = smin(d, eye, 0.01)

      const arm = sdEllipsoid(ax, y, z, 0.138, 0.285, 0.062, 0.068, 0.066, 0.072)
      d = smin(d, arm, 0.036)

      const leg = sdEllipsoid(ax, y, z, 0.112, 0.092, 0.052, 0.074, 0.076, 0.088)
      d = smin(d, leg, 0.036)

      const flatBottom = -(y - 0.012)
      d = smax(d, flatBottom, 0.022)
      const flatBack = -(z + 0.105)
      d = smax(d, flatBack, 0.028)

      return d
    }

    const nx = 26,
      ny = 36,
      nz = 18
    const minX = -0.24,
      maxX = 0.24
    const minY = -0.02,
      maxY = 0.64
    const minZ = -0.15,
      maxZ = 0.2
    const dx = (maxX - minX) / nx
    const dy = (maxY - minY) / ny
    const dz = (maxZ - minZ) / nz

    const strideY = nx + 1
    const strideZ = (nx + 1) * (ny + 1)
    const vals = new Float32Array((nx + 1) * (ny + 1) * (nz + 1))
    for (let k = 0; k <= nz; k++) {
      const z = minZ + k * dz
      for (let j = 0; j <= ny; j++) {
        const y = minY + j * dy
        for (let i = 0; i <= nx; i++) {
          const x = minX + i * dx
          vals[i + j * strideY + k * strideZ] = sdf(x, y, z)
        }
      }
    }

    const cellVert = new Int32Array(nx * ny * nz).fill(-1)
    const positions = []
    const normals = []
    const eps = 0.004

    const edges = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ]
    const cornerOff = [
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [0, 0, 1],
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ]

    for (let k = 0; k < nz; k++) {
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          let mask = 0
          const cv = new Float32Array(8)
          for (let c = 0; c < 8; c++) {
            const o = cornerOff[c]
            const v = vals[i + o[0] + (j + o[1]) * strideY + (k + o[2]) * strideZ]
            cv[c] = v
            if (v < 0) mask |= 1 << c
          }
          if (mask === 0 || mask === 255) continue

          let sx = 0,
            sy = 0,
            sz = 0,
            cnt = 0
          for (let e = 0; e < 12; e++) {
            const a = edges[e][0],
              b = edges[e][1]
            const va = cv[a],
              vb = cv[b]
            if (va < 0 !== vb < 0) {
              const t = va / (va - vb)
              const oa = cornerOff[a],
                ob = cornerOff[b]
              sx += i + oa[0] + (ob[0] - oa[0]) * t
              sy += j + oa[1] + (ob[1] - oa[1]) * t
              sz += k + oa[2] + (ob[2] - oa[2]) * t
              cnt++
            }
          }
          const vx = minX + (sx / cnt) * dx
          const vy = minY + (sy / cnt) * dy
          const vz = minZ + (sz / cnt) * dz

          const gx = sdf(vx + eps, vy, vz) - sdf(vx - eps, vy, vz)
          const gy = sdf(vx, vy + eps, vz) - sdf(vx, vy - eps, vz)
          const gz = sdf(vx, vy, vz + eps) - sdf(vx, vy, vz - eps)
          const gl = Math.hypot(gx, gy, gz) || 1

          const idx = positions.length / 3
          cellVert[i + j * nx + k * nx * ny] = idx
          positions.push(vx, vy, vz)
          normals.push(gx / gl, gy / gl, gz / gl)
        }
      }
    }

    const indices = []
    function pushOutwardTri(a, b, c) {
      const ax = positions[a * 3],
        ay = positions[a * 3 + 1],
        az = positions[a * 3 + 2]
      const bx = positions[b * 3],
        by = positions[b * 3 + 1],
        bz = positions[b * 3 + 2]
      const cx = positions[c * 3],
        cy = positions[c * 3 + 1],
        cz = positions[c * 3 + 2]
      const ux = bx - ax,
        uy = by - ay,
        uz = bz - az
      const vx = cx - ax,
        vy = cy - ay,
        vz = cz - az
      const fnx = uy * vz - uz * vy
      const fny = uz * vx - ux * vz
      const fnz = ux * vy - uy * vx
      const anX = normals[a * 3] + normals[b * 3] + normals[c * 3]
      const anY = normals[a * 3 + 1] + normals[b * 3 + 1] + normals[c * 3 + 1]
      const anZ = normals[a * 3 + 2] + normals[b * 3 + 2] + normals[c * 3 + 2]
      if (fnx * anX + fny * anY + fnz * anZ >= 0) {
        indices.push(a, b, c)
      } else {
        indices.push(a, c, b)
      }
    }
    function emitQuad(c0, c1, c2, c3) {
      if (c0 < 0 || c1 < 0 || c2 < 0 || c3 < 0) return
      pushOutwardTri(c0, c1, c2)
      pushOutwardTri(c0, c2, c3)
    }

    const cIdx = (i, j, k) => cellVert[i + j * nx + k * nx * ny]
    for (let k = 1; k < nz; k++) {
      for (let j = 1; j < ny; j++) {
        for (let i = 1; i < nx; i++) {
          const v0 = vals[i + j * strideY + k * strideZ]

          if (v0 < 0 !== vals[i + 1 + j * strideY + k * strideZ] < 0) {
            emitQuad(cIdx(i, j - 1, k - 1), cIdx(i, j, k - 1), cIdx(i, j, k), cIdx(i, j - 1, k))
          }

          if (v0 < 0 !== vals[i + (j + 1) * strideY + k * strideZ] < 0) {
            emitQuad(cIdx(i - 1, j, k - 1), cIdx(i, j, k - 1), cIdx(i, j, k), cIdx(i - 1, j, k))
          }

          if (v0 < 0 !== vals[i + j * strideY + (k + 1) * strideZ] < 0) {
            emitQuad(cIdx(i - 1, j - 1, k), cIdx(i, j - 1, k), cIdx(i, j, k), cIdx(i - 1, j, k))
          }
        }
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geo.setIndex(indices)
    return geo
  }

  const gummyMat = new THREE.ShaderMaterial({
    uniforms: {
      uLightDir: { value: new THREE.Vector3(-0.62, 1, 0.36).normalize() },
      uCoreColor: { value: new THREE.Color(0xc90c1e) },
      uEdgeColor: { value: new THREE.Color(0xff5252) },
      uSubColor: { value: new THREE.Color(0xff2b38) },
      uSpecColor: { value: new THREE.Color(0xfff0f0) },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uLightDir;
      uniform vec3 uCoreColor;
      uniform vec3 uEdgeColor;
      uniform vec3 uSubColor;
      uniform vec3 uSpecColor;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uLightDir);
        float ndl = dot(N, L);
        float wrap = clamp((ndl + 0.55) / 1.55, 0.0, 1.0);

        vec3 col = mix(uCoreColor, uSubColor, smoothstep(0.15, 0.72, wrap));
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 1.85);

        col = mix(col, uEdgeColor, fresnel * 0.72);

        vec3 H = normalize(L + V);
        float spec = smoothstep(0.76, 0.92, pow(max(dot(N, H), 0.0), 22.0));
        float softSheen = pow(max(dot(N, H), 0.0), 6.0) * 0.22;
        col += uSpecColor * (spec * 0.52 + softSheen);

        float alpha = mix(0.84, 0.66, fresnel * 0.75);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: true,
  })

  const gummyBearGeo = createGummyBearGeo()
  const gummyBearMesh = new THREE.Mesh(gummyBearGeo, gummyMat)
  gummyBearMesh.renderOrder = 8
  gummyBearGroup.add(gummyBearMesh)

  const catGroup = new THREE.Group()
  catGroup.scale.setScalar(0.92)
  catGroup.rotation.y = -0.56

  addContactShadow(catGroup, 0.48, 0.71)

  function createCatFurTexture() {
    const s = 256
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#f2a154'
    ctx.fillRect(0, 0, s, s)
    ctx.fillStyle = '#d97b32'

    for (let y = 30; y < s; y += 48) {
      ctx.beginPath()
      ctx.roundRect(-8, y - 7, s + 16, 14, 7)
      ctx.fill()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = THREE.RepeatWrapping
    tex.anisotropy = 4
    return tex
  }

  const catOrangeMat = surface({
    map: createCatFurTexture(),

    specStrength: 0.0,
  })
  const catSolidOrangeMat = surface({
    color: 0xf2a154,

    specStrength: 0.0,
  })
  const catCreamMat = surface({
    color: 0xfff3de,

    specStrength: 0.0,
  })
  const catPinkMat = surface({
    color: 0xf28fa3,

    specStrength: 0.0,
  })
  const catCollarMat = surface({
    color: 0xde3b46,
  })
  const catBellMat = surface({
    color: 0xffd245,

    specStrength: 0.45,
  })
  const catEyeDarkMat = surface({
    color: 0x241814,

    specStrength: 0.35,
  })
  const catHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const catWhiskerMat = new THREE.MeshBasicMaterial({ color: 0x4a2a18 })

  const catBodyPivot = new THREE.Group()
  catBodyPivot.position.y = 0.35
  catGroup.add(catBodyPivot)

  function createCatTorsoTexture() {
    const s = 256
    const c = document.createElement('canvas')
    c.width = s
    c.height = s
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#f2a154'
    ctx.fillRect(0, 0, s, s)

    ctx.fillStyle = '#d6762c'
    ;[52, 102, 152, 202].forEach((ux) => {
      ctx.beginPath()
      ctx.roundRect(ux - 10, 18, 20, s - 36, 10)
      ctx.fill()
    })
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }
  const catTorsoMat = surface({
    map: createCatTorsoTexture(),

    specStrength: 0.0,
  })

  const catTorsoGeo = new THREE.SphereGeometry(0.22, 14, 12)
  catTorsoGeo.scale(0.84, 0.8, 1.48)
  {
    const pos = catTorsoGeo.attributes.position
    const uv = catTorsoGeo.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const u = Math.max(0, Math.min(1, (z + 0.33) / 0.66))
      const v = Math.max(0, Math.min(1, (Math.atan2(x, Math.max(-0.18, y)) + Math.PI) / (Math.PI * 2)))
      uv.setXY(i, u, v)
    }
    uv.needsUpdate = true
  }
  const catTorso = new THREE.Mesh(catTorsoGeo, catTorsoMat)
  catTorso.renderOrder = 6
  catBodyPivot.add(catTorso)

  const catBellyGeo = new THREE.SphereGeometry(0.175, 12, 10)
  catBellyGeo.scale(0.76, 0.62, 1.32)
  const catBelly = new THREE.Mesh(catBellyGeo, catCreamMat)
  catBelly.position.set(0, -0.055, 0.03)
  catBelly.renderOrder = 6
  catBodyPivot.add(catBelly)

  function createCatLegTexture() {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 128
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#f2a154'
    ctx.fillRect(0, 0, 64, 92)
    ctx.fillStyle = '#fff3de'
    ctx.fillRect(0, 90, 64, 38)
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }
  const catLegSockMat = surface({
    map: createCatLegTexture(),

    specStrength: 0.0,
  })

  function createSculptedCatLegGeo(isBack) {
    const geo = new THREE.SphereGeometry(1.0, 10, 12)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const t = (1.0 - y) * 0.5
      const topBulk = isBack ? 0.064 : 0.061
      const rX = topBulk * (1.0 - t * 0.36) + (t > 0.78 ? (t - 0.78) * 0.05 : 0)
      let rZ = topBulk * (isBack ? 1.04 : 1.0) * (1.0 - t * 0.34)
      let zShift = 0.0
      if (t > 0.72) {
        const pt = (t - 0.72) / 0.28
        zShift = Math.sin(pt * Math.PI * 0.75) * 0.036
        rZ += Math.sin(pt * Math.PI) * 0.022
      }
      if (isBack && t > 0.25 && t < 0.72) {
        zShift -= Math.sin(((t - 0.25) / 0.47) * Math.PI) * 0.018
      }
      let ny = 0.02 - t * 0.32
      if (ny < -0.295) ny = -0.295
      p.setXYZ(i, x * rX, ny, z * rZ + zShift)
    }
    geo.computeVertexNormals()
    return geo
  }
  const catFrontLegGeo = createSculptedCatLegGeo(false)
  const catBackLegGeo = createSculptedCatLegGeo(true)

  function buildCatLeg(xOff, zOff, isBack) {
    const pivot = new THREE.Group()
    pivot.position.set(xOff, -0.04, zOff)
    catBodyPivot.add(pivot)

    const leg = new THREE.Mesh(isBack ? catBackLegGeo : catFrontLegGeo, catLegSockMat)
    leg.renderOrder = 6
    pivot.add(leg)

    return pivot
  }
  const catLegFL = buildCatLeg(-0.102, 0.185, false)
  const catLegFR = buildCatLeg(0.102, 0.185, false)
  const catLegBL = buildCatLeg(-0.106, -0.185, true)
  const catLegBR = buildCatLeg(0.106, -0.185, true)

  const collarGeo = new THREE.TorusGeometry(0.145, 0.028, 8, 16)
  collarGeo.rotateX(Math.PI * 0.5)
  const catCollar = new THREE.Mesh(collarGeo, catCollarMat)
  catCollar.position.set(0, 0.085, 0.255)
  catCollar.rotation.x = 0.62
  catCollar.renderOrder = 7
  catBodyPivot.add(catCollar)

  const bellGeo = new THREE.SphereGeometry(0.044, 10, 8)
  const catBell = new THREE.Mesh(bellGeo, catBellMat)
  catBell.position.set(0, -0.015, 0.365)
  catBell.renderOrder = 8
  catBodyPivot.add(catBell)

  const catHeadPivot = new THREE.Group()
  catHeadPivot.position.set(0, 0.145, 0.285)
  catBodyPivot.add(catHeadPivot)

  const catHeadGeo = new THREE.SphereGeometry(0.225, 14, 12)
  {
    const p = catHeadGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const cheek = y < 0.02 ? 1.08 : 0.97
      x *= cheek * 1.06
      y *= 0.9
      z *= 0.96
      p.setXYZ(i, x, y, z)
    }
    catHeadGeo.computeVertexNormals()
  }
  const catHead = new THREE.Mesh(catHeadGeo, catOrangeMat)
  catHead.position.set(0, 0.08, 0.04)
  catHead.renderOrder = 7
  catHeadPivot.add(catHead)

  const catEarOutGeo = new THREE.SphereGeometry(0.095, 10, 8)
  {
    const p = catEarOutGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const v = (y + 0.095) / 0.19
      const taper = 1.0 - v * 0.62
      p.setXYZ(i, x * taper * 0.95, y * 1.28, z * taper * 0.56)
    }
    catEarOutGeo.computeVertexNormals()
  }
  const catEarInGeo = catEarOutGeo.clone()
  catEarInGeo.scale(0.6, 0.65, 0.55)

  function buildCatEar(side) {
    const ep = new THREE.Group()
    ep.position.set(side * 0.135, 0.22, 0.03)
    ep.rotation.set(0.08, side * 0.16, side * -0.32)
    catHeadPivot.add(ep)

    const outer = new THREE.Mesh(catEarOutGeo, catSolidOrangeMat)
    outer.position.y = 0.055
    outer.renderOrder = 7
    ep.add(outer)

    const inner = new THREE.Mesh(catEarInGeo, catPinkMat)
    inner.position.set(0, 0.05, 0.03)
    inner.renderOrder = 8
    ep.add(inner)
    return ep
  }
  const catEarLeft = buildCatEar(-1)
  const catEarRight = buildCatEar(1)

  const puffGeo = new THREE.SphereGeometry(0.062, 10, 8)
  puffGeo.scale(1.12, 0.84, 0.86)
  ;[-1, 1].forEach((side) => {
    const puff = new THREE.Mesh(puffGeo, catCreamMat)
    puff.position.set(side * 0.048, 0.022, 0.232)
    puff.renderOrder = 8
    catHeadPivot.add(puff)
  })

  const noseGeo = new THREE.SphereGeometry(0.026, 8, 6)
  noseGeo.scale(1.22, 0.8, 0.78)
  const catNose = new THREE.Mesh(noseGeo, catPinkMat)
  catNose.position.set(0, 0.058, 0.264)
  catNose.renderOrder = 9
  catHeadPivot.add(catNose)

  const catEyeGeo = new THREE.SphereGeometry(0.038, 10, 8)
  catEyeGeo.scale(0.88, 1.12, 0.56)
  const glintBigGeo = new THREE.SphereGeometry(0.013, 6, 6)
  const glintSmallGeo = new THREE.SphereGeometry(0.007, 6, 6)

  const catEyes = []
  ;[-1, 1].forEach((side) => {
    const eyePivot = new THREE.Group()
    eyePivot.position.set(side * 0.092, 0.105, 0.232)
    eyePivot.rotation.y = side * 0.22
    catHeadPivot.add(eyePivot)

    const eye = new THREE.Mesh(catEyeGeo, catEyeDarkMat)
    eye.renderOrder = 8
    eyePivot.add(eye)

    const g1 = new THREE.Mesh(glintBigGeo, catHighlightMat)
    g1.position.set(0.012, 0.015, 0.019)
    g1.renderOrder = 9
    eyePivot.add(g1)

    const g2 = new THREE.Mesh(glintSmallGeo, catHighlightMat)
    g2.position.set(-0.01, -0.012, 0.019)
    g2.renderOrder = 9
    eyePivot.add(g2)

    catEyes.push(eyePivot)
  })

  catWhiskerMat.side = THREE.DoubleSide
  const whiskerGeo = new THREE.PlaneGeometry(0.135, 0.011)
  ;[-1, 1].forEach((side) => {
    ;[-0.15, 0.02, 0.18].forEach((ang, idx) => {
      const w = new THREE.Mesh(whiskerGeo, catWhiskerMat)
      w.position.set(side * 0.185, 0.028 + (idx - 1) * 0.02, 0.228)
      w.rotation.set(0, side * -0.2, side * ang)
      w.renderOrder = 9
      catHeadPivot.add(w)
    })
  })

  function createCatTailTexture() {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 128
    const ctx = c.getContext('2d')

    ctx.fillStyle = '#fff3de'
    ctx.fillRect(0, 0, 64, 34)
    ctx.fillStyle = '#f2a154'
    ctx.fillRect(0, 32, 64, 96)
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }
  const catTailMat = surface({
    map: createCatTailTexture(),

    specStrength: 0.0,
  })

  const TAIL_SEGS = 14
  const TAIL_RAD_SEGS = 8

  const catTailGeo = new THREE.CylinderGeometry(1, 1, 1, TAIL_RAD_SEGS, TAIL_SEGS, false)
  const tailRings = new Map()
  {
    const p = catTailGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const s = Math.max(0, Math.min(1, y + 0.5))
      const r = Math.hypot(x, z)
      const ang = Math.atan2(z, x)

      let profileR
      if (s > 0.9) {
        const tipT = (s - 0.9) / 0.1
        profileR = 0.031 * Math.sqrt(Math.max(0.0, 1.0 - tipT * tipT))
      } else {
        profileR = 0.042 - s * 0.012 + Math.sin(s * Math.PI) * 0.004
      }
      const radius = r > 0.001 ? profileR : 0
      if (!tailRings.has(s)) tailRings.set(s, [])
      tailRings.get(s).push({ i, ca: Math.cos(ang) * radius, sa: Math.sin(ang) * radius })
    }
  }

  function updateCatTailGeometry(geo, wavePhase) {
    const p = geo.attributes.position
    // All vertices on a ring share the same spine position and tangent.
    for (const [s, ring] of tailRings) {

      const spineY = s * 0.37 + Math.sin(s * Math.PI * 0.85) * 0.034
      const spineZ = -Math.sin(s * Math.PI * 0.72) * 0.21 - s * 0.05
      const swayX = Math.sin(wavePhase - s * 2.1) * s * s * 0.11

      const ds = 0.01
      const s2 = Math.min(1, s + ds)
      const ty = s2 * 0.37 + Math.sin(s2 * Math.PI * 0.85) * 0.034 - spineY
      const tz = -Math.sin(s2 * Math.PI * 0.72) * 0.21 - s2 * 0.05 - spineZ
      const tx = Math.sin(wavePhase - s2 * 2.1) * s2 * s2 * 0.11 - swayX
      const tLen = Math.hypot(tx, ty, tz) || 1
      const T = [tx / tLen, ty / tLen, tz / tLen]

      let nx = 1 - T[0] * T[0],
        ny = -T[0] * T[1],
        nz = -T[0] * T[2]
      const nLen = Math.hypot(nx, ny, nz) || 1
      nx /= nLen
      ny /= nLen
      nz /= nLen
      const bx = T[1] * nz - T[2] * ny
      const by = T[2] * nx - T[0] * nz
      const bz = T[0] * ny - T[1] * nx

      for (const { i, ca, sa } of ring) {
        p.setXYZ(i, swayX + nx * ca - bx * sa, spineY + ny * ca - by * sa, spineZ + nz * ca - bz * sa)
      }
    }
    p.needsUpdate = true
    geo.computeVertexNormals()
  }
  updateCatTailGeometry(catTailGeo, 0)

  const catTailMesh = new THREE.Mesh(catTailGeo, catTailMat)
  catTailMesh.position.set(0, 0.055, -0.27)
  catTailMesh.renderOrder = 6
  catBodyPivot.add(catTailMesh)

  const appBodyGrayMat = surface({
    color: 0xb6becb,

    specStrength: 0.28,
  })
  const appLightGrayMat = surface({
    color: 0xcfd6e2,

    specStrength: 0.34,
  })
  const appDarkGrayMat = surface({
    color: 0x4c5263,

    specStrength: 0.22,
  })
  const appChromeMat = surface({
    color: 0xdce2ec,

    specStrength: 0.55,
  })

  const microwaveGroup = new THREE.Group()

  microwaveGroup.rotation.y = -0.22

  addContactShadow(microwaveGroup, 0.72, 0.52)

  function createRoundedRectShape(w, h, r) {
    const hw = w * 0.5,
      hh = h * 0.5
    const cr = Math.min(r, hw * 0.45, hh * 0.45)
    const s = new THREE.Shape()
    s.moveTo(-hw + cr, -hh)
    s.lineTo(hw - cr, -hh)
    s.quadraticCurveTo(hw, -hh, hw, -hh + cr)
    s.lineTo(hw, hh - cr)
    s.quadraticCurveTo(hw, hh, hw - cr, hh)
    s.lineTo(-hw + cr, hh)
    s.quadraticCurveTo(-hw, hh, -hw, hh - cr)
    s.lineTo(-hw, -hh + cr)
    s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh)
    return s
  }

  const mwFootGeo = new THREE.CylinderGeometry(0.048, 0.056, 0.042, 8)
  ;[
    [-0.36, 0.021, 0.2],
    [0.36, 0.021, 0.2],
    [-0.36, 0.021, -0.2],
    [0.36, 0.021, -0.2],
  ].forEach(([fx, fy, fz]) => {
    const ft = new THREE.Mesh(mwFootGeo, appDarkGrayMat)
    ft.position.set(fx, fy, fz)
    ft.renderOrder = 5
    microwaveGroup.add(ft)
  })

  const mwBodyShape = createRoundedRectShape(0.92, 0.52, 0.055)
  const mwBodyGeo = new THREE.ExtrudeGeometry(mwBodyShape, {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 4,
  })
  mwBodyGeo.center()
  const mwBody = new THREE.Mesh(mwBodyGeo, appBodyGrayMat)
  mwBody.position.set(0, 0.31, 0)
  mwBody.renderOrder = 5
  microwaveGroup.add(mwBody)

  const mwDoorShape = createRoundedRectShape(0.6, 0.44, 0.036)
  const mwDoorGeo = new THREE.ExtrudeGeometry(mwDoorShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 4,
  })
  mwDoorGeo.center()
  const mwDoor = new THREE.Mesh(mwDoorGeo, appDarkGrayMat)
  mwDoor.position.set(-0.125, 0.31, 0.296)
  mwDoor.renderOrder = 6
  microwaveGroup.add(mwDoor)

  function createMicrowaveWindowTexture() {
    const w = 512,
      h = 360
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 18, w * 0.5, h * 0.52, w * 0.62)
    bg.addColorStop(0.0, '#fff7cc')
    bg.addColorStop(0.28, '#ffd466')
    bg.addColorStop(0.62, '#f2952c')
    bg.addColorStop(1.0, '#9e4b16')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    const lamp = ctx.createRadialGradient(w * 0.5, h * 0.14, 6, w * 0.5, h * 0.14, 140)
    lamp.addColorStop(0.0, 'rgba(255, 255, 240, 0.95)')
    lamp.addColorStop(0.45, 'rgba(255, 232, 130, 0.55)')
    lamp.addColorStop(1.0, 'rgba(255, 200, 80, 0.0)')
    ctx.fillStyle = lamp
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = 'rgba(135, 58, 16, 0.45)'
    ctx.beginPath()
    ctx.ellipse(w * 0.5, h * 0.8, 135, 22, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(150, 68, 22, 0.52)'
    ctx.beginPath()
    ctx.roundRect(w * 0.37, h * 0.54, w * 0.26, h * 0.25, [8, 8, 28, 28])
    ctx.fill()

    ctx.strokeStyle = 'rgba(255, 250, 220, 0.55)'
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ;[-34, 0, 34].forEach((ox, idx) => {
      ctx.beginPath()
      ctx.moveTo(w * 0.5 + ox, h * 0.48)
      ctx.quadraticCurveTo(w * 0.5 + ox + (idx % 2 === 0 ? 12 : -12), h * 0.39, w * 0.5 + ox, h * 0.3)
      ctx.stroke()
    })

    ctx.fillStyle = 'rgba(30, 33, 44, 0.62)'
    ctx.fillRect(0, 0, w, h)

    ctx.globalCompositeOperation = 'destination-out'
    ctx.globalCompositeOperation = 'source-over'

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = lamp
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(135, 58, 16, 0.44)'
    ctx.beginPath()
    ctx.ellipse(w * 0.5, h * 0.8, 135, 22, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(155, 70, 24, 0.50)'
    ctx.beginPath()
    ctx.roundRect(w * 0.37, h * 0.54, w * 0.26, h * 0.25, [8, 8, 28, 28])
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 250, 220, 0.58)'
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ;[-34, 0, 34].forEach((ox, idx) => {
      ctx.beginPath()
      ctx.moveTo(w * 0.5 + ox, h * 0.48)
      ctx.quadraticCurveTo(w * 0.5 + ox + (idx % 2 === 0 ? 12 : -12), h * 0.39, w * 0.5 + ox, h * 0.3)
      ctx.stroke()
    })

    const stepX = 16,
      stepY = 14
    ctx.strokeStyle = 'rgba(26, 29, 40, 0.72)'
    ctx.lineWidth = 4.2
    for (let y = 0; y <= h; y += stepY) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    for (let x = 0; x <= w; x += stepX) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }

    ctx.strokeStyle = 'rgba(24, 26, 36, 0.85)'
    ctx.lineWidth = 18
    ctx.strokeRect(0, 0, w, h)

    ctx.fillStyle = 'rgba(255, 252, 245, 0.16)'
    ctx.beginPath()
    ctx.moveTo(w * 0.14, 0)
    ctx.lineTo(w * 0.32, 0)
    ctx.lineTo(w * 0.1, h)
    ctx.lineTo(-w * 0.04, h)
    ctx.closePath()
    ctx.fill()

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }

  const mwWindowMat = new THREE.MeshBasicMaterial({
    map: createMicrowaveWindowTexture(),
  })
  const mwWindowGeo = new THREE.PlaneGeometry(0.49, 0.34)
  const mwWindow = new THREE.Mesh(mwWindowGeo, mwWindowMat)
  mwWindow.position.set(-0.14, 0.31, 0.32)
  mwWindow.renderOrder = 7
  microwaveGroup.add(mwWindow)

  const mwGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffc65c,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  })
  const mwWindowGlow = new THREE.Sprite(mwGlowMat)
  mwWindowGlow.position.set(-0.14, 0.31, 0.36)
  mwWindowGlow.scale.set(0.88, 0.64, 1)
  mwWindowGlow.renderOrder = 14
  microwaveGroup.add(mwWindowGlow)

  const mwHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.145, 0.46, 0.31),
    new THREE.Vector3(0.145, 0.44, 0.375),
    new THREE.Vector3(0.145, 0.18, 0.375),
    new THREE.Vector3(0.145, 0.16, 0.31),
  ])
  const mwHandleGeo = new THREE.TubeGeometry(mwHandleCurve, 12, 0.019, 8, false)
  const mwHandle = new THREE.Mesh(mwHandleGeo, appChromeMat)
  mwHandle.renderOrder = 7
  microwaveGroup.add(mwHandle)

  function createMicrowavePanelTexture() {
    const w = 180,
      h = 420
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#3b404f'
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = '#1b2421'
    ctx.beginPath()
    ctx.roundRect(18, 22, w - 36, 74, 12)
    ctx.fill()
    ctx.fillStyle = '#6bffa3'
    ctx.font = '700 42px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('01:25', w * 0.5, 60)

    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = '#8b93a6'
        ctx.beginPath()
        ctx.roundRect(22 + col * 48, 120 + r * 36, 38, 26, 7)
        ctx.fill()
      }
    }

    ctx.fillStyle = '#5ed68a'
    ctx.beginPath()
    ctx.roundRect(22, 232, 62, 28, 7)
    ctx.fill()
    ctx.fillStyle = '#eb6767'
    ctx.beginPath()
    ctx.roundRect(96, 232, 62, 28, 7)
    ctx.fill()

    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }
  const mwPanelMat = new THREE.MeshBasicMaterial({ map: createMicrowavePanelTexture() })
  const mwPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.42), mwPanelMat)
  mwPanel.position.set(0.325, 0.31, 0.296)
  mwPanel.renderOrder = 7
  microwaveGroup.add(mwPanel)

  const mwDialGeo = new THREE.CylinderGeometry(0.044, 0.048, 0.036, 12)
  mwDialGeo.rotateX(Math.PI * 0.5)
  const mwDial = new THREE.Mesh(mwDialGeo, appChromeMat)
  mwDial.position.set(0.325, 0.165, 0.312)
  mwDial.renderOrder = 8
  microwaveGroup.add(mwDial)

  const kettleGroup = new THREE.Group()

  kettleGroup.rotation.y = -0.32

  addContactShadow(kettleGroup, 0.34, 0.32)

  const dockPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.185, 0.0),
    new THREE.Vector2(0.19, 0.028),
    new THREE.Vector2(0.172, 0.046),
    new THREE.Vector2(0.0, 0.046),
  ]
  const dockGeo = new THREE.LatheGeometry(dockPts, 16)
  const kettleDock = new THREE.Mesh(dockGeo, appDarkGrayMat)
  kettleDock.renderOrder = 5
  kettleGroup.add(kettleDock)

  const kettlePts = [
    new THREE.Vector2(0.0, 0.044),
    new THREE.Vector2(0.165, 0.044),
    new THREE.Vector2(0.184, 0.088),
    new THREE.Vector2(0.18, 0.19),
    new THREE.Vector2(0.154, 0.345),
    new THREE.Vector2(0.136, 0.41),
    new THREE.Vector2(0.142, 0.425),
    new THREE.Vector2(0.0, 0.425),
  ]
  const kettleBodyGeo = new THREE.LatheGeometry(kettlePts, 18)
  applySmoothShading(kettleBodyGeo)
  const kettleBody = new THREE.Mesh(kettleBodyGeo, appLightGrayMat)
  kettleBody.renderOrder = 6
  kettleGroup.add(kettleBody)

  const kettleLidPts = [
    new THREE.Vector2(0.0, 0.418),
    new THREE.Vector2(0.14, 0.418),
    new THREE.Vector2(0.138, 0.444),
    new THREE.Vector2(0.095, 0.468),
    new THREE.Vector2(0.0, 0.474),
  ]
  const kettleLidGeo = new THREE.LatheGeometry(kettleLidPts, 16)
  applySmoothShading(kettleLidGeo)
  const kettleLid = new THREE.Mesh(kettleLidGeo, appDarkGrayMat)
  kettleLid.renderOrder = 6
  kettleGroup.add(kettleLid)

  const lidBtnGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.024, 10)
  const lidBtn = new THREE.Mesh(lidBtnGeo, appChromeMat)
  lidBtn.position.set(0.025, 0.476, 0)
  lidBtn.renderOrder = 7
  kettleGroup.add(lidBtn)

  const spoutShape = new THREE.Shape()
  spoutShape.moveTo(-0.085, 0.285)
  spoutShape.lineTo(-0.155, 0.305)
  spoutShape.quadraticCurveTo(-0.205, 0.355, -0.224, 0.422)
  spoutShape.lineTo(-0.128, 0.422)
  spoutShape.lineTo(-0.085, 0.405)
  spoutShape.closePath()

  const spoutGeo = new THREE.ExtrudeGeometry(spoutShape, {
    depth: 0.068,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 6,
  })
  spoutGeo.translate(0, 0, -0.034)

  {
    const p = spoutGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getZ(i)
      const tipT = Math.max(0, Math.min(1, (-x - 0.13) / 0.1))
      p.setZ(i, z * (1.0 - tipT * 0.56))
    }
    spoutGeo.computeVertexNormals()
  }
  const kettleSpout = new THREE.Mesh(spoutGeo, appLightGrayMat)
  kettleSpout.renderOrder = 6
  kettleGroup.add(kettleSpout)

  const kettleHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.118, 0.415, 0),
    new THREE.Vector3(0.245, 0.395, 0),
    new THREE.Vector3(0.278, 0.27, 0),
    new THREE.Vector3(0.255, 0.145, 0),
    new THREE.Vector3(0.165, 0.11, 0),
  ])
  const kettleHandleGeo = new THREE.TubeGeometry(kettleHandleCurve, 14, 0.024, 8, false)
  const kettleHandle = new THREE.Mesh(kettleHandleGeo, appDarkGrayMat)
  kettleHandle.renderOrder = 6
  kettleGroup.add(kettleHandle)

  const waterWinMat = surface({
    color: 0x8ad4f5,
  })
  const waterWinGeo = new THREE.BoxGeometry(0.036, 0.21, 0.018)
  const waterWin = new THREE.Mesh(waterWinGeo, waterWinMat)
  waterWin.position.set(0, 0.235, 0.164)
  waterWin.rotation.x = -0.14
  waterWin.renderOrder = 7
  kettleGroup.add(waterWin)

  const ledAmberMat = new THREE.MeshBasicMaterial({ color: 0xffb845 })
  const kettleLed = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), ledAmberMat)
  kettleLed.position.set(0.12, 0.072, 0.138)
  kettleLed.renderOrder = 8
  kettleGroup.add(kettleLed)

  const toasterGroup = new THREE.Group()

  toasterGroup.rotation.y = -0.28

  addContactShadow(toasterGroup, 0.42, 0.34)

  const tFootGeo = new THREE.CylinderGeometry(0.028, 0.034, 0.032, 8)
  ;[
    [-0.17, 0.016, 0.1],
    [0.17, 0.016, 0.1],
    [-0.17, 0.016, -0.1],
    [0.17, 0.016, -0.1],
  ].forEach(([fx, fy, fz]) => {
    const ft = new THREE.Mesh(tFootGeo, appDarkGrayMat)
    ft.position.set(fx, fy, fz)
    ft.renderOrder = 5
    toasterGroup.add(ft)
  })

  const toasterProfile = new THREE.Shape()
  toasterProfile.moveTo(-0.145, 0.0)
  toasterProfile.lineTo(0.145, 0.0)
  toasterProfile.quadraticCurveTo(0.162, 0.13, 0.132, 0.27)
  toasterProfile.quadraticCurveTo(0.11, 0.335, 0.0, 0.342)
  toasterProfile.quadraticCurveTo(-0.11, 0.335, -0.132, 0.27)
  toasterProfile.quadraticCurveTo(-0.162, 0.13, -0.145, 0.0)
  toasterProfile.closePath()

  const toasterBodyGeo = new THREE.ExtrudeGeometry(toasterProfile, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: 8,
  })
  toasterBodyGeo.rotateY(Math.PI * 0.5)
  toasterBodyGeo.center()
  const toasterBody = new THREE.Mesh(toasterBodyGeo, appLightGrayMat)
  toasterBody.position.set(0, 0.205, 0)
  toasterBody.renderOrder = 6
  toasterGroup.add(toasterBody)

  const toasterBaseGeo = new THREE.BoxGeometry(0.49, 0.048, 0.32)
  const toasterBase = new THREE.Mesh(toasterBaseGeo, appDarkGrayMat)
  toasterBase.position.set(0, 0.046, 0)
  toasterBase.renderOrder = 6
  toasterGroup.add(toasterBase)

  const slotGeo = new THREE.BoxGeometry(0.32, 0.016, 0.046)
  ;[-0.062, 0.062].forEach((sz) => {
    const slot = new THREE.Mesh(slotGeo, appDarkGrayMat)
    slot.position.set(0, 0.386, sz)
    slot.renderOrder = 7
    toasterGroup.add(slot)
  })

  const toastCrumbMat = surface({
    color: 0xf0be6e,
  })
  const toastCrustMat = surface({
    color: 0xb86b2c,
  })

  const toastShape = new THREE.Shape()
  toastShape.moveTo(-0.115, -0.1)
  toastShape.lineTo(0.115, -0.1)
  toastShape.lineTo(0.118, 0.045)
  toastShape.quadraticCurveTo(0.142, 0.088, 0.105, 0.128)
  toastShape.quadraticCurveTo(0.0, 0.155, -0.105, 0.128)
  toastShape.quadraticCurveTo(-0.142, 0.088, -0.118, 0.045)
  toastShape.closePath()

  const toastGeo = new THREE.ExtrudeGeometry(toastShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 1,
    curveSegments: 6,
  })
  toastGeo.center()

  const toastSlice1 = new THREE.Mesh(toastGeo, [toastCrumbMat, toastCrustMat])
  toastSlice1.position.set(-0.006, 0.405, -0.062)
  toastSlice1.rotation.z = 0.04
  toastSlice1.renderOrder = 7
  toasterGroup.add(toastSlice1)

  const toastSlice2 = new THREE.Mesh(toastGeo, [toastCrumbMat, toastCrustMat])
  toastSlice2.position.set(0.008, 0.395, 0.062)
  toastSlice2.rotation.z = -0.03
  toastSlice2.renderOrder = 7
  toasterGroup.add(toastSlice2)

  const trackGeo = new THREE.BoxGeometry(0.016, 0.18, 0.032)
  const leverTrack = new THREE.Mesh(trackGeo, appDarkGrayMat)
  leverTrack.position.set(0.244, 0.21, 0)
  leverTrack.renderOrder = 7
  toasterGroup.add(leverTrack)

  const leverGeo = new THREE.BoxGeometry(0.068, 0.028, 0.088)
  const toasterLever = new THREE.Mesh(leverGeo, appChromeMat)
  toasterLever.position.set(0.272, 0.245, 0)
  toasterLever.renderOrder = 8
  toasterGroup.add(toasterLever)

  const tDialGeo = new THREE.CylinderGeometry(0.038, 0.042, 0.026, 12)
  tDialGeo.rotateX(Math.PI * 0.5)
  const tDial = new THREE.Mesh(tDialGeo, appDarkGrayMat)
  tDial.position.set(0.145, 0.145, 0.172)
  tDial.renderOrder = 7
  toasterGroup.add(tDial)

  const tLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.013, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff5a5a }),
  )
  tLed.position.set(0.055, 0.145, 0.172)
  tLed.renderOrder = 8
  toasterGroup.add(tLed)

  const blenderGroup = new THREE.Group()

  blenderGroup.rotation.y = -0.26

  addContactShadow(blenderGroup, 0.34, 0.32)

  const bBasePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.185, 0.0),
    new THREE.Vector2(0.195, 0.035),
    new THREE.Vector2(0.175, 0.175),
    new THREE.Vector2(0.15, 0.215),
    new THREE.Vector2(0.138, 0.228),
    new THREE.Vector2(0.0, 0.228),
  ]
  const bBaseGeo = new THREE.LatheGeometry(bBasePts, 16)
  applySmoothShading(bBaseGeo)
  const bBase = new THREE.Mesh(bBaseGeo, appBodyGrayMat)
  bBase.renderOrder = 5
  blenderGroup.add(bBase)

  const bCollarGeo = new THREE.CylinderGeometry(0.136, 0.146, 0.052, 16)
  const bCollar = new THREE.Mesh(bCollarGeo, appDarkGrayMat)
  bCollar.position.y = 0.244
  bCollar.renderOrder = 6
  blenderGroup.add(bCollar)

  const bDialGeo = new THREE.CylinderGeometry(0.042, 0.046, 0.028, 12)
  bDialGeo.rotateX(Math.PI * 0.5)
  const bDial = new THREE.Mesh(bDialGeo, appChromeMat)
  bDial.position.set(0, 0.115, 0.184)
  bDial.renderOrder = 7
  blenderGroup.add(bDial)

  const bBtnGeo = new THREE.BoxGeometry(0.026, 0.018, 0.016)
  ;[-0.068, 0.068].forEach((bx) => {
    const bBtn = new THREE.Mesh(bBtnGeo, appDarkGrayMat)
    bBtn.position.set(bx, 0.115, 0.172)
    bBtn.renderOrder = 7
    blenderGroup.add(bBtn)
  })
  const bLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x5eff96 }),
  )
  bLed.position.set(0, 0.174, 0.174)
  bLed.renderOrder = 8
  blenderGroup.add(bLed)

  const blenderBladesPivot = new THREE.Group()
  blenderBladesPivot.position.set(0, 0.292, 0)
  blenderGroup.add(blenderBladesPivot)

  const bladeHub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.036, 10), appChromeMat)
  bladeHub.renderOrder = 7
  blenderBladesPivot.add(bladeHub)

  const bladeWingGeo = new THREE.BoxGeometry(0.095, 0.008, 0.026)
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2
    const wing = new THREE.Mesh(bladeWingGeo, appChromeMat)
    wing.position.set(Math.cos(ang) * 0.048, i % 2 === 0 ? 0.008 : -0.006, Math.sin(ang) * 0.048)
    wing.rotation.y = -ang
    wing.rotation.z = i % 2 === 0 ? 0.24 : -0.18
    wing.renderOrder = 7
    blenderBladesPivot.add(wing)
  }

  const jugPts = [
    new THREE.Vector2(0.0, 0.262),
    new THREE.Vector2(0.118, 0.264),
    new THREE.Vector2(0.128, 0.305),
    new THREE.Vector2(0.148, 0.455),
    new THREE.Vector2(0.172, 0.595),
    new THREE.Vector2(0.182, 0.612),
    new THREE.Vector2(0.168, 0.614),
  ]
  const jugGeo = new THREE.LatheGeometry(jugPts, 14)

  {
    const p = jugGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      if (x < -0.1 && y > 0.48) {
        const lipT = Math.min(1, (y - 0.48) / 0.13)
        const frontWeight = Math.max(0, 1.0 - Math.abs(z) / 0.09)
        x -= lipT * frontWeight * 0.045
        y += lipT * frontWeight * 0.01
      }
      p.setXYZ(i, x, y, z)
    }
    jugGeo.computeVertexNormals()
  }
  addOptGlass(blenderGroup, jugGeo, 0.64, 0.018)

  const tickMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 })
  for (let tIdx = 0; tIdx < 4; tIdx++) {
    const ty = 0.36 + tIdx * 0.058
    const tw = tIdx % 2 === 0 ? 0.048 : 0.03
    const tz = 0.136 + tIdx * 0.01
    const tick = new THREE.Mesh(new THREE.PlaneGeometry(tw, 0.008), tickMat)
    tick.position.set(0, ty, tz)
    tick.rotation.x = -0.14
    tick.renderOrder = 12
    blenderGroup.add(tick)
  }

  const jugHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.162, 0.578, 0),
    new THREE.Vector3(0.268, 0.558, 0),
    new THREE.Vector3(0.285, 0.445, 0),
    new THREE.Vector3(0.258, 0.34, 0),
    new THREE.Vector3(0.136, 0.32, 0),
  ])
  const jugHandleGeo = new THREE.TubeGeometry(jugHandleCurve, 14, 0.022, 8, false)
  const jugHandle = new THREE.Mesh(jugHandleGeo, appDarkGrayMat)
  jugHandle.renderOrder = 8
  blenderGroup.add(jugHandle)

  const bLidPts = [
    new THREE.Vector2(0.0, 0.608),
    new THREE.Vector2(0.184, 0.608),
    new THREE.Vector2(0.186, 0.635),
    new THREE.Vector2(0.155, 0.654),
    new THREE.Vector2(0.068, 0.66),
    new THREE.Vector2(0.062, 0.688),
    new THREE.Vector2(0.048, 0.696),
    new THREE.Vector2(0.0, 0.696),
  ]
  const bLidGeo = new THREE.LatheGeometry(bLidPts, 16)
  applySmoothShading(bLidGeo)
  const bLid = new THREE.Mesh(bLidGeo, appDarkGrayMat)
  bLid.renderOrder = 9
  blenderGroup.add(bLid)

  const dishesGroup = new THREE.Group()

  addContactShadow(dishesGroup, 0.85, 0.58)

  const ceramicIvoryMat = surface({
    color: 0xf7f2ea,

    specStrength: 0.25,
  })
  const ceramicSoftGrayMat = surface({
    color: 0xd9dde6,

    specStrength: 0.26,
  })
  const ceramicSageMat = surface({
    color: 0xcfe0d8,

    specStrength: 0.24,
  })
  const DISH_OUTLINE = 0x5c5856

  const emptyPlatePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.185, 0.0),
    new THREE.Vector2(0.225, 0.022),
    new THREE.Vector2(0.295, 0.056),
    new THREE.Vector2(0.305, 0.068),
    new THREE.Vector2(0.285, 0.072),
    new THREE.Vector2(0.205, 0.032),
    new THREE.Vector2(0.0, 0.028),
  ]
  const emptyPlateGeo = new THREE.LatheGeometry(emptyPlatePts, 18)
  applySmoothShading(emptyPlateGeo)

  const plateStackMats = [ceramicIvoryMat, ceramicSoftGrayMat, ceramicIvoryMat]
  ;[
    { x: -0.34, y: 0.0, z: -0.06, rz: 0.0 },
    { x: -0.33, y: 0.044, z: -0.05, rz: 0.02 },
    { x: -0.35, y: 0.088, z: -0.07, rz: -0.02 },
  ].forEach((ps, idx) => {
    const pl = new THREE.Mesh(emptyPlateGeo, plateStackMats[idx])
    pl.position.set(ps.x, ps.y, ps.z)
    pl.rotation.z = ps.rz
    pl.renderOrder = 6
    dishesGroup.add(pl)
  })

  const emptyBowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.105, 0.0),
    new THREE.Vector2(0.165, 0.042),
    new THREE.Vector2(0.215, 0.125),
    new THREE.Vector2(0.228, 0.182),
    new THREE.Vector2(0.21, 0.188),
    new THREE.Vector2(0.194, 0.165),
    new THREE.Vector2(0.148, 0.06),
    new THREE.Vector2(0.0, 0.034),
  ]
  const emptyBowlGeo = new THREE.LatheGeometry(emptyBowlPts, 18)
  applySmoothShading(emptyBowlGeo)

  const bowl1 = new THREE.Mesh(emptyBowlGeo, ceramicSoftGrayMat)
  bowl1.position.set(0.22, 0.0, -0.06)
  bowl1.renderOrder = 6
  dishesGroup.add(bowl1)

  const bowl2 = new THREE.Mesh(emptyBowlGeo, ceramicSageMat)
  bowl2.position.set(0.24, 0.078, -0.05)
  bowl2.scale.setScalar(0.8)
  bowl2.rotation.set(0.08, 0.4, -0.14)
  bowl2.renderOrder = 6
  dishesGroup.add(bowl2)

  const mugGroup = new THREE.Group()
  mugGroup.position.set(-0.08, 0.0, 0.28)
  mugGroup.rotation.y = 0.42
  dishesGroup.add(mugGroup)

  const mugPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.092, 0.0),
    new THREE.Vector2(0.106, 0.025),
    new THREE.Vector2(0.11, 0.185),
    new THREE.Vector2(0.104, 0.2),
    new THREE.Vector2(0.09, 0.2),
    new THREE.Vector2(0.088, 0.032),
    new THREE.Vector2(0.0, 0.028),
  ]
  const mugGeo = new THREE.LatheGeometry(mugPts, 16)
  applySmoothShading(mugGeo)
  const mugMesh = new THREE.Mesh(mugGeo, ceramicIvoryMat)
  mugMesh.renderOrder = 6
  mugGroup.add(mugMesh)

  const mugHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.098, 0.165, 0),
    new THREE.Vector3(0.172, 0.155, 0),
    new THREE.Vector3(0.176, 0.098, 0),
    new THREE.Vector3(0.158, 0.048, 0),
    new THREE.Vector3(0.098, 0.042, 0),
  ])
  const mugHandleGeo = new THREE.TubeGeometry(mugHandleCurve, 12, 0.016, 7, false)
  const mugHandle = new THREE.Mesh(mugHandleGeo, ceramicIvoryMat)
  mugHandle.renderOrder = 6
  mugGroup.add(mugHandle)

  const emptyGlassGroup = new THREE.Group()
  emptyGlassGroup.position.set(0.32, 0.0, 0.27)
  dishesGroup.add(emptyGlassGroup)

  const tumblerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.072, 0.0),
    new THREE.Vector2(0.08, 0.022),
    new THREE.Vector2(0.098, 0.235),
    new THREE.Vector2(0.088, 0.24),
    new THREE.Vector2(0.074, 0.035),
    new THREE.Vector2(0.0, 0.03),
  ]
  addOptGlass(emptyGlassGroup, new THREE.LatheGeometry(tumblerPts, 14), 0.25, 0.015)

  const leafBrightMat = surface({
    color: 0x62cc5a,
  })
  const leafMidMat = surface({
    color: 0x45b354,
  })
  const pineGreenMat = surface({
    color: 0x3b9c62,
  })
  const cactusGreenMat = surface({
    color: 0x57ba68,
  })
  const succulentMat = surface({
    color: 0x6ac7a0,
  })
  const barkMat = surface({
    color: 0x996441,
  })
  const palmBarkMat = surface({
    color: 0xb57c4a,
  })
  const soilMat = surface({
    color: 0x5c3e2e,
  })
  const terracottaPotMat = surface({
    color: 0xd9734c,
  })
  const flowerPinkMat = surface({
    color: 0xff7da8,
  })
  const flowerYellowMat = surface({
    color: 0xffe054,
  })
  const berryCoralMat = surface({
    color: 0xf04856,

    specStrength: 0.55,
  })

  function createSmoothFoliageSDFGeo(lobes, smoothK, flatBottomY, bounds, res) {
    function smin(a, b, k) {
      const h = Math.max(k - Math.abs(a - b), 0.0) / k
      return Math.min(a, b) - h * h * k * 0.25
    }
    function smax(a, b, k) {
      return -smin(-a, -b, k)
    }
    function sdf(x, y, z) {
      let d = 1e6
      for (let i = 0; i < lobes.length; i++) {
        const l = lobes[i]
        const dx = (x - l[0]) / l[3]
        const dy = (y - l[1]) / l[4]
        const dz = (z - l[2]) / l[5]
        const k0 = Math.hypot(dx, dy, dz)
        let sd
        if (k0 < 1e-6) sd = -Math.min(l[3], l[4], l[5])
        else {
          const k1 = Math.hypot(dx / l[3], dy / l[4], dz / l[5])
          sd = (k0 * (k0 - 1.0)) / k1
        }
        d = i === 0 ? sd : smin(d, sd, smoothK)
      }
      if (flatBottomY !== null && flatBottomY !== undefined) {
        d = smax(d, -(y - flatBottomY), smoothK * 0.65)
      }
      return d
    }

    const nx = res[0],
      ny = res[1],
      nz = res[2]
    const minX = bounds[0],
      maxX = bounds[1]
    const minY = bounds[2],
      maxY = bounds[3]
    const minZ = bounds[4],
      maxZ = bounds[5]
    const dx = (maxX - minX) / nx,
      dy = (maxY - minY) / ny,
      dz = (maxZ - minZ) / nz
    const strideY = nx + 1,
      strideZ = (nx + 1) * (ny + 1)
    const vals = new Float32Array((nx + 1) * (ny + 1) * (nz + 1))

    for (let k = 0; k <= nz; k++) {
      const z = minZ + k * dz
      for (let j = 0; j <= ny; j++) {
        const y = minY + j * dy
        for (let i = 0; i <= nx; i++) {
          vals[i + j * strideY + k * strideZ] = sdf(minX + i * dx, y, z)
        }
      }
    }

    const cellVert = new Int32Array(nx * ny * nz).fill(-1)
    const positions = [],
      normals = []
    const eps = Math.min(dx, dy, dz) * 0.25
    const edges = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ]
    const cornerOff = [
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [0, 0, 1],
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ]

    for (let k = 0; k < nz; k++) {
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          let mask = 0
          const cv = new Float32Array(8)
          for (let c = 0; c < 8; c++) {
            const o = cornerOff[c]
            const v = vals[i + o[0] + (j + o[1]) * strideY + (k + o[2]) * strideZ]
            cv[c] = v
            if (v < 0) mask |= 1 << c
          }
          if (mask === 0 || mask === 255) continue
          let sx = 0,
            sy = 0,
            sz = 0,
            cnt = 0
          for (let e = 0; e < 12; e++) {
            const a = edges[e][0],
              b = edges[e][1]
            if (cv[a] < 0 !== cv[b] < 0) {
              const t = cv[a] / (cv[a] - cv[b])
              const oa = cornerOff[a],
                ob = cornerOff[b]
              sx += i + oa[0] + (ob[0] - oa[0]) * t
              sy += j + oa[1] + (ob[1] - oa[1]) * t
              sz += k + oa[2] + (ob[2] - oa[2]) * t
              cnt++
            }
          }
          const vx = minX + (sx / cnt) * dx
          const vy = minY + (sy / cnt) * dy
          const vz = minZ + (sz / cnt) * dz
          const gx = sdf(vx + eps, vy, vz) - sdf(vx - eps, vy, vz)
          const gy = sdf(vx, vy + eps, vz) - sdf(vx, vy - eps, vz)
          const gz = sdf(vx, vy, vz + eps) - sdf(vx, vy, vz - eps)
          const gl = Math.hypot(gx, gy, gz) || 1
          cellVert[i + j * nx + k * nx * ny] = positions.length / 3
          positions.push(vx, vy, vz)
          normals.push(gx / gl, gy / gl, gz / gl)
        }
      }
    }

    const indices = []
    function pushOutwardTri(a, b, c) {
      const ax = positions[a * 3],
        ay = positions[a * 3 + 1],
        az = positions[a * 3 + 2]
      const bx = positions[b * 3],
        by = positions[b * 3 + 1],
        bz = positions[b * 3 + 2]
      const cx = positions[c * 3],
        cy = positions[c * 3 + 1],
        cz = positions[c * 3 + 2]
      const ux = bx - ax,
        uy = by - ay,
        uz = bz - az
      const vx = cx - ax,
        vy = cy - ay,
        vz = cz - az
      const fnx = uy * vz - uz * vy,
        fny = uz * vx - ux * vz,
        fnz = ux * vy - uy * vx
      const anx = normals[a * 3] + normals[b * 3] + normals[c * 3]
      const any = normals[a * 3 + 1] + normals[b * 3 + 1] + normals[c * 3 + 1]
      const anz = normals[a * 3 + 2] + normals[b * 3 + 2] + normals[c * 3 + 2]
      if (fnx * anx + fny * any + fnz * anz >= 0) indices.push(a, b, c)
      else indices.push(a, c, b)
    }
    function emitQuad(c0, c1, c2, c3) {
      if (c0 < 0 || c1 < 0 || c2 < 0 || c3 < 0) return
      pushOutwardTri(c0, c1, c2)
      pushOutwardTri(c0, c2, c3)
    }
    const cIdx = (i, j, k) => cellVert[i + j * nx + k * nx * ny]
    for (let k = 1; k < nz; k++) {
      for (let j = 1; j < ny; j++) {
        for (let i = 1; i < nx; i++) {
          const v0 = vals[i + j * strideY + k * strideZ]
          if (v0 < 0 !== vals[i + 1 + j * strideY + k * strideZ] < 0)
            emitQuad(cIdx(i, j - 1, k - 1), cIdx(i, j, k - 1), cIdx(i, j, k), cIdx(i, j - 1, k))
          if (v0 < 0 !== vals[i + (j + 1) * strideY + k * strideZ] < 0)
            emitQuad(cIdx(i - 1, j, k - 1), cIdx(i, j, k - 1), cIdx(i, j, k), cIdx(i - 1, j, k))
          if (v0 < 0 !== vals[i + j * strideY + (k + 1) * strideZ] < 0)
            emitQuad(cIdx(i - 1, j - 1, k), cIdx(i, j - 1, k), cIdx(i, j, k), cIdx(i - 1, j, k))
        }
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geo.setIndex(indices)
    return geo
  }

  const potsGroup = new THREE.Group()

  addContactShadow(potsGroup, 0.94, 0.45)

  function createFlowerPot(rBot, rTop, h, potMat, outHex) {
    const g = new THREE.Group()
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(rBot, 0.0),
      new THREE.Vector2(rTop * 0.92, h * 0.76),
      new THREE.Vector2(rTop * 1.06, h * 0.78),
      new THREE.Vector2(rTop * 1.07, h),
      new THREE.Vector2(rTop * 0.88, h),
      new THREE.Vector2(rTop * 0.85, h * 0.86),
      new THREE.Vector2(0.0, h * 0.86),
    ]
    const geo = new THREE.LatheGeometry(pts, 18)
    applySmoothShading(geo)
    const mesh = new THREE.Mesh(geo, potMat)
    mesh.renderOrder = 6
    g.add(mesh)

    const soil = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.86, rTop * 0.8, 0.036, 16), soilMat)
    soil.position.y = h * 0.88
    soil.renderOrder = 6
    g.add(soil)
    return g
  }

  const potCactus = createFlowerPot(0.155, 0.225, 0.28, terracottaPotMat, 0x732d18)
  potCactus.position.set(-0.58, 0, 0.05)
  potsGroup.add(potCactus)

  function createRibbedCactusBody(rad, height) {
    const g = new THREE.CylinderGeometry(rad * 0.96, rad, height, 20, 8, false)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const ang = Math.atan2(z, x)
      const hT = (y + height * 0.5) / height
      const dome = hT > 0.74 ? Math.sqrt(Math.max(0.03, 1.0 - Math.pow((hT - 0.74) / 0.26, 2))) : 1.0
      const rib = 1.0 + 0.075 * Math.cos(ang * 8.0)
      p.setXYZ(i, x * dome * rib, y + height * 0.5, z * dome * rib)
    }
    g.computeVertexNormals()
    applySmoothShading(g)
    return g
  }
  const cactusMainGeo = createRibbedCactusBody(0.125, 0.45)
  const cactusMain = new THREE.Mesh(cactusMainGeo, cactusGreenMat)
  cactusMain.position.y = 0.24
  cactusMain.renderOrder = 6
  potCactus.add(cactusMain)

  function addCactusArm(side, startY, outX, topY, r) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.07, startY, 0),
      new THREE.Vector3(side * outX, startY + 0.015, 0),
      new THREE.Vector3(side * (outX + 0.008), topY, 0),
    ])
    const armGeo = new THREE.TubeGeometry(curve, 12, r, 10, false)
    const arm = new THREE.Mesh(armGeo, cactusGreenMat)
    arm.renderOrder = 6
    potCactus.add(arm)

    const capGeo = new THREE.SphereGeometry(r, 10, 8)
    const cap = new THREE.Mesh(capGeo, cactusGreenMat)
    cap.position.set(side * (outX + 0.008), topY, 0)
    cap.renderOrder = 6
    potCactus.add(cap)
  }
  addCactusArm(-1, 0.41, 0.185, 0.57, 0.056)
  addCactusArm(1, 0.47, 0.17, 0.6, 0.048)

  const cactusFlowerGroup = new THREE.Group()
  cactusFlowerGroup.position.set(0, 0.7, 0)
  potCactus.add(cactusFlowerGroup)
  const cfPetalGeo = new THREE.SphereGeometry(0.036, 8, 6)
  cfPetalGeo.scale(1.0, 0.55, 1.35)
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2
    const pt = new THREE.Mesh(cfPetalGeo, flowerPinkMat)
    pt.position.set(Math.sin(a) * 0.034, 0, Math.cos(a) * 0.034)
    pt.rotation.y = a
    pt.renderOrder = 7
    cactusFlowerGroup.add(pt)
  }
  const cfCenter = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), flowerYellowMat)
  cfCenter.position.y = 0.01
  cfCenter.renderOrder = 8
  cactusFlowerGroup.add(cfCenter)

  const potLeafy = createFlowerPot(0.175, 0.245, 0.3, ceramicIvoryMat, DISH_OUTLINE)
  potLeafy.position.set(0.02, 0, -0.05)
  potsGroup.add(potLeafy)

  const potLeafySway = new THREE.Group()
  potLeafySway.position.y = 0.26
  potLeafy.add(potLeafySway)

  function createSnakeLeafGeo(h, w) {
    const g = new THREE.BoxGeometry(w, h, 0.018, 2, 10, 1)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const s = Math.max(0, Math.min(1, (y + h * 0.5) / h))

      const widthEnv = Math.sin(Math.pow(s, 0.72) * Math.PI * 0.96) * 0.95 + (1.0 - s) * 0.28
      x *= Math.max(0.05, widthEnv)

      const bendZ = Math.pow(s, 1.8) * 0.055 + Math.sin(s * Math.PI * 1.5) * 0.012
      const cupZ = -(x * x) * 1.4
      p.setXYZ(i, x, s * h, z + bendZ + cupZ)
    }
    g.computeVertexNormals()
    applySmoothShading(g)
    return g
  }

  ;[
    { x: 0.0, z: -0.02, h: 0.48, w: 0.095, ry: 0.0, rx: -0.06, mat: leafBrightMat },
    { x: -0.05, z: 0.02, h: 0.42, w: 0.088, ry: -0.55, rx: 0.1, mat: leafMidMat },
    { x: 0.05, z: 0.02, h: 0.4, w: 0.088, ry: 0.58, rx: 0.1, mat: leafMidMat },
    { x: -0.07, z: -0.04, h: 0.34, w: 0.082, ry: -1.35, rx: 0.14, mat: leafBrightMat },
    { x: 0.07, z: -0.04, h: 0.35, w: 0.082, ry: 1.35, rx: 0.14, mat: leafBrightMat },
    { x: 0.0, z: 0.06, h: 0.3, w: 0.078, ry: 0.08, rx: 0.16, mat: leafBrightMat },
  ].forEach((lfCfg) => {
    const lg = createSnakeLeafGeo(lfCfg.h, lfCfg.w)
    const lm = new THREE.Mesh(lg, lfCfg.mat)
    lm.position.set(lfCfg.x, 0, lfCfg.z)
    lm.rotation.set(lfCfg.rx, lfCfg.ry, 0, 'YXZ')
    lm.renderOrder = 7
    potLeafySway.add(lm)
  })

  const potSucc = createFlowerPot(0.135, 0.19, 0.21, ceramicSageMat, DISH_OUTLINE)
  potSucc.position.set(0.58, 0, 0.08)
  potsGroup.add(potSucc)

  const succPetalGeo = new THREE.SphereGeometry(0.072, 10, 8)
  succPetalGeo.scale(0.68, 0.42, 1.42)
  for (let ring = 0; ring < 2; ring++) {
    const cnt = ring === 0 ? 8 : 5
    const dist = ring === 0 ? 0.1 : 0.048
    const yOff = ring === 0 ? 0.225 : 0.268
    const tilt = ring === 0 ? -0.22 : -0.68
    const sc = ring === 0 ? 1.02 : 0.72
    for (let k = 0; k < cnt; k++) {
      const ang = (k / cnt) * Math.PI * 2 + ring * 0.39
      const pt = new THREE.Mesh(succPetalGeo, succulentMat)
      pt.position.set(Math.sin(ang) * dist, yOff, Math.cos(ang) * dist)
      pt.rotation.set(tilt, ang, 0, 'YXZ')
      pt.scale.setScalar(sc)
      pt.renderOrder = 7
      potSucc.add(pt)
    }
  }
  const succBud = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), succulentMat)
  succBud.position.set(0, 0.295, 0)
  succBud.scale.set(0.85, 1.2, 0.85)
  succBud.renderOrder = 7
  potSucc.add(succBud)

  const leafSunlitMat = surface({
    color: 0x8be35e,
  })

  function mergeSimpleGeos(geos) {
    let totalVerts = 0
    const nonIndexed = geos.map((g) => {
      const ni = g.index ? g.toNonIndexed() : g
      totalVerts += ni.attributes.position.count
      return ni
    })
    const pos = new Float32Array(totalVerts * 3)
    let off = 0
    for (const ni of nonIndexed) {
      const p = ni.attributes.position.array
      pos.set(p, off)
      off += p.length
    }
    const out = new THREE.BufferGeometry()
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    out.computeVertexNormals()
    applySmoothShading(out)
    return out
  }

  function createLeafTuftGeo(scale) {
    const s0 = scale || 1.0
    const parts = []
    const cfg = [
      { len: 0.24 * s0, wid: 0.115 * s0, ry: 0.0, rx: 0.26, rz: 0.0, y: 0.0 },
      { len: 0.2 * s0, wid: 0.1 * s0, ry: 0.62, rx: 0.42, rz: -0.18, y: -0.01 * s0 },
      { len: 0.2 * s0, wid: 0.1 * s0, ry: -0.62, rx: 0.42, rz: 0.18, y: -0.01 * s0 },
    ]
    for (const c of cfg) {
      const g = new THREE.BoxGeometry(c.wid, 0.024 * s0, c.len, 1, 1, 3)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i)
        const t = Math.max(0, Math.min(1, (z + c.len * 0.5) / c.len))

        const env = Math.sin(Math.pow(t, 0.72) * Math.PI)
        x *= Math.max(0.05, env * 1.15)
        const archY = Math.sin(t * Math.PI * 0.85) * 0.035 * s0 - t * t * 0.025 * s0
        const cupY = -Math.abs(x) * 0.18
        p.setXYZ(i, x, y + archY + cupY, t * c.len)
      }
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(0, c.y, 0),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(c.rx, c.ry, c.rz, 'YXZ')),
        new THREE.Vector3(1, 1, 1),
      )
      g.applyMatrix4(m)
      parts.push(g)
    }
    return mergeSimpleGeos(parts)
  }

  const bushLeafTuftGeo = createLeafTuftGeo(1.05)
  const oakLeafTuftGeo = createLeafTuftGeo(1.75)

  const bushesGroup = new THREE.Group()

  addContactShadow(bushesGroup, 1.38, 0.88)

  const berryBushPivot = new THREE.Group()
  berryBushPivot.position.set(-0.52, 0, 0.06)
  bushesGroup.add(berryBushPivot)

  const bush1Geo = createSmoothFoliageSDFGeo(
    [
      [0.0, 0.3, 0.0, 0.42, 0.35, 0.38],
      [-0.38, 0.22, 0.1, 0.3, 0.26, 0.28],
      [0.38, 0.24, 0.06, 0.31, 0.27, 0.29],
      [-0.16, 0.52, 0.06, 0.29, 0.26, 0.27],
      [0.19, 0.48, -0.02, 0.27, 0.24, 0.26],
      [0.02, 0.62, -0.06, 0.24, 0.22, 0.24],
      [-0.26, 0.24, -0.24, 0.27, 0.24, 0.26],
      [0.26, 0.24, -0.22, 0.27, 0.24, 0.26],
      [0.0, 0.22, 0.28, 0.27, 0.23, 0.25],
    ],
    0.11,
    0.02,
    [-0.82, 0.82, -0.05, 0.96, -0.66, 0.66],
    [16, 12, 14],
  )
  const bush1Mesh = new THREE.Mesh(bush1Geo, leafMidMat)
  bush1Mesh.renderOrder = 6
  berryBushPivot.add(bush1Mesh)

  ;[
    { p: [-0.2, 0.64, 0.16], r: [-0.55, -0.45, 0.12], s: 1.02, mat: leafSunlitMat },
    { p: [0.22, 0.6, 0.14], r: [-0.52, 0.55, -0.12], s: 0.98, mat: leafSunlitMat },
    { p: [-0.2, 0.62, -0.18], r: [-0.55, -2.55, 0.12], s: 1.0, mat: leafSunlitMat },
    { p: [0.22, 0.58, -0.18], r: [-0.52, 2.55, -0.12], s: 0.96, mat: leafBrightMat },
    { p: [0.0, 0.76, -0.04], r: [-0.88, 0.2, 0.0], s: 0.95, mat: leafSunlitMat },

    { p: [0.02, 0.34, 0.44], r: [-0.2, 0.05, 0.0], s: 0.94, mat: leafBrightMat },
    { p: [0.46, 0.36, 0.18], r: [-0.24, 1.15, -0.15], s: 0.94, mat: leafBrightMat },
    { p: [0.42, 0.34, -0.22], r: [-0.24, 2.15, -0.15], s: 0.92, mat: leafBrightMat },
    { p: [0.0, 0.34, -0.42], r: [-0.2, 3.1, 0.0], s: 0.94, mat: leafBrightMat },
    { p: [-0.42, 0.34, -0.22], r: [-0.24, -2.15, 0.15], s: 0.92, mat: leafBrightMat },
    { p: [-0.46, 0.36, 0.18], r: [-0.24, -1.15, 0.15], s: 0.94, mat: leafBrightMat },
  ].forEach((tCfg) => {
    const tm = new THREE.Mesh(bushLeafTuftGeo, tCfg.mat)
    tm.position.set(tCfg.p[0], tCfg.p[1], tCfg.p[2])
    tm.rotation.set(tCfg.r[0], tCfg.r[1], tCfg.r[2], 'YXZ')
    tm.scale.setScalar(tCfg.s)
    tm.renderOrder = 7
    berryBushPivot.add(tm)
  })

  const flowerBushPivot = new THREE.Group()
  flowerBushPivot.position.set(0.62, 0, -0.08)
  bushesGroup.add(flowerBushPivot)

  const bush2Geo = createSmoothFoliageSDFGeo(
    [
      [0.0, 0.26, 0.0, 0.36, 0.3, 0.34],
      [-0.3, 0.19, 0.08, 0.26, 0.22, 0.25],
      [0.3, 0.21, 0.06, 0.27, 0.23, 0.25],
      [-0.12, 0.44, 0.04, 0.24, 0.22, 0.23],
      [0.16, 0.42, -0.04, 0.23, 0.21, 0.22],
      [0.0, 0.2, -0.22, 0.25, 0.22, 0.24],
      [0.02, 0.18, 0.24, 0.23, 0.2, 0.22],
    ],
    0.1,
    0.02,
    [-0.68, 0.68, -0.05, 0.78, -0.58, 0.58],
    [15, 11, 13],
  )
  const bush2Mesh = new THREE.Mesh(bush2Geo, leafBrightMat)
  bush2Mesh.renderOrder = 6
  flowerBushPivot.add(bush2Mesh)

  ;[
    { p: [-0.14, 0.56, 0.1], r: [-0.6, -0.45, 0.1], s: 0.9, mat: leafSunlitMat },
    { p: [0.18, 0.52, 0.08], r: [-0.55, 0.6, -0.1], s: 0.88, mat: leafSunlitMat },
    { p: [0.0, 0.54, -0.14], r: [-0.6, 3.1, 0.0], s: 0.88, mat: leafSunlitMat },

    { p: [0.02, 0.28, 0.34], r: [-0.18, 0.0, 0.0], s: 0.84, mat: leafSunlitMat },
    { p: [0.36, 0.3, 0.14], r: [-0.22, 1.1, -0.12], s: 0.85, mat: leafMidMat },
    { p: [0.32, 0.28, -0.18], r: [-0.22, 2.2, -0.12], s: 0.84, mat: leafMidMat },
    { p: [-0.02, 0.28, -0.34], r: [-0.18, 3.14, 0.0], s: 0.84, mat: leafSunlitMat },
    { p: [-0.32, 0.28, -0.18], r: [-0.22, -2.2, 0.12], s: 0.84, mat: leafMidMat },
    { p: [-0.36, 0.28, 0.16], r: [-0.22, -1.1, 0.12], s: 0.85, mat: leafMidMat },
  ].forEach((tCfg) => {
    const tm = new THREE.Mesh(bushLeafTuftGeo, tCfg.mat)
    tm.position.set(tCfg.p[0], tCfg.p[1], tCfg.p[2])
    tm.rotation.set(tCfg.r[0], tCfg.r[1], tCfg.r[2], 'YXZ')
    tm.scale.setScalar(tCfg.s)
    tm.renderOrder = 7
    flowerBushPivot.add(tm)
  })

  const treesGroup = new THREE.Group()

  addContactShadow(treesGroup, 1.58, 1.34, -1.18, 0.12)
  addContactShadow(treesGroup, 1.4, 1.3, 1.28, -0.1)

  function createTaperedCurveGeo(curve, segs, radSegs, rBot, rTop, flareBot) {
    const frames = curve.computeFrenetFrames(segs, false)
    const rings = []
    for (let i = 0; i <= segs; i++) {
      const u = i / segs
      const c = curve.getPointAt(u)
      const N = frames.normals[i]
      const B = frames.binormals[i]
      const rootFlare = flareBot ? Math.pow(Math.max(0, 1.0 - u * 4.0), 2.0) * flareBot : 0.0
      const r = rBot + (rTop - rBot) * u + rootFlare
      const ring = []
      for (let j = 0; j < radSegs; j++) {
        const th = (j / radSegs) * Math.PI * 2
        const cs = Math.cos(th),
          sn = Math.sin(th)
        ring.push([
          c.x + r * (cs * N.x + sn * B.x),
          c.y + r * (cs * N.y + sn * B.y),
          c.z + r * (cs * N.z + sn * B.z),
        ])
      }
      rings.push(ring)
    }
    const pos = []
    const pushTri = (a, b, c) => pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < radSegs; j++) {
        const jn = (j + 1) % radSegs
        pushTri(rings[i][j], rings[i + 1][jn], rings[i + 1][j])
        pushTri(rings[i][j], rings[i][jn], rings[i + 1][jn])
      }
    }
    const p0 = curve.getPointAt(0),
      p1 = curve.getPointAt(1)
    const c0 = [p0.x, p0.y, p0.z],
      c1 = [p1.x, p1.y, p1.z]
    for (let j = 0; j < radSegs; j++) {
      const jn = (j + 1) % radSegs
      pushTri(c0, rings[0][jn], rings[0][j])
      pushTri(c1, rings[segs][j], rings[segs][jn])
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
    geo.computeVertexNormals()
    applySmoothShading(geo)
    return geo
  }

  const oakGroup = new THREE.Group()
  oakGroup.position.set(-1.18, 0, 0.12)
  treesGroup.add(oakGroup)

  const oakTrunkPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.4, 0.0),
    new THREE.Vector2(0.3, 0.24),
    new THREE.Vector2(0.23, 0.92),
    new THREE.Vector2(0.19, 1.75),
    new THREE.Vector2(0.14, 2.22),
    new THREE.Vector2(0.0, 2.22),
  ]
  const oakTrunkGeo = new THREE.LatheGeometry(oakTrunkPts, 16)
  {
    const p = oakTrunkGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const ang = Math.atan2(z, x)
      const rootFactor = Math.pow(Math.max(0, 1.0 - y / 0.55), 2.0)
      const buttress = 1.0 + rootFactor * 0.22 * Math.cos(ang * 4.0 + 0.4)
      p.setXYZ(i, x * buttress, y, z * buttress)
    }
    oakTrunkGeo.computeVertexNormals()
    applySmoothShading(oakTrunkGeo)
  }
  const oakTrunk = new THREE.Mesh(oakTrunkGeo, barkMat)
  oakTrunk.renderOrder = 5
  oakGroup.add(oakTrunk)

  const branchGeo = new THREE.CylinderGeometry(0.058, 0.105, 0.72, 10)
  ;[
    { p: [-0.3, 1.56, 0.06], r: [0.12, 0.0, 0.66] },
    { p: [0.3, 1.64, 0.02], r: [0.08, 0.0, -0.62] },
    { p: [0.04, 1.6, -0.26], r: [-0.6, 0.0, -0.1] },
  ].forEach((bCfg) => {
    const br = new THREE.Mesh(branchGeo, barkMat)
    br.position.set(bCfg.p[0], bCfg.p[1], bCfg.p[2])
    br.rotation.set(bCfg.r[0], bCfg.r[1], bCfg.r[2])
    br.renderOrder = 5
    oakGroup.add(br)
  })

  const oakCanopyPivot = new THREE.Group()
  oakCanopyPivot.position.set(0.0, 1.8, 0.0)
  oakGroup.add(oakCanopyPivot)

  const oakCanopyGeo = createSmoothFoliageSDFGeo(
    [
      [0.0, 0.62, 0.0, 0.9, 0.72, 0.84],
      [-0.92, 0.38, 0.18, 0.64, 0.54, 0.6],
      [0.94, 0.42, 0.12, 0.66, 0.55, 0.62],
      [-0.56, 0.98, 0.22, 0.58, 0.5, 0.54],
      [0.58, 0.96, 0.16, 0.6, 0.52, 0.56],
      [0.02, 1.38, -0.02, 0.64, 0.54, 0.6],
      [-0.44, 1.24, -0.28, 0.52, 0.46, 0.5],
      [0.46, 1.2, -0.24, 0.52, 0.46, 0.5],
      [-0.64, 0.4, -0.52, 0.56, 0.48, 0.54],
      [0.66, 0.38, -0.48, 0.56, 0.48, 0.54],
      [-0.22, 0.36, 0.64, 0.58, 0.48, 0.54],
      [0.34, 0.38, 0.6, 0.56, 0.47, 0.52],
    ],
    0.16,
    -0.08,
    [-1.72, 1.72, -0.24, 2.12, -1.48, 1.48],
    [20, 16, 18],
  )
  const oakCanopyMesh = new THREE.Mesh(oakCanopyGeo, leafMidMat)
  oakCanopyMesh.renderOrder = 6
  oakCanopyPivot.add(oakCanopyMesh)

  const oakCrownTopGeo = createSmoothFoliageSDFGeo(
    [
      [0.0, 1.48, 0.0, 0.56, 0.42, 0.52],
      [-0.48, 1.18, 0.24, 0.44, 0.35, 0.42],
      [0.5, 1.16, 0.22, 0.45, 0.36, 0.42],
      [-0.44, 1.22, -0.26, 0.44, 0.35, 0.42],
      [0.46, 1.18, -0.24, 0.44, 0.35, 0.42],
      [0.04, 0.98, 0.5, 0.4, 0.32, 0.38],
      [-0.04, 0.98, -0.48, 0.4, 0.32, 0.38],
    ],
    0.14,
    0.62,
    [-1.12, 1.12, 0.56, 2.02, -1.02, 1.02],
    [15, 10, 15],
  )
  const oakCrownTopMesh = new THREE.Mesh(oakCrownTopGeo, leafBrightMat)
  oakCrownTopMesh.renderOrder = 6
  oakCanopyPivot.add(oakCrownTopMesh)

  ;[
    { p: [0.02, 1.82, 0.02], r: [-0.88, 0.15, 0.0], s: 1.04, mat: leafSunlitMat },
    { p: [-0.72, 1.38, 0.28], r: [-0.62, -0.75, 0.14], s: 0.96, mat: leafSunlitMat },
    { p: [0.76, 1.34, 0.26], r: [-0.6, 0.75, -0.14], s: 0.98, mat: leafSunlitMat },
    { p: [-0.7, 1.38, -0.32], r: [-0.62, -2.35, 0.14], s: 0.96, mat: leafSunlitMat },
    { p: [0.72, 1.34, -0.3], r: [-0.6, 2.35, -0.14], s: 0.96, mat: leafBrightMat },

    { p: [0.0, 0.94, 0.86], r: [-0.28, 0.0, 0.0], s: 0.95, mat: leafSunlitMat },
    { p: [0.88, 0.64, 0.64], r: [-0.2, 0.85, -0.16], s: 0.94, mat: leafBrightMat },
    { p: [1.24, 0.58, 0.04], r: [-0.2, 1.52, -0.18], s: 1.0, mat: leafSunlitMat },
    { p: [0.88, 0.6, -0.66], r: [-0.2, 2.3, -0.16], s: 0.94, mat: leafBrightMat },
    { p: [0.0, 0.92, -0.84], r: [-0.28, 3.14, 0.0], s: 0.95, mat: leafSunlitMat },
    { p: [-0.88, 0.6, -0.66], r: [-0.2, -2.3, 0.16], s: 0.94, mat: leafBrightMat },
    { p: [-1.22, 0.56, 0.08], r: [-0.2, -1.52, 0.18], s: 0.98, mat: leafBrightMat },
    { p: [-0.88, 0.64, 0.64], r: [-0.2, -0.85, 0.16], s: 0.94, mat: leafBrightMat },

    { p: [-0.52, 0.24, 0.72], r: [0.1, -0.45, 0.08], s: 0.88, mat: leafBrightMat },
    { p: [0.56, 0.26, 0.68], r: [0.1, 0.48, -0.08], s: 0.9, mat: leafBrightMat },
    { p: [-0.5, 0.24, -0.7], r: [0.1, -2.65, 0.08], s: 0.88, mat: leafBrightMat },
    { p: [0.52, 0.26, -0.68], r: [0.1, 2.65, -0.08], s: 0.88, mat: leafBrightMat },
  ].forEach((tCfg) => {
    const tm = new THREE.Mesh(oakLeafTuftGeo, tCfg.mat)
    tm.position.set(tCfg.p[0], tCfg.p[1], tCfg.p[2])
    tm.rotation.set(tCfg.r[0], tCfg.r[1], tCfg.r[2], 'YXZ')
    tm.scale.setScalar(tCfg.s)
    tm.renderOrder = 7
    oakCanopyPivot.add(tm)
  })

  const pineGroup = new THREE.Group()
  pineGroup.position.set(1.28, 0, -0.1)
  treesGroup.add(pineGroup)

  const pineTrunkPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.21, 0.2),
    new THREE.Vector2(0.16, 1.1),
    new THREE.Vector2(0.0, 1.1),
  ]
  const pineTrunkGeo = new THREE.LatheGeometry(pineTrunkPts, 14)
  applySmoothShading(pineTrunkGeo)
  const pineTrunk = new THREE.Mesh(pineTrunkGeo, barkMat)
  pineTrunk.renderOrder = 5
  pineGroup.add(pineTrunk)

  function createCasualPineTierGeo(rad, h) {
    const pts = [
      new THREE.Vector2(0.0, 0.04),
      new THREE.Vector2(rad * 0.72, 0.0),
      new THREE.Vector2(rad * 0.98, 0.06),
      new THREE.Vector2(rad, 0.14),
      new THREE.Vector2(rad * 0.82, h * 0.36),
      new THREE.Vector2(rad * 0.46, h * 0.72),
      new THREE.Vector2(rad * 0.14, h * 0.94),
      new THREE.Vector2(0.0, h),
    ]
    const g = new THREE.LatheGeometry(pts, 18)
    applySmoothShading(g)
    return g
  }

  const pineTierPivots = []
  ;[
    { y: 0.72, rad: 1.08, h: 1.12, mat: pineGreenMat },
    { y: 1.44, rad: 0.88, h: 1.04, mat: pineGreenMat },
    { y: 2.12, rad: 0.66, h: 0.94, mat: leafMidMat },
    { y: 2.74, rad: 0.42, h: 0.76, mat: leafMidMat },
  ].forEach((tCfg) => {
    const piv = new THREE.Group()
    piv.position.y = tCfg.y
    pineGroup.add(piv)
    const tg = createCasualPineTierGeo(tCfg.rad, tCfg.h)
    const tm = new THREE.Mesh(tg, tCfg.mat)
    tm.renderOrder = 6
    piv.add(tm)

    pineTierPivots.push({ pivot: piv, baseTilt: 0.0 })
  })

  const palmGroup = new THREE.Group()

  addContactShadow(palmGroup, 0.88, 0.8)

  const palmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(-0.22, 0.96, 0.02),
    new THREE.Vector3(-0.16, 1.98, 0.01),
    new THREE.Vector3(0.14, 2.98, 0.0),
  ])

  const palmTrunkGeo = createTaperedCurveGeo(palmCurve, 22, 12, 0.25, 0.125, 0.13)
  {
    const p = palmTrunkGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const u = Math.max(0, Math.min(1, y / 2.98))
      const c = palmCurve.getPointAt(u)
      const ringWave = 0.955 + 0.045 * Math.sin(u * Math.PI * 16.0)
      p.setXYZ(i, c.x + (x - c.x) * ringWave, y, c.z + (z - c.z) * ringWave)
    }
    palmTrunkGeo.computeVertexNormals()
    applySmoothShading(palmTrunkGeo)
  }
  const palmTrunk = new THREE.Mesh(palmTrunkGeo, palmBarkMat)
  palmTrunk.renderOrder = 5
  palmGroup.add(palmTrunk)

  const palmCrownPivot = new THREE.Group()
  palmCrownPivot.position.set(0.14, 2.96, 0.0)
  palmGroup.add(palmCrownPivot)

  const cocoMat = surface({
    color: 0x7d4b2b,
  })
  const cocoGeo = new THREE.SphereGeometry(0.145, 12, 10)
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.4
    const coco = new THREE.Mesh(cocoGeo, cocoMat)
    coco.position.set(Math.sin(a) * 0.145, -0.09, Math.cos(a) * 0.145)
    coco.renderOrder = 6
    palmCrownPivot.add(coco)
  }

  function createChunkyNotchedPalmFrondGeo(variant) {
    const len = 1.68
    const maxHalfW = 0.34
    const archY = (s) => Math.sin(s * Math.PI * 0.68) * 0.4 - Math.pow(s, 1.95) * 0.98
    const archZ = (s) => s * len * (1.0 - 0.12 * s * s)
    const baseEnv = (s) => {
      if (s <= 0.001) return 0.14
      if (s >= 0.999) return 0.02
      return Math.max(0.03, Math.sin(Math.pow(s, 0.58) * Math.PI) * 1.08)
    }

    const leftNotches = variant === 0 ? [0.32, 0.64] : [0.38, 0.7]
    const rightNotches = variant === 0 ? [0.46, 0.76] : [0.28, 0.58]

    const sSet = new Set([0.0, 0.08, 0.18, 0.26, 0.4, 0.54, 0.68, 0.84, 0.93, 1.0])
    for (const sn of leftNotches.concat(rightNotches)) {
      sSet.add(+(sn - 0.03).toFixed(4))
      sSet.add(+sn.toFixed(4))
      sSet.add(+(sn + 0.022).toFixed(4))
    }
    const stations = Array.from(sSet).sort((a, b) => a - b)

    const topRings = []
    const botRings = []
    for (let i = 0; i < stations.length; i++) {
      const s = stations[i]
      const env = baseEnv(s)
      let wL = maxHalfW * env
      let wR = maxHalfW * env

      for (const sn of leftNotches) {
        if (Math.abs(s - sn) < 0.003) wL *= 0.4
      }
      for (const sn of rightNotches) {
        if (Math.abs(s - sn) < 0.003) wR *= 0.4
      }

      const cy = archY(s)
      const cz = archZ(s)

      const ridgeLift = 0.085 * env
      const edgeDrop = 0.045 * env

      const halfT = 0.028 * (1.0 - s * 0.55) + 0.007

      const zEdgeL = cz + 0.022 * env
      const zEdgeR = cz + 0.022 * env

      topRings.push([
        [-wL, cy - edgeDrop + halfT, zEdgeL],
        [0, cy + ridgeLift + halfT, cz],
        [wR, cy - edgeDrop + halfT, zEdgeR],
      ])
      botRings.push([
        [-wL, cy - edgeDrop - halfT, zEdgeL],
        [0, cy + ridgeLift - halfT * 0.9, cz],
        [wR, cy - edgeDrop - halfT, zEdgeR],
      ])
    }

    const pos = []
    const pushTri = (a, b, c) => pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    const pushQuad = (a, b, c, d) => {
      pushTri(a, b, c)
      pushTri(a, c, d)
    }

    for (let i = 0; i < stations.length - 1; i++) {
      const t0 = topRings[i],
        t1 = topRings[i + 1]
      const b0 = botRings[i],
        b1 = botRings[i + 1]

      pushQuad(t0[0], t1[0], t1[1], t0[1])
      pushQuad(t0[1], t1[1], t1[2], t0[2])

      pushQuad(b0[1], b1[1], b1[0], b0[0])
      pushQuad(b0[2], b1[2], b1[1], b0[1])

      pushQuad(b0[0], b1[0], t1[0], t0[0])
      pushQuad(t0[2], t1[2], b1[2], b0[2])
    }

    const tS = topRings[0],
      bS = botRings[0]
    pushQuad(bS[0], tS[0], tS[1], bS[1])
    pushQuad(bS[1], tS[1], tS[2], bS[2])
    const last = stations.length - 1
    const tE = topRings[last],
      bE = botRings[last]
    pushQuad(tE[0], bE[0], bE[1], tE[1])
    pushQuad(tE[1], bE[1], bE[2], tE[2])

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))

    geo.computeVertexNormals()
    return geo
  }

  const palmFrondGeoA = createChunkyNotchedPalmFrondGeo(0)
  const palmFrondGeoB = createChunkyNotchedPalmFrondGeo(1)
  const palmFrondPivots = []

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.2
    const fp = new THREE.Group()
    fp.rotation.y = ang
    fp.rotation.x = 0.06
    palmCrownPivot.add(fp)

    const useA = i % 2 === 0
    const frond = new THREE.Mesh(useA ? palmFrondGeoA : palmFrondGeoB, useA ? leafBrightMat : leafMidMat)
    frond.scale.setScalar(1.02)
    frond.renderOrder = 7
    fp.add(frond)

    palmFrondPivots.push({ pivot: fp, baseX: fp.rotation.x, phase: i * 1.05 })
  }

  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.72
    const fp = new THREE.Group()
    fp.position.y = 0.06
    fp.rotation.y = ang
    fp.rotation.x = -0.32
    palmCrownPivot.add(fp)

    const useA = i % 2 === 1
    const frond = new THREE.Mesh(
      useA ? palmFrondGeoA : palmFrondGeoB,
      i % 2 === 0 ? leafSunlitMat : leafBrightMat,
    )
    frond.scale.setScalar(0.76)
    frond.renderOrder = 7
    fp.add(frond)

    palmFrondPivots.push({ pivot: fp, baseX: fp.rotation.x, phase: i * 1.25 + 0.5 })
  }

  const fridgeGroup = new THREE.Group()

  addContactShadow(fridgeGroup, 1.02, 0.86)

  const fridgeBodyMat = surface({
    color: 0xaab4c0,
  })
  const fridgeDoorMat = surface({
    color: 0xc0c9d4,
  })
  const fridgeDarkMat = surface({
    color: 0x3b434f,
  })
  const fridgeRecessMat = surface({
    color: 0x262c35,
  })
  const fridgeChromeMat = surface({
    color: 0xdde4ec,
  })

  function createBeveledPanelGeo(w, h, d, r, bevel, holeRect) {
    const bw = Math.max(0.01, w - bevel * 2)
    const bh = Math.max(0.01, h - bevel * 2)
    const hw = bw * 0.5,
      hh = bh * 0.5
    const cr = Math.min(r, hw * 0.45, hh * 0.45)
    const shape = new THREE.Shape()
    shape.moveTo(-hw + cr, -hh)
    shape.lineTo(hw - cr, -hh)
    shape.quadraticCurveTo(hw, -hh, hw, -hh + cr)
    shape.lineTo(hw, hh - cr)
    shape.quadraticCurveTo(hw, hh, hw - cr, hh)
    shape.lineTo(-hw + cr, hh)
    shape.quadraticCurveTo(-hw, hh, -hw, hh - cr)
    shape.lineTo(-hw, -hh + cr)
    shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh)

    if (holeRect) {
      const { x: hx, y: hy, w: hW, h: hH, r: hR } = holeRect
      const hhw = hW * 0.5,
        hhh = hH * 0.5
      const hr = Math.min(hR || 0.02, hhw * 0.4, hhh * 0.4)
      const hole = new THREE.Path()
      hole.moveTo(hx - hhw + hr, hy - hhh)
      hole.lineTo(hx + hhw - hr, hy - hhh)
      hole.quadraticCurveTo(hx + hhw, hy - hhh, hx + hhw, hy - hhh + hr)
      hole.lineTo(hx + hhw, hy + hhh - hr)
      hole.quadraticCurveTo(hx + hhw, hy + hhh, hx + hhw - hr, hy + hhh)
      hole.lineTo(hx - hhw + hr, hy + hhh)
      hole.quadraticCurveTo(hx - hhw, hy + hhh, hx - hhw, hy + hhh - hr)
      hole.lineTo(hx - hhw, hy - hhh + hr)
      hole.quadraticCurveTo(hx - hhw, hy - hhh, hx - hhw + hr, hy - hhh)
      shape.holes.push(hole)
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, d - bevel * 2),
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 6,
    })
    geo.center()
    applySmoothShading(geo)
    return geo
  }

  function createCapsuleGeo(radius, straightLen, radSegs) {
    const half = straightLen * 0.5
    const pts = []
    const capSteps = 6
    for (let i = 0; i <= capSteps; i++) {
      const a = -Math.PI / 2 + (i / capSteps) * (Math.PI / 2)
      pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * radius), -half + Math.sin(a) * radius))
    }
    for (let i = 0; i <= capSteps; i++) {
      const a = (i / capSteps) * (Math.PI / 2)
      pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * radius), half + Math.sin(a) * radius))
    }
    const geo = new THREE.LatheGeometry(pts, radSegs || 12)
    applySmoothShading(geo)
    return geo
  }

  const footGeo = new THREE.CylinderGeometry(0.075, 0.088, 0.065, 10)
  ;[
    [-0.5, -0.34],
    [0.5, -0.34],
    [-0.5, 0.32],
    [0.5, 0.32],
  ].forEach(([fx, fz]) => {
    const ft = new THREE.Mesh(footGeo, fridgeDarkMat)
    ft.position.set(fx, 0.032, fz)
    ft.renderOrder = 5
    fridgeGroup.add(ft)
  })

  const fridgeMainGeo = createBeveledPanelGeo(1.26, 2.22, 0.8, 0.06, 0.024)
  const fridgeMain = new THREE.Mesh(fridgeMainGeo, fridgeBodyMat)
  fridgeMain.position.set(0, 1.16, -0.05)
  fridgeMain.renderOrder = 5
  fridgeGroup.add(fridgeMain)

  const rearVentGeo = new THREE.BoxGeometry(0.86, 0.42, 0.025)
  const rearVent = new THREE.Mesh(rearVentGeo, fridgeDarkMat)
  rearVent.position.set(0, 0.4, -0.455)
  rearVent.renderOrder = 6
  fridgeGroup.add(rearVent)

  const gasketGeo = new THREE.BoxGeometry(1.2, 2.12, 0.045)
  const gasketMesh = new THREE.Mesh(gasketGeo, fridgeDarkMat)
  gasketMesh.position.set(0, 1.16, 0.355)
  gasketMesh.renderOrder = 5
  fridgeGroup.add(gasketMesh)

  const doorCenterZ = 0.445
  const doorDepth = 0.14
  const doorFrontZ = doorCenterZ + doorDepth * 0.5

  const leftDoorGeo = createBeveledPanelGeo(0.56, 2.16, doorDepth, 0.045, 0.02, {
    x: -0.035,
    y: 0.08,
    w: 0.255,
    h: 0.41,
    r: 0.026,
  })
  const leftDoor = new THREE.Mesh(leftDoorGeo, fridgeDoorMat)
  leftDoor.position.set(-0.335, 1.16, doorCenterZ)
  leftDoor.renderOrder = 6
  fridgeGroup.add(leftDoor)

  const rightDoorGeo = createBeveledPanelGeo(0.64, 2.16, doorDepth, 0.045, 0.02)
  const rightDoor = new THREE.Mesh(rightDoorGeo, fridgeDoorMat)
  rightDoor.position.set(0.295, 1.16, doorCenterZ)
  rightDoor.renderOrder = 6
  fridgeGroup.add(rightDoor)

  const nicheX = -0.37
  const nicheY = 1.24

  const nicheBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.43, 0.024), fridgeRecessMat)
  nicheBack.position.set(nicheX, nicheY, doorCenterZ - 0.056)
  nicheBack.renderOrder = 6
  fridgeGroup.add(nicheBack)

  const nicheSideGeo = new THREE.BoxGeometry(0.018, 0.41, 0.115)
  ;[-0.122, 0.122].forEach((ox) => {
    const sw = new THREE.Mesh(nicheSideGeo, fridgeRecessMat)
    sw.position.set(nicheX + ox, nicheY, doorCenterZ - 0.004)
    sw.renderOrder = 6
    fridgeGroup.add(sw)
  })
  const nicheTopBotGeo = new THREE.BoxGeometry(0.26, 0.018, 0.115)
  ;[-0.198, 0.198].forEach((oy) => {
    const tb = new THREE.Mesh(nicheTopBotGeo, fridgeRecessMat)
    tb.position.set(nicheX, nicheY + oy, doorCenterZ - 0.004)
    tb.renderOrder = 6
    fridgeGroup.add(tb)
  })

  const dispPaddle = new THREE.Mesh(
    createBeveledPanelGeo(0.11, 0.17, 0.022, 0.015, 0.004),
    fridgeBodyMat,
  )
  dispPaddle.position.set(nicheX, nicheY - 0.02, doorCenterZ - 0.026)
  dispPaddle.rotation.x = 0.1
  dispPaddle.renderOrder = 7
  fridgeGroup.add(dispPaddle)

  const dispNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.06, 10), fridgeChromeMat)
  dispNozzle.position.set(nicheX, nicheY + 0.16, doorCenterZ + 0.002)
  dispNozzle.renderOrder = 7
  fridgeGroup.add(dispNozzle)

  const dispTray = new THREE.Mesh(
    createBeveledPanelGeo(0.23, 0.024, 0.095, 0.008, 0.004),
    fridgeChromeMat,
  )
  dispTray.position.set(nicheX, nicheY - 0.18, doorCenterZ + 0.005)
  dispTray.renderOrder = 7
  fridgeGroup.add(dispTray)

  const screenBezelGeo = createBeveledPanelGeo(0.28, 0.21, 0.022, 0.024, 0.006)
  const screenBezel = new THREE.Mesh(screenBezelGeo, fridgeDarkMat)
  screenBezel.position.set(nicheX, 1.59, doorFrontZ + 0.006)
  screenBezel.renderOrder = 7
  fridgeGroup.add(screenBezel)

  const fridgeScreenCanvas = document.createElement('canvas')
  fridgeScreenCanvas.width = 256
  fridgeScreenCanvas.height = 192
  const fsCtx = fridgeScreenCanvas.getContext('2d')
  fsCtx.fillStyle = '#131b26'
  fsCtx.fillRect(0, 0, 256, 192)
  fsCtx.fillStyle = 'rgba(72, 232, 255, 0.14)'
  fsCtx.fillRect(14, 14, 228, 36)
  fsCtx.fillStyle = '#6cf2ff'
  fsCtx.font = 'bold 20px Inter, sans-serif'
  fsCtx.textAlign = 'center'
  fsCtx.fillText('COOL • SMART', 128, 39)
  fsCtx.fillStyle = '#8ef8ff'
  fsCtx.font = 'bold 42px monospace'
  fsCtx.fillText('-18°', 74, 106)
  fsCtx.fillStyle = '#7bffb8'
  fsCtx.fillText('+4°', 184, 106)
  fsCtx.fillStyle = 'rgba(130, 230, 255, 0.35)'
  fsCtx.fillRect(126, 68, 4, 48)
  const btnColors = ['#6cf2ff', '#7bffb8', '#ffd86b']
  ;[62, 128, 194].forEach((bx, idx) => {
    fsCtx.fillStyle = 'rgba(255,255,255,0.10)'
    fsCtx.beginPath()
    fsCtx.arc(bx, 154, 18, 0, Math.PI * 2)
    fsCtx.fill()
    fsCtx.fillStyle = btnColors[idx]
    fsCtx.beginPath()
    fsCtx.arc(bx, 154, 8, 0, Math.PI * 2)
    fsCtx.fill()
  })

  const fridgeScreenTex = new THREE.CanvasTexture(fridgeScreenCanvas)
  fridgeScreenTex.colorSpace = THREE.SRGBColorSpace
  const fridgeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.245, 0.175),
    new THREE.MeshBasicMaterial({ map: fridgeScreenTex }),
  )
  fridgeScreen.position.set(nicheX, 1.59, doorFrontZ + 0.019)
  fridgeScreen.renderOrder = 8
  fridgeGroup.add(fridgeScreen)

  const handleCapsuleGeo = createCapsuleGeo(0.025, 1.02, 12)
  const handleStandGeo = new THREE.CylinderGeometry(0.016, 0.018, 0.068, 10)
  handleStandGeo.rotateX(Math.PI / 2)

  ;[-0.115, 0.042].forEach((hx) => {
    const hGroup = new THREE.Group()
    hGroup.position.set(hx, 1.32, doorFrontZ + 0.062)
    fridgeGroup.add(hGroup)

    const bar = new THREE.Mesh(handleCapsuleGeo, fridgeChromeMat)
    bar.renderOrder = 7
    hGroup.add(bar)

    ;[-0.41, 0.41].forEach((cy) => {
      const stand = new THREE.Mesh(handleStandGeo, fridgeDarkMat)
      stand.position.set(0, cy, -0.038)
      stand.renderOrder = 6
      hGroup.add(stand)
    })
  })

  const noteCanvas = document.createElement('canvas')
  noteCanvas.width = 192
  noteCanvas.height = 192
  const nCtx = noteCanvas.getContext('2d')
  nCtx.fillStyle = '#fff08a'
  nCtx.fillRect(0, 0, 192, 192)
  nCtx.fillStyle = '#f5dd62'
  nCtx.fillRect(0, 0, 192, 28)

  nCtx.strokeStyle = '#9e7c20'
  nCtx.lineWidth = 8
  nCtx.strokeRect(4, 4, 184, 184)
  nCtx.strokeStyle = '#5a4a2c'
  nCtx.lineWidth = 6
  nCtx.lineCap = 'round'
  ;[62, 96, 130].forEach((ly, idx) => {
    nCtx.beginPath()
    nCtx.moveTo(30, ly)
    nCtx.lineTo(idx === 2 ? 114 : 154, ly + (idx % 2 === 0 ? -2 : 2))
    nCtx.stroke()
  })
  nCtx.fillStyle = '#5a4a2c'
  nCtx.beginPath()
  nCtx.arc(144, 150, 4, 0, Math.PI * 2)
  nCtx.fill()
  nCtx.beginPath()
  nCtx.arc(160, 150, 4, 0, Math.PI * 2)
  nCtx.fill()
  nCtx.beginPath()
  nCtx.arc(152, 155, 9, 0.15 * Math.PI, 0.85 * Math.PI)
  nCtx.stroke()

  const noteTex = new THREE.CanvasTexture(noteCanvas)
  noteTex.colorSpace = THREE.SRGBColorSpace
  const noteGeo = new THREE.PlaneGeometry(0.24, 0.24, 6, 6)
  {
    const p = noteGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i)
      const u = Math.max(0, (x + 0.12) / 0.24)
      const v = Math.max(0, (0.12 - y) / 0.24)
      p.setZ(i, Math.pow(u * v, 1.8) * 0.032)
    }
    noteGeo.computeVertexNormals()
  }
  const stickyNote = new THREE.Mesh(
    noteGeo,
    new THREE.MeshBasicMaterial({ map: noteTex, side: THREE.DoubleSide }),
  )
  stickyNote.position.set(0.32, 1.56, doorFrontZ + 0.008)
  stickyNote.rotation.z = -0.09
  stickyNote.renderOrder = 7
  fridgeGroup.add(stickyNote)

  const magCoralMat = surface({ color: 0xff6b7a })
  const magYellowMat = surface({ color: 0xffd54f })
  const magSkyMat = surface({ color: 0x5cc8ff })
  const magMintMat = surface({ color: 0x5ce0a8 })
  const magLilacMat = surface({ color: 0xb78cff })

  function addFlatBackedMagnet(shapeOrRadius, x, y, rotZ, mat, borderHex, sc) {
    const g = new THREE.Group()
    g.position.set(x, y, doorFrontZ + 0.005)
    g.rotation.z = rotZ || 0
    g.scale.setScalar(sc || 1.0)
    fridgeGroup.add(g)

    let frontGeo, backGeo
    if (typeof shapeOrRadius === 'number') {
      frontGeo = new THREE.CylinderGeometry(shapeOrRadius, shapeOrRadius * 1.04, 0.022, 16)
      frontGeo.rotateX(Math.PI / 2)
      frontGeo.translate(0, 0, 0.015)
      backGeo = new THREE.CylinderGeometry(shapeOrRadius + 0.009, shapeOrRadius + 0.009, 0.014, 16)
      backGeo.rotateX(Math.PI / 2)
      backGeo.translate(0, 0, 0.007)
    } else {
      frontGeo = new THREE.ExtrudeGeometry(shapeOrRadius, {
        depth: 0.018,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.003,
        bevelSegments: 1,
        curveSegments: 8,
      })
      frontGeo.translate(0, 0, 0.008)
      backGeo = new THREE.ExtrudeGeometry(shapeOrRadius, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.002,
        bevelSize: 0.009,
        bevelSegments: 1,
        curveSegments: 8,
      })
      backGeo.translate(0, 0, 0.002)
    }
    const backMat = new THREE.MeshBasicMaterial({ color: borderHex || 0x382a33 })
    const backMesh = new THREE.Mesh(backGeo, backMat)
    backMesh.renderOrder = 8
    g.add(backMesh)

    const frontMesh = new THREE.Mesh(frontGeo, mat)
    frontMesh.renderOrder = 9
    g.add(frontMesh)
  }

  addFlatBackedMagnet(0.032, 0.33, 1.665, 0, magCoralMat, 0x7d1e30, 1.05)
  addFlatBackedMagnet(0.032, 0.46, 1.32, 0, magSkyMat, 0x1f5378, 0.95)
  addFlatBackedMagnet(0.032, 0.22, 1.24, 0, magMintMat, 0x1c6348, 0.88)
  addFlatBackedMagnet(0.032, -0.24, 1.88, 0, magLilacMat, 0x4b317d, 0.92)

  const starShape = new THREE.Shape()
  for (let k = 0; k < 10; k++) {
    const ang = (k / 10) * Math.PI * 2 - Math.PI / 2
    const rad = k % 2 === 0 ? 0.056 : 0.026
    const sx = Math.cos(ang) * rad,
      sy = Math.sin(ang) * rad
    if (k === 0) starShape.moveTo(sx, sy)
    else starShape.lineTo(sx, sy)
  }
  starShape.closePath()
  addFlatBackedMagnet(starShape, 0.44, 1.84, 0.22, magYellowMat, 0x855a10, 1.0)

  const heartShape = new THREE.Shape()
  heartShape.moveTo(0, -0.042)
  heartShape.bezierCurveTo(0.055, -0.005, 0.055, 0.048, 0.024, 0.048)
  heartShape.bezierCurveTo(0.006, 0.048, 0.0, 0.032, 0.0, 0.024)
  heartShape.bezierCurveTo(0.0, 0.032, -0.006, 0.048, -0.024, 0.048)
  heartShape.bezierCurveTo(-0.055, 0.048, -0.055, -0.005, 0.0, -0.042)
  addFlatBackedMagnet(heartShape, 0.23, 1.82, -0.16, magCoralMat, 0x7d1e30, 1.0)

  const barCounterGroup = new THREE.Group()

  addContactShadow(barCounterGroup, 1.91, 1.13, 0, 0.12)

  const METAL_OUTLINE = 0x22262e

  function normalizeBoxPlanarUVs(geo, w, h, d) {
    geo.computeVertexNormals()
    const pos = geo.attributes.position
    const nrm = geo.attributes.normal
    const uv = new Float32Array(pos.count * 2)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const ax = Math.abs(nrm.getX(i)),
        ay = Math.abs(nrm.getY(i)),
        az = Math.abs(nrm.getZ(i))
      let u, v
      if (ay >= ax && ay >= az) {
        u = (x + w * 0.5) / w
        v = (z + d * 0.5) / d
      } else if (az >= ax) {
        u = (x + w * 0.5) / w
        v = (y + h * 0.5) / h
      } else {
        u = (z + d * 0.5) / d
        v = (y + h * 0.5) / h
      }
      uv[i * 2] = Math.max(0.002, Math.min(0.998, u))
      uv[i * 2 + 1] = Math.max(0.002, Math.min(0.998, v))
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  }

  function addStraightLeg(parent, pTop, pBot, rTop, rBot, mat, outHex, outWidth, rOrder) {
    const dir = new THREE.Vector3().subVectors(pTop, pBot)
    const len = dir.length()
    const legGeo = new THREE.CylinderGeometry(rTop, rBot, len, 10)
    const leg = new THREE.Mesh(legGeo, mat)
    leg.position.copy(pTop).add(pBot).multiplyScalar(0.5)
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    leg.renderOrder = rOrder || 6
    parent.add(leg)
  }

  const marbleCanvas = document.createElement('canvas')
  marbleCanvas.width = 1024
  marbleCanvas.height = 384
  const mCtx = marbleCanvas.getContext('2d')
  mCtx.fillStyle = '#f8f9fb'
  mCtx.fillRect(0, 0, 1024, 384)
  ;[
    [130, 110, 110, 0.2],
    [340, 240, 130, 0.18],
    [560, 140, 125, 0.2],
    [780, 260, 135, 0.18],
    [930, 120, 105, 0.19],
    [230, 310, 100, 0.16],
  ].forEach(([gx, gy, gr, alpha]) => {
    const grad = mCtx.createRadialGradient(gx, gy, 10, gx, gy, gr)
    grad.addColorStop(0, `rgba(196, 204, 216, ${alpha})`)
    grad.addColorStop(1, 'rgba(248, 249, 251, 0)')
    mCtx.fillStyle = grad
    mCtx.fillRect(0, 0, 1024, 384)
  })
  function drawMarbleVein(pts, width, rgba) {
    mCtx.strokeStyle = rgba
    mCtx.lineWidth = width
    mCtx.lineCap = 'round'
    mCtx.lineJoin = 'round'
    mCtx.beginPath()
    mCtx.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) * 0.5
      const yc = (pts[i][1] + pts[i + 1][1]) * 0.5
      mCtx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc)
    }
    const last = pts[pts.length - 1]
    mCtx.lineTo(last[0], last[1])
    mCtx.stroke()
  }

  let mSeed = 4217
  const mRand = () => {
    mSeed = (mSeed * 16807) % 2147483647
    return (mSeed - 1) / 2147483646
  }
  function drawOrganicFracture(startX, startY, endX, endY, jitter, steps, baseW, alpha) {
    const pts = []
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const env = Math.sin(t * Math.PI)
      const px = startX + (endX - startX) * t + (mRand() - 0.5) * jitter * env
      const py = startY + (endY - startY) * t + (mRand() - 0.5) * jitter * env
      pts.push([px, py])
    }

    drawMarbleVein(pts, baseW * 4.2, `rgba(185, 193, 206, ${(alpha * 0.38).toFixed(2)})`)
    drawMarbleVein(pts, baseW * 1.8, `rgba(155, 164, 180, ${(alpha * 0.58).toFixed(2)})`)
    drawMarbleVein(pts, baseW * 0.7, `rgba(124, 134, 150, ${alpha.toFixed(2)})`)
    return pts
  }

  const vMain = drawOrganicFracture(65, -10, 560, 395, 78, 12, 2.5, 0.46)

  drawOrganicFracture(vMain[4][0], vMain[4][1], 420, 45, 52, 7, 1.4, 0.34)
  drawOrganicFracture(vMain[7][0], vMain[7][1], 220, 370, 46, 6, 1.2, 0.3)

  const vRight = drawOrganicFracture(640, 390, 995, 65, 85, 10, 2.0, 0.4)
  drawOrganicFracture(vRight[5][0], vRight[5][1], 1030, 295, 42, 6, 1.3, 0.32)

  drawOrganicFracture(15, 270, 175, 185, 28, 5, 1.0, 0.25)
  drawOrganicFracture(480, 15, 695, 145, 36, 6, 1.1, 0.28)

  const marbleTex = new THREE.CanvasTexture(marbleCanvas)
  marbleTex.colorSpace = THREE.SRGBColorSpace
  marbleTex.wrapS = marbleTex.wrapT = THREE.ClampToEdgeWrapping
  marbleTex.anisotropy = 4

  const whiteMarbleMat = surface({
    color: 0xffffff,
    map: marbleTex,
  })

  const woodPlankLightMat = surface({
    color: 0xc98a52,
  })
  const woodPlankWarmMat = surface({
    color: 0xb87842,
  })
  const woodDarkTrimMat = surface({
    color: 0x754726,
  })
  const stoolMetalMat = surface({
    color: 0x353b45,
  })
  const cushionCreamMat = surface({
    color: 0xf2e4cf,
  })

  const barKickGeo = createBeveledPanelGeo(2.38, 0.11, 0.64, 0.02, 0.01)
  const barKick = new THREE.Mesh(barKickGeo, woodDarkTrimMat)
  barKick.position.set(0, 0.055, -0.1)
  barKick.renderOrder = 5
  barCounterGroup.add(barKick)

  const barCoreGeo = new THREE.BoxGeometry(2.4, 0.92, 0.66)
  const barCore = new THREE.Mesh(barCoreGeo, woodDarkTrimMat)
  barCore.position.set(0, 0.56, -0.1)
  barCore.renderOrder = 5
  barCounterGroup.add(barCore)

  const frontPlankCount = 13
  const frontPlankW = 2.44 / frontPlankCount
  const frontPlankGeo = createBeveledPanelGeo(frontPlankW - 0.012, 0.92, 0.052, 0.012, 0.014)
  for (let i = 0; i < frontPlankCount; i++) {
    const px = -1.22 + (i + 0.5) * frontPlankW
    const pm = new THREE.Mesh(frontPlankGeo, i % 2 === 0 ? woodPlankLightMat : woodPlankWarmMat)
    pm.position.set(px, 0.56, 0.245)
    pm.renderOrder = 6
    barCounterGroup.add(pm)
  }

  const sidePlankCount = 4
  const sidePlankW = 0.68 / sidePlankCount
  const sidePlankGeo = createBeveledPanelGeo(sidePlankW - 0.012, 0.92, 0.052, 0.012, 0.014)
  sidePlankGeo.rotateY(Math.PI / 2)
  ;[-1.22, 1.22].forEach((sx) => {
    for (let i = 0; i < sidePlankCount; i++) {
      const pz = -0.44 + (i + 0.5) * sidePlankW
      const pm = new THREE.Mesh(sidePlankGeo, i % 2 === 0 ? woodPlankWarmMat : woodPlankLightMat)
      pm.position.set(sx, 0.56, pz)
      pm.renderOrder = 6
      barCounterGroup.add(pm)
    }
  })

  const backDoorGeo = createBeveledPanelGeo(0.72, 0.78, 0.04, 0.02, 0.012)
  const smallPullGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8)
  ;[-0.78, 0.0, 0.78].forEach((bx) => {
    const bd = new THREE.Mesh(backDoorGeo, woodPlankLightMat)
    bd.position.set(bx, 0.56, -0.445)
    bd.renderOrder = 6
    barCounterGroup.add(bd)

    const pull = new THREE.Mesh(smallPullGeo, fridgeChromeMat)
    pull.position.set(bx + 0.24, 0.66, -0.48)
    pull.renderOrder = 7
    barCounterGroup.add(pull)
  })

  const marbleTopGeo = createBeveledPanelGeo(2.68, 0.13, 0.98, 0.04, 0.022)
  normalizeBoxPlanarUVs(marbleTopGeo, 2.68, 0.13, 0.98)
  const marbleTop = new THREE.Mesh(marbleTopGeo, whiteMarbleMat)
  marbleTop.position.set(0, 1.075, 0.02)
  marbleTop.renderOrder = 7
  barCounterGroup.add(marbleTop)

  function createBarStool() {
    const sg = new THREE.Group()
    const topR = 0.14
    const botR = 0.22
    const topY = 0.73

    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI / 4
      const cs = Math.cos(ang),
        sn = Math.sin(ang)
      addStraightLeg(
        sg,
        new THREE.Vector3(cs * topR, topY, sn * topR),
        new THREE.Vector3(cs * botR, 0.0, sn * botR),
        0.02,
        0.016,
        stoolMetalMat,
        METAL_OUTLINE,
        0.011,
        6,
      )
    }

    const ringY = 0.26
    const ringR = botR + (topR - botR) * (ringY / topY)
    const footRingGeo = new THREE.TorusGeometry(ringR, 0.014, 8, 24)
    footRingGeo.rotateX(Math.PI / 2)
    const footRing = new THREE.Mesh(footRingGeo, stoolMetalMat)
    footRing.position.y = ringY
    footRing.renderOrder = 6
    sg.add(footRing)

    const seatBaseGeo = new THREE.CylinderGeometry(0.22, 0.2, 0.045, 18)
    const seatBase = new THREE.Mesh(seatBaseGeo, woodPlankLightMat)
    seatBase.position.y = 0.74
    seatBase.renderOrder = 6
    sg.add(seatBase)

    const cushGeo = new THREE.CylinderGeometry(0.215, 0.225, 0.068, 18)
    const cush = new THREE.Mesh(cushGeo, cushionCreamMat)
    cush.position.y = 0.79
    cush.renderOrder = 7
    sg.add(cush)

    const backGeo = createBeveledPanelGeo(0.36, 0.17, 0.048, 0.045, 0.014)
    const backRest = new THREE.Mesh(backGeo, woodPlankWarmMat)
    backRest.position.set(0, 0.94, 0.185)
    backRest.rotation.x = 0.14
    backRest.renderOrder = 7
    sg.add(backRest)

    ;[-0.11, 0.11].forEach((sx) => {
      addStraightLeg(
        sg,
        new THREE.Vector3(sx, 0.93, 0.185),
        new THREE.Vector3(sx, 0.74, 0.155),
        0.013,
        0.013,
        stoolMetalMat,
        METAL_OUTLINE,
        0.01,
        6,
      )
    })

    return sg
  }

  const stool1 = createBarStool()
  stool1.position.set(-0.62, 0, 0.62)
  stool1.rotation.y = 0.16
  barCounterGroup.add(stool1)

  const stool2 = createBarStool()
  stool2.position.set(0.62, 0, 0.64)
  stool2.rotation.y = -0.22
  barCounterGroup.add(stool2)

  const diningTableGroup = new THREE.Group()

  addContactShadow(diningTableGroup, 1.74, 1.49)

  const diningTopWoodMat = picnicWoodMats[0]
  const diningWarmWoodMat = picnicWoodMats[1]
  const diningLightWoodMat = picnicWoodMats[2]

  const tableTopGeo = createBeveledPanelGeo(2.08, 0.095, 1.24, 0.06, 0.022)
  normalizeBoxPlanarUVs(tableTopGeo, 2.08, 0.095, 1.24)
  const tableTop = new THREE.Mesh(tableTopGeo, diningTopWoodMat)
  tableTop.position.set(0, 0.88, 0)
  tableTop.renderOrder = 7
  diningTableGroup.add(tableTop)

  const apronGeo = createBeveledPanelGeo(1.8, 0.11, 0.98, 0.02, 0.01)
  normalizeBoxPlanarUVs(apronGeo, 1.8, 0.11, 0.98)
  const apron = new THREE.Mesh(apronGeo, diningWarmWoodMat)
  apron.position.set(0, 0.785, 0)
  apron.renderOrder = 6
  diningTableGroup.add(apron)

  ;[
    [-0.82, -0.43, -0.87, -0.47],
    [0.82, -0.43, 0.87, -0.47],
    [-0.82, 0.43, -0.87, 0.47],
    [0.82, 0.43, 0.87, 0.47],
  ].forEach(([tx, tz, bx, bz]) => {
    addStraightLeg(
      diningTableGroup,
      new THREE.Vector3(tx, 0.84, tz),
      new THREE.Vector3(bx, 0.0, bz),
      0.054,
      0.038,
      diningWarmWoodMat,
      PICNIC_OUTLINE,
      0.015,
      6,
    )
  })

  function createKitchenChair() {
    const cg = new THREE.Group()
    ;[
      [-0.175, -0.165, -0.2, -0.19],
      [0.175, -0.165, 0.2, -0.19],
      [-0.175, 0.165, -0.2, 0.19],
      [0.175, 0.165, 0.2, 0.19],
    ].forEach(([tx, tz, bx, bz]) => {
      addStraightLeg(
        cg,
        new THREE.Vector3(tx, 0.48, tz),
        new THREE.Vector3(bx, 0.0, bz),
        0.025,
        0.019,
        diningWarmWoodMat,
        PICNIC_OUTLINE,
        0.013,
        6,
      )
    })

    const seatGeo = createBeveledPanelGeo(0.46, 0.052, 0.44, 0.045, 0.014)
    normalizeBoxPlanarUVs(seatGeo, 0.46, 0.052, 0.44)
    const seat = new THREE.Mesh(seatGeo, diningTopWoodMat)
    seat.position.set(0, 0.49, 0)
    seat.renderOrder = 6
    cg.add(seat)

    const padGeo = createBeveledPanelGeo(0.39, 0.042, 0.37, 0.05, 0.014)
    const pad = new THREE.Mesh(padGeo, cushionCreamMat)
    pad.position.set(0, 0.532, -0.01)
    pad.renderOrder = 7
    cg.add(pad)

    ;[-0.185, 0.185].forEach((px) => {
      addStraightLeg(
        cg,
        new THREE.Vector3(px, 1.02, 0.235),
        new THREE.Vector3(px, 0.49, 0.185),
        0.023,
        0.026,
        diningWarmWoodMat,
        PICNIC_OUTLINE,
        0.013,
        6,
      )
    })

    const slatGeo = createBeveledPanelGeo(0.42, 0.105, 0.036, 0.025, 0.01)
    normalizeBoxPlanarUVs(slatGeo, 0.42, 0.105, 0.036)
    ;[0.74, 0.94].forEach((sy, idx) => {
      const slat = new THREE.Mesh(slatGeo, idx === 1 ? diningLightWoodMat : diningTopWoodMat)
      slat.position.set(0, sy, 0.185 + ((sy - 0.49) / 0.53) * 0.05)
      slat.rotation.x = 0.094
      slat.renderOrder = 7
      cg.add(slat)
    })

    return cg
  }

  ;[
    { x: -0.52, z: -0.76, ry: Math.PI - 0.1 },
    { x: 0.52, z: -0.78, ry: Math.PI + 0.14 },
    { x: -0.54, z: 0.78, ry: 0.15 },
    { x: 0.5, z: 0.76, ry: -0.12 },
  ].forEach((cCfg) => {
    const ch = createKitchenChair()
    ch.position.set(cCfg.x, 0, cCfg.z)
    ch.rotation.y = cCfg.ry
    diningTableGroup.add(ch)
  })

  const fruitBowlGroup = new THREE.Group()

  addContactShadow(fruitBowlGroup, 0.5, 0.5)

  const fruitBowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.2, 0.03),
    new THREE.Vector2(0.3, 0.08),
    new THREE.Vector2(0.37, 0.15),
    new THREE.Vector2(0.39, 0.22),
    new THREE.Vector2(0.365, 0.228),
    new THREE.Vector2(0.33, 0.155),
    new THREE.Vector2(0.26, 0.085),
    new THREE.Vector2(0.0, 0.06),
  ]
  const fruitBowlGeo = new THREE.LatheGeometry(fruitBowlPts, 24)
  applySmoothShading(fruitBowlGeo)
  const fruitBowlMat = surface({
    color: 0xf4ead8,
  })
  const fruitBowlMesh = new THREE.Mesh(fruitBowlGeo, fruitBowlMat)
  fruitBowlMesh.renderOrder = 6
  fruitBowlGroup.add(fruitBowlMesh)

  const appleRedMat = surface({ color: 0xe84343 })
  const appleGreenMat = surface({ color: 0x7fd446 })
  const orangeFruitMat = surface({ color: 0xff922b })
  const bananaMat = surface({ color: 0xffe047 })
  const grapeMat = surface({ color: 0x8648c4 })
  const pearMat = surface({ color: 0xc9db48 })
  const stemDarkMat = surface({ color: 0x5c3a21 })

  function createStylizedApple(mat, outHex) {
    const g = new THREE.Group()
    const aGeo = new THREE.SphereGeometry(0.095, 16, 12)
    const p = aGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const rHoriz = Math.sqrt(x * x + z * z) / 0.095
      const dimple = Math.exp(-rHoriz * rHoriz * 5.0) * 0.022
      const shoulder = 1.0 + 0.08 * (y / 0.095)
      p.setXYZ(i, x * shoulder, y * 0.94 + (y > 0 ? -dimple : dimple * 0.6), z * shoulder)
    }
    aGeo.computeVertexNormals()
    applySmoothShading(aGeo)
    const mesh = new THREE.Mesh(aGeo, mat)
    mesh.renderOrder = 7
    g.add(mesh)

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.05, 6), stemDarkMat)
    stem.position.set(0, 0.092, 0)
    stem.rotation.z = 0.22
    stem.renderOrder = 8
    g.add(stem)

    const lfGeo = new THREE.SphereGeometry(0.026, 8, 6)
    lfGeo.scale(1.4, 0.35, 0.7)
    const lf = new THREE.Mesh(lfGeo, leafBrightMat)
    lf.position.set(0.025, 0.102, 0.008)
    lf.rotation.set(0.15, 0.2, -0.35)
    lf.renderOrder = 8
    g.add(lf)
    return g
  }

  const redApple = createStylizedApple(appleRedMat, 0x73141b)
  redApple.position.set(-0.11, 0.215, 0.06)
  redApple.rotation.set(0.14, 0.4, 0.18)
  fruitBowlGroup.add(redApple)

  const greenApple = createStylizedApple(appleGreenMat, 0x2d5e14)
  greenApple.position.set(0.0, 0.295, -0.01)
  greenApple.rotation.set(-0.12, -0.5, -0.14)
  fruitBowlGroup.add(greenApple)

  const orangeGeo = new THREE.SphereGeometry(0.092, 16, 12)
  ;[
    { p: [0.12, 0.215, 0.05], r: [0.18, 0.3, -0.22] },
    { p: [-0.02, 0.205, 0.14], r: [0.28, -0.2, 0.1] },
  ].forEach((oCfg) => {
    const og = new THREE.Group()
    og.position.set(oCfg.p[0], oCfg.p[1], oCfg.p[2])
    og.rotation.set(oCfg.r[0], oCfg.r[1], oCfg.r[2])
    const om = new THREE.Mesh(orangeGeo, orangeFruitMat)
    om.renderOrder = 7
    og.add(om)

    const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.011, 6), leafMidMat)
    calyx.position.y = 0.091
    calyx.renderOrder = 8
    og.add(calyx)
    fruitBowlGroup.add(og)
  })

  const pearPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.045, 0.01),
    new THREE.Vector2(0.086, 0.055),
    new THREE.Vector2(0.084, 0.1),
    new THREE.Vector2(0.052, 0.155),
    new THREE.Vector2(0.032, 0.2),
    new THREE.Vector2(0.0, 0.22),
  ]
  const pearGeo = new THREE.LatheGeometry(pearPts, 14)
  applySmoothShading(pearGeo)
  const pearGroup = new THREE.Group()
  pearGroup.position.set(0.11, 0.165, -0.09)
  pearGroup.rotation.set(-0.22, 0.2, -0.18)
  const pearMesh = new THREE.Mesh(pearGeo, pearMat)
  pearMesh.renderOrder = 7
  pearGroup.add(pearMesh)

  const pearStem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.04, 6), stemDarkMat)
  pearStem.position.y = 0.232
  pearStem.rotation.z = 0.16
  pearStem.renderOrder = 8
  pearGroup.add(pearStem)
  fruitBowlGroup.add(pearGroup)

  const bananaGroup = new THREE.Group()
  bananaGroup.position.set(-0.1, 0.245, -0.09)
  bananaGroup.rotation.set(0.14, 0.45, 0.26)
  fruitBowlGroup.add(bananaGroup)

  const banCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.125, -0.015, 0.0),
    new THREE.Vector3(-0.035, 0.08, 0.0),
    new THREE.Vector3(0.07, 0.088, 0.0),
    new THREE.Vector3(0.155, -0.008, 0.0),
  ])
  const banGeo = new THREE.TubeGeometry(banCurve, 14, 0.028, 8, false)
  {
    const p = banGeo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const u = Math.max(0, Math.min(1, (x + 0.125) / 0.28))
      const c = banCurve.getPointAt(u)
      const taper = Math.max(0.28, Math.sin(u * Math.PI) * 1.12)
      p.setXYZ(i, c.x + (x - c.x) * taper, c.y + (y - c.y) * taper, c.z + (z - c.z) * taper)
    }
    banGeo.computeVertexNormals()
    applySmoothShading(banGeo)
  }
  ;[-0.042, 0.0, 0.042].forEach((bz, idx) => {
    const bm = new THREE.Mesh(banGeo, bananaMat)
    bm.position.set(0, idx === 1 ? 0.014 : 0, bz)
    bm.rotation.x = bz * 1.6
    bm.renderOrder = 7
    bananaGroup.add(bm)
  })
  const banStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.038, 8), stemDarkMat)
  banStem.position.set(-0.138, -0.008, 0)
  banStem.rotation.z = 0.7
  banStem.renderOrder = 8
  bananaGroup.add(banStem)

  const grapeGroup = new THREE.Group()
  grapeGroup.position.set(0.13, 0.28, 0.14)
  fruitBowlGroup.add(grapeGroup)
  const grapeGeo = new THREE.SphereGeometry(0.027, 10, 8)
  ;[
    [0.0, 0.02, 0.0],
    [-0.035, 0.015, 0.02],
    [0.035, 0.015, 0.01],
    [0.01, -0.01, 0.035],
    [-0.025, -0.015, 0.045],
    [0.04, -0.015, 0.035],
    [0.015, -0.04, 0.055],
    [-0.01, -0.045, 0.062],
  ].forEach(([gx, gy, gz]) => {
    const gr = new THREE.Mesh(grapeGeo, grapeMat)
    gr.position.set(gx, gy, gz)
    gr.renderOrder = 8
    grapeGroup.add(gr)
  })

  const timerGroup = new THREE.Group()

  addContactShadow(timerGroup, 0.225, 0.23)

  const timerBodyMat = surface({
    color: 0x7fd6bd,
  })
  const timerRedMat = surface({
    color: 0xe84a4a,
  })

  const timerShellPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.132, 0.0),
    new THREE.Vector2(0.15, 0.016),
    new THREE.Vector2(0.155, 0.045),
    new THREE.Vector2(0.15, 0.072),
    new THREE.Vector2(0.136, 0.088),
    new THREE.Vector2(0.0, 0.088),
  ]
  const timerShellGeo = new THREE.LatheGeometry(timerShellPts, 28)
  applySmoothShading(timerShellGeo)
  const timerShell = new THREE.Mesh(timerShellGeo, timerBodyMat)
  timerShell.renderOrder = 6
  timerGroup.add(timerShell)

  const timerBezelGeo = new THREE.TorusGeometry(0.132, 0.011, 10, 28)
  timerBezelGeo.rotateX(Math.PI / 2)
  const timerBezel = new THREE.Mesh(timerBezelGeo, fridgeChromeMat)
  timerBezel.position.y = 0.087
  timerBezel.renderOrder = 7
  timerGroup.add(timerBezel)

  const dialCanvas = document.createElement('canvas')
  dialCanvas.width = 256
  dialCanvas.height = 256
  const dCtx = dialCanvas.getContext('2d')
  dCtx.fillStyle = '#fffdf8'
  dCtx.fillRect(0, 0, 256, 256)

  dCtx.fillStyle = '#ff6363'
  dCtx.beginPath()
  dCtx.moveTo(128, 128)
  dCtx.arc(128, 128, 102, -Math.PI / 2, 0)
  dCtx.closePath()
  dCtx.fill()

  dCtx.fillStyle = '#fffdf8'
  dCtx.beginPath()
  dCtx.arc(128, 128, 62, 0, Math.PI * 2)
  dCtx.fill()

  dCtx.strokeStyle = '#2d3633'
  dCtx.lineCap = 'round'
  for (let k = 0; k < 12; k++) {
    const ang = (k / 12) * Math.PI * 2 - Math.PI / 2
    const isQuarter = k % 3 === 0
    const rIn = isQuarter ? 94 : 102
    const rOut = 114
    dCtx.lineWidth = isQuarter ? 6 : 3.5
    dCtx.beginPath()
    dCtx.moveTo(128 + Math.cos(ang) * rIn, 128 + Math.sin(ang) * rIn)
    dCtx.lineTo(128 + Math.cos(ang) * rOut, 128 + Math.sin(ang) * rOut)
    dCtx.stroke()
  }

  dCtx.fillStyle = '#252e2b'
  dCtx.font = 'bold 26px Inter, sans-serif'
  dCtx.textAlign = 'center'
  dCtx.textBaseline = 'middle'
  ;[
    ['0', 0],
    ['15', 3],
    ['30', 6],
    ['45', 9],
  ].forEach(([label, idx]) => {
    const ang = (idx / 12) * Math.PI * 2 - Math.PI / 2
    dCtx.fillText(label, 128 + Math.cos(ang) * 76, 128 + Math.sin(ang) * 76)
  })

  const dialTex = new THREE.CanvasTexture(dialCanvas)
  dialTex.colorSpace = THREE.SRGBColorSpace
  const dialGeo = new THREE.CircleGeometry(0.126, 28)
  dialGeo.rotateX(-Math.PI / 2)
  const dialMesh = new THREE.Mesh(dialGeo, new THREE.MeshBasicMaterial({ map: dialTex }))
  dialMesh.position.y = 0.091
  dialMesh.renderOrder = 8
  timerGroup.add(dialMesh)

  const timerKnobPivot = new THREE.Group()
  timerKnobPivot.position.y = 0.094
  timerGroup.add(timerKnobPivot)

  const knobHubGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.022, 18)
  const knobHub = new THREE.Mesh(knobHubGeo, fridgeChromeMat)
  knobHub.position.y = 0.011
  knobHub.renderOrder = 9
  timerKnobPivot.add(knobHub)

  const twistBarGeo = createBeveledPanelGeo(0.026, 0.026, 0.125, 0.01, 0.005)
  const twistBar = new THREE.Mesh(twistBarGeo, timerRedMat)
  twistBar.position.set(0, 0.022, -0.014)
  twistBar.renderOrder = 9
  timerKnobPivot.add(twistBar)

  const kitchenSetGroup = new THREE.Group()

  addContactShadow(kitchenSetGroup, 4.24, 1.18)

  const MOD_W = 1.0
  const MOD_D = 1.0
  const MOD_KICK_H = 0.1
  const MOD_BODY_H = 0.86
  const MOD_TOP_H = 0.1
  const kUnitFrontZ = MOD_D * 0.5 - 0.03
  const kUnitTopY = MOD_KICK_H + MOD_BODY_H + MOD_TOP_H

  function normalizeModularMarbleUVs(geo, w, h, d, uOffset) {
    geo.computeVertexNormals()
    const pos = geo.attributes.position
    const nrm = geo.attributes.normal
    const uv = new Float32Array(pos.count * 2)
    const uSpan = 0.375
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const ax = Math.abs(nrm.getX(i)),
        ay = Math.abs(nrm.getY(i)),
        az = Math.abs(nrm.getZ(i))
      let u, v
      if (ay >= ax && ay >= az) {
        u = uOffset + ((x + w * 0.5) / w) * uSpan
        v = (z + d * 0.5) / d
      } else if (az >= ax) {
        u = uOffset + ((x + w * 0.5) / w) * uSpan
        v = (y + h * 0.5) / h
      } else {
        u = uOffset + ((z + d * 0.5) / d) * uSpan
        v = (y + h * 0.5) / h
      }
      uv[i * 2] = Math.max(0.002, Math.min(0.998, u))
      uv[i * 2 + 1] = Math.max(0.002, Math.min(0.998, v))
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  }

  function createModularKitchenBase(uOffset, sinkHoleRect, hollowMode) {
    const ug = new THREE.Group()

    const kickGeo = createBeveledPanelGeo(MOD_W - 0.06, MOD_KICK_H, MOD_D - 0.1, 0.015, 0.008)
    const kick = new THREE.Mesh(kickGeo, woodDarkTrimMat)
    kick.position.set(0, MOD_KICK_H * 0.5, -0.02)
    kick.renderOrder = 5
    ug.add(kick)

    if (hollowMode === 'openFront') {
      const backWallGeo = new THREE.BoxGeometry(MOD_W - 0.06, MOD_BODY_H, 0.05)
      const backWall = new THREE.Mesh(backWallGeo, woodPlankWarmMat)
      backWall.position.set(0, MOD_KICK_H + MOD_BODY_H * 0.5, -MOD_D * 0.5 + 0.045)
      backWall.renderOrder = 5
      ug.add(backWall)

      const cheekGeo = new THREE.BoxGeometry(0.05, MOD_BODY_H, MOD_D - 0.06)
      ;[-MOD_W * 0.5 + 0.045, MOD_W * 0.5 - 0.045].forEach((cx) => {
        const ch = new THREE.Mesh(cheekGeo, woodPlankWarmMat)
        ch.position.set(cx, MOD_KICK_H + MOD_BODY_H * 0.5, 0)
        ch.renderOrder = 5
        ug.add(ch)
      })
    } else {
      const bodyH = hollowMode === 'sink' ? MOD_BODY_H - 0.22 : MOD_BODY_H
      const bodyGeo = createBeveledPanelGeo(MOD_W - 0.08, bodyH, MOD_D - 0.08, 0.018, 0.01)
      const body = new THREE.Mesh(bodyGeo, woodPlankWarmMat)
      body.position.set(0, MOD_KICK_H + bodyH * 0.5, -0.01)
      body.renderOrder = 5
      ug.add(body)

      if (hollowMode === 'sink') {
        const backUpper = new THREE.Mesh(
          new THREE.BoxGeometry(MOD_W - 0.08, 0.24, 0.06),
          woodPlankWarmMat,
        )
        backUpper.position.set(0, MOD_KICK_H + MOD_BODY_H - 0.12, -MOD_D * 0.5 + 0.06)
        backUpper.renderOrder = 5
        ug.add(backUpper)
      }
    }

    const sPlankCount = 5
    const sPlankW = (MOD_D - 0.08) / sPlankCount
    const sPlankGeo = createBeveledPanelGeo(sPlankW - 0.012, MOD_BODY_H - 0.02, 0.032, 0.008, 0.009)
    sPlankGeo.rotateY(Math.PI / 2)
    ;[-MOD_W * 0.5 + 0.016, MOD_W * 0.5 - 0.016].forEach((sx) => {
      for (let k = 0; k < sPlankCount; k++) {
        const pz = -(MOD_D - 0.08) * 0.5 + (k + 0.5) * sPlankW
        const sp = new THREE.Mesh(sPlankGeo, k % 2 === 0 ? woodPlankLightMat : woodPlankWarmMat)
        sp.position.set(sx, MOD_KICK_H + MOD_BODY_H * 0.5, pz)
        sp.renderOrder = 6
        ug.add(sp)
      }
    })

    let topGeo
    if (sinkHoleRect) {
      topGeo = createBeveledPanelGeo(MOD_W + 0.04, MOD_D + 0.04, MOD_TOP_H, 0.024, 0.016, sinkHoleRect)
      topGeo.rotateX(Math.PI / 2)
    } else {
      topGeo = createBeveledPanelGeo(MOD_W + 0.04, MOD_TOP_H, MOD_D + 0.04, 0.024, 0.016)
    }
    normalizeModularMarbleUVs(topGeo, MOD_W + 0.04, MOD_TOP_H, MOD_D + 0.04, uOffset)
    const topMesh = new THREE.Mesh(topGeo, whiteMarbleMat)
    topMesh.position.set(0, MOD_KICK_H + MOD_BODY_H + MOD_TOP_H * 0.5, 0.0)
    topMesh.renderOrder = 7
    ug.add(topMesh)

    const splashGeo = createBeveledPanelGeo(MOD_W + 0.03, 0.09, 0.045, 0.012, 0.008)
    normalizeModularMarbleUVs(splashGeo, MOD_W + 0.03, 0.09, 0.045, uOffset)
    const splash = new THREE.Mesh(splashGeo, whiteMarbleMat)
    splash.position.set(0, kUnitTopY + 0.042, -MOD_D * 0.5 + 0.01)
    splash.renderOrder = 7
    ug.add(splash)

    return ug
  }

  const kSteelMat = surface({
    color: 0xbac4cf,
  })
  const kSteelInnerMat = surface({
    color: 0x7c8796,
  })
  const kGlassDarkMat = surface({
    color: 0x262d38,
  })
  const kBurnerGlowMat = new THREE.MeshBasicMaterial({ color: 0xff6238 })

  const stoveUnit = createModularKitchenBase(0.02, null, 'solid')
  stoveUnit.position.x = -2.56
  kitchenSetGroup.add(stoveUnit)

  const ovenCtrlGeo = createBeveledPanelGeo(0.88, 0.145, 0.046, 0.016, 0.008)
  const ovenCtrl = new THREE.Mesh(ovenCtrlGeo, fridgeDarkMat)
  ovenCtrl.position.set(0, 0.845, kUnitFrontZ + 0.026)
  ovenCtrl.renderOrder = 7
  stoveUnit.add(ovenCtrl)

  const knobGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.036, 12)
  knobGeo.rotateX(Math.PI / 2)
  ;[-0.32, -0.18, 0.18, 0.32].forEach((kx) => {
    const kn = new THREE.Mesh(knobGeo, fridgeChromeMat)
    kn.position.set(kx, 0.845, kUnitFrontZ + 0.068)
    kn.renderOrder = 8
    stoveUnit.add(kn)
  })

  const ovenClockCanvas = document.createElement('canvas')
  ovenClockCanvas.width = 128
  ovenClockCanvas.height = 64
  const ocCtx = ovenClockCanvas.getContext('2d')
  ocCtx.fillStyle = '#141a22'
  ocCtx.fillRect(0, 0, 128, 64)
  ocCtx.fillStyle = '#ff9848'
  ocCtx.font = 'bold 34px monospace'
  ocCtx.textAlign = 'center'
  ocCtx.textBaseline = 'middle'
  ocCtx.fillText('180°', 64, 34)
  const ovenClockTex = new THREE.CanvasTexture(ovenClockCanvas)
  ovenClockTex.colorSpace = THREE.SRGBColorSpace
  const ovenClock = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.075, 0.016),
    new THREE.MeshBasicMaterial({ map: ovenClockTex }),
  )
  ovenClock.position.set(0, 0.845, kUnitFrontZ + 0.056)
  ovenClock.renderOrder = 8
  stoveUnit.add(ovenClock)

  const ovenDoorGeo = createBeveledPanelGeo(0.88, 0.61, 0.052, 0.02, 0.012, {
    x: 0,
    y: -0.025,
    w: 0.64,
    h: 0.34,
    r: 0.026,
  })
  const ovenDoor = new THREE.Mesh(ovenDoorGeo, fridgeDoorMat)
  ovenDoor.position.set(0, 0.445, kUnitFrontZ + 0.028)
  ovenDoor.renderOrder = 7
  stoveUnit.add(ovenDoor)

  const ovenBackGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.36, 0.018),
    new THREE.MeshBasicMaterial({ color: 0x5c3618 }),
  )
  ovenBackGlow.position.set(0, 0.42, kUnitFrontZ + 0.008)
  ovenBackGlow.renderOrder = 6
  stoveUnit.add(ovenBackGlow)

  ;[-0.055, 0.055].forEach((ry) => {
    const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 8), fridgeChromeMat)
    rackBar.rotation.z = Math.PI / 2
    rackBar.position.set(0, 0.42 + ry, kUnitFrontZ + 0.024)
    rackBar.renderOrder = 7
    stoveUnit.add(rackBar)
  })

  const ovenGlassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.34),
    new THREE.MeshBasicMaterial({ color: 0x1a2230, transparent: true, opacity: 0.56 }),
  )
  ovenGlassPane.position.set(0, 0.42, kUnitFrontZ + 0.044)
  ovenGlassPane.renderOrder = 8
  stoveUnit.add(ovenGlassPane)

  const ovenHandleGeo = createCapsuleGeo(0.018, 0.62, 10)
  ovenHandleGeo.rotateZ(Math.PI / 2)
  const ovenHandle = new THREE.Mesh(ovenHandleGeo, fridgeChromeMat)
  ovenHandle.position.set(0, 0.685, kUnitFrontZ + 0.1)
  ovenHandle.renderOrder = 8
  stoveUnit.add(ovenHandle)

  ;[-0.25, 0.25].forEach((hx) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.048, 8), fridgeDarkMat)
    st.rotation.x = Math.PI / 2
    st.position.set(hx, 0.685, kUnitFrontZ + 0.072)
    st.renderOrder = 7
    stoveUnit.add(st)
  })

  const cooktopGeo = createBeveledPanelGeo(0.78, 0.028, 0.78, 0.03, 0.008)
  const cooktop = new THREE.Mesh(cooktopGeo, kGlassDarkMat)
  cooktop.position.set(0, kUnitTopY + 0.014, 0.03)
  cooktop.renderOrder = 8
  stoveUnit.add(cooktop)

  const eCookCanvas = document.createElement('canvas')
  eCookCanvas.width = 512
  eCookCanvas.height = 512
  const ecCtx = eCookCanvas.getContext('2d')
  ecCtx.fillStyle = '#1b222c'
  ecCtx.fillRect(0, 0, 512, 512)

  const eZones = [
    { cx: 146, cy: 148, r: 84, active: false },
    { cx: 366, cy: 148, r: 70, active: false },
    { cx: 146, cy: 364, r: 70, active: false },
    { cx: 366, cy: 364, r: 84, active: true },
  ]
  eZones.forEach((z) => {
    if (z.active) {
      const glow = ecCtx.createRadialGradient(z.cx, z.cy, 6, z.cx, z.cy, z.r * 1.14)
      glow.addColorStop(0.0, 'rgba(255, 130, 42, 0.62)')
      glow.addColorStop(0.6, 'rgba(255, 58, 22, 0.36)')
      glow.addColorStop(1.0, 'rgba(210, 28, 12, 0.00)')
      ecCtx.fillStyle = glow
      ecCtx.beginPath()
      ecCtx.arc(z.cx, z.cy, z.r * 1.14, 0, Math.PI * 2)
      ecCtx.fill()

      ecCtx.strokeStyle = '#ff7840'
      ecCtx.lineWidth = 4.0
      ecCtx.beginPath()
      ecCtx.arc(z.cx, z.cy, z.r, 0, Math.PI * 2)
      ecCtx.stroke()

      const drawSpiral = (strokeStyle, lineW) => {
        ecCtx.strokeStyle = strokeStyle
        ecCtx.lineWidth = lineW
        ecCtx.lineCap = 'round'
        ecCtx.beginPath()
        const turns = 3.25
        const steps = 120
        for (let i = 0; i <= steps; i++) {
          const t = i / steps
          const ang = t * turns * Math.PI * 2
          const rad = 10 + t * (z.r - 22)
          const px = z.cx + Math.cos(ang) * rad
          const py = z.cy + Math.sin(ang) * rad
          if (i === 0) ecCtx.moveTo(px, py)
          else ecCtx.lineTo(px, py)
        }
        ecCtx.stroke()
      }
      drawSpiral('rgba(255, 68, 20, 0.55)', 12.0)
      drawSpiral('#ff6a2b', 6.5)
      drawSpiral('#ffd880', 2.8)
    } else {
      ecCtx.strokeStyle = 'rgba(215, 226, 240, 0.48)'
      ecCtx.lineWidth = 4.2
      ecCtx.beginPath()
      ecCtx.arc(z.cx, z.cy, z.r, 0, Math.PI * 2)
      ecCtx.stroke()
    }
  })

  const eCookTex = new THREE.CanvasTexture(eCookCanvas)
  eCookTex.colorSpace = THREE.SRGBColorSpace
  eCookTex.anisotropy = 4
  const eCookSurfaceGeo = new THREE.PlaneGeometry(0.72, 0.72)
  eCookSurfaceGeo.rotateX(-Math.PI / 2)
  const eCookSurface = new THREE.Mesh(eCookSurfaceGeo, new THREE.MeshBasicMaterial({ map: eCookTex }))
  eCookSurface.position.set(0, kUnitTopY + 0.031, 0.03)
  eCookSurface.renderOrder = 9
  stoveUnit.add(eCookSurface)

  const drawersUnit = createModularKitchenBase(0.22, null, 'solid')
  drawersUnit.position.x = -1.28
  kitchenSetGroup.add(drawersUnit)

  const drawerPullGeo = createCapsuleGeo(0.013, 0.24, 8)
  drawerPullGeo.rotateZ(Math.PI / 2)
  ;[
    { y: 0.82, h: 0.18, mat: woodPlankLightMat },
    { y: 0.56, h: 0.27, mat: woodPlankWarmMat },
    { y: 0.255, h: 0.27, mat: woodPlankLightMat },
  ].forEach((dr) => {
    const dGeo = createBeveledPanelGeo(0.88, dr.h, 0.048, 0.018, 0.012)
    const dm = new THREE.Mesh(dGeo, dr.mat)
    dm.position.set(0, dr.y, kUnitFrontZ + 0.024)
    dm.renderOrder = 6
    drawersUnit.add(dm)

    const pull = new THREE.Mesh(drawerPullGeo, fridgeChromeMat)
    pull.position.set(0, dr.y + dr.h * 0.14, kUnitFrontZ + 0.082)
    pull.renderOrder = 8
    drawersUnit.add(pull)

    ;[-0.09, 0.09].forEach((px) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.036, 8), fridgeDarkMat)
      st.rotation.x = Math.PI / 2
      st.position.set(px, dr.y + dr.h * 0.14, kUnitFrontZ + 0.06)
      st.renderOrder = 7
      drawersUnit.add(st)
    })
  })

  const sinkHole = { x: 0, y: 0.06, w: 0.66, h: 0.54, r: 0.05 }
  const sinkUnit = createModularKitchenBase(0.42, sinkHole, 'sink')
  sinkUnit.position.x = 0.0
  kitchenSetGroup.add(sinkUnit)

  const sinkDoorGeo = createBeveledPanelGeo(0.425, 0.78, 0.048, 0.018, 0.012)
  const vPullGeo = createCapsuleGeo(0.013, 0.22, 8)
  ;[-0.225, 0.225].forEach((dx, idx) => {
    const sd = new THREE.Mesh(sinkDoorGeo, idx === 0 ? woodPlankLightMat : woodPlankWarmMat)
    sd.position.set(dx, 0.53, kUnitFrontZ + 0.024)
    sd.renderOrder = 6
    sinkUnit.add(sd)

    const px = dx + (idx === 0 ? 0.14 : -0.14)
    const vp = new THREE.Mesh(vPullGeo, fridgeChromeMat)
    vp.position.set(px, 0.72, kUnitFrontZ + 0.082)
    vp.renderOrder = 8
    sinkUnit.add(vp)
  })

  const sinkZCenter = 0.06
  const sinkFloor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.02, 0.54), kSteelMat)
  sinkFloor.position.set(0, kUnitTopY - 0.21, sinkZCenter)
  sinkFloor.renderOrder = 6
  sinkUnit.add(sinkFloor)

  const sWallFB = new THREE.BoxGeometry(0.66, 0.135, 0.02)
  ;[-0.28, 0.28].forEach((oz) => {
    const w = new THREE.Mesh(sWallFB, kSteelInnerMat)
    w.position.set(0, kUnitTopY - 0.142, sinkZCenter + oz)
    w.renderOrder = 6
    sinkUnit.add(w)
  })
  const sWallLR = new THREE.BoxGeometry(0.02, 0.135, 0.54)
  ;[-0.34, 0.34].forEach((ox) => {
    const w = new THREE.Mesh(sWallLR, kSteelInnerMat)
    w.position.set(ox, kUnitTopY - 0.142, sinkZCenter)
    w.renderOrder = 6
    sinkUnit.add(w)
  })

  const drainRing = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.01, 16), fridgeDarkMat)
  drainRing.position.set(0, kUnitTopY - 0.192, sinkZCenter)
  drainRing.renderOrder = 7
  sinkUnit.add(drainRing)

  const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.065, 14), fridgeChromeMat)
  faucetBase.position.set(0, kUnitTopY + 0.032, -0.32)
  faucetBase.renderOrder = 8
  sinkUnit.add(faucetBase)

  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, kUnitTopY + 0.05, -0.32),
    new THREE.Vector3(0, kUnitTopY + 0.32, -0.32),
    new THREE.Vector3(0, kUnitTopY + 0.44, -0.2),
    new THREE.Vector3(0, kUnitTopY + 0.4, -0.06),
    new THREE.Vector3(0, kUnitTopY + 0.29, -0.02),
  ])

  const faucetTubeGeo = createTaperedCurveGeo(faucetCurve, 22, 12, 0.021, 0.018, 0.0)
  const faucetTube = new THREE.Mesh(faucetTubeGeo, fridgeChromeMat)
  faucetTube.renderOrder = 8
  sinkUnit.add(faucetTube)

  const aeratorGeo = new THREE.CylinderGeometry(0.022, 0.021, 0.026, 12)
  const aerator = new THREE.Mesh(aeratorGeo, fridgeDarkMat)
  aerator.position.set(0, kUnitTopY + 0.285, -0.02)
  aerator.rotation.x = 0.28
  aerator.renderOrder = 9
  sinkUnit.add(aerator)

  const faucetLeverGeo = createCapsuleGeo(0.01, 0.085, 8)
  faucetLeverGeo.rotateZ(-Math.PI * 0.42)
  const faucetLeverMesh = new THREE.Mesh(faucetLeverGeo, fridgeChromeMat)
  faucetLeverMesh.position.set(0.055, kUnitTopY + 0.068, -0.32)
  faucetLeverMesh.renderOrder = 8
  sinkUnit.add(faucetLeverMesh)

  const soapBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.13, 12), timerBodyMat)
  soapBody.position.set(0.35, kUnitTopY + 0.066, -0.32)
  soapBody.renderOrder = 8
  sinkUnit.add(soapBody)

  const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.04, 8), fridgeChromeMat)
  soapPump.position.set(0.35, kUnitTopY + 0.148, -0.32)
  soapPump.renderOrder = 8
  sinkUnit.add(soapPump)

  const spongeGroup = new THREE.Group()
  spongeGroup.position.set(-0.34, kUnitTopY + 0.022, -0.31)
  spongeGroup.rotation.y = 0.32
  sinkUnit.add(spongeGroup)
  const spongeYel = new THREE.Mesh(createBeveledPanelGeo(0.11, 0.032, 0.072, 0.012, 0.006), magYellowMat)
  spongeYel.renderOrder = 8
  spongeGroup.add(spongeYel)
  const spongePad = new THREE.Mesh(createBeveledPanelGeo(0.112, 0.012, 0.074, 0.012, 0.004), leafMidMat)
  spongePad.position.y = 0.018
  spongePad.renderOrder = 8
  spongeGroup.add(spongePad)

  const dishwasherUnit = createModularKitchenBase(0.61, null, 'openFront')
  dishwasherUnit.position.x = 1.28
  kitchenSetGroup.add(dishwasherUnit)

  const tubW = 0.84,
    tubH = 0.76,
    tubD = 0.82
  const tubBack = new THREE.Mesh(new THREE.BoxGeometry(tubW, tubH, 0.024), kSteelInnerMat)
  tubBack.position.set(0, 0.53, -0.38)
  tubBack.renderOrder = 5
  dishwasherUnit.add(tubBack)

  const tubBottom = new THREE.Mesh(new THREE.BoxGeometry(tubW, 0.024, tubD), kSteelInnerMat)
  tubBottom.position.set(0, 0.15, 0.02)
  tubBottom.renderOrder = 5
  dishwasherUnit.add(tubBottom)

  const tubTop = new THREE.Mesh(new THREE.BoxGeometry(tubW, 0.024, tubD), kSteelInnerMat)
  tubTop.position.set(0, 0.91, 0.02)
  tubTop.renderOrder = 5
  dishwasherUnit.add(tubTop)

  ;[-tubW * 0.5, tubW * 0.5].forEach((tx) => {
    const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.024, tubH, tubD), kSteelInnerMat)
    sideW.position.set(tx, 0.53, 0.02)
    sideW.renderOrder = 5
    dishwasherUnit.add(sideW)
  })

  const rackRailMat = fridgeChromeMat
  ;[
    { y: 0.3, z: 0.14 },
    { y: 0.62, z: 0.22 },
  ].forEach((rk, rIdx) => {
    const rg = new THREE.Group()
    rg.position.set(0, rk.y, rk.z)
    dishwasherUnit.add(rg)

    const fBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.016, 0.016), rackRailMat)
    fBar.position.set(0, 0, 0.26)
    fBar.renderOrder = 6
    rg.add(fBar)
    ;[-0.37, 0.37].forEach((rx) => {
      const sBar = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.54), rackRailMat)
      sBar.renderOrder = 6
      rg.add(sBar)
      sBar.position.x = rx
    })

    for (let i = -3; i <= 3; i++) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.52), rackRailMat)
      cw.position.set(i * 0.1, -0.01, 0)
      cw.renderOrder = 6
      rg.add(cw)
    }
  })

  const dwDoorPivot = new THREE.Group()
  dwDoorPivot.position.set(0, 0.145, kUnitFrontZ + 0.01)
  dwDoorPivot.rotation.x = 0.18
  dishwasherUnit.add(dwDoorPivot)

  const dwDoorGeo = createBeveledPanelGeo(0.9, 0.78, 0.055, 0.022, 0.012)
  const dwDoor = new THREE.Mesh(dwDoorGeo, fridgeDoorMat)
  dwDoor.position.set(0, 0.39, 0.025)
  dwDoor.renderOrder = 7
  dwDoorPivot.add(dwDoor)

  const dwPodBox = new THREE.Mesh(createBeveledPanelGeo(0.18, 0.11, 0.022, 0.012, 0.005), fruitBowlMat)
  dwPodBox.position.set(-0.18, 0.56, -0.012)
  dwPodBox.renderOrder = 8
  dwDoorPivot.add(dwPodBox)
  const dwPodCap = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.072, 0.01), magSkyMat)
  dwPodCap.position.set(-0.22, 0.56, -0.024)
  dwPodCap.renderOrder = 8
  dwDoorPivot.add(dwPodCap)

  const dwCtrlGeo = createBeveledPanelGeo(0.84, 0.125, 0.028, 0.014, 0.006)
  const dwCtrl = new THREE.Mesh(dwCtrlGeo, fridgeDarkMat)
  dwCtrl.position.set(0, 0.69, 0.062)
  dwCtrl.renderOrder = 8
  dwDoorPivot.add(dwCtrl)

  const dwHandleGeo = createCapsuleGeo(0.016, 0.56, 10)
  dwHandleGeo.rotateZ(Math.PI / 2)
  const dwHandle = new THREE.Mesh(dwHandleGeo, fridgeChromeMat)
  dwHandle.position.set(0, 0.58, 0.108)
  dwHandle.renderOrder = 9
  dwDoorPivot.add(dwHandle)

  ;[-0.22, 0.22].forEach((hx) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.048, 8), fridgeDarkMat)
    st.rotation.x = Math.PI / 2
    st.position.set(hx, 0.58, 0.08)
    st.renderOrder = 8
    dwDoorPivot.add(st)
  })

  const dwCyanMat = new THREE.MeshBasicMaterial({ color: 0x6cf2ff })
  const dwGreenMat = new THREE.MeshBasicMaterial({ color: 0x7bffb8 })
  ;[-0.3, -0.22, -0.14].forEach((bx, idx) => {
    const bDot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.01, 12),
      idx === 0 ? dwGreenMat : dwCyanMat,
    )
    bDot.rotation.x = Math.PI / 2
    bDot.position.set(bx, 0.69, 0.079)
    bDot.renderOrder = 9
    dwDoorPivot.add(bDot)
  })

  const dwLedCanvas = document.createElement('canvas')
  dwLedCanvas.width = 128
  dwLedCanvas.height = 64
  const dwCtx = dwLedCanvas.getContext('2d')
  dwCtx.fillStyle = '#111820'
  dwCtx.fillRect(0, 0, 128, 64)
  dwCtx.fillStyle = '#7bffb8'
  dwCtx.font = 'bold 38px monospace'
  dwCtx.textAlign = 'center'
  dwCtx.textBaseline = 'middle'
  dwCtx.fillText('0:45', 64, 34)
  const dwLedTex = new THREE.CanvasTexture(dwLedCanvas)
  dwLedTex.colorSpace = THREE.SRGBColorSpace
  const dwLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.072, 0.012),
    new THREE.MeshBasicMaterial({ map: dwLedTex }),
  )
  dwLed.position.set(0.26, 0.69, 0.078)
  dwLed.renderOrder = 9
  dwDoorPivot.add(dwLed)

  const cornerUnit = createModularKitchenBase(0.32, null, 'solid')
  cornerUnit.position.x = 2.56
  kitchenSetGroup.add(cornerUnit)

  const cPlankCount = 5
  const cPlankW = (MOD_W - 0.08) / cPlankCount
  const cPlankGeo = createBeveledPanelGeo(cPlankW - 0.012, MOD_BODY_H - 0.02, 0.032, 0.008, 0.009)
  for (let k = 0; k < cPlankCount; k++) {
    const px = -(MOD_W - 0.08) * 0.5 + (k + 0.5) * cPlankW
    const cp = new THREE.Mesh(cPlankGeo, k % 2 === 0 ? woodPlankLightMat : woodPlankWarmMat)
    cp.position.set(px, MOD_KICK_H + MOD_BODY_H * 0.5, MOD_D * 0.5 - 0.016)
    cp.renderOrder = 6
    cornerUnit.add(cp)
  }

  const sideSplashGeo = createBeveledPanelGeo(0.045, 0.09, MOD_D + 0.03, 0.012, 0.008)
  normalizeModularMarbleUVs(sideSplashGeo, 0.045, 0.09, MOD_D + 0.03, 0.32)
  const sideSplash = new THREE.Mesh(sideSplashGeo, whiteMarbleMat)
  sideSplash.position.set(MOD_W * 0.5 - 0.01, kUnitTopY + 0.042, 0.0)
  sideSplash.renderOrder = 7
  cornerUnit.add(sideSplash)

  const UPPER_Y = 1.76
  const UPPER_H = 0.8
  const UPPER_D = 0.62
  const UPPER_Z = -MOD_D * 0.5 + UPPER_D * 0.5
  const UPPER_FRONT_Z = UPPER_Z + UPPER_D * 0.5

  const upperWhiteMat = surface({
    color: 0xf6f6f2,
  })
  const upperWhiteDoorMat = surface({
    color: 0xfcfcf9,
  })
  const hoodLightMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 })

  const hoodGroup = new THREE.Group()
  hoodGroup.position.set(-2.56, 0, 0)
  kitchenSetGroup.add(hoodGroup)

  const hoodBaseGeo = createBeveledPanelGeo(0.98, 0.11, 0.66, 0.024, 0.014)
  const hoodBase = new THREE.Mesh(hoodBaseGeo, kSteelMat)
  hoodBase.position.set(0, 1.84, -0.17)
  hoodBase.renderOrder = 7
  hoodGroup.add(hoodBase)

  const hoodSlopeGeo = new THREE.CylinderGeometry(0.24, 0.58, 0.19, 4)
  hoodSlopeGeo.rotateY(Math.PI / 4)
  hoodSlopeGeo.scale(1.18, 1.0, 0.8)
  const hoodSlope = new THREE.Mesh(hoodSlopeGeo, fridgeDoorMat)
  hoodSlope.position.set(0, 1.98, -0.21)
  hoodSlope.renderOrder = 7
  hoodGroup.add(hoodSlope)

  const hoodChimneyGeo = createBeveledPanelGeo(0.34, 0.62, 0.32, 0.02, 0.01)
  const hoodChimney = new THREE.Mesh(hoodChimneyGeo, kSteelMat)
  hoodChimney.position.set(0, 2.34, -0.31)
  hoodChimney.renderOrder = 7
  hoodGroup.add(hoodChimney)

  const hoodCtrl = new THREE.Mesh(createBeveledPanelGeo(0.26, 0.048, 0.022, 0.01, 0.004), fridgeDarkMat)
  hoodCtrl.position.set(0.24, 1.84, 0.168)
  hoodCtrl.renderOrder = 8
  hoodGroup.add(hoodCtrl)
  ;[-0.06, 0.0, 0.06].forEach((bx, idx) => {
    const dot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.008, 10),
      idx === 1 ? dwCyanMat : hoodLightMat,
    )
    dot.rotation.x = Math.PI / 2
    dot.position.set(0.24 + bx, 1.84, 0.182)
    dot.renderOrder = 9
    hoodGroup.add(dot)
  })

  const hoodFilter = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.016, 0.38), kSteelInnerMat)
  hoodFilter.position.set(0, 1.778, -0.15)
  hoodFilter.renderOrder = 8
  hoodGroup.add(hoodFilter)
  ;[-0.32, 0.32].forEach((lx) => {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 12), hoodLightMat)
    lamp.position.set(lx, 1.778, -0.36)
    lamp.renderOrder = 9
    hoodGroup.add(lamp)
  })

  function createWhiteUpperBox(hOverride) {
    const ug = new THREE.Group()
    const ch = hOverride || UPPER_H
    const boxGeo = createBeveledPanelGeo(MOD_W - 0.02, ch, UPPER_D, 0.02, 0.012)
    const box = new THREE.Mesh(boxGeo, upperWhiteMat)
    box.position.set(0, UPPER_Y + UPPER_H - ch * 0.5, UPPER_Z)
    box.renderOrder = 6
    ug.add(box)

    return ug
  }

  const upPullGeo = createCapsuleGeo(0.011, 0.18, 8)
  const upHorizPullGeo = createCapsuleGeo(0.011, 0.26, 8)
  upHorizPullGeo.rotateZ(Math.PI / 2)

  const upperCab1 = createWhiteUpperBox(UPPER_H)
  upperCab1.position.x = -1.28
  kitchenSetGroup.add(upperCab1)

  const upDoorGeo = createBeveledPanelGeo(0.455, UPPER_H - 0.05, 0.042, 0.016, 0.01)
  ;[-0.24, 0.24].forEach((dx, idx) => {
    const dr = new THREE.Mesh(upDoorGeo, upperWhiteDoorMat)
    dr.position.set(dx, UPPER_Y + UPPER_H * 0.5, UPPER_FRONT_Z + 0.022)
    dr.renderOrder = 7
    upperCab1.add(dr)

    const px = dx + (idx === 0 ? 0.16 : -0.16)
    const pull = new THREE.Mesh(upPullGeo, fridgeChromeMat)
    pull.position.set(px, UPPER_Y + 0.18, UPPER_FRONT_Z + 0.07)
    pull.renderOrder = 8
    upperCab1.add(pull)
  })

  const upperCab2 = createWhiteUpperBox(UPPER_H)
  upperCab2.position.x = 0.0
  kitchenSetGroup.add(upperCab2)

  const upHorizDoorGeo = createBeveledPanelGeo(0.92, 0.365, 0.042, 0.016, 0.01)
  ;[UPPER_Y + 0.205, UPPER_Y + 0.595].forEach((dy) => {
    const dr = new THREE.Mesh(upHorizDoorGeo, upperWhiteDoorMat)
    dr.position.set(0, dy, UPPER_FRONT_Z + 0.022)
    dr.renderOrder = 7
    upperCab2.add(dr)

    const pull = new THREE.Mesh(upHorizPullGeo, fridgeChromeMat)
    pull.position.set(0, dy - 0.115, UPPER_FRONT_Z + 0.07)
    pull.renderOrder = 8
    upperCab2.add(pull)

    ;[-0.1, 0.1].forEach((sx) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.032, 8), fridgeDarkMat)
      st.rotation.x = Math.PI / 2
      st.position.set(sx, dy - 0.115, UPPER_FRONT_Z + 0.052)
      st.renderOrder = 7
      upperCab2.add(st)
    })
  })

  const upperCab3 = createWhiteUpperBox(UPPER_H - 0.18)
  upperCab3.position.x = 1.28
  kitchenSetGroup.add(upperCab3)

  const upShortDoorGeo = createBeveledPanelGeo(0.455, UPPER_H - 0.23, 0.042, 0.016, 0.01)
  ;[-0.24, 0.24].forEach((dx, idx) => {
    const dr = new THREE.Mesh(upShortDoorGeo, upperWhiteDoorMat)
    dr.position.set(dx, UPPER_Y + 0.18 + (UPPER_H - 0.18) * 0.5, UPPER_FRONT_Z + 0.022)
    dr.renderOrder = 7
    upperCab3.add(dr)

    const px = dx + (idx === 0 ? 0.16 : -0.16)
    const pull = new THREE.Mesh(upPullGeo, fridgeChromeMat)
    pull.position.set(px, UPPER_Y + 0.34, UPPER_FRONT_Z + 0.07)
    pull.renderOrder = 8
    upperCab3.add(pull)
  })

  const cubbyShelfGeo = createBeveledPanelGeo(MOD_W - 0.04, 0.036, UPPER_D - 0.02, 0.012, 0.008)
  const cubbyShelf = new THREE.Mesh(cubbyShelfGeo, woodPlankLightMat)
  cubbyShelf.position.set(0, UPPER_Y + 0.018, UPPER_Z)
  cubbyShelf.renderOrder = 6
  upperCab3.add(cubbyShelf)

  ;[
    { x: -0.26, mat: magCoralMat, h: 0.11 },
    { x: -0.12, mat: magYellowMat, h: 0.095 },
    { x: 0.22, mat: timerBodyMat, h: 0.105 },
  ].forEach((jr) => {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, jr.h, 12), jr.mat)
    jar.position.set(jr.x, UPPER_Y + 0.036 + jr.h * 0.5, UPPER_Z + 0.1)
    jar.renderOrder = 7
    upperCab3.add(jar)
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 12), woodPlankWarmMat)
    lid.position.set(jr.x, UPPER_Y + 0.036 + jr.h + 0.01, UPPER_Z + 0.1)
    lid.renderOrder = 7
    upperCab3.add(lid)
  })

  const upperCabCorner = new THREE.Group()
  upperCabCorner.position.set(2.56, 0, 0)
  kitchenSetGroup.add(upperCabCorner)

  const cornerShape = new THREE.Shape()
  const cH = 0.49
  const cStep = -cH + UPPER_D
  cornerShape.moveTo(-cH, -cH)
  cornerShape.lineTo(cH, -cH)
  cornerShape.lineTo(cH, cH)
  cornerShape.lineTo(-cStep, cH)
  cornerShape.lineTo(-cH, cStep)
  cornerShape.closePath()

  const cornerBodyGeo = new THREE.ExtrudeGeometry(cornerShape, {
    depth: UPPER_H - 0.024,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  })
  cornerBodyGeo.rotateX(Math.PI / 2)
  cornerBodyGeo.center()
  applySmoothShading(cornerBodyGeo)
  const cornerBody = new THREE.Mesh(cornerBodyGeo, upperWhiteMat)
  cornerBody.position.set(0, UPPER_Y + UPPER_H * 0.5, 0)
  cornerBody.renderOrder = 6
  upperCabCorner.add(cornerBody)

  const diagLen = Math.hypot(cH - cStep, cH - cStep)
  const diagDoorGeo = createBeveledPanelGeo(diagLen - 0.04, UPPER_H - 0.05, 0.04, 0.016, 0.01)
  const diagDoor = new THREE.Mesh(diagDoorGeo, upperWhiteDoorMat)

  diagDoor.position.set(-0.31 - 0.02, UPPER_Y + UPPER_H * 0.5, 0.31 + 0.02)
  diagDoor.rotation.y = -Math.PI / 4
  diagDoor.renderOrder = 7
  upperCabCorner.add(diagDoor)

  const diagPull = new THREE.Mesh(upPullGeo, fridgeChromeMat)
  diagPull.position.set(-0.23 - 0.052, UPPER_Y + 0.18, 0.39 + 0.052)
  diagPull.renderOrder = 8
  upperCabCorner.add(diagPull)

  const gadgetsGroup = new THREE.Group()

  addContactShadow(gadgetsGroup, 1.69, 0.5)

  const macSilverMat = surface({
    color: 0xd0d7e0,
  })
  const macSpaceGrayMat = surface({
    color: 0x8d97a6,
  })

  const jblBlackMat = surface({
    color: 0x262a32,
  })
  const jblPadMat = surface({
    color: 0x1d2026,
  })
  const jblOrangeMat = surface({
    color: 0xff5a1f,
  })

  const offScreenCanvas = document.createElement('canvas')
  offScreenCanvas.width = 256
  offScreenCanvas.height = 192
  const osCtx = offScreenCanvas.getContext('2d')
  osCtx.fillStyle = '#151a22'
  osCtx.fillRect(0, 0, 256, 192)
  const osGrad = osCtx.createLinearGradient(0, 0, 256, 192)
  osGrad.addColorStop(0.0, 'rgba(255,255,255,0.09)')
  osGrad.addColorStop(0.32, 'rgba(255,255,255,0.00)')
  osGrad.addColorStop(0.48, 'rgba(180,210,255,0.06)')
  osGrad.addColorStop(0.62, 'rgba(255,255,255,0.00)')
  osGrad.addColorStop(1.0, 'rgba(255,255,255,0.04)')
  osCtx.fillStyle = osGrad
  osCtx.fillRect(0, 0, 256, 192)

  osCtx.fillStyle = '#090c10'
  osCtx.fillRect(108, 0, 40, 11)
  const offScreenTex = new THREE.CanvasTexture(offScreenCanvas)
  offScreenTex.colorSpace = THREE.SRGBColorSpace
  const offScreenMat = new THREE.MeshBasicMaterial({ map: offScreenTex })

  const kbCanvas = document.createElement('canvas')
  kbCanvas.width = 512
  kbCanvas.height = 360
  const kbCtx = kbCanvas.getContext('2d')
  kbCtx.fillStyle = '#cfd6e0'
  kbCtx.fillRect(0, 0, 512, 360)
  kbCtx.fillStyle = '#2b323d'
  kbCtx.fillRect(58, 34, 396, 168)
  kbCtx.fillStyle = '#1a1f28'
  ;[
    { y: 42, h: 18, cols: 14 },
    { y: 66, h: 22, cols: 14 },
    { y: 94, h: 22, cols: 13 },
    { y: 122, h: 22, cols: 12 },
    { y: 150, h: 22, cols: 11 },
  ].forEach((r) => {
    const gap = 5
    const kw = (384 - gap * (r.cols + 1)) / r.cols
    for (let c = 0; c < r.cols; c++) kbCtx.fillRect(64 + gap + c * (kw + gap), r.y, kw, r.h)
  })
  kbCtx.fillRect(69, 178, 36, 18)
  kbCtx.fillRect(111, 178, 42, 18)
  kbCtx.fillRect(159, 178, 176, 18)
  kbCtx.fillRect(341, 178, 42, 18)
  kbCtx.fillRect(389, 178, 54, 18)
  kbCtx.fillStyle = 'rgba(70, 82, 98, 0.35)'
  for (let sy = 44; sy < 194; sy += 8) {
    kbCtx.fillRect(22, sy, 22, 3)
    kbCtx.fillRect(468, sy, 22, 3)
  }
  kbCtx.fillStyle = '#bfc7d2'
  kbCtx.fillRect(170, 218, 172, 118)
  kbCtx.strokeStyle = '#9aa5b5'
  kbCtx.lineWidth = 3
  kbCtx.strokeRect(170, 218, 172, 118)
  const kbTex = new THREE.CanvasTexture(kbCanvas)
  kbTex.colorSpace = THREE.SRGBColorSpace
  kbTex.anisotropy = 4

  const closedMacGroup = new THREE.Group()
  closedMacGroup.scale.setScalar(1.42)
  closedMacGroup.position.set(-0.76, 0, -0.1)
  closedMacGroup.rotation.y = 0.14
  gadgetsGroup.add(closedMacGroup)

  const macFootGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.006, 10)
  ;[
    [-0.17, -0.11],
    [0.17, -0.11],
    [-0.17, 0.11],
    [0.17, 0.11],
  ].forEach(([fx, fz]) => {
    const ft = new THREE.Mesh(macFootGeo, fridgeDarkMat)
    ft.position.set(fx, 0.003, fz)
    ft.renderOrder = 6
    closedMacGroup.add(ft)
  })

  const macClosedBaseGeo = createBeveledPanelGeo(0.44, 0.014, 0.31, 0.022, 0.004)
  const macClosedBase = new THREE.Mesh(macClosedBaseGeo, macSilverMat)
  macClosedBase.position.y = 0.013
  macClosedBase.renderOrder = 6
  closedMacGroup.add(macClosedBase)

  const macClosedLidGeo = createBeveledPanelGeo(0.44, 0.012, 0.31, 0.022, 0.004)
  const macClosedLid = new THREE.Mesh(macClosedLidGeo, macSilverMat)
  macClosedLid.position.y = 0.028
  macClosedLid.renderOrder = 7
  closedMacGroup.add(macClosedLid)

  const lidLogo = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.005, 18), fridgeChromeMat)
  lidLogo.position.set(0, 0.037, 0)
  lidLogo.renderOrder = 8
  closedMacGroup.add(lidLogo)

  const thumbNotch = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.006, 0.012), fridgeDarkMat)
  thumbNotch.position.set(0, 0.021, 0.155)
  thumbNotch.renderOrder = 8
  closedMacGroup.add(thumbNotch)

  const phoneGroup = new THREE.Group()
  phoneGroup.scale.setScalar(1.55)
  phoneGroup.position.set(-0.28, 0, 0.24)
  phoneGroup.rotation.y = -0.24
  gadgetsGroup.add(phoneGroup)

  const phoneBodyGeo = createBeveledPanelGeo(0.118, 0.016, 0.228, 0.02, 0.004)
  const phoneBody = new THREE.Mesh(phoneBodyGeo, macSpaceGrayMat)
  phoneBody.position.y = 0.009
  phoneBody.renderOrder = 6
  phoneGroup.add(phoneBody)

  const phoneScreen = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.004, 0.212), offScreenMat)
  phoneScreen.position.y = 0.019
  phoneScreen.renderOrder = 7
  phoneGroup.add(phoneScreen)

  const phoneBtn = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.005, 0.028), fridgeChromeMat)
  phoneBtn.position.set(0.061, 0.009, -0.03)
  phoneBtn.renderOrder = 7
  phoneGroup.add(phoneBtn)

  const openMacGroup = new THREE.Group()
  openMacGroup.scale.setScalar(1.49)
  openMacGroup.position.set(0.21, 0, -0.08)
  openMacGroup.rotation.y = -0.15
  gadgetsGroup.add(openMacGroup)

  ;[
    [-0.17, -0.11],
    [0.17, -0.11],
    [-0.17, 0.11],
    [0.17, 0.11],
  ].forEach(([fx, fz]) => {
    const ft = new THREE.Mesh(macFootGeo, fridgeDarkMat)
    ft.position.set(fx, 0.003, fz)
    ft.renderOrder = 6
    openMacGroup.add(ft)
  })

  const openBaseGeo = createBeveledPanelGeo(0.44, 0.016, 0.31, 0.022, 0.004)
  const openBase = new THREE.Mesh(openBaseGeo, macSilverMat)
  openBase.position.y = 0.014
  openBase.renderOrder = 6
  openMacGroup.add(openBase)

  const kbDeck = new THREE.Mesh(new THREE.BoxGeometry(0.408, 0.004, 0.282), [
    macSilverMat,
    macSilverMat,
    new THREE.MeshBasicMaterial({ map: kbTex }),
    macSilverMat,
    macSilverMat,
    macSilverMat,
  ])
  kbDeck.position.set(0, 0.024, 0.002)
  kbDeck.renderOrder = 7
  openMacGroup.add(kbDeck)

  const macHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 10), fridgeDarkMat)
  macHinge.rotation.z = Math.PI / 2
  macHinge.position.set(0, 0.024, -0.145)
  macHinge.renderOrder = 7
  openMacGroup.add(macHinge)

  const openLidPivot = new THREE.Group()
  openLidPivot.position.set(0, 0.025, -0.148)
  openLidPivot.rotation.x = -0.26
  openMacGroup.add(openLidPivot)

  const openLidGeo = createBeveledPanelGeo(0.44, 0.3, 0.012, 0.02, 0.004)
  const openLid = new THREE.Mesh(openLidGeo, macSilverMat)
  openLid.position.set(0, 0.152, 0)
  openLid.renderOrder = 7
  openLidPivot.add(openLid)

  const openScreenBox = new THREE.Mesh(new THREE.BoxGeometry(0.412, 0.274, 0.006), [
    fridgeDarkMat,
    fridgeDarkMat,
    fridgeDarkMat,
    fridgeDarkMat,
    offScreenMat,
    fridgeDarkMat,
  ])
  openScreenBox.position.set(0, 0.152, 0.011)
  openScreenBox.renderOrder = 8
  openLidPivot.add(openScreenBox)

  const openBackLogo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.005, 18),
    fridgeChromeMat,
  )
  openBackLogo.rotation.x = Math.PI / 2
  openBackLogo.position.set(0, 0.152, -0.0095)
  openBackLogo.renderOrder = 8
  openLidPivot.add(openBackLogo)

  const hpGroup = new THREE.Group()
  hpGroup.scale.setScalar(1.87)
  hpGroup.position.set(0.84, 0.165, 0.09)
  hpGroup.rotation.set(0.2, -0.35, 0.05)
  gadgetsGroup.add(hpGroup)

  const hpArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.118, 0.068, 0),
    new THREE.Vector3(-0.112, 0.185, 0),
    new THREE.Vector3(-0.062, 0.258, 0),
    new THREE.Vector3(0.0, 0.276, 0),
    new THREE.Vector3(0.062, 0.258, 0),
    new THREE.Vector3(0.112, 0.185, 0),
    new THREE.Vector3(0.118, 0.068, 0),
  ])
  const hpBandGeo = createTaperedCurveGeo(hpArchCurve, 24, 10, 0.016, 0.016, 0.0)
  hpBandGeo.scale(1.0, 1.0, 1.75)
  const hpBand = new THREE.Mesh(hpBandGeo, jblBlackMat)
  hpBand.renderOrder = 7
  hpGroup.add(hpBand)

  const jblCupGeo = new THREE.CylinderGeometry(0.062, 0.066, 0.044, 20)
  jblCupGeo.rotateZ(Math.PI / 2)
  jblCupGeo.scale(1.0, 1.2, 0.9)

  const jblPadGeo = new THREE.TorusGeometry(0.055, 0.021, 10, 22)
  jblPadGeo.rotateY(Math.PI / 2)
  jblPadGeo.scale(1.0, 1.2, 0.9)

  ;[-1, 1].forEach((side) => {
    const cupG = new THREE.Group()
    cupG.position.set(side * 0.106, 0.008, 0)
    cupG.rotation.z = side * -0.14
    hpGroup.add(cupG)

    const yoke = new THREE.Mesh(createBeveledPanelGeo(0.022, 0.072, 0.024, 0.006, 0.004), jblBlackMat)
    yoke.position.set(side * 0.018, 0.068, 0)
    yoke.renderOrder = 7
    cupG.add(yoke)

    const shell = new THREE.Mesh(jblCupGeo, jblBlackMat)
    shell.position.x = side * 0.014
    shell.renderOrder = 7
    cupG.add(shell)

    const badge = new THREE.Mesh(createBeveledPanelGeo(0.008, 0.03, 0.032, 0.005, 0.002), jblOrangeMat)
    badge.position.set(side * 0.039, 0.0, 0)
    badge.renderOrder = 8
    cupG.add(badge)

    const pad = new THREE.Mesh(jblPadGeo, jblPadMat)
    pad.position.x = side * -0.014
    pad.renderOrder = 7
    cupG.add(pad)

    const innerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 16), jblPadMat)
    innerMesh.rotation.z = Math.PI / 2
    innerMesh.position.x = side * -0.006
    innerMesh.renderOrder = 6
    cupG.add(innerMesh)
  })

  const lampsSetGroup = new THREE.Group()

  addContactShadow(lampsSetGroup, 1.41, 0.56)

  const LAMP_BRASS_OUTLINE = 0x6b4e1e
  const lampBrassMat = surface({
    color: 0xe3b859,
  })
  const lampSageMat = surface({
    color: 0x6ba892,
  })
  const lampCreamShadeMat = surface({
    color: 0xfff3d9,
  })
  const warmBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe89e })
  const warmGlowHaloMat = new THREE.MeshBasicMaterial({
    color: 0xffd275,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  })

  const mushLamp = new THREE.Group()
  mushLamp.position.set(-0.82, 0, 0.14)
  lampsSetGroup.add(mushLamp)

  const mushStemPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.115, 0.0),
    new THREE.Vector2(0.11, 0.05),
    new THREE.Vector2(0.078, 0.14),
    new THREE.Vector2(0.068, 0.24),
    new THREE.Vector2(0.0, 0.24),
  ]
  const mushStemGeo = new THREE.LatheGeometry(mushStemPts, 20)
  applySmoothShading(mushStemGeo)
  const mushStem = new THREE.Mesh(mushStemGeo, lampCreamShadeMat)
  mushStem.renderOrder = 6
  mushLamp.add(mushStem)

  const mushCapPts = [
    new THREE.Vector2(0.06, 0.22),
    new THREE.Vector2(0.195, 0.22),
    new THREE.Vector2(0.205, 0.25),
    new THREE.Vector2(0.185, 0.32),
    new THREE.Vector2(0.125, 0.37),
    new THREE.Vector2(0.055, 0.395),
    new THREE.Vector2(0.0, 0.4),
  ]
  const mushCapGeo = new THREE.LatheGeometry(mushCapPts, 22)
  applySmoothShading(mushCapGeo)
  const mushCap = new THREE.Mesh(mushCapGeo, lampCreamShadeMat)
  mushCap.renderOrder = 7
  mushLamp.add(mushCap)

  const mushGlow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), warmGlowHaloMat)
  mushGlow.position.y = 0.22
  mushGlow.renderOrder = 8
  mushLamp.add(mushGlow)

  const deskLamp = new THREE.Group()
  deskLamp.position.set(-0.14, 0, 0.06)
  deskLamp.rotation.y = 0.22
  lampsSetGroup.add(deskLamp)

  const dBasePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.135, 0.0),
    new THREE.Vector2(0.132, 0.026),
    new THREE.Vector2(0.105, 0.044),
    new THREE.Vector2(0.0, 0.044),
  ]
  const dBaseGeo = new THREE.LatheGeometry(dBasePts, 20)
  applySmoothShading(dBaseGeo)
  const dBase = new THREE.Mesh(dBaseGeo, lampSageMat)
  dBase.renderOrder = 6
  deskLamp.add(dBase)

  const dBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.014, 10), lampBrassMat)
  dBtn.position.set(0.055, 0.046, 0.04)
  dBtn.renderOrder = 7
  deskLamp.add(dBtn)

  addStraightLeg(
    deskLamp,
    new THREE.Vector3(-0.08, 0.3, -0.02),
    new THREE.Vector3(-0.01, 0.04, -0.01),
    0.014,
    0.016,
    lampBrassMat,
    LAMP_BRASS_OUTLINE,
    0.01,
    6,
  )
  addStraightLeg(
    deskLamp,
    new THREE.Vector3(0.09, 0.48, 0.03),
    new THREE.Vector3(-0.08, 0.3, -0.02),
    0.013,
    0.014,
    lampBrassMat,
    LAMP_BRASS_OUTLINE,
    0.01,
    6,
  )

  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), lampBrassMat)
  elbow.position.set(-0.08, 0.3, -0.02)
  elbow.renderOrder = 7
  deskLamp.add(elbow)

  const shadePivot = new THREE.Group()
  shadePivot.position.set(0.1, 0.48, 0.03)
  shadePivot.rotation.set(0.15, 0, -0.45)
  deskLamp.add(shadePivot)

  const dShadePts = [
    new THREE.Vector2(0.0, 0.06),
    new THREE.Vector2(0.042, 0.055),
    new THREE.Vector2(0.052, 0.015),
    new THREE.Vector2(0.108, -0.085),
    new THREE.Vector2(0.118, -0.105),
    new THREE.Vector2(0.105, -0.105),
    new THREE.Vector2(0.042, 0.0),
  ]
  const dShadeGeo = new THREE.LatheGeometry(dShadePts, 20)
  applySmoothShading(dShadeGeo)
  const dShade = new THREE.Mesh(dShadeGeo, lampSageMat)
  dShade.renderOrder = 7
  shadePivot.add(dShade)

  const dBulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), warmBulbMat)
  dBulb.position.y = -0.065
  dBulb.renderOrder = 8
  shadePivot.add(dBulb)

  const dHalo = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 10), warmGlowHaloMat)
  dHalo.position.y = -0.095
  dHalo.renderOrder = 8
  shadePivot.add(dHalo)

  const floorLamp = new THREE.Group()
  floorLamp.position.set(0.68, 0, -0.04)
  floorLamp.rotation.y = -0.28
  lampsSetGroup.add(floorLamp)

  const fBasePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.235, 0.045),
    new THREE.Vector2(0.21, 0.072),
    new THREE.Vector2(0.0, 0.072),
  ]
  const fBaseGeo = new THREE.LatheGeometry(fBasePts, 22)
  applySmoothShading(fBaseGeo)
  const fBase = new THREE.Mesh(fBaseGeo, jblBlackMat)
  fBase.renderOrder = 6
  floorLamp.add(fBase)

  const fArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.06, 0.0),
    new THREE.Vector3(0.0, 1.15, -0.02),
    new THREE.Vector3(-0.08, 1.72, 0.04),
    new THREE.Vector3(-0.34, 1.88, 0.14),
    new THREE.Vector3(-0.56, 1.74, 0.22),
  ])
  const fStemGeo = createTaperedCurveGeo(fArchCurve, 28, 12, 0.026, 0.018, 0.0)
  const fStem = new THREE.Mesh(fStemGeo, lampBrassMat)
  fStem.renderOrder = 6
  floorLamp.add(fStem)

  const fShadeGroup = new THREE.Group()
  fShadeGroup.position.set(-0.56, 1.7, 0.22)
  floorLamp.add(fShadeGroup)

  const fShadePts = [
    new THREE.Vector2(0.0, 0.05),
    new THREE.Vector2(0.07, 0.04),
    new THREE.Vector2(0.21, -0.03),
    new THREE.Vector2(0.26, -0.17),
    new THREE.Vector2(0.24, -0.18),
    new THREE.Vector2(0.18, -0.04),
    new THREE.Vector2(0.0, 0.0),
  ]
  const fShadeGeo = new THREE.LatheGeometry(fShadePts, 24)
  applySmoothShading(fShadeGeo)
  const fShade = new THREE.Mesh(fShadeGeo, lampCreamShadeMat)
  fShade.renderOrder = 7
  fShadeGroup.add(fShade)

  const fBulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), warmBulbMat)
  fBulb.position.y = -0.11
  fBulb.renderOrder = 8
  fShadeGroup.add(fBulb)

  const fHalo = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), warmGlowHaloMat)
  fHalo.position.y = -0.16
  fHalo.renderOrder = 8

  trashCanGroup.attach(strayCan)
  const models = {
    espresso: optEspresso,
    milkshake: optMilkshake,
    iced: optIced,
    dango: dangoRoot,
    waffles: wafflesGroup,
    caesar: caesarGroup,
    pizza: pizzaBoxGroup,
    chips: chipsGroup,
    chocolate: chocolateGroup,
    croissant: croissantGroup,
    gummy: gummyBearGroup,
    microwave: microwaveGroup,
    kettle: kettleGroup,
    toaster: toasterGroup,
    blender: blenderGroup,
    dishes: dishesGroup,
    boxes: boxesGroup,
    trashbag: trashBagGroup,
    litter: litterGroup,
    cone: coneGroup,
    trashcan: trashCanGroup,
    bricks: bricksGroup,
    concrete: concreteGroup,
    tires: tiresGroup,
    lamp: lampGroup,
    trafficlight: trafficLightGroup,
    dumpster: dumpsterGroup,
    picnic: picnicTableGroup,
    signs: signsGroup,
    cat: catGroup,
    pots: potsGroup,
    bushes: bushesGroup,
    trees: treesGroup,
    palm: palmGroup,
    fridge: fridgeGroup,
    bar: barCounterGroup,
    table: diningTableGroup,
    fruits: fruitBowlGroup,
    timer: timerGroup,
    kitchen: kitchenSetGroup,
    gadgets: gadgetsGroup,
    lamps: lampsSetGroup,
  }
  for (const [name, model] of Object.entries(models)) {
    model.removeFromParent()
    model.name = name
    model.position.set(0, 0, 0)
  }
  function animate(t, camera, displayOnly = false) {
    // Smooth, joyful 4-legged walking cycle for the Stylized Cat!
    const walkT = displayOnly ? t * 4.8 : 0
    const sA = Math.sin(walkT)
    const cA = displayOnly ? Math.cos(walkT) : 0
    const sB = Math.sin(walkT + Math.PI)
    const cB = displayOnly ? Math.cos(walkT + Math.PI) : 0

    // True FORWARD diagonal-pair cat walk (negative rotation.x swings paw toward +Z forward while lifted!)
    catLegFL.rotation.x = -sA * 0.42
    catLegFL.position.y = -0.04 + Math.max(0, cA) * 0.034
    catLegBR.rotation.x = -sA * 0.4
    catLegBR.position.y = -0.04 + Math.max(0, cA) * 0.03

    catLegFR.rotation.x = -sB * 0.42
    catLegFR.position.y = -0.04 + Math.max(0, cB) * 0.034
    catLegBL.rotation.x = -sB * 0.4
    catLegBL.position.y = -0.04 + Math.max(0, cB) * 0.03

    // Gentle double-frequency walk bounce + light hip roll
    catBodyPivot.position.y = 0.35 + Math.abs(sA) * 0.024
    catBodyPivot.rotation.z = sA * 0.045
    catBodyPivot.rotation.x = Math.cos(walkT * 2.0) * 0.022

    // Friendly head bob + curious gentle look-around
    catHeadPivot.position.y = 0.145 - Math.abs(sA) * 0.01
    catHeadPivot.rotation.z = -sA * 0.04 + Math.sin(t * 0.9) * 0.06
    catHeadPivot.rotation.y = Math.sin(t * 0.65) * 0.16
    catHeadPivot.rotation.x = Math.sin(walkT * 2.0) * 0.035

    // Continuous real-time S-wave bending along the single-mesh cat tail!
    updateCatTailGeometry(catTailGeo, t * 2.5)

    // Natural periodic eye blink (~every 3.6 seconds)
    const blinkPhase = t % 3.6
    const blinkScaleY =
      blinkPhase > 3.42
        ? Math.max(0.08, Math.abs(Math.cos(((blinkPhase - 3.42) / 0.18) * Math.PI)))
        : 1.0
    catEyes.forEach((ep) => {
      ep.scale.y = blinkScaleY
    })

    // Occasional playful right-ear twitch
    const twitchPhase = t % 4.8
    const earTwitch =
      twitchPhase > 4.45 && twitchPhase < 4.72 ? Math.sin((twitchPhase - 4.45) * 28.0) * 0.18 : 0.0
    catEarRight.rotation.z = -0.32 + earTwitch

    if (displayOnly) {
      optEspresso.position.y = Math.sin(t * 1.7 + 0.0) * 0.024
      optEspresso.rotation.z = Math.sin(t * 1.1 + 0.2) * 0.012

      optMilkshake.position.y = Math.sin(t * 1.7 + 1.4) * 0.028
      optMilkshake.rotation.z = Math.sin(t * 1.1 + 1.8) * 0.01

      optIced.position.y = Math.sin(t * 1.7 + 2.8) * 0.024
      optIced.rotation.z = Math.sin(t * 1.1 + 3.1) * 0.012

      dangoGroup.position.y = 1.38 + Math.sin(t * 1.85 + 0.9) * 0.075
      dangoGroup.rotation.z = 0.16 + Math.sin(t * 1.2 + 0.5) * 0.025
    }

    for (let i = 0; i < dangoSparkles.length; i++) {
      const sp = dangoSparkles[i]
      const pulse = 0.72 + 0.36 * Math.sin(t * 3.1 + sp.userData.phase)
      const bs = sp.userData.baseScale * pulse
      sp.scale.set(bs * 0.82, bs * 1.15, 1)
      sp.material.opacity = 0.65 + 0.35 * pulse
    }

    // Fade traffic light billboard glow smoothly when viewed from behind so it never bleeds through the backplate
    const tlWorldPos = tlGreenGlowCore.getWorldPosition(new THREE.Vector3())
    const tlToCam = camera.position.clone().sub(tlWorldPos).normalize()
    const tlFront = new THREE.Vector3(0, 0, 1).applyQuaternion(
      tlHeadGroup.getWorldQuaternion(new THREE.Quaternion()),
    )
    const tlFaceDot = Math.max(0, Math.min(1, (tlToCam.dot(tlFront) + 0.08) * 3.0))
    tlGlowOuterMat.opacity = 0.72 * tlFaceDot
    tlGlowCoreMat.opacity = 0.78 * tlFaceDot

    // Gentle warm interior pulse & front-facing fade for the microwave window glow
    const mwWorldPos = mwWindowGlow.getWorldPosition(new THREE.Vector3())
    const mwToCam = camera.position.clone().sub(mwWorldPos).normalize()
    const mwFront = new THREE.Vector3(0, 0, 1).applyQuaternion(
      microwaveGroup.getWorldQuaternion(new THREE.Quaternion()),
    )
    const mwFaceDot = Math.max(0, Math.min(1, (mwToCam.dot(mwFront) + 0.05) * 2.8))
    mwGlowMat.opacity = (0.36 + 0.08 * Math.sin(t * 3.4)) * mwFaceDot
    blenderBladesPivot.rotation.y = t * 5.2

    // Gentle lively wind sway on trees, palm fronds, bushes & leafy potted plant!
    potLeafySway.rotation.z = Math.sin(t * 2.1 + 0.4) * 0.055
    potLeafySway.rotation.x = Math.cos(t * 1.6) * 0.035

    berryBushPivot.rotation.z = Math.sin(t * 2.2) * 0.045
    berryBushPivot.rotation.x = Math.cos(t * 1.7 + 0.8) * 0.028
    flowerBushPivot.rotation.z = Math.sin(t * 2.4 + 1.3) * 0.05
    flowerBushPivot.rotation.x = Math.cos(t * 1.9 + 0.2) * 0.03

    oakCanopyPivot.rotation.z = Math.sin(t * 1.65) * 0.052
    oakCanopyPivot.rotation.x = Math.cos(t * 1.25 + 0.5) * 0.032

    for (let i = 0; i < pineTierPivots.length; i++) {
      const tp = pineTierPivots[i]
      const amp = 0.025 + i * 0.022
      tp.pivot.rotation.z = tp.baseTilt + Math.sin(t * 1.85 - i * 0.55) * amp
      tp.pivot.rotation.x = Math.cos(t * 1.45 - i * 0.45) * (amp * 0.65)
    }

    const tickStep = Math.floor(t * 2.0) * 0.06
    timerKnobPivot.rotation.y = -Math.PI * 0.5 + (tickStep % (Math.PI * 0.5))
    palmCrownPivot.rotation.z = Math.sin(t * 1.55 + 0.6) * 0.055
    palmCrownPivot.rotation.x = Math.cos(t * 1.2) * 0.032
    for (let i = 0; i < palmFrondPivots.length; i++) {
      const fp = palmFrondPivots[i]
      fp.pivot.rotation.x = fp.baseX + Math.sin(t * 2.3 + fp.phase) * 0.055
    }
  }
  const moving = [
    dangoGroup,
    ...dangoSparkles,
    catBodyPivot,
    catLegFL,
    catLegBR,
    catLegFR,
    catLegBL,
    catHeadPivot,
    ...catEyes,
    catEarRight,
    blenderBladesPivot,
    potLeafySway,
    berryBushPivot,
    flowerBushPivot,
    oakCanopyPivot,
    ...pineTierPivots.map((p) => p.pivot),
    timerKnobPivot,
    palmCrownPivot,
    ...palmFrondPivots.map((p) => p.pivot),
  ]
  return { models, animate, moving, catTailGeo }
}
