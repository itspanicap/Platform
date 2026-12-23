// Throw Treats for Pets — Compact Winter Plaza (Y = 0) + Cliff Drop + Biome 1 Snowy Village Canyon (Y = -7.5)
// Uses Lake Park's toonSun() lighting & skybox, explicit non-vertexColor procedural shaders (never black!),
// baked static geometry, 3D throw ribbon trail, and landing snow burst particles.

import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { toonSun } from '../shadows.js'
import { clock, paint } from '../mesh.js'
import {
  BIOME1_END_Z,
  LANDING_FLOOR_Y,
  PLOTS,
  PLOT_HALF,
  PULLUP_BAR_LOCAL,
  RUNWAY_START_Z,
  THROW_LINE_HALF_W,
  THROW_LINE_Z,
  TREATS_TABLE_LOCAL,
  TUNNEL_HALF_W,
  biome1PathCenterX,
  plotToWorld,
} from './catalog.js'
import {
  animateCreature,
  bake,
  createBirchBar,
  createBunny,
  createCandyArch,
  createCandyCane,
  createCookie,
  createFestivePine,
  createGiftBox,
  createGiftStack,
  createHamster,
  createLanternPost,
  createLogCabin,
  createSignPost,
  createSnowdrift,
  createSnowman,
  createTreatsTable,
  createWoodFenceRun,
  glowMat,
  mat,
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
  const box = new T.Mesh(new T.BoxGeometry(200, 200, 200), matList)
  box.frustumCulled = false
  box.renderOrder = -1
  scene.add(box)
  return box
}

// Procedural bright winter checkerboard material (color !== 0xffffff so paint() keeps vertexColors = false!)
function createSnowFloorMaterial(isTunnelFloor) {
  const m = paint({
    color: 0xfefefe,
    rim: 0,
    gloss: 0.018,
    declarations: `
      float tcHash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * .1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float tcPathCenterX(float z) {
        float u = max(0., ${RUNWAY_START_Z.toFixed(1)} - z);
        return sin(u * 0.092) * 1.35 + sin(u * 0.22 + 0.6) * 0.32;
      }
    `,
    fragment: `
      vec2 p = pos.xz;
      vec2 tileUv = p / 1.45;
      vec2 fw = fwidth(tileUv);
      float mip = max(fw.x, fw.y);
      float seamFade = 1. - smoothstep(0.05, 0.24, mip);
      vec2 cell = floor(tileUv);
      float checker = mod(cell.x + cell.y, 2.0);
      vec2 local = abs(fract(tileUv) - 0.5);
      float edgeDist = max(local.x, local.y);
      float aa = max(0.002, 0.55 * mip);
      float grout = smoothstep(0.472 - aa, 0.472 + aa, edgeDist) * seamFade;

      // Crisp bright winter snow checkerboard
      vec3 snowA = vec3(0.97, 0.985, 1.0);
      vec3 snowB = vec3(0.86, 0.92, 0.99);
      vec3 col = mix(snowA, snowB, checker);
      col *= 1.0 - 0.03 * grout;

      ${
        isTunnelFloor
          ? `
      // Winding warm golden-terracotta checkerboard path down Biome 1 (Snowy Village)
      float pcx = tcPathCenterX(p.y);
      float pathHalf = 2.65 + 0.25 * sin(p.y * 0.44);
      float dPath = abs(p.x - pcx) - pathHalf;
      float pathMask = 1.0 - smoothstep(-0.18, 0.16, dPath);
      float pathRim = smoothstep(-0.34, -0.04, dPath) * (1.0 - smoothstep(-0.04, 0.24, dPath));

      vec3 dirtA = vec3(0.95, 0.64, 0.27);
      vec3 dirtB = vec3(0.87, 0.53, 0.18);
      vec3 dirtCol = mix(dirtA, dirtB, checker) * (1.0 - 0.05 * grout);
      col = mix(col, vec3(0.76, 0.85, 0.97), pathRim * 0.42);
      col = mix(col, dirtCol, pathMask);
      `
          : `
      // Compact plaza stone walkways connecting plots directly to the glowing Throw Line
      float mainWalk = (1.0 - smoothstep(2.3, 2.75, abs(p.x)))
                     * smoothstep(${(THROW_LINE_Z - 2.5).toFixed(1)}, ${(THROW_LINE_Z - 0.8).toFixed(1)}, p.y)
                     * (1.0 - smoothstep(4.2, 5.2, p.y));
      float crossWalk = (1.0 - smoothstep(1.8, 2.2, abs(p.y + 1.2)))
                      * (1.0 - smoothstep(13.0, 14.4, abs(p.x)));
      float plazaWalk = max(mainWalk, crossWalk);
      vec3 plazaA = vec3(0.96, 0.88, 0.74);
      vec3 plazaB = vec3(0.90, 0.79, 0.63);
      vec3 plazaCol = mix(plazaA, plazaB, checker) * (1.0 - 0.045 * grout);
      col = mix(col, plazaCol, plazaWalk * 0.85);
      `
      }

      // Subtle frosty snow sparkle
      float gMip = max(fwidth(p * 28.0).x, fwidth(p * 28.0).y);
      float gFade = 1.0 - smoothstep(0.25, 0.9, gMip);
      col *= mix(1.0, 0.985 + 0.03 * tcHash21(floor(p * 28.0)), gFade);

      outgoingLight *= col;
    `,
  })
  m.vertexColors = false
  return m
}

// Terracotta-orange stepped checkerboard canyon cliff material (explicitly vertexColors = false!)
function createTerracottaWallMaterial() {
  const m = paint({
    color: 0xfefefe,
    rim: 0.09,
    gloss: 0.02,
    fragment: `
      vec2 grid = floor(vec2(pos.z + pos.x, pos.y) / 1.3);
      float chk = mod(grid.x + grid.y, 2.0);
      vec3 terraA = vec3(0.96, 0.61, 0.25);
      vec3 terraB = vec3(0.84, 0.45, 0.16);
      vec3 col = mix(terraA, terraB, chk);
      vec2 loc = abs(fract(vec2(pos.z + pos.x, pos.y) / 1.3) - 0.5);
      float line = smoothstep(0.455, 0.49, max(loc.x, loc.y));
      col *= 1.0 - 0.075 * line;
      outgoingLight *= col;
    `,
  })
  m.vertexColors = false
  return m
}

function buildGroundAndCanyon(scene) {
  // 1. Upper Plaza deck (Y = 0, from Z = RUNWAY_START_Z to Z = +38, X = ±44)
  const plazaGeo = new T.PlaneGeometry(88, 52).rotateX(-Math.PI / 2)
  plazaGeo.translate(0, 0, RUNWAY_START_Z + 26)
  const plazaFloor = new T.Mesh(plazaGeo, createSnowFloorMaterial(false))
  plazaFloor.matrixAutoUpdate = false
  plazaFloor.updateMatrix()
  scene.add(plazaFloor)

  // 2. Lower Biome 1 Snowy Village valley floor (Y = LANDING_FLOOR_Y = -7.5, Z = -10 .. -86)
  const valleyGeo = new T.PlaneGeometry(36, 78).rotateX(-Math.PI / 2)
  valleyGeo.translate(0, LANDING_FLOOR_Y, RUNWAY_START_Z - 37)
  const valleyFloor = new T.Mesh(valleyGeo, createSnowFloorMaterial(true))
  valleyFloor.matrixAutoUpdate = false
  valleyFloor.updateMatrix()
  scene.add(valleyFloor)

  // 3. Stepped Terracotta Canyon Walls + Cliff Drop Face + Rounded Snow Caps
  const wallMat = createTerracottaWallMaterial()
  const cliffGroup = new T.Group()
  const snowCaps = new T.Group()

  // Cliff drop face right under RUNWAY_START_Z (from Y = -7.5 up to Y = 0)
  const cliffFaceGeo = new T.BoxGeometry(TUNNEL_HALF_W * 2 + 18, Math.abs(LANDING_FLOOR_Y) + 0.4, 2.2)
  cliffFaceGeo.translate(0, LANDING_FLOOR_Y * 0.5 - 0.1, RUNWAY_START_Z + 1.0)
  cliffGroup.add(new T.Mesh(cliffFaceGeo, wallMat))

  // Crisp overhanging snow lip along the cliff edge
  const cliffLip = new T.Mesh(
    new RoundedBoxGeometry(TUNNEL_HALF_W * 2 + 2.4, 0.45, 1.3, 2, 0.16),
    mat(0xfafcff, 0.04),
  )
  cliffLip.position.set(0, -0.1, RUNWAY_START_Z + 0.15)
  snowCaps.add(cliffLip)

  // Side canyon walls running along Biome 1 (Z = RUNWAY_START_Z .. BIOME1_END_Z - 6)
  const totalZ = Math.abs(BIOME1_END_Z - RUNWAY_START_Z) + 8
  const stepZ = 7.2
  const segCount = Math.ceil(totalZ / stepZ)

  for (let side = -1; side <= 1; side += 2) {
    // Wing walls connecting plaza flanks seamlessly into the canyon entrance
    const wingGeo = new T.BoxGeometry(16, 10.5, 4.4)
    wingGeo.translate(side * (TUNNEL_HALF_W + 7.6), LANDING_FLOOR_Y + 5.2, RUNWAY_START_Z + 1.8)
    cliffGroup.add(new T.Mesh(wingGeo, wallMat))

    const wingCap = new T.Mesh(
      new RoundedBoxGeometry(16.6, 1.2, 5.0, 2, 0.35),
      mat(0xffffff, 0.04),
    )
    wingCap.position.set(side * (TUNNEL_HALF_W + 7.6), LANDING_FLOOR_Y + 10.7, RUNWAY_START_Z + 1.8)
    snowCaps.add(wingCap)

    for (let i = 0; i < segCount; i++) {
      const zCenter = RUNWAY_START_Z - i * stepZ - stepZ * 0.5
      const h = 11.4 + Math.sin(i * 1.15 + side * 0.9) * 1.35 + (i % 2) * 0.6
      const w = 6.4
      const xIn = side * (TUNNEL_HALF_W + w * 0.5 + ((i % 3) - 1) * 0.25)

      const blockGeo = new T.BoxGeometry(w, h, stepZ + 0.35)
      blockGeo.translate(xIn, LANDING_FLOOR_Y + h * 0.5 - 0.2, zCenter)
      cliffGroup.add(new T.Mesh(blockGeo, wallMat))

      // Rounded overhanging snowy cap on top of each canyon wall segment
      const cap = new T.Mesh(
        new RoundedBoxGeometry(w + 0.9, 1.18, stepZ + 0.75, 2, 0.36),
        mat(0xffffff, 0.04),
      )
      cap.position.set(xIn - side * 0.22, LANDING_FLOOR_Y + h + 0.2, zCenter)
      snowCaps.add(cap)

      // Outer taller background ridge silhouette
      const backH = h + 3.2 + (i % 3) * 0.8
      const backGeo = new T.BoxGeometry(9.0, backH, stepZ + 0.8)
      backGeo.translate(xIn + side * 6.4, LANDING_FLOOR_Y + backH * 0.5 - 0.2, zCenter)
      cliffGroup.add(new T.Mesh(backGeo, wallMat))

      const backCap = new T.Mesh(
        new RoundedBoxGeometry(9.4, 1.25, stepZ + 1.0, 2, 0.38),
        mat(0xf4f9ff, 0.03),
      )
      backCap.position.set(xIn + side * 6.4, LANDING_FLOOR_Y + backH + 0.2, zCenter)
      snowCaps.add(backCap)
    }
  }

  // Soft snowy end gate closing Biome 1 cleanly
  const endWallGeo = new T.BoxGeometry(TUNNEL_HALF_W * 2 + 12, 13.5, 4.5)
  endWallGeo.translate(0, LANDING_FLOOR_Y + 6.5, BIOME1_END_Z - 4.0)
  cliffGroup.add(new T.Mesh(endWallGeo, wallMat))
  const endCap = new T.Mesh(
    new RoundedBoxGeometry(TUNNEL_HALF_W * 2 + 12.6, 1.4, 5.2, 2, 0.4),
    mat(0xffffff, 0.04),
  )
  endCap.position.set(0, LANDING_FLOOR_Y + 13.5, BIOME1_END_Z - 4.0)
  snowCaps.add(endCap)

  // Merge all cliff boxes into 1 single draw call!
  const cliffPosCount = cliffGroup.children.reduce((n, m) => n + m.geometry.attributes.position.count, 0)
  const cliffIdxCount = cliffGroup.children.reduce(
    (n, m) => n + (m.geometry.index?.count ?? m.geometry.attributes.position.count),
    0,
  )
  const posArr = new Float32Array(cliffPosCount * 3)
  const normArr = new Float32Array(cliffPosCount * 3)
  const idxArr = cliffPosCount > 65535 ? new Uint32Array(cliffIdxCount) : new Uint16Array(cliffIdxCount)
  let vStart = 0
  let iCursor = 0
  for (const m of cliffGroup.children) {
    const g = m.geometry
    posArr.set(g.attributes.position.array, vStart * 3)
    normArr.set(g.attributes.normal.array, vStart * 3)
    if (g.index) {
      for (let k = 0; k < g.index.array.length; k++) idxArr[iCursor++] = vStart + g.index.array[k]
    } else {
      for (let k = 0; k < g.attributes.position.count; k++) idxArr[iCursor++] = vStart + k
    }
    vStart += g.attributes.position.count
    g.dispose()
  }
  const mergedCliffGeo = new T.BufferGeometry()
  mergedCliffGeo.setAttribute('position', new T.BufferAttribute(posArr, 3))
  mergedCliffGeo.setAttribute('normal', new T.BufferAttribute(normArr, 3))
  mergedCliffGeo.setIndex(new T.BufferAttribute(idxArr, 1))
  const mergedCliff = new T.Mesh(mergedCliffGeo, wallMat)
  mergedCliff.matrixAutoUpdate = false
  mergedCliff.updateMatrix()
  scene.add(mergedCliff)

  bake(snowCaps)
  snowCaps.updateMatrixWorld(true)
  snowCaps.traverse((n) => (n.matrixAutoUpdate = false))
  scene.add(snowCaps)
}

// Animated glowing Throw Line (ported 1:1 from glowLine.ts: 24 travelling glowing dashes!)
function createGlowingThrowLine(scene) {
  const count = 24
  const length = THROW_LINE_HALF_W * 2
  const geo = new T.BoxGeometry(0.72, 0.08, 0.18)
  const m = new T.MeshBasicMaterial({ color: 0xffffff })
  const inst = new T.InstancedMesh(geo, m, count)
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(inst)

  // Soft glowing ribbon strip beneath the travelling dashes
  const halo = new T.Mesh(
    new T.PlaneGeometry(length + 0.6, 0.72).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      color: 0x8cf4ff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  )
  halo.position.set(0, 0.014, THROW_LINE_Z)
  halo.matrixAutoUpdate = false
  halo.updateMatrix()
  scene.add(halo)

  const dummy = new T.Object3D()
  const spacing = length / count
  return (t) => {
    for (let i = 0; i < count; i++) {
      const offset = (t * 1.5 + i * spacing) % length
      const x = -THROW_LINE_HALF_W + offset
      const edgeDist = Math.min(offset, length - offset)
      const fade = Math.min(1, edgeDist / 1.0)
      dummy.position.set(x, 0.045, THROW_LINE_Z)
      dummy.scale.set(fade, fade, fade)
      dummy.updateMatrix()
      inst.setMatrixAt(i, dummy.matrix)
    }
    inst.instanceMatrix.needsUpdate = true
  }
}

// Single-draw-call GPU animated snowfall
function createSnowfall(scene) {
  const count = 160
  const baseGeo = new T.CircleGeometry(0.085, 6)
  const geo = new T.InstancedBufferGeometry()
  geo.index = baseGeo.index
  geo.attributes.position = baseGeo.attributes.position

  const seeds = new Float32Array(count * 3)
  const phases = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) {
    seeds[i * 3] = (Math.random() - 0.5) * 44
    seeds[i * 3 + 1] = Math.random() * 18
    seeds[i * 3 + 2] = (Math.random() - 0.5) * 44
    phases[i * 2] = Math.random() * 6.283
    phases[i * 2 + 1] = 0.65 + Math.random() * 0.75
  }
  geo.setAttribute('aSeed', new T.InstancedBufferAttribute(seeds, 3))
  geo.setAttribute('aPhase', new T.InstancedBufferAttribute(phases, 2))
  geo.instanceCount = count

  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: clock,
      focus: { value: new T.Vector3(0, 0, 0) },
    },
    vertexShader: `
      attribute vec3 aSeed;
      attribute vec2 aPhase;
      uniform float time;
      uniform vec3 focus;
      varying float vFade;
      void main() {
        float t = time * aPhase.y;
        vec3 p;
        p.x = mod(aSeed.x - focus.x + sin(t * 0.7 + aPhase.x) * 1.4 + 22.0, 44.0) - 22.0 + focus.x;
        p.z = mod(aSeed.z - focus.z + cos(t * 0.55 + aPhase.x) * 1.4 + 22.0, 44.0) - 22.0 + focus.z;
        p.y = mod(aSeed.y - t * 2.1, 18.0) + focus.y - 6.0;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        mvPos.xy += position.xy * (0.85 + 0.35 * sin(aPhase.x));
        vFade = smoothstep(32.0, 10.0, length(mvPos.xyz));
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying float vFade;
      void main() {
        gl_FragColor = vec4(1.0, 1.0, 1.0, 0.82 * vFade);
      }
    `,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = false
  scene.add(mesh)
  return (x, y, z) => material.uniforms.focus.value.set(x, y, z)
}

// Dynamic tapered 3D flight trail ribbon (ported 1:1 from throwController.ts buildTaperedTrailSections)
function createThrowTrail(scene) {
  const MAX_PTS = 15
  const positions = new Float32Array(MAX_PTS * 2 * 3)
  const indices = []
  for (let i = 0; i < MAX_PTS - 1; i++) {
    const a = i * 2
    const b = a + 1
    const c = a + 2
    const d = a + 3
    indices.push(a, b, c, b, d, c)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.setDrawRange(0, 0)

  const matTrail = new T.MeshBasicMaterial({
    color: 0xe8a848,
    transparent: true,
    opacity: 0.88,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const mesh = new T.Mesh(geo, matTrail)
  mesh.frustumCulled = false
  mesh.visible = false
  scene.add(mesh)

  const points = []
  const tmpColor = new T.Color()

  return {
    reset(x, y, z, colorRgb) {
      points.length = 0
      points.push([x, y, z], [x, y, z + 0.08])
      tmpColor.setRGB(colorRgb[0], colorRgb[1], colorRgb[2])
      matTrail.color.copy(tmpColor)
      mesh.visible = true
      geo.setDrawRange(0, 0)
    },
    clear() {
      points.length = 0
      mesh.visible = false
      geo.setDrawRange(0, 0)
    },
    update(x, y, z, speedSq, baseHalfW, rainbowHue) {
      if (!mesh.visible) return
      if (speedSq > 4) {
        const last = points[0]
        const dx = x - last[0]
        const dy = y - last[1]
        const dz = z - last[2]
        if (dx * dx + dy * dy + dz * dz > 0.075) {
          points.unshift([x, y, z])
          if (points.length > MAX_PTS) points.pop()
        }
      } else if (points.length > 2) {
        points.pop()
      }
      if (points.length < 2) {
        geo.setDrawRange(0, 0)
        return
      }
      if (rainbowHue != null) {
        tmpColor.setHSL(((rainbowHue % 1) + 1) % 1, 0.96, 0.62)
        matTrail.color.copy(tmpColor)
      }
      const count = points.length
      for (let i = 0; i < count; i++) {
        const cur = points[i]
        const prev = points[i > 0 ? i - 1 : i]
        const next = points[i < count - 1 ? i + 1 : i]
        const tx = next[0] - prev[0]
        const tz = next[2] - prev[2]
        const len = Math.hypot(tx, tz)
        const sx = len > 1e-4 ? -tz / len : 1
        const sz = len > 1e-4 ? tx / len : 0
        const u = i / (count - 1)
        const hw = baseHalfW * Math.pow(1 - u, 1.45)
        const base = i * 6
        positions[base] = cur[0] - sx * hw
        positions[base + 1] = cur[1]
        positions[base + 2] = cur[2] - sz * hw
        positions[base + 3] = cur[0] + sx * hw
        positions[base + 4] = cur[1]
        positions[base + 5] = cur[2] + sz * hw
      }
      geo.attributes.position.needsUpdate = true
      geo.setDrawRange(0, (count - 1) * 6)
    },
  }
}

// Snow/dust landing burst particles (ported from landParticles.ts)
function createLandParticles(scene) {
  const MAX = 24
  const geo = new T.IcosahedronGeometry(0.14, 0)
  const m = new T.MeshBasicMaterial({ color: 0xffffff })
  const inst = new T.InstancedMesh(geo, m, MAX)
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  inst.visible = false
  scene.add(inst)

  const pool = Array.from({ length: MAX }, () => ({
    active: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    age: 0,
    life: 0.5,
    scale: 1,
  }))
  const dummy = new T.Object3D()

  return {
    spawn(x, groundY, z, impactSpeed) {
      const power = Math.min(2.2, Math.max(0.7, impactSpeed / 16))
      for (let i = 0; i < MAX; i++) {
        const p = pool[i]
        const a = (i / MAX) * Math.PI * 2 + Math.random() * 0.4
        const spd = (1.6 + Math.random() * 2.8) * power
        p.active = true
        p.x = x + Math.cos(a) * 0.25
        p.y = groundY + 0.14
        p.z = z + Math.sin(a) * 0.25
        p.vx = Math.cos(a) * spd
        p.vy = (2.4 + Math.random() * 3.1) * power
        p.vz = Math.sin(a) * spd
        p.age = 0
        p.life = 0.42 + Math.random() * 0.28
        p.scale = 0.6 + Math.random() * 0.75
      }
      inst.visible = true
    },
    clear() {
      for (const p of pool) p.active = false
      inst.visible = false
    },
    update(dt) {
      if (!inst.visible) return
      let any = false
      for (let i = 0; i < MAX; i++) {
        const p = pool[i]
        if (!p.active) {
          dummy.scale.setScalar(0)
          dummy.updateMatrix()
          inst.setMatrixAt(i, dummy.matrix)
          continue
        }
        p.age += dt
        if (p.age >= p.life) {
          p.active = false
          dummy.scale.setScalar(0)
          dummy.updateMatrix()
          inst.setMatrixAt(i, dummy.matrix)
          continue
        }
        any = true
        p.vy -= 14 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        const s = p.scale * (1 - p.age / p.life)
        dummy.position.set(p.x, p.y, p.z)
        dummy.rotation.set(p.age * 5, p.age * 3, 0)
        dummy.scale.setScalar(Math.max(0.001, s))
        dummy.updateMatrix()
        inst.setMatrixAt(i, dummy.matrix)
      }
      inst.instanceMatrix.needsUpdate = true
      if (!any) inst.visible = false
    },
  }
}

export function buildTreatsWorld(scene) {
  scene.background = new T.Color(0x98dcff)
  scene.fog = new T.Fog(0xd8f1ff, 38, 108)
  scene.add(toonSun())
  const skybox = createSkybox(scene)
  buildGroundAndCanyon(scene)
  const updateThrowLine = createGlowingThrowLine(scene)
  const updateSnow = createSnowfall(scene)
  const trail = createThrowTrail(scene)
  const landParticles = createLandParticles(scene)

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

  // ---- 1. Build 5 Compact Fenced Plots + Birch Pull-up Bar #1 + Treats Table + Cookie #1 ----
  for (const plot of PLOTS) {
    const plotGroup = new T.Group()
    plotGroup.position.set(plot.cx, 0, plot.cz)
    plotGroup.rotation.y = plot.yaw

    // Cozy raised snow-rimmed plot floor slab
    const pad = new T.Mesh(
      new RoundedBoxGeometry(PLOT_HALF * 2, 0.12, PLOT_HALF * 2, 1, 0.05),
      mat(0xf2f7ff, 0.03),
    )
    pad.position.set(0, 0.04, 0)
    plotGroup.add(pad)

    const backFence = createWoodFenceRun(PLOT_HALF * 2)
    backFence.position.set(0, 0, PLOT_HALF)
    plotGroup.add(backFence)

    for (const s of [-1, 1]) {
      const sideFence = createWoodFenceRun(PLOT_HALF * 2)
      sideFence.position.set(s * PLOT_HALF, 0, 0)
      sideFence.rotation.y = Math.PI / 2
      plotGroup.add(sideFence)

      const frontWing = createWoodFenceRun(2.1)
      frontWing.position.set(s * (PLOT_HALF - 1.05), 0, -PLOT_HALF)
      plotGroup.add(frontWing)

      const post = new T.Mesh(new RoundedBoxGeometry(0.38, 1.35, 0.38, 1, 0.05), mat(0x8b5228, 0.05))
      post.position.set(s * 2.35, 0.68, -PLOT_HALF)
      plotGroup.add(post)
      const lamp = new T.Mesh(new RoundedBoxGeometry(0.25, 0.25, 0.25, 1, 0.04), glowMat(0xffe96b))
      lamp.position.set(s * 2.35, 1.46, -PLOT_HALF)
      plotGroup.add(lamp)
      const cap = new T.Mesh(new RoundedBoxGeometry(0.42, 0.12, 0.42, 1, 0.04), mat(0xffffff, 0.04))
      cap.position.set(s * 2.35, 1.63, -PLOT_HALF)
      plotGroup.add(cap)
    }

    const cornerGift = createGiftStack()
    cornerGift.scale.setScalar(0.65)
    cornerGift.position.set(PLOT_HALF - 1.2, 0.1, PLOT_HALF - 1.2)
    cornerGift.rotation.y = -0.6
    plotGroup.add(cornerGift)

    const cornerCane = createCandyCane(true, 0.72)
    cornerCane.position.set(-PLOT_HALF + 1.2, 0.1, PLOT_HALF - 1.2)
    cornerCane.rotation.y = 0.7
    plotGroup.add(cornerCane)

    staticDecor.add(plotGroup)

    const backW = plotToWorld(plot, 0, PLOT_HALF)
    const leftW = plotToWorld(plot, -PLOT_HALF, 0)
    const rightW = plotToWorld(plot, PLOT_HALF, 0)
    const rotated = Math.abs(Math.sin(plot.yaw)) > 0.5
    obstacles.push(
      { type: 'box', x: backW.x, z: backW.z, hw: rotated ? 0.32 : PLOT_HALF, hd: rotated ? PLOT_HALF : 0.32 },
      { type: 'box', x: leftW.x, z: leftW.z, hw: rotated ? PLOT_HALF : 0.32, hd: rotated ? 0.32 : PLOT_HALF },
      { type: 'box', x: rightW.x, z: rightW.z, hw: rotated ? PLOT_HALF : 0.32, hd: rotated ? 0.32 : PLOT_HALF },
    )

    // Pull-up Bar #1 (Birch Log Bar) at plot front-right
    const barPos = plotToWorld(plot, PULLUP_BAR_LOCAL[0], PULLUP_BAR_LOCAL[1])
    placeStatic(createBirchBar(), barPos.x, 0, barPos.z, plot.yaw)

    const ring = new T.Mesh(
      new T.RingGeometry(1.08, 1.28, 36).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0x45f2ff, transparent: true, opacity: 0.78, depthWrite: false }),
    )
    ring.position.set(barPos.x, 0.025, barPos.z)
    scene.add(ring)

    pullupBars.push({ plotNumber: plot.number, x: barPos.x, z: barPos.z, yaw: plot.yaw, ring })
    for (const s of [-1.35, 1.35]) {
      const c = Math.cos(plot.yaw)
      const sn = Math.sin(plot.yaw)
      obstacles.push({ type: 'circle', x: barPos.x + s * c, z: barPos.z - s * sn, r: 0.65 })
    }

    // Festive Treats Table + Chocolate Cookie #1 at plot front-left
    const tblPos = plotToWorld(plot, TREATS_TABLE_LOCAL[0], TREATS_TABLE_LOCAL[1])
    placeStatic(createTreatsTable(), tblPos.x, 0, tblPos.z, plot.yaw)

    const cookie = createCookie()
    cookie.scale.setScalar(0.92)
    cookie.position.set(tblPos.x, 1.38, tblPos.z)
    scene.add(cookie)
    displayCookies.push({ mesh: cookie, baseY: 1.38, phase: plot.number * 1.3 })

    tables.push({ plotNumber: plot.number, x: tblPos.x, z: tblPos.z, yaw: plot.yaw })
    obstacles.push({ type: 'circle', x: tblPos.x, z: tblPos.z, r: 1.22 })
  }

  // ---- 2. Compact Plaza Perimeter Decor framing the Glowing Throw Line ----
  placeStatic(createCandyArch(0.95), -11.6, 0, THROW_LINE_Z + 0.6, 0.18)
  placeStatic(createCandyArch(0.95), 11.6, 0, THROW_LINE_Z + 0.6, -0.18)
  obstacles.push(
    { type: 'circle', x: -11.6, z: THROW_LINE_Z + 0.6, r: 1.65 },
    { type: 'circle', x: 11.6, z: THROW_LINE_Z + 0.6, r: 1.65 },
  )

  placeStatic(createGiftStack(), -14.2, 0, THROW_LINE_Z + 1.8, 0.5)
  placeStatic(createGiftStack(), 14.2, 0, THROW_LINE_Z + 1.8, -0.5)
  placeStatic(createCandyCane(false, 0.95), -15.8, 0, THROW_LINE_Z + 3.4, 0.6)
  placeStatic(createCandyCane(true, 0.95), 15.8, 0, THROW_LINE_Z + 3.4, -0.6)
  placeStatic(createLanternPost(0.95), -9.4, 0, THROW_LINE_Z + 1.3, 0)
  placeStatic(createLanternPost(0.95), 9.4, 0, THROW_LINE_Z + 1.3, Math.PI)
  obstacles.push(
    { type: 'circle', x: -9.4, z: THROW_LINE_Z + 1.3, r: 0.6 },
    { type: 'circle', x: 9.4, z: THROW_LINE_Z + 1.3, r: 0.6 },
  )

  const plazaPines = [
    [-19, -9, true, 1.08],
    [19, -9, true, 1.08],
    [-22, 6, true, 1.12],
    [22, 6, true, 1.12],
    [-18, 15, false, 1.2],
    [18, 15, false, 1.2],
    [-6, 16.5, true, 1.14],
    [6, 16.5, true, 1.14],
  ]
  for (const [px, pz, deco, s] of plazaPines) {
    placeStatic(createFestivePine(deco, s), px, 0, pz, px * 0.3)
    obstacles.push({ type: 'circle', x: px, z: pz, r: 1.4 * s })
  }

  // ---- 3. Biome 1 (Snowy Village) Valley Decor on Y = LANDING_FLOOR_Y (-7.5), strictly on flanks! ----
  const vy = LANDING_FLOOR_Y
  const cabins = [
    { x: 7.8, z: -20.5, yaw: -0.42, scale: 1.02 },
    { x: -7.9, z: -32.5, yaw: 0.4, scale: 1.0 },
    { x: 7.9, z: -46.0, yaw: -0.36, scale: 1.05 },
    { x: -7.8, z: -59.5, yaw: 0.35, scale: 1.0 },
  ]
  for (const c of cabins) {
    placeStatic(createLogCabin(c.scale), c.x, vy, c.z, c.yaw)
    const sideSign = Math.sign(c.x)
    placeStatic(createWoodFenceRun(2.4), c.x - sideSign * 2.1, vy, c.z + 2.2, c.yaw * 0.4)
  }

  const villagePines = [
    [-8.2, -19.0, true, 1.08],
    [8.5, -32.0, true, 1.15],
    [-8.6, -44.5, true, 1.12],
    [8.3, -58.0, true, 1.16],
    [-9.4, -25.5, false, 0.88],
    [9.4, -39.0, false, 0.92],
    [-9.3, -52.0, false, 0.92],
    [9.1, -66.0, true, 1.05],
    [-8.2, -67.5, true, 1.02],
  ]
  for (const [px, pz, deco, s] of villagePines) {
    placeStatic(createFestivePine(deco, s), px, vy, pz, pz * 0.25)
  }

  for (let i = 0; i < 6; i++) {
    const lz = -17.5 - i * 9.4
    const pcx = biome1PathCenterX(lz)
    const side = i % 2 === 0 ? -1 : 1
    placeStatic(createLanternPost(0.92), pcx + side * 4.15, vy, lz, side < 0 ? 0 : Math.PI)
    const oppX = pcx - side * 4.35
    placeStatic(createSnowdrift(1.9, 0.6, 1.4), oppX, vy, lz - 1.4, i * 0.8)
    if (i === 1 || i === 4) {
      placeStatic(createSignPost(), oppX + side * 0.35, vy, lz + 1.6, side > 0 ? 0.35 : -0.35)
    } else if (i === 0 || i === 3) {
      placeStatic(createGiftBox(i === 0 ? 0xe8283e : 0x35d6a4, 0xffd236, 0.86), oppX, vy, lz + 1.4, 0.4)
    }
  }

  for (let z = -15; z >= -70; z -= 5.5) {
    for (const side of [-1, 1]) {
      placeStatic(
        createSnowdrift(2.3, 0.72 + ((Math.abs(z) * 3) % 3) * 0.14, 2.0),
        side * (TUNNEL_HALF_W - 0.7),
        vy,
        z + side * 1.1,
        z * 0.5,
      )
    }
  }

  bake(staticDecor)
  staticDecor.updateMatrixWorld(true)
  staticDecor.traverse((n) => (n.matrixAutoUpdate = false))
  scene.add(staticDecor)

  // ---- 4. Showcase the 3 Test Creatures on Starter Plot 2 + Wild Biome 1 Flanks ----
  const creatures = []
  function spawnShowcaseCreature(id, x, y, z, yaw, scale = 1.0, phase = 0) {
    const rig = id === 'hamster' ? createHamster() : id === 'bunny' ? createBunny() : createSnowman()
    rig.root.position.set(x, y, z)
    rig.root.rotation.y = yaw
    rig.root.scale.setScalar(scale)
    scene.add(rig.root)
    creatures.push({ rig, id, phase })
    return rig
  }

  const pedestalGroup = new T.Group()
  const starterSpecs = [
    { id: 'hamster', lx: -2.4, lz: 0.4, yaw: 0.25 },
    { id: 'bunny', lx: 0.0, lz: 1.0, yaw: 0.0 },
    { id: 'snowman', lx: 2.4, lz: 0.4, yaw: -0.25 },
  ]
  for (const [idx, s] of starterSpecs.entries()) {
    const wp = plotToWorld(PLOTS[1], s.lx, s.lz)
    const ped = new T.Mesh(new T.CylinderGeometry(0.84, 0.94, 0.26, 16), mat(0x9a5d32, 0.06))
    ped.position.set(wp.x, 0.22, wp.z)
    pedestalGroup.add(ped)
    const snowTop = new T.Mesh(new T.CylinderGeometry(0.78, 0.82, 0.07, 16), mat(0xffffff, 0.04))
    snowTop.position.set(wp.x, 0.37, wp.z)
    pedestalGroup.add(snowTop)
    spawnShowcaseCreature(s.id, wp.x, 0.41, wp.z, Math.PI + s.yaw, 1.05, idx * 1.7)
    obstacles.push({ type: 'circle', x: wp.x, z: wp.z, r: 1.15 })
  }
  bake(pedestalGroup)
  pedestalGroup.updateMatrixWorld(true)
  pedestalGroup.traverse((n) => (n.matrixAutoUpdate = false))
  scene.add(pedestalGroup)

  // Wild creatures peeking on the valley flanks in Biome 1
  spawnShowcaseCreature('hamster', 5.2, vy, -24.5, -1.1, 1.0, 0.4)
  spawnShowcaseCreature('bunny', -5.1, vy, -38.0, 1.0, 1.02, 2.2)
  spawnShowcaseCreature('snowman', 5.3, vy, -52.5, -1.2, 1.0, 4.1)

  // Flying cookie (used during throw cutscene) + held cookie (attached near hero during throw aim)
  const flyingCookie = createCookie()
  flyingCookie.visible = false
  scene.add(flyingCookie)

  function update(t, dt, camX, camY, camZ) {
    skybox.position.set(camX, camY, camZ)
    updateThrowLine(t)
    updateSnow(camX, camY, camZ)
    landParticles.update(dt)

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
    trail,
    landParticles,
    update,
  }
}
