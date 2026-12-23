// Throw Treats for Pets — World builder (Plaza, 5 Plots, Glowing Throw Line, Biome 1 Snowy Village Tunnel).
// Uses Lake Park lighting (toonSun + skybox) and batches all static geometry for ultra-low draw calls.

import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paint, clock } from '../mesh.js'
import { toonSun } from '../shadows.js'
import {
  PLOTS,
  PLOT_HALF,
  PULLUP_BAR_LOCAL,
  TREATS_TABLE_LOCAL,
  THROW_LINE_Z,
  THROW_LINE_HALF_W,
  RUNWAY_START_Z,
  BIOME1_END_Z,
  TUNNEL_HALF_W,
  plotToWorld,
  biome1PathCenterX,
} from './catalog.js'
import {
  mat,
  glowMat,
  bake,
  createHamster,
  createBunny,
  createSnowman,
  animateCreature,
  createBirchBar,
  createCookie,
  createTreatsTable,
  createLogCabin,
  createFestivePine,
  createLanternPost,
  createGiftBox,
  createGiftStack,
  createCandyCane,
  createCandyArch,
  createSnowdrift,
  createWoodFenceRun,
  createSignPost,
} from './models.js'

function createSkybox(scene) {
  let matList
  if (typeof document !== 'undefined') {
    const loader = new T.TextureLoader().setPath('./skybox/')
    matList = ['Right.webp', 'Left.webp', 'Top.webp', 'Bottom.webp', 'Back.webp', 'Front.webp'].map(
      (name) => {
        const tex = loader.load(name)
        tex.colorSpace = T.SRGBColorSpace
        tex.wrapS = T.ClampToEdgeWrapping
        tex.wrapT = T.ClampToEdgeWrapping
        tex.generateMipmaps = false
        tex.minFilter = T.LinearFilter
        tex.magFilter = T.LinearFilter
        return new T.MeshBasicMaterial({
          map: tex,
          side: T.BackSide,
          depthWrite: false,
          fog: false,
          toneMapped: false,
        })
      },
    )
  } else {
    matList = new T.MeshBasicMaterial({ color: 0xb6e3ff, side: T.BackSide, depthWrite: false, fog: false })
  }
  const box = new T.Mesh(new T.BoxGeometry(180, 180, 180), matList)
  box.frustumCulled = false
  box.renderOrder = -1
  scene.add(box)
  return box
}

// Single-draw-call procedural snowy checkerboard floor with Biome 1 winding golden path & plot pads.
function createSnowGround() {
  const material = paint({
    color: 0xffffff,
    rim: 0,
    gloss: 0.02,
    declarations: `
      float hash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * .1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float pathCenterX(float z) {
        float u = max(0., ${RUNWAY_START_Z.toFixed(1)} - z);
        return sin(u * 0.088) * 1.45 + sin(u * 0.21 + 0.7) * 0.35;
      }
    `,
    fragment: `
      vec2 p = pos.xz;
      vec2 tileUv = p / 1.6;
      vec2 fw = fwidth(tileUv);
      float mip = max(fw.x, fw.y);
      float seamFade = 1. - smoothstep(0.05, 0.22, mip);
      vec2 cell = floor(tileUv);
      float checker = mod(cell.x + cell.y, 2.0);
      vec2 local = abs(fract(tileUv) - 0.5);
      float edgeDist = max(local.x, local.y);
      float aa = max(0.002, 0.55 * mip);
      float grout = smoothstep(0.475 - aa, 0.475 + aa, edgeDist) * seamFade;

      // Crisp winter snow checkerboard (matching Snowy Village index art)
      vec3 snowA = vec3(0.955, 0.975, 1.0);
      vec3 snowB = vec3(0.845, 0.905, 0.985);
      vec3 col = mix(snowA, snowB, checker);
      col *= 1.0 - 0.032 * grout;

      // Winding warm golden-terracotta checkerboard path down Biome 1 tunnel
      float inTunnel = smoothstep(${(RUNWAY_START_Z + 1.5).toFixed(1)}, ${(RUNWAY_START_Z - 1.5).toFixed(1)}, p.y)
                     * smoothstep(${(BIOME1_END_Z - 1.0).toFixed(1)}, ${(BIOME1_END_Z + 2.5).toFixed(1)}, p.y);
      float pcx = pathCenterX(p.y);
      float pathHalf = 2.95 + 0.28 * sin(p.y * 0.42);
      float dPath = abs(p.x - pcx) - pathHalf;
      float pathMask = (1.0 - smoothstep(-0.18, 0.16, dPath)) * inTunnel;
      float pathRim = smoothstep(-0.32, -0.04, dPath) * (1.0 - smoothstep(-0.04, 0.24, dPath)) * inTunnel;

      // Warm plaza stone walkways connecting plots to Throw Line
      float mainWalk = (1.0 - smoothstep(2.6, 3.0, abs(p.x)))
                     * smoothstep(-19.5, -17.5, p.y) * (1.0 - smoothstep(12.2, 13.4, p.y));
      float crossWalk = (1.0 - smoothstep(2.1, 2.5, abs(p.y + 1.5)))
                      * (1.0 - smoothstep(19.5, 21.0, abs(p.x)));
      float plazaWalk = max(mainWalk, crossWalk);

      vec3 dirtA = vec3(0.935, 0.615, 0.255);
      vec3 dirtB = vec3(0.865, 0.525, 0.175);
      vec3 dirtCol = mix(dirtA, dirtB, checker);
      dirtCol *= 1.0 - 0.055 * grout;

      vec3 plazaA = vec3(0.95, 0.87, 0.74);
      vec3 plazaB = vec3(0.89, 0.78, 0.63);
      vec3 plazaCol = mix(plazaA, plazaB, checker) * (1.0 - 0.045 * grout);

      col = mix(col, plazaCol, plazaWalk * 0.85);
      col = mix(col, vec3(0.75, 0.84, 0.96), pathRim * 0.45);
      col = mix(col, dirtCol, pathMask);

      // Subtle icy sparkle grain near camera
      float gMip = max(fwidth(p * 32.0).x, fwidth(p * 32.0).y);
      float gFade = 1.0 - smoothstep(0.25, 0.9, gMip);
      col *= mix(1.0, 0.985 + 0.03 * hash21(floor(p * 32.0)), gFade);

      outgoingLight *= col;
    `,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(180, 210).rotateX(-Math.PI / 2), material)
  mesh.position.set(0, 0, -25)
  mesh.matrixAutoUpdate = false
  mesh.updateMatrix()
  return mesh
}

// Stepped terracotta-orange checkerboard canyon walls for Biome 1 (Snowy Village) + rounded snow caps!
function createBiome1Tunnel(scene) {
  const wallMat = paint({
    color: 0xffffff,
    rim: 0.09,
    gloss: 0.02,
    declarations: `
      float wHash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
    `,
    fragment: `
      // Crisp world-space terracotta checkerboard matching Snowy Village reference art
      vec2 grid = floor(vec2(pos.z + pos.x, pos.y) / 1.35);
      float chk = mod(grid.x + grid.y, 2.0);
      vec3 terraA = vec3(0.91, 0.495, 0.195);
      vec3 terraB = vec3(0.80, 0.39, 0.13);
      vec3 wallCol = mix(terraA, terraB, chk);
      wallCol *= 0.96 + 0.05 * wHash(grid);
      // Warm ambient occlusion near ground & bright highlight near snow cap
      wallCol *= 0.78 + 0.24 * smoothstep(0.0, 4.5, pos.y);
      outgoingLight *= wallCol;
    `,
  })

  const wallGroup = new T.Group()
  const snowGroup = new T.Group()

  // Stepped terrace profiles along Z = -23 .. -83 (matching stepped canyon silhouette)
  const segments = [
    { z0: RUNWAY_START_Z, z1: -35, h: 8.6 },
    { z0: -35, z1: -49, h: 10.6 },
    { z0: -49, z1: -64, h: 9.4 },
    { z0: -64, z1: BIOME1_END_Z - 2, h: 11.4 },
  ]

  for (const side of [-1, 1]) {
    for (const seg of segments) {
      const len = seg.z0 - seg.z1
      const cz = (seg.z0 + seg.z1) / 2
      const thick = 6.4
      const cx = side * (TUNNEL_HALF_W + thick / 2)

      // Main stepped canyon cliff block
      const cliff = new T.Mesh(new RoundedBoxGeometry(thick, seg.h, len + 0.3, 1, 0.18), wallMat)
      cliff.position.set(cx, seg.h / 2 - 0.1, cz)
      wallGroup.add(cliff)

      // Thick overhanging rounded snow cap on top of each cliff step
      const cap = new T.Mesh(
        new RoundedBoxGeometry(thick + 0.55, 0.85, len + 0.55, 2, 0.24),
        mat(0xf8fbff, 0.04),
      )
      cap.position.set(cx - side * 0.15, seg.h + 0.22, cz)
      snowGroup.add(cap)

      // Soft blue-white snow lip dripping along inner canyon rim
      const dripCount = Math.floor(len / 3.2)
      for (let i = 0; i < dripCount; i++) {
        const dz = seg.z1 + 1.6 + i * 3.2
        const dripH = 0.55 + ((i * 7 + (side > 0 ? 3 : 0)) % 3) * 0.28
        const drip = new T.Mesh(
          new RoundedBoxGeometry(0.45, dripH, 1.45, 1, 0.14),
          mat(0xdceaff, 0.03),
        )
        drip.position.set(side * (TUNNEL_HALF_W - 0.05), seg.h - dripH * 0.32, dz)
        snowGroup.add(drip)
      }
    }

    // Outer flanking cliffs framing the entrance at Z = RUNWAY_START_Z
    const wing = new T.Mesh(new RoundedBoxGeometry(20, 6.2, 4.5, 1, 0.2), wallMat)
    wing.position.set(side * (TUNNEL_HALF_W + 10.2), 3.0, RUNWAY_START_Z - 1.5)
    wallGroup.add(wing)
    const wingCap = new T.Mesh(
      new RoundedBoxGeometry(20.6, 0.78, 5.1, 2, 0.22),
      mat(0xf8fbff, 0.04),
    )
    wingCap.position.set(side * (TUNNEL_HALF_W + 10.2), 6.25, RUNWAY_START_Z - 1.5)
    snowGroup.add(wingCap)
  }

  // Far end horizon marker (end of Biome 1 / preview gate to Biome 2 Pine Forest)
  const endGate = new T.Group()
  for (const side of [-1, 1]) {
    const post = new T.Mesh(new RoundedBoxGeometry(1.1, 6.4, 1.1, 1, 0.12), mat(0x8a5229, 0.06))
    post.position.set(side * 5.2, 3.2, BIOME1_END_Z)
    endGate.add(post)
    const cap = new T.Mesh(new RoundedBoxGeometry(1.38, 0.5, 1.38, 1, 0.14), mat(0xffffff, 0.04))
    cap.position.set(side * 5.2, 6.55, BIOME1_END_Z)
    endGate.add(cap)
  }
  const beam = new T.Mesh(new RoundedBoxGeometry(11.6, 0.9, 1.0, 1, 0.14), mat(0x219b50, 0.08))
  beam.position.set(0, 6.2, BIOME1_END_Z)
  endGate.add(beam)
  const beamSnow = new T.Mesh(new RoundedBoxGeometry(11.9, 0.42, 1.18, 1, 0.14), mat(0xffffff, 0.04))
  beamSnow.position.set(0, 6.72, BIOME1_END_Z)
  endGate.add(beamSnow)
  bake(endGate)
  endGate.updateMatrixWorld(true)
  endGate.traverse((n) => (n.matrixAutoUpdate = false))

  bake(snowGroup)
  wallGroup.updateMatrixWorld(true)
  wallGroup.traverse((n) => (n.matrixAutoUpdate = false))
  snowGroup.updateMatrixWorld(true)
  snowGroup.traverse((n) => (n.matrixAutoUpdate = false))

  scene.add(wallGroup, snowGroup, endGate)
}

// Animated glowing cyan-white Throw Line strips (1 InstancedMesh draw call, exact glowLine.ts feel)
function createGlowingThrowLine(scene) {
  const count = 24
  const length = THROW_LINE_HALF_W * 2
  const geo = new RoundedBoxGeometry(0.82, 0.08, 0.22, 1, 0.03)
  const material = new T.MeshBasicMaterial({ color: 0x74f7ff })
  const mesh = new T.InstancedMesh(geo, material, count)
  mesh.frustumCulled = false
  scene.add(mesh)

  // Soft icy glow rail underneath
  const rail = new T.Mesh(
    new T.PlaneGeometry(length, 0.46).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0x38d8ff, transparent: true, opacity: 0.34, depthWrite: false }),
  )
  rail.position.set(0, 0.015, THROW_LINE_Z)
  rail.matrixAutoUpdate = false
  rail.updateMatrix()
  scene.add(rail)

  const dummy = new T.Object3D()
  const spacing = length / count
  function update(t) {
    for (let i = 0; i < count; i++) {
      const offset = (t * 1.65 + i * spacing) % length
      const x = -THROW_LINE_HALF_W + offset
      const edge = Math.min(offset, length - offset)
      const fade = Math.min(1, edge / 1.2)
      dummy.position.set(x, 0.045, THROW_LINE_Z)
      dummy.scale.set(fade, fade, fade)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  update(0)
  return update
}

// Falling snowflakes — 1 GPU InstancedBufferGeometry draw call (inspired by Lake Park petals)
function createSnowfall(scene) {
  const geo = new T.InstancedBufferGeometry()
  const base = new T.OctahedronGeometry(0.075, 0)
  geo.setAttribute('position', base.attributes.position)
  geo.setIndex(base.index)
  geo.instanceCount = 240
  const material = new T.ShaderMaterial({
    uniforms: { time: clock, focus: { value: new T.Vector3() } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time;
      uniform vec3 focus;
      varying float alpha;
      void main() {
        float id = float(gl_InstanceID);
        vec3 seed = fract((id + 0.5) * vec3(0.75487767, 0.56984029, 0.438579));
        float y = fract(seed.y - time * (0.07 + 0.04 * seed.z));
        float phase = 6.28318 * seed.x + time * (1.2 + seed.z);
        vec3 offset = vec3(
          (seed.x - 0.5) * 44.0 + sin(phase) * 0.9,
          y * 12.0,
          (seed.z - 0.5) * 44.0 + cos(phase * 0.8) * 0.9
        );
        vec3 world = vec3(focus.x, 0.0, focus.z) + offset;
        float s = (0.7 + 0.85 * seed.x) * smoothstep(0.0, 0.12, min(y, 1.0 - y));
        alpha = 0.82 * smoothstep(0.0, 0.15, min(y, 1.0 - y));
        gl_Position = projectionMatrix * viewMatrix * vec4(world + position * s, 1.0);
      }
    `,
    fragmentShader: `
      varying float alpha;
      void main() {
        gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
      }
    `,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = false
  scene.add(mesh)
  return (x, z) => material.uniforms.focus.value.set(x, 0, z)
}

export function buildTreatsWorld(scene) {
  scene.background = new T.Color(0x98dcff)
  scene.fog = new T.Fog(0xd5efff, 34, 98)
  scene.add(toonSun())
  const skybox = createSkybox(scene)
  scene.add(createSnowGround())
  createBiome1Tunnel(scene)
  const updateThrowLine = createGlowingThrowLine(scene)
  const updateSnow = createSnowfall(scene)

  const obstacles = []
  const staticDecor = new T.Group()
  const pullupBars = []
  const tables = []
  const displayCookies = []

  function placeStatic(obj, x, y, z, yaw = 0) {
    obj.position.set(x, y, z)
    obj.rotation.y = yaw
    staticDecor.add(obj)
    return obj
  }

  // ---- 1. Build 5 Fenced Player Plots + Birch Pull-up Bar #1 + Treats Table + Cookie #1 ----
  for (const plot of PLOTS) {
    const plotGroup = new T.Group()
    plotGroup.position.set(plot.cx, 0, plot.cz)
    plotGroup.rotation.y = plot.yaw

    // Cozy raised snow-rimmed plot floor slab
    const pad = new T.Mesh(
      new RoundedBoxGeometry(PLOT_HALF * 2, 0.12, PLOT_HALF * 2, 1, 0.05),
      mat(0xeef5ff, 0.03),
    )
    pad.position.set(0, 0.04, 0)
    plotGroup.add(pad)

    // Wooden fence on back (+Z local) and left/right (±X local), open front (-Z local) with corner posts
    const backFence = createWoodFenceRun(PLOT_HALF * 2)
    backFence.position.set(0, 0, PLOT_HALF)
    plotGroup.add(backFence)

    for (const s of [-1, 1]) {
      const sideFence = createWoodFenceRun(PLOT_HALF * 2)
      sideFence.position.set(s * PLOT_HALF, 0, 0)
      sideFence.rotation.y = Math.PI / 2
      plotGroup.add(sideFence)

      // Front partial fence wings leaving a wide 5.6m center gate
      const frontWing = createWoodFenceRun(3.2)
      frontWing.position.set(s * (PLOT_HALF - 1.6), 0, -PLOT_HALF)
      plotGroup.add(frontWing)

      // Front gate corner snow-capped lantern pillar
      const post = new T.Mesh(new RoundedBoxGeometry(0.42, 1.45, 0.42, 1, 0.06), mat(0x8b5228, 0.05))
      post.position.set(s * 2.9, 0.72, -PLOT_HALF)
      plotGroup.add(post)
      const lamp = new T.Mesh(new RoundedBoxGeometry(0.28, 0.28, 0.28, 1, 0.05), glowMat(0xffe96b))
      lamp.position.set(s * 2.9, 1.56, -PLOT_HALF)
      plotGroup.add(lamp)
      const cap = new T.Mesh(new RoundedBoxGeometry(0.46, 0.14, 0.46, 1, 0.05), mat(0xffffff, 0.04))
      cap.position.set(s * 2.9, 1.74, -PLOT_HALF)
      plotGroup.add(cap)
    }

    // Cozy holiday corner gifts & candy cane inside plot
    const cornerGift = createGiftStack()
    cornerGift.scale.setScalar(0.72)
    cornerGift.position.set(PLOT_HALF - 1.5, 0.1, PLOT_HALF - 1.5)
    cornerGift.rotation.y = -0.6
    plotGroup.add(cornerGift)

    const cornerCane = createCandyCane(true, 0.78)
    cornerCane.position.set(-PLOT_HALF + 1.5, 0.1, PLOT_HALF - 1.5)
    cornerCane.rotation.y = 0.7
    plotGroup.add(cornerCane)

    staticDecor.add(plotGroup)

    // Register plot fence collisions in world space (back + left + right walls)
    const backW = plotToWorld(plot, 0, PLOT_HALF)
    const leftW = plotToWorld(plot, -PLOT_HALF, 0)
    const rightW = plotToWorld(plot, PLOT_HALF, 0)
    const rotated = Math.abs(Math.sin(plot.yaw)) > 0.5
    obstacles.push(
      { type: 'box', x: backW.x, z: backW.z, hw: rotated ? 0.35 : PLOT_HALF, hd: rotated ? PLOT_HALF : 0.35 },
      { type: 'box', x: leftW.x, z: leftW.z, hw: rotated ? PLOT_HALF : 0.35, hd: rotated ? 0.35 : PLOT_HALF },
      { type: 'box', x: rightW.x, z: rightW.z, hw: rotated ? PLOT_HALF : 0.35, hd: rotated ? 0.35 : PLOT_HALF },
    )

    // Pull-up Bar #1 (Birch Log Bar) at plot front-right
    const barPos = plotToWorld(plot, PULLUP_BAR_LOCAL[0], PULLUP_BAR_LOCAL[1])
    placeStatic(createBirchBar(), barPos.x, 0, barPos.z, plot.yaw)

    // Animated pulsing cyan workout ring in front of the Birch Bar
    const ring = new T.Mesh(
      new T.RingGeometry(1.18, 1.38, 40).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0x45f2ff, transparent: true, opacity: 0.78, depthWrite: false }),
    )
    ring.position.set(barPos.x, 0.025, barPos.z)
    scene.add(ring)

    pullupBars.push({ plotNumber: plot.number, x: barPos.x, z: barPos.z, yaw: plot.yaw, ring })
    // Collision only on the two birch posts so player can walk right under the crossbar!
    for (const s of [-1.38, 1.38]) {
      const c = Math.cos(plot.yaw)
      const sn = Math.sin(plot.yaw)
      obstacles.push({ type: 'circle', x: barPos.x + s * c, z: barPos.z - s * sn, r: 0.72 })
    }

    // Festive Treats Table + Chocolate Cookie #1 at plot front-left
    const tblPos = plotToWorld(plot, TREATS_TABLE_LOCAL[0], TREATS_TABLE_LOCAL[1])
    placeStatic(createTreatsTable(), tblPos.x, 0, tblPos.z, plot.yaw)

    const cookie = createCookie()
    cookie.scale.setScalar(0.95)
    cookie.position.set(tblPos.x, 1.38, tblPos.z)
    scene.add(cookie)
    displayCookies.push({ mesh: cookie, baseY: 1.38, phase: plot.number * 1.3 })

    tables.push({ plotNumber: plot.number, x: tblPos.x, z: tblPos.z, yaw: plot.yaw })
    obstacles.push({ type: 'circle', x: tblPos.x, z: tblPos.z, r: 1.28 })
  }

  // ---- 2. Plaza Perimeter Decor & Throw Line Flanks (exact festive atmosphere) ----
  // Candy Cane Archways framing the glowing Throw Line entrance
  placeStatic(createCandyArch(1.05), -14.2, 0, THROW_LINE_Z + 1.4, 0.22)
  placeStatic(createCandyArch(1.05), 14.2, 0, THROW_LINE_Z + 1.4, -0.22)
  obstacles.push(
    { type: 'circle', x: -14.2, z: THROW_LINE_Z + 1.4, r: 1.8 },
    { type: 'circle', x: 14.2, z: THROW_LINE_Z + 1.4, r: 1.8 },
  )

  // Gift piles & candy canes along plaza wings
  placeStatic(createGiftStack(), -17.2, 0, THROW_LINE_Z + 2.8, 0.5)
  placeStatic(createGiftStack(), 17.2, 0, THROW_LINE_Z + 2.8, -0.5)
  placeStatic(createCandyCane(false, 1.05), -19.2, 0, THROW_LINE_Z + 4.8, 0.6)
  placeStatic(createCandyCane(true, 1.05), 19.2, 0, THROW_LINE_Z + 4.8, -0.6)
  placeStatic(createLanternPost(1.05), -11.5, 0, THROW_LINE_Z + 2.2, 0)
  placeStatic(createLanternPost(1.05), 11.5, 0, THROW_LINE_Z + 2.2, Math.PI)
  obstacles.push(
    { type: 'circle', x: -11.5, z: THROW_LINE_Z + 2.2, r: 0.7 },
    { type: 'circle', x: 11.5, z: THROW_LINE_Z + 2.2, r: 0.7 },
  )

  // Festive pines framing the outer plaza perimeter (never obstructing camera!)
  const plazaPines = [
    [-25, -14, true, 1.15],
    [-31, -12, false, 1.3],
    [25, -14, true, 1.15],
    [31, -12, false, 1.3],
    [-25, 11, true, 1.1],
    [25, 11, true, 1.1],
    [-26, 23, false, 1.25],
    [26, 23, false, 1.25],
    [-8, 29, false, 1.18],
    [8, 29, false, 1.18],
    [-21, 29, true, 1.22],
    [21, 29, true, 1.22],
  ]
  for (const [px, pz, deco, s] of plazaPines) {
    placeStatic(createFestivePine(deco, s), px, 0, pz, px * 0.3)
    if (Math.abs(px) < 33 && pz < 26) obstacles.push({ type: 'circle', x: px, z: pz, r: 1.5 * s })
  }

  // ---- 3. Biome 1 (Snowy Village) Tunnel Decor — strictly on flanks so center path stays 100% open! ----
  const cabins = [
    { x: 9.2, z: -31, yaw: -0.45, scale: 1.08 },
    { x: -9.4, z: -43, yaw: 0.42, scale: 1.05 },
    { x: 9.3, z: -57, yaw: -0.38, scale: 1.12 },
    { x: -9.2, z: -70, yaw: 0.36, scale: 1.04 },
  ]
  for (const c of cabins) {
    placeStatic(createLogCabin(c.scale), c.x, 0, c.z, c.yaw)
    obstacles.push({ type: 'circle', x: c.x, z: c.z, r: 2.35 * c.scale })
    // Cute short wooden fence beside each cabin
    const sideSign = Math.sign(c.x)
    const f = createWoodFenceRun(2.6)
    placeStatic(f, c.x - sideSign * 2.4, 0, c.z + 2.4, c.yaw * 0.4)
  }

  const villagePines = [
    [-9.5, -29.5, true, 1.15],
    [10.2, -42.5, true, 1.22],
    [-10.4, -54.5, true, 1.18],
    [9.8, -68.5, true, 1.24],
    [-11.2, -35.5, false, 0.92],
    [11.2, -49.5, false, 0.95],
    [-11.0, -62.5, false, 0.96],
    [11.0, -76.5, true, 1.1],
    [-9.5, -78.5, true, 1.08],
  ]
  for (const [px, pz, deco, s] of villagePines) {
    placeStatic(createFestivePine(deco, s), px, 0, pz, pz * 0.25)
    obstacles.push({ type: 'circle', x: px, z: pz, r: 1.45 * s })
  }

  // Lantern posts & signposts along both borders of the winding path
  for (let i = 0; i < 6; i++) {
    const lz = -27.5 - i * 9.5
    const pcx = biome1PathCenterX(lz)
    const side = i % 2 === 0 ? -1 : 1
    const lx = pcx + side * 4.55
    placeStatic(createLanternPost(0.95), lx, 0, lz, side < 0 ? 0 : Math.PI)
    obstacles.push({ type: 'circle', x: lx, z: lz, r: 0.55 })

    // Opposite side snowdrift & occasional signpost / gift box
    const oppX = pcx - side * 4.7
    placeStatic(createSnowdrift(2.1, 0.65, 1.5), oppX, 0, lz - 1.5, i * 0.8)
    if (i === 1 || i === 4) {
      placeStatic(createSignPost(), oppX + side * 0.4, 0, lz + 1.8, side > 0 ? 0.35 : -0.35)
    } else if (i === 0 || i === 3) {
      placeStatic(createGiftBox(i === 0 ? 0xe8283e : 0x35d6a4, 0xffd236, 0.92), oppX, 0, lz + 1.6, 0.4)
    }
  }

  // Extra snowdrifts hugging canyon cliff bases for soft organic blending
  for (let z = -25; z >= -80; z -= 5.5) {
    for (const side of [-1, 1]) {
      placeStatic(
        createSnowdrift(2.6, 0.8 + ((Math.abs(z) * 3) % 3) * 0.16, 2.2),
        side * (TUNNEL_HALF_W - 0.8),
        0,
        z + side * 1.2,
        z * 0.5,
      )
    }
  }

  // Bake ALL static village & plaza decor into minimal draw calls!
  bake(staticDecor)
  staticDecor.updateMatrixWorld(true)
  staticDecor.traverse((n) => (n.matrixAutoUpdate = false))
  scene.add(staticDecor)

  // ---- 4. Showcase the 3 Test Creatures (Snow Hamster, Snow Bunny, Plump Snowman) ----
  const creatures = []
  function spawnShowcaseCreature(id, x, y, z, yaw, scale = 1.05, phase = 0) {
    const rig = id === 'hamster' ? createHamster() : id === 'bunny' ? createBunny() : createSnowman()
    rig.root.position.set(x, y, z)
    rig.root.rotation.y = yaw
    rig.root.scale.setScalar(scale)
    scene.add(rig.root)
    creatures.push({ rig, id, phase })
    return rig
  }

  // On Plot 2 (starter center plot at cx = 0, cz = 19.5): all 3 test pets on cozy showcase pads!
  const pedestalGroup = new T.Group()
  const starterSpecs = [
    { id: 'hamster', lx: -3.0, lz: 0.4, yaw: 0.25 },
    { id: 'bunny', lx: 0.0, lz: 1.2, yaw: 0.0 },
    { id: 'snowman', lx: 3.0, lz: 0.4, yaw: -0.25 },
  ]
  for (const [idx, s] of starterSpecs.entries()) {
    const wp = plotToWorld(PLOTS[1], s.lx, s.lz)
    // Cute round snow-topped timber showcase pedestal
    const ped = new T.Mesh(new T.CylinderGeometry(0.92, 1.02, 0.28, 16), mat(0x9a5d32, 0.06))
    ped.position.set(wp.x, 0.24, wp.z)
    pedestalGroup.add(ped)
    const snowTop = new T.Mesh(new T.CylinderGeometry(0.86, 0.9, 0.08, 16), mat(0xffffff, 0.04))
    snowTop.position.set(wp.x, 0.4, wp.z)
    pedestalGroup.add(snowTop)
    // Facing North (-Z -> yaw = Math.PI) toward the player spawning in front of Plot 2!
    spawnShowcaseCreature(s.id, wp.x, 0.44, wp.z, Math.PI + s.yaw, 1.08, idx * 1.7)
    obstacles.push({ type: 'circle', x: wp.x, z: wp.z, r: 1.25 })
  }
  bake(pedestalGroup)
  pedestalGroup.updateMatrixWorld(true)
  pedestalGroup.traverse((n) => (n.matrixAutoUpdate = false))
  scene.add(pedestalGroup)

  // Wild test pets hanging out in Biome 1 Snowy Village flanks so exploring the tunnel feels alive!
  spawnShowcaseCreature('hamster', 6.1, 0, -34.5, -1.1, 1.05, 0.4)
  spawnShowcaseCreature('bunny', -6.0, 0, -47.0, 1.0, 1.08, 2.2)
  spawnShowcaseCreature('snowman', 6.2, 0, -61.5, -1.2, 1.05, 4.1)

  // Dynamic flying cookie + reveal pet container (used during active Throw cutscene)
  const flyingCookie = createCookie()
  flyingCookie.visible = false
  scene.add(flyingCookie)

  function update(t, camX, camZ) {
    skybox.position.set(camX, 0, camZ)
    updateThrowLine(t)
    updateSnow(camX, camZ)

    for (const c of displayCookies) {
      c.mesh.position.y = c.baseY + Math.sin(t * 2.4 + c.phase) * 0.05
      c.mesh.rotation.y = Math.sin(t * 1.4 + c.phase) * 0.35 + 0.45
      c.mesh.rotation.x = 0.22
    }

    for (const bar of pullupBars) {
      const pulse = 0.96 + 0.06 * Math.sin(t * 3.0 + bar.plotNumber)
      bar.ring.scale.setScalar(pulse)
    }

    for (const c of creatures) {
      animateCreature(c.rig, t, c.phase)
    }
  }

  return {
    obstacles,
    pullupBars,
    tables,
    flyingCookie,
    update,
  }
}
