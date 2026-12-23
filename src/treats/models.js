// Handcrafted Meowbo-style stylized 3D models for Throw Treats for Pets (Biome 1 vertical slice):
// - 3 animated test creatures: Snow Hamster, Snow Bunny, Plump Snowman
// - Pull-up Bar #1: Birch Log Bar
// - Treat #1: Chocolate Chip Cookie + Festive Treats Table
// - Biome 1 & Plaza Decor: Log Cabin, Festive Pine Tree, Lantern Post, Gifts, Candy Canes, Arch, Fences, Snowdrifts
//
// All static models use `surface()` toon shading and `bake()` geometry batching for minimal draw calls.

import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { surface, addContactShadow } from '../collection/finish.js'
import { batch } from '../collection/pack.js'

const finishes = new Map()
const palette = new Map()

// Shared unit geometries to keep memory and allocation overhead tiny
const sphere16 = new T.SphereGeometry(1, 16, 12)
const sphere10 = new T.SphereGeometry(1, 10, 8)
const cone12 = new T.ConeGeometry(1, 1, 12)
const cyl14 = new T.CylinderGeometry(1, 1, 1, 14)
const cyl10 = new T.CylinderGeometry(1, 1, 1, 10)

export function mat(color, specStrength = 0.08) {
  const key = `${color}_${specStrength}`
  if (!finishes.has(key)) finishes.set(key, surface({ color, specStrength }))
  return finishes.get(key)
}

export function glowMat(color) {
  const key = `glow_${color}`
  if (!finishes.has(key)) finishes.set(key, new T.MeshBasicMaterial({ color }))
  return finishes.get(key)
}

const unlitBatchedMat = new T.MeshBasicMaterial({ vertexColors: true })

function bakeUnlit(root, joints) {
  const inverse = root.matrixWorld.clone().invert()
  const meshes = []
  const collect = (node) => {
    if (node !== root && joints.has(node)) return
    const m = node.material
    if (
      node.isMesh &&
      m?.isMeshBasicMaterial &&
      !m.map &&
      !m.transparent &&
      (!m.vertexColors || node.geometry.attributes.color) &&
      node.matrixWorld.determinant() > 0
    ) {
      meshes.push(node)
    }
    node.children.forEach(collect)
  }
  collect(root)
  if (meshes.length < 2) return
  const count = meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0)
  const pos = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const colors = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const indexCount = meshes.reduce(
    (n, { geometry }) => n + (geometry.index?.count ?? geometry.attributes.position.count),
    0,
  )
  const indices = count > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount)
  const p = new T.Vector3()
  let start = 0
  let cursor = 0
  for (const mesh of meshes) {
    const matrix = new T.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld)
    const g = mesh.geometry
    const { position } = g.attributes
    const vc = mesh.material.vertexColors ? g.attributes.color : null
    const { r, g: gr, b } = mesh.material.color
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(matrix)
      pos.setXYZ(start + i, p.x, p.y, p.z)
      if (vc) colors.setXYZ(start + i, vc.getX(i) * r, vc.getY(i) * gr, vc.getZ(i) * b)
      else colors.setXYZ(start + i, r, gr, b)
    }
    if (g.index) for (const idx of g.index.array) indices[cursor++] = start + idx
    else for (let i = 0; i < position.count; i++) indices[cursor++] = start + i
    start += position.count
    mesh.removeFromParent()
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', pos)
  geo.setAttribute('color', colors)
  geo.setIndex(new T.BufferAttribute(indices, 1))
  root.add(new T.Mesh(geo, unlitBatchedMat))
}

export function bake(root, joints = new Set()) {
  root.updateMatrixWorld(true)
  batch(root, joints, null, palette)
  bakeUnlit(root, joints)
  return root
}

function addMesh(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}

function oval(parent, color, x, y, z, rx, ry = rx, rz = rx, spec = 0.08) {
  const maxR = Math.max(rx, ry, rz)
  const m = addMesh(parent, maxR < 0.14 ? sphere10 : sphere16, mat(color, spec), x, y, z)
  m.scale.set(rx, ry, rz)
  return m
}

function rbox(parent, color, x, y, z, w, h, d, r = 0.06, spec = 0.08) {
  const segs = r < 0.04 ? 1 : 2
  const geo = r > 0 ? new RoundedBoxGeometry(w, h, d, segs, r) : new T.BoxGeometry(w, h, d)
  return addMesh(parent, geo, mat(color, spec), x, y, z)
}

function cyl(parent, color, x, y, z, rTop, rBot, h, spec = 0.08) {
  const geo =
    rTop === rBot
      ? Math.max(rTop, rBot) < 0.14
        ? cyl10
        : cyl14
      : new T.CylinderGeometry(rTop, rBot, h, Math.max(rTop, rBot) < 0.14 ? 10 : 14)
  const m = addMesh(parent, geo, mat(color, spec), x, y, z)
  if (rTop === rBot) m.scale.set(rTop, h, rTop)
  return m
}

function cone(parent, color, x, y, z, r, h, spec = 0.06) {
  const m = addMesh(parent, cone12, mat(color, spec), x, y, z)
  m.scale.set(r, h, r)
  return m
}

// Shared cute stylized face eyes (glossy dark bead, bright iris sheen, crisp white catchlight, rosy cheek)
function addCuteFace(head, { eyeX, eyeY, eyeZ, eyeR, irisColor, blushColor = 0xff85ad, blushY, noseColor, noseY, noseZ, noseScale }) {
  for (const s of [-1, 1]) {
    // Glossy main eye
    oval(head, 0x151522, s * eyeX, eyeY, eyeZ, eyeR, eyeR * 1.15, eyeR * 0.72, 0.48)
    // Colored lower iris crescent
    oval(head, irisColor, s * (eyeX - eyeR * 0.16), eyeY - eyeR * 0.34, eyeZ + eyeR * 0.42, eyeR * 0.56, eyeR * 0.48, eyeR * 0.35, 0.25)
    // Crisp white catchlight sparkle
    const spark = addMesh(head, sphere10, glowMat(0xffffff), s * (eyeX - eyeR * 0.22), eyeY + eyeR * 0.36, eyeZ + eyeR * 0.56)
    spark.scale.set(eyeR * 0.36, eyeR * 0.36, eyeR * 0.22)
    // Rosy cheek blush
    if (blushColor) {
      oval(head, blushColor, s * (eyeX + eyeR * 0.55), blushY, eyeZ - eyeR * 0.12, eyeR * 0.78, eyeR * 0.5, eyeR * 0.38, 0.04)
    }
  }
  if (noseColor) {
    oval(head, noseColor, 0, noseY, noseZ, noseScale[0], noseScale[1], noseScale[2], 0.28)
  }
}

// ============================================================================
// 1. TEST CREATURES (3 Biome 1 heroes, smooth Meowbo style + animated rigs)
// ============================================================================

export function createHamster() {
  const root = new T.Group()
  root.name = 'creature_hamster'
  addContactShadow(root, 0.92, 0.92)

  const bodyPivot = new T.Group()
  bodyPivot.position.set(0, 0.44, 0)
  root.add(bodyPivot)

  // Chubby cream pear-shaped body + snowy white belly patch
  oval(bodyPivot, 0xfce7bf, 0, 0.02, 0, 0.44, 0.4, 0.42, 0.04)
  oval(bodyPivot, 0xffffff, 0, -0.02, 0.16, 0.31, 0.3, 0.3, 0.02)
  // Cozy knitted red scarf around neck + cute draped scarf tail
  const scarf = addMesh(bodyPivot, new T.TorusGeometry(0.355, 0.095, 10, 20), mat(0xe82a3e, 0.06), 0, 0.33, 0.01)
  scarf.rotation.x = Math.PI / 2
  const scarfTail = rbox(bodyPivot, 0xd81f35, 0.17, 0.14, 0.36, 0.13, 0.28, 0.075, 0.03, 0.06)
  scarfTail.rotation.set(-0.22, 0.14, -0.18)
  // Little front paws tucked on chest
  for (const s of [-1, 1]) {
    oval(bodyPivot, 0xff92b5, s * 0.21, 0.06, 0.37, 0.085, 0.07, 0.09, 0.08)
  }

  // Head pivot
  const headPivot = new T.Group()
  headPivot.position.set(0, 0.38, 0.03)
  bodyPivot.add(headPivot)

  // Warm honey-caramel rounded hamster head + puffy white hamster cheeks
  oval(headPivot, 0xdc9d66, 0, 0.28, 0, 0.4, 0.34, 0.37, 0.05)
  oval(headPivot, 0xffffff, 0, 0.16, 0.14, 0.33, 0.2, 0.27, 0.03)
  for (const s of [-1, 1]) {
    // Puffy cheek tufts
    oval(headPivot, 0xffffff, s * 0.34, 0.17, 0.12, 0.16, 0.135, 0.14, 0.02)
    // Cute round hamster ears with pink inner hollow
    const ear = new T.Group()
    ear.position.set(s * 0.24, 0.56, -0.02)
    ear.rotation.z = -s * 0.24
    oval(ear, 0xdc9d66, 0, 0, 0, 0.135, 0.145, 0.08, 0.05)
    oval(ear, 0xff8bb2, 0, -0.01, 0.045, 0.082, 0.09, 0.05, 0.06)
    headPivot.add(ear)
  }
  addCuteFace(headPivot, {
    eyeX: 0.16,
    eyeY: 0.3,
    eyeZ: 0.31,
    eyeR: 0.078,
    irisColor: 0x5c2f1a,
    blushY: 0.18,
    noseColor: 0xff7ca8,
    noseY: 0.21,
    noseZ: 0.39,
    noseScale: [0.072, 0.055, 0.055],
  })

  // Fluffy tiny white pom-pom tail
  const tailPivot = new T.Group()
  tailPivot.position.set(0, -0.06, -0.4)
  bodyPivot.add(tailPivot)
  oval(tailPivot, 0xffffff, 0, 0, -0.04, 0.11, 0.11, 0.11, 0.02)

  // Cute pink feet
  const feet = []
  for (const s of [-1, 1]) {
    const f = new T.Group()
    f.position.set(s * 0.2, 0.08, 0.08)
    oval(f, 0xff8eb4, 0, 0, 0.06, 0.13, 0.075, 0.17, 0.08)
    root.add(f)
    feet.push(f)
  }

  bake(bodyPivot, new Set([headPivot, tailPivot]))
  bake(headPivot)
  bake(tailPivot)
  feet.forEach((f) => bake(f))

  return { root, body: bodyPivot, head: headPivot, tail: tailPivot, feet, animType: 'hop', baseBodyY: 0.44 }
}

export function createBunny() {
  const root = new T.Group()
  root.name = 'creature_bunny'
  addContactShadow(root, 0.88, 0.94)

  const bodyPivot = new T.Group()
  bodyPivot.position.set(0, 0.42, 0)
  root.add(bodyPivot)

  // Soft snowy white rounded torso + warm cream belly
  oval(bodyPivot, 0xfafcff, 0, 0.04, 0, 0.4, 0.42, 0.4, 0.04)
  oval(bodyPivot, 0xfef0d2, 0, 0.0, 0.18, 0.25, 0.29, 0.25, 0.02)
  // Emerald festive collar + crimson berry bow
  const collar = addMesh(bodyPivot, new T.TorusGeometry(0.3, 0.072, 10, 20), mat(0x1da354, 0.08), 0, 0.36, 0.02)
  collar.rotation.x = Math.PI / 2
  oval(bodyPivot, 0xe8283c, 0, 0.35, 0.34, 0.085, 0.075, 0.07, 0.28)
  for (const s of [-1, 1]) {
    oval(bodyPivot, 0xe8283c, s * 0.095, 0.35, 0.33, 0.072, 0.055, 0.05, 0.18)
    // Cute tucked front paws
    oval(bodyPivot, 0xfafcff, s * 0.19, 0.08, 0.34, 0.085, 0.075, 0.1, 0.04)
  }

  // Head pivot
  const headPivot = new T.Group()
  headPivot.position.set(0, 0.4, 0.06)
  bodyPivot.add(headPivot)

  oval(headPivot, 0xffffff, 0, 0.27, 0, 0.36, 0.33, 0.34, 0.04)
  addCuteFace(headPivot, {
    eyeX: 0.15,
    eyeY: 0.29,
    eyeZ: 0.29,
    eyeR: 0.072,
    irisColor: 0xff6ea2,
    blushY: 0.17,
    noseColor: 0xff7aa8,
    noseY: 0.2,
    noseZ: 0.355,
    noseScale: [0.065, 0.05, 0.055],
  })

  // Tall sculpted bunny ears with pink inner hollows
  const ears = []
  for (const s of [-1, 1]) {
    const ear = new T.Group()
    ear.position.set(s * 0.16, 0.54, -0.03)
    ear.rotation.set(-0.08, 0, -s * 0.12)
    oval(ear, 0xffffff, 0, 0.26, 0, 0.105, 0.31, 0.075, 0.04)
    oval(ear, 0xff8ab4, 0, 0.24, 0.042, 0.062, 0.22, 0.045, 0.05)
    headPivot.add(ear)
    ears.push(ear)
  }

  // Fluffy cotton tail
  const tailPivot = new T.Group()
  tailPivot.position.set(0, -0.02, -0.38)
  bodyPivot.add(tailPivot)
  oval(tailPivot, 0xffffff, 0, 0.04, -0.06, 0.16, 0.15, 0.16, 0.02)

  // White bunny feet with pink toes
  const feet = []
  for (const s of [-1, 1]) {
    const f = new T.Group()
    f.position.set(s * 0.19, 0.08, 0.08)
    oval(f, 0xffffff, 0, 0, 0.06, 0.12, 0.075, 0.2, 0.04)
    oval(f, 0xff8bb5, 0, -0.01, 0.21, 0.095, 0.055, 0.08, 0.08)
    root.add(f)
    feet.push(f)
  }

  bake(bodyPivot, new Set([headPivot, tailPivot]))
  bake(headPivot, new Set(ears))
  ears.forEach((e) => bake(e))
  bake(tailPivot)
  feet.forEach((f) => bake(f))

  return { root, body: bodyPivot, head: headPivot, tail: tailPivot, ears, feet, animType: 'hop', baseBodyY: 0.42 }
}

export function createSnowman() {
  const root = new T.Group()
  root.name = 'creature_snowman'
  addContactShadow(root, 1.05, 1.05)

  const bodyPivot = new T.Group()
  bodyPivot.position.set(0, 0.44, 0)
  root.add(bodyPivot)

  // Plump lower snowball + coal buttons
  oval(bodyPivot, 0xf8fbff, 0, 0.04, 0, 0.49, 0.45, 0.48, 0.05)
  for (const [by, bz] of [
    [-0.08, 0.46],
    [0.12, 0.45],
  ]) {
    oval(bodyPivot, 0x181c2c, 0, by, bz, 0.065, 0.065, 0.045, 0.35)
  }

  // Cozy knitted red scarf with draped end
  const scarf = addMesh(bodyPivot, new T.TorusGeometry(0.36, 0.092, 10, 20), mat(0xe82438, 0.06), 0, 0.42, 0)
  scarf.rotation.x = Math.PI / 2
  const tail = rbox(bodyPivot, 0xd41c30, 0.18, 0.21, 0.41, 0.13, 0.28, 0.075, 0.03, 0.06)
  tail.rotation.set(-0.24, 0.16, -0.18)

  // Head pivot
  const headPivot = new T.Group()
  headPivot.position.set(0, 0.46, 0)
  bodyPivot.add(headPivot)

  // Round upper snowball head
  oval(headPivot, 0xffffff, 0, 0.3, 0, 0.37, 0.35, 0.36, 0.05)
  addCuteFace(headPivot, {
    eyeX: 0.15,
    eyeY: 0.34,
    eyeZ: 0.31,
    eyeR: 0.07,
    irisColor: 0x259bff,
    blushY: 0.22,
  })
  // Tapered bright orange carrot nose
  const carrot = cone(headPivot, 0xff7e1a, 0, 0.24, 0.44, 0.068, 0.26, 0.16)
  carrot.rotation.x = Math.PI / 2 + 0.06

  // Classic jaunty black top hat + crimson ribbon + holly leaf & berry
  const hat = new T.Group()
  hat.position.set(0, 0.6, -0.02)
  hat.rotation.set(-0.08, 0, 0.09)
  cyl(hat, 0x181c2c, 0, 0.03, 0, 0.38, 0.4, 0.07, 0.12)
  cyl(hat, 0x1c2135, 0, 0.24, 0, 0.24, 0.26, 0.38, 0.12)
  cyl(hat, 0xe82438, 0, 0.11, 0, 0.268, 0.272, 0.095, 0.1)
  oval(hat, 0x1fa34a, 0.22, 0.17, 0.16, 0.09, 0.05, 0.05, 0.08).rotation.z = 0.5
  oval(hat, 0xf22b44, 0.21, 0.12, 0.21, 0.052, 0.052, 0.052, 0.38)
  headPivot.add(hat)

  // Forked wooden twig arms
  const arms = []
  for (const s of [-1, 1]) {
    const arm = new T.Group()
    arm.position.set(s * 0.45, 0.2, 0)
    const mainTwig = cyl(arm, 0x8a512a, s * 0.18, 0.04, 0, 0.042, 0.052, 0.4, 0.05)
    mainTwig.rotation.z = -s * 1.32
    const forkTwig = cyl(arm, 0x8a512a, s * 0.31, 0.14, 0, 0.028, 0.036, 0.17, 0.05)
    forkTwig.rotation.z = -s * 0.55
    bodyPivot.add(arm)
    arms.push(arm)
  }

  bake(bodyPivot, new Set([headPivot, ...arms]))
  bake(headPivot)
  arms.forEach((a) => bake(a))

  return { root, body: bodyPivot, head: headPivot, arms, animType: 'penguin', baseBodyY: 0.44 }
}

export function createCreatureById(id) {
  if (id === 'bunny') return createBunny()
  if (id === 'snowman') return createSnowman()
  return createHamster()
}

export function animateCreature(rig, t, phase = 0) {
  const u = t + phase
  if (rig.animType === 'hop') {
    const hopCycle = Math.abs(Math.sin(u * 3.1))
    const bounce = Math.pow(hopCycle, 1.6)
    rig.body.position.y = rig.baseBodyY + bounce * 0.18
    rig.body.scale.set(1 + (1 - bounce) * 0.06, 1 - (1 - bounce) * 0.07, 1 + (1 - bounce) * 0.06)
    rig.head.rotation.z = Math.sin(u * 2.1) * 0.09
    rig.head.rotation.x = -0.06 + bounce * 0.12
    if (rig.tail) rig.tail.rotation.y = Math.sin(u * 6.5) * 0.25
    if (rig.ears) {
      rig.ears[0].rotation.z = 0.12 + Math.sin(u * 3.1 - 0.5) * 0.1
      rig.ears[1].rotation.z = -0.12 - Math.sin(u * 3.1 - 0.5) * 0.1
    }
    if (rig.feet) {
      rig.feet[0].position.y = 0.08 + Math.max(0, Math.sin(u * 3.1)) * 0.07
      rig.feet[1].position.y = 0.08 + Math.max(0, -Math.sin(u * 3.1)) * 0.07
    }
  } else {
    // Cheerful snowman waddle + arm wave
    const sway = Math.sin(u * 2.8)
    rig.body.position.y = rig.baseBodyY + Math.abs(sway) * 0.07
    rig.body.rotation.z = sway * 0.1
    rig.head.rotation.z = -sway * 0.07
    rig.head.rotation.y = Math.sin(u * 1.4) * 0.18
    if (rig.arms) {
      rig.arms[0].rotation.z = 0.15 + Math.sin(u * 4.2) * 0.24
      rig.arms[1].rotation.z = -0.15 - Math.sin(u * 4.2 + 0.6) * 0.24
    }
  }
}

// ============================================================================
// 2. PULL-UP BAR #1 — BIRCH LOG BAR (Meowbo stylized)
// ============================================================================

export function createBirchBar() {
  const g = new T.Group()
  g.name = 'pullup_birch'

  // Base wooden workout deck + snow trim
  rbox(g, 0x8f5b32, 0, 0.09, 0, 2.55, 0.18, 1.05, 0.05, 0.05)
  for (const sz of [-0.52, 0.52]) {
    rbox(g, 0xe8f2ff, 0, 0.07, sz, 2.6, 0.12, 0.14, 0.05, 0.04)
  }

  for (const s of [-1, 1]) {
    const px = s * 1.38
    // Sturdy dark-wood snow skids
    rbox(g, 0x6d4224, px, 0.13, 0, 0.62, 0.26, 1.45, 0.07, 0.05)
    rbox(g, 0x8a5832, px, 0.22, 0, 0.5, 0.14, 1.32, 0.05, 0.05)

    // Tall rounded birch log upright trunk
    cyl(g, 0xf3ede1, px, 1.78, 0, 0.26, 0.29, 3.25, 0.05)
    // Diagonal sawn wood top cap
    const topRing = cyl(g, 0xd8a875, px, 3.44, 0, 0.21, 0.24, 0.14, 0.05)
    topRing.rotation.z = s * 0.28

    // Crisp horizontal charcoal birch bark stripes around the trunk
    for (const [by, rotY] of [
      [0.75, 0.2],
      [1.35, 1.4],
      [1.92, -0.5],
      [2.5, 0.8],
    ]) {
      const mark = rbox(g, 0x3b2f2f, px + Math.sin(rotY) * 0.24, by, Math.cos(rotY) * 0.24, 0.22, 0.065, 0.055, 0.02, 0.03)
      mark.rotation.y = rotY
    }

    // Woven rope lashing bands near crossbar height (y = 2.75)
    for (let r = 0; r < 3; r++) {
      const rope = addMesh(g, new T.TorusGeometry(0.285, 0.046, 8, 16), mat(r % 2 ? 0xd9a772 : 0xc08a52, 0.04), px, 2.66 + r * 0.11, 0)
      rope.rotation.x = Math.PI / 2
    }

    // Angled dark timber corner brace under crossbar
    const brace = rbox(g, 0x6b4022, px - s * 0.34, 2.48, 0, 0.18, 0.68, 0.18, 0.04, 0.05)
    brace.rotation.z = s * 0.72
  }

  // Horizontal birch crossbar at y = 2.78 (exact grip height for Chibi!)
  const bar = cyl(g, 0xf3ede1, 0, 2.78, 0, 0.125, 0.125, 2.65, 0.08)
  bar.rotation.z = Math.PI / 2
  // Bright red padded hand-grip wraps
  for (const gx of [-0.48, 0.48]) {
    const grip = cyl(g, 0xe82a3e, gx, 2.78, 0, 0.145, 0.145, 0.44, 0.12)
    grip.rotation.z = Math.PI / 2
  }

  // Left trunk: snow-topped festive pine bough
  const twig = cyl(g, 0x7c4b28, -1.78, 2.1, 0, 0.06, 0.08, 0.56, 0.05)
  twig.rotation.z = 1.2
  oval(g, 0x1a8f49, -1.94, 2.26, 0, 0.28, 0.19, 0.26, 0.05)
  oval(g, 0xffffff, -1.94, 2.38, 0, 0.21, 0.11, 0.2, 0.04)

  // Right trunk: cozy red birdhouse lantern with glowing golden window & snowy roof
  rbox(g, 0xe6293d, 1.84, 1.98, 0, 0.42, 0.48, 0.38, 0.06, 0.1)
  addMesh(g, new RoundedBoxGeometry(0.14, 0.18, 0.12, 1, 0.03), glowMat(0xffef8c), 1.84, 1.98, 0.16)
  cone(g, 0xffffff, 1.84, 2.38, 0, 0.34, 0.32, 0.04)

  // Stacked firewood logs beside right base
  for (const [lx, ly] of [
    [1.92, 0.14],
    [2.16, 0.14],
    [2.04, 0.32],
  ]) {
    const log = cyl(g, 0x8b572d, lx, ly, 0, 0.11, 0.11, 0.72, 0.05)
    log.rotation.x = Math.PI / 2
  }
  oval(g, 0xffffff, 2.04, 0.43, 0, 0.18, 0.08, 0.24, 0.04)

  bake(g)
  addContactShadow(g, 3.6, 1.55)
  return g
}

// ============================================================================
// 3. TREAT #1 — CHOCOLATE CHIP COOKIE & FESTIVE TREATS TABLE
// ============================================================================

export function createCookie() {
  const g = new T.Group()
  g.name = 'treat_cookie'
  // Golden toasted crust outer bevel + warm biscuit top
  cyl(g, 0xc97f32, 0, 0, 0, 0.46, 0.44, 0.13, 0.08)
  oval(g, 0xe8a754, 0, 0.03, 0, 0.44, 0.1, 0.44, 0.07)
  oval(g, 0xf3be72, 0, 0.06, 0, 0.34, 0.075, 0.34, 0.06)
  // Glossy dark & milk chocolate chunks nestled into the top
  const chips = [
    [-0.18, 0.11, 0.14, 0.075, 0x3a180c],
    [0.2, 0.105, -0.1, 0.08, 0x3a180c],
    [0.02, 0.125, 0.21, 0.065, 0x5c2b16],
    [-0.14, 0.11, -0.18, 0.07, 0x3a180c],
    [0.14, 0.115, 0.15, 0.065, 0x5c2b16],
    [0.0, 0.135, -0.02, 0.082, 0x451e0f],
    [-0.26, 0.095, -0.02, 0.058, 0x5c2b16],
    [0.25, 0.095, 0.05, 0.055, 0x3a180c],
    [-0.04, 0.105, -0.27, 0.055, 0x451e0f],
  ]
  for (const [cx, cy, cz, cr, col] of chips) {
    oval(g, col, cx, cy, cz, cr, cr * 0.65, cr, 0.38)
  }
  bake(g)
  return g
}

export function createTreatsTable() {
  const g = new T.Group()
  g.name = 'treats_table'
  // Four sturdy rounded dark-oak legs
  for (const sx of [-0.72, 0.72]) {
    for (const sz of [-0.46, 0.46]) {
      rbox(g, 0x6e4223, sx, 0.52, sz, 0.16, 1.04, 0.16, 0.04, 0.05)
    }
  }
  // Crossbar shelf
  rbox(g, 0x7c4c2a, 0, 0.36, 0, 1.38, 0.09, 0.78, 0.03, 0.05)
  // Chunky warm wood tabletop
  rbox(g, 0xa86c3b, 0, 1.08, 0, 1.88, 0.18, 1.28, 0.06, 0.06)
  // Festive red cloth runner draped across center
  rbox(g, 0xe8283e, 0, 1.175, 0, 0.68, 0.04, 1.34, 0.02, 0.06)
  rbox(g, 0xffd24d, 0, 1.18, 0, 0.74, 0.025, 1.3, 0.015, 0.18)
  // Snow frosting accents on corners
  for (const sx of [-0.82, 0.82]) {
    oval(g, 0xffffff, sx, 1.18, -0.52, 0.18, 0.06, 0.16, 0.04)
  }
  bake(g)
  addContactShadow(g, 2.0, 1.45)
  return g
}

// ============================================================================
// 4. BIOME 1 (SNOWY VILLAGE) & PLAZA DECOR (Meowbo style, ready to batch!)
// ============================================================================

export function createLogCabin(scale = 1) {
  const g = new T.Group()

  // Stone snow-dusted foundation
  rbox(g, 0x8996ab, 0, 0.2, 0, 3.6, 0.4, 3.1, 0.08, 0.04)

  // Stacked horizontal rounded honey-pine cabin logs
  const logColors = [0xc97b36, 0xb86a29, 0xd4873f]
  for (let row = 0; row < 5; row++) {
    const y = 0.56 + row * 0.34
    const col = logColors[row % 3]
    rbox(g, col, 0, y, 0, 3.45, 0.31, 2.95, 0.11, 0.05)
    // Protruding corner log ends
    for (const sx of [-1.82, 1.82]) {
      for (const sz of [-1.25, 1.25]) {
        const end = cyl(g, 0xe6ac6a, sx, y, sz, 0.125, 0.125, 0.24, 0.05)
        end.rotation.z = Math.PI / 2
      }
    }
  }

  // Timber front door + brass knob + green holly wreath with red bow
  rbox(g, 0x703e1d, 0, 1.02, 1.5, 0.76, 1.32, 0.12, 0.04, 0.06)
  oval(g, 0xffcd38, 0.24, 0.96, 1.58, 0.05, 0.05, 0.04, 0.4)
  const wreath = addMesh(g, new T.TorusGeometry(0.22, 0.07, 8, 14), mat(0x1f9c48, 0.06), 0, 1.88, 1.56)
  wreath.rotation.z = 0.1
  oval(g, 0xeb263a, 0, 2.08, 1.6, 0.09, 0.065, 0.06, 0.15)

  // Warm glowing golden windows on front & sides (matching Snowy Village index art!)
  for (const sx of [-1.05, 1.05]) {
    rbox(g, 0x6b3a1b, sx, 1.18, 1.49, 0.72, 0.68, 0.1, 0.03, 0.05)
    addMesh(g, new T.BoxGeometry(0.56, 0.52, 0.05), glowMat(0xffe96b), sx, 1.18, 1.53)
    // Window cross mullions
    rbox(g, 0x6b3a1b, sx, 1.18, 1.56, 0.58, 0.055, 0.04, 0.01, 0.05)
    rbox(g, 0x6b3a1b, sx, 1.18, 1.56, 0.055, 0.54, 0.04, 0.01, 0.05)
  }
  for (const sx of [-1.74, 1.74]) {
    rbox(g, 0x6b3a1b, sx, 1.22, 0, 0.1, 0.66, 0.74, 0.03, 0.05)
    addMesh(g, new T.BoxGeometry(0.05, 0.5, 0.58), glowMat(0xffe96b), sx + Math.sign(sx) * 0.04, 1.22, 0)
  }

  // Pitched wooden gable triangles (front & back)
  const gableShape = new T.Shape()
  gableShape.moveTo(-1.75, 0)
  gableShape.lineTo(1.75, 0)
  gableShape.lineTo(0, 1.38)
  gableShape.closePath()
  const gableGeo = new T.ExtrudeGeometry(gableShape, { depth: 2.9, bevelEnabled: false })
  gableGeo.translate(0, 2.08, -1.45)
  addMesh(g, gableGeo, mat(0xb86a29, 0.05))

  // Thick chunky snow-draped pitched roof slabs (left & right slopes)
  for (const s of [-1, 1]) {
    const slope = rbox(g, 0xf6f9ff, s * 1.15, 2.74, 0, 2.65, 0.34, 3.65, 0.12, 0.04)
    slope.rotation.z = -s * 0.67
    // Soft blue-white snow shadow lip underneath
    const lip = rbox(g, 0xcfdff8, s * 1.96, 2.08, 0, 0.32, 0.26, 3.58, 0.09, 0.03)
    lip.rotation.z = -s * 0.3
  }
  // Snowy ridge beam on top
  rbox(g, 0xffffff, 0, 3.55, 0, 0.42, 0.32, 3.68, 0.12, 0.04)

  // Bright red chimney with puffy snow cap
  rbox(g, 0xe6293c, 1.05, 3.45, -0.55, 0.68, 1.2, 0.68, 0.08, 0.08)
  rbox(g, 0xffffff, 1.05, 4.1, -0.55, 0.82, 0.24, 0.82, 0.09, 0.04)

  g.scale.setScalar(scale)
  return g
}

export function createFestivePine(decorated = true, scale = 1) {
  const g = new T.Group()

  // Warm cedar trunk
  cyl(g, 0x8a512a, 0, 0.55, 0, 0.3, 0.42, 1.15, 0.05)

  // 4 lush layered rounded evergreen tiers with snowy frosting
  const tiers = [
    { y: 1.45, r: 1.68, h: 1.42, col: 0x188f49 },
    { y: 2.38, r: 1.36, h: 1.32, col: 0x20a454 },
    { y: 3.24, r: 1.02, h: 1.2, col: 0x28b85e },
    { y: 4.02, r: 0.66, h: 1.02, col: 0x34cc6a },
  ]
  for (const [idx, tier] of tiers.entries()) {
    cone(g, tier.col, 0, tier.y, 0, tier.r, tier.h, 0.05)
    // Chunky rounded snow tufts draped along each tier rim
    const puffCount = 7 - idx
    for (let i = 0; i < puffCount; i++) {
      const a = (i * Math.PI * 2) / puffCount + idx * 0.55
      const pr = tier.r * 0.72
      oval(g, 0xf7fbff, Math.cos(a) * pr, tier.y - tier.h * 0.26, Math.sin(a) * pr, 0.28 - idx * 0.035, 0.14, 0.28 - idx * 0.035, 0.04)
    }
    // Colorful baubles & mini holiday ornaments on decorated village pines
    if (decorated && idx < 3) {
      const orbColors = [0xff304c, 0xffd12e, 0x3ad6ff, 0xff75b5]
      const count = 6 - idx
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count + idx * 1.05
        const or = tier.r * 0.84
        const col = orbColors[(i + idx) % orbColors.length]
        oval(g, col, Math.cos(a) * or, tier.y - tier.h * 0.34, Math.sin(a) * or, 0.16, 0.16, 0.16, 0.36)
      }
    }
  }

  if (decorated) {
    // Glowing golden star topper
    const star = new T.Group()
    star.position.set(0, 4.72, 0)
    addMesh(star, new T.OctahedronGeometry(0.36, 0), glowMat(0xffe142))
    const s2 = addMesh(star, new T.OctahedronGeometry(0.28, 0), glowMat(0xfff49a))
    s2.rotation.y = Math.PI / 4
    g.add(star)
  } else {
    oval(g, 0xffffff, 0, 4.5, 0, 0.24, 0.22, 0.24, 0.04)
  }

  g.scale.setScalar(scale)
  return g
}

export function createLanternPost(scale = 1) {
  const g = new T.Group()
  // Base snow collar + timber post + curved arm
  rbox(g, 0xddeaff, 0, 0.14, 0, 0.56, 0.28, 0.56, 0.1, 0.04)
  rbox(g, 0x8b5228, 0, 1.38, 0, 0.26, 2.55, 0.26, 0.05, 0.05)
  rbox(g, 0x8b5228, 0.42, 2.52, 0, 1.05, 0.2, 0.22, 0.05, 0.05)
  const brace = rbox(g, 0x73411e, 0.24, 2.24, 0, 0.14, 0.54, 0.14, 0.03, 0.05)
  brace.rotation.z = -0.78
  // Snow cap on beam
  rbox(g, 0xffffff, 0.38, 2.66, 0, 1.04, 0.12, 0.26, 0.05, 0.04)
  // Hanging warm glowing yellow lantern
  rbox(g, 0x26283c, 0.84, 2.34, 0, 0.12, 0.18, 0.12, 0.02, 0.15)
  rbox(g, 0x26283c, 0.84, 2.22, 0, 0.42, 0.1, 0.42, 0.03, 0.15)
  addMesh(g, new RoundedBoxGeometry(0.32, 0.38, 0.32, 1, 0.05), glowMat(0xffe964), 0.84, 1.98, 0)
  rbox(g, 0x26283c, 0.84, 1.76, 0, 0.38, 0.08, 0.38, 0.03, 0.15)
  g.scale.setScalar(scale)
  return g
}

export function createGiftBox(boxColor = 0xe8283e, ribbonColor = 0xffcf33, size = 0.95) {
  const g = new T.Group()
  const s = size
  rbox(g, boxColor, 0, s * 0.44, 0, s, s * 0.86, s, s * 0.09, 0.12)
  rbox(g, boxColor, 0, s * 0.92, 0, s * 1.09, s * 0.2, s * 1.09, s * 0.06, 0.14)
  // Cross ribbons
  rbox(g, ribbonColor, 0, s * 0.52, 0, s * 0.2, s * 1.04, s * 1.12, s * 0.03, 0.24)
  rbox(g, ribbonColor, 0, s * 0.52, 0, s * 1.12, s * 1.04, s * 0.2, s * 0.03, 0.24)
  // Ribbon bow loops on top
  for (const sx of [-1, 1]) {
    const loop = oval(g, ribbonColor, sx * s * 0.18, s * 1.12, 0, s * 0.2, s * 0.12, s * 0.14, 0.24)
    loop.rotation.z = sx * 0.32
  }
  oval(g, ribbonColor, 0, s * 1.09, 0, s * 0.12, 0.12 * s, 0.12 * s, 0.28)
  return g
}

export function createGiftStack() {
  const g = new T.Group()
  const b1 = createGiftBox(0x2884f0, 0xffd036, 1.08)
  const b2 = createGiftBox(0xe8283e, 0xffffff, 0.78)
  b2.position.set(0.06, 1.04, -0.02)
  b2.rotation.y = 0.28
  const b3 = createGiftBox(0x9852f0, 0xffe46b, 0.56)
  b3.position.set(-0.04, 1.82, 0.03)
  b3.rotation.y = -0.35
  g.add(b1, b2, b3)
  return g
}

export function createCandyCane(mint = false, scale = 1) {
  const g = new T.Group()
  const stripeA = mint ? 0x3ee0a8 : 0xeb243a
  const stripeB = 0xffffff
  // Snow mound base
  oval(g, 0xe8f2ff, 0, 0.12, 0, 0.5, 0.22, 0.5, 0.04)
  // Straight striped shaft
  for (let i = 0; i < 8; i++) {
    cyl(g, i % 2 === 0 ? stripeA : stripeB, -0.25, 0.34 + i * 0.26, 0, 0.17, 0.17, 0.27, 0.22)
  }
  // Curved candy cane hook
  const segs = 7
  for (let i = 0; i < segs; i++) {
    const a = (i / (segs - 1)) * Math.PI
    const cx = 0.18 - Math.cos(a) * 0.43
    const cy = 2.34 + Math.sin(a) * 0.43
    const piece = cyl(g, i % 2 === 0 ? stripeA : stripeB, cx, cy, 0, 0.17, 0.17, 0.24, 0.22)
    piece.rotation.z = -a
  }
  cyl(g, stripeA, 0.61, 2.15, 0, 0.17, 0.17, 0.34, 0.22)
  oval(g, stripeB, 0.61, 1.98, 0, 0.17, 0.14, 0.17, 0.22)
  g.scale.setScalar(scale)
  return g
}

export function createCandyArch(scale = 1) {
  const g = new T.Group()
  for (const s of [-1, 1]) {
    const cane = createCandyCane(false, 1.35)
    cane.position.set(s * 1.15, 0, 0)
    if (s > 0) cane.rotation.y = Math.PI
    g.add(cane)
  }
  // Pine garland + red festive bow at the arch peak
  oval(g, 0x1b9649, 0, 3.62, 0, 0.62, 0.34, 0.36, 0.05)
  oval(g, 0xeb243a, 0, 3.62, 0.34, 0.16, 0.16, 0.12, 0.24)
  for (const s of [-1, 1]) {
    const wing = oval(g, 0xeb243a, s * 0.26, 3.65, 0.32, 0.22, 0.14, 0.1, 0.22)
    wing.rotation.z = s * 0.25
  }
  g.scale.setScalar(scale)
  return g
}

export function createSnowdrift(w = 1.6, h = 0.55, d = 1.2) {
  const g = new T.Group()
  oval(g, 0xf7fbff, 0, h * 0.35, 0, w * 0.5, h * 0.55, d * 0.5, 0.03)
  oval(g, 0xeaf2ff, w * 0.26, h * 0.25, d * 0.12, w * 0.35, h * 0.42, d * 0.38, 0.03)
  return g
}

export function createWoodFenceRun(length = 4) {
  const g = new T.Group()
  const posts = Math.max(2, Math.round(length / 1.8) + 1)
  for (let i = 0; i < posts; i++) {
    const x = -length / 2 + (i / (posts - 1)) * length
    rbox(g, 0x9b5d31, x, 0.46, 0, 0.22, 0.92, 0.22, 0.04, 0.05)
    rbox(g, 0xf7fbff, x, 0.95, 0, 0.25, 0.12, 0.25, 0.05, 0.04)
  }
  rbox(g, 0xb8733c, 0, 0.66, 0, length, 0.15, 0.1, 0.03, 0.05)
  rbox(g, 0xb8733c, 0, 0.34, 0, length, 0.15, 0.1, 0.03, 0.05)
  return g
}

export function createSignPost() {
  const g = new T.Group()
  rbox(g, 0x875029, 0, 0.8, 0, 0.2, 1.6, 0.2, 0.04, 0.05)
  rbox(g, 0xe8283e, 0, 1.45, 0, 1.05, 0.85, 0.14, 0.05, 0.1)
  addMesh(g, new RoundedBoxGeometry(0.84, 0.62, 0.16, 1, 0.03), glowMat(0xffdf5c), 0, 1.45, 0)
  rbox(g, 0xffffff, 0, 1.9, 0, 1.12, 0.14, 0.22, 0.05, 0.04)
  return g
}
