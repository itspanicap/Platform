import * as T from 'three'
import { group, bake, tube, oval, box } from './models.js'

const trailsByBat = {
  classic: [0xff9226, 0xfff7ad, 0xffffff],
  frost: [0x168fff, 0x55ffff, 0xffffff],
  candy: [0xff317b, 0xffb6dc, 0xffffff],
  cactus: [0x149862, 0x91f867, 0xff579d],
  honey: [0x9e4822, 0xffae12, 0xffef88],
  neon: [0x35216d, 0x00ffd9, 0xff45ec],
  rocket: [0xe53049, 0x56caff, 0xf4f9ff],
  nova: [0x8d42ff, 0xffbf28, 0xfff4bc],
}
const models = new Map()
export function club(id = 'classic') {
  if (!models.has(id)) models.set(id, buildClub(id))
  return models.get(id).clone()
}
function buildClub(id) {
  const g = group()
  if (id !== 'classic') {
    const [base, accent, light] = trailsByBat[id]
    tube(g, 0x242042, 0, 0.22, 0, 0.094, 0.9)
    for (let i = 0; i < 6; i++)
      tube(g, i % 2 ? base : accent, 0, -0.18 + i * 0.077, 0, 0.1, 0.074).rotation.z = 0.16
    oval(g, accent, 0, -0.27, 0, 0.14, 0.08, 0.14)
    tube(g, accent, 0, 0.43, 0, 0.17, 0.12)
    if (id === 'frost') {
      tube(g, base, 0, 0.96, 0, 0.255, 1, 0.125)
      tube(g, light, 0, 1.58, 0, 0.015, 0.28, 0.255)
      for (let i = 0; i < 6; i++) {
        const crystal = group(g, 0, 0, i * Math.PI / 3)
        const y = i % 2 ? 1.22 : 1.38
        tube(crystal, accent, 0, (y + 0.65) / 2, 0.19, 0.115, y - 0.65, 0.045).rotation.x = 0.12
        tube(crystal, light, 0, y + 0.1, 0.25, 0.005, 0.22, 0.115).rotation.x = 0.12
      }
    } else if (id === 'cactus') {
      oval(g, base, 0, 1, 0, 0.26, 0.61, 0.26)
      for (const side of [-1, 1]) {
        const y = side > 0 ? 0.84 : 1.02
        box(g, base, side * 0.26, y, 0, 0.41, 0.2, 0.2, 0.095)
        oval(g, base, side * 0.365, y + 0.13, 0, 0.1, 0.21, 0.1)
        for (const h of [0.81, 1.03, 1.25]) oval(g, accent, side * 0.1, h, 0.216, 0.037)
      }
      for (let i = 0; i < 5; i++)
        oval(group(g, 0, 0, i * 2 * Math.PI / 5), light, 0, 1.56, 0.1, 0.085, 0.105, 0.085)
      oval(g, 0xffdc42, 0, 1.63, 0, 0.083)
    } else if (id === 'honey') {
      tube(g, base, 0, 0.95, 0, 0.21, 1, 0.12)
      for (let i = 0; i < 5; i++) {
        const r = 0.3 - 0.022 * (i - 2) ** 2
        oval(g, accent, 0, 0.77 + i * 0.18, 0, r, 0.11, r)
      }
      for (const x of [-0.12, 0.1])
        oval(g, light, x, 1.34, 0.25, 0.055, x < 0 ? 0.22 : 0.14, 0.05)
    } else if (id === 'neon') {
      tube(g, base, 0, 1, 0, 0.25, 1.08, 0.145)
      for (let i = 0; i < 7; i++) {
        const r = 0.18 + i * 0.016
        tube(g, i % 2 ? light : accent, 0, 0.6 + i * 0.14, 0, r, 0.066).rotation.z = 0.2
      }
      oval(g, accent, 0, 1.54, 0, 0.25, 0.1, 0.25)
    } else if (id === 'rocket') {
      tube(g, light, 0, 1, 0, 0.26, 0.78, 0.2)
      tube(g, base, 0, 1.55, 0, 0.025, 0.34, 0.27)
      for (const side of [-1, 1]) {
        box(g, base, side * 0.26, 0.74, 0, 0.15, 0.39, 0.13, 0.05).rotation.z = side * 0.44
        oval(g, 0x23304c, 0, 1.11, side * 0.21, 0.15, 0.15, 0.055)
        oval(g, accent, 0, 1.11, side * 0.24, 0.11, 0.11, 0.04)
      }
    } else if (id === 'candy') {
      tube(g, light, 0, 0.92, 0, 0.25, 0.92, 0.12)
      for (let i = 0; i < 5; i++) {
        const r = 0.16 + i * 0.026
        tube(g, base, 0, 0.57 + i * 0.18, 0, r, 0.095, r - 0.012).rotation.z = 0.3
      }
      oval(g, base, 0, 1.42, 0, 0.31, 0.24, 0.31)
      for (const side of [-1, 1])
        oval(g, accent, side * 0.2, 1.56, 0, 0.12, 0.18, 0.12).rotation.z = -side * 0.5
      for (const side of [-1, 1]) oval(g, light, side * 0.1, 1.46, 0.279, 0.04, 0.06, 0.04)
    } else {
      tube(g, 0x391561, 0, 0.99, 0, 0.29, 1.05, 0.14)
      oval(g, base, 0, 1.49, 0, 0.31, 0.18, 0.31)
      for (const y of [0.62, 1.42])
        tube(g, accent, 0, y, 0, y < 1 ? 0.2 : 0.32, 0.1)
      for (let i = 0; i < 4; i++) {
        const star = group(g, 0, 0, i * Math.PI / 2)
        box(star, base, 0, 1.03, 0.21, 0.29, 0.29, 0.09, 0.04).rotation.z = Math.PI / 4
        for (const angle of [0, Math.PI / 2])
          oval(star, light, 0, 1.03, 0.26, 0.057, 0.18, 0.04).rotation.z = angle
        oval(star, accent, 0, 1.61, 0.21, 0.07, 0.16, 0.07).rotation.x = 0.28
      }
    }
    return bake(g)
  }
  tube(g, 0x884023, 0, 0.14, 0, 0.096, 0.76, 0.072)
  for (let i = 0; i < 5; i++)
    tube(g, i % 2 ? 0xa82340 : 0xf6394f, 0, -0.14 + i * 0.086, 0, 0.098, 0.09).rotation.z = 0.15
  oval(g, 0xffbd36, 0, -0.27, 0, 0.135, 0.09, 0.135)
  tube(g, 0xe68825, 0, 0.95, 0, 0.295, 1.18, 0.108)
  oval(g, 0xffb43d, 0, 1.53, 0, 0.293, 0.12, 0.293)
  for (const [y, r] of [
    [0.72, 0.19],
    [1.39, 0.295],
  ]) {
    tube(g, 0x343150, 0, y, 0, r + 0.01, 0.182)
    tube(g, 0x8191b2, 0, y, 0, r + 0.018, 0.117)
    for (let i = 0; i < 6; i++)
      oval(g, 0xffcf44, r * Math.sin(i * 1.047), y, r * Math.cos(i * 1.047), 0.048)
  }
  return bake(g)
}

export function equip(body) {
  const arm = body.getObjectByName('UpperArm.R'),
    elbow = body.getObjectByName('Elbow.R')
  const bat = group()
  elbow.add(bat)
  bat.position.set(-0.132, -0.163, 0)
  const chest = body.getObjectByName('Chest')
  const tip = group(bat)
  tip.position.y = 1.46
  const axis = new T.Vector3(0, 1, 0),
    direction = new T.Vector3(),
    inverse = new T.Quaternion(),
    rotation = new T.Quaternion()
  // Sample the bat's path in body space so fast swings still draw a continuous ribbon.
  const trails = trailsByBat.classic.map((color, i) => {
    const geometry = new T.BufferGeometry()
    const coords = new T.BufferAttribute(new Float32Array(26 * 3), 3)
    geometry.setAttribute('position', coords)
    const indices = []
    for (let j = 0; j < 24; j += 2) indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
    geometry.setIndex(indices)
    const trail = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, depthWrite: false }),
    )
    trail.frustumCulled = false
    trail.renderOrder = 3 + i
    body.add(trail)
    return trail
  })
  const smooth = T.MathUtils.smoothstep
  function update(age) {
    const load = smooth(age, 0, 0.135),
      swing = smooth(age, 0.125, 0.345),
      recover = smooth(age, 0.34, 0.62)
    const pull = load - swing,
      follow = swing - recover
    chest.rotation.y += 0.62 * pull - 0.83 * follow
    chest.rotation.x += 0.24 * follow - 0.13 * pull
    arm.rotation.set(
      -0.72 + 0.72 * pull - 0.89 * follow,
      0.15 * pull,
      -0.17 - 0.65 * pull + 0.76 * follow,
    )
    elbow.rotation.x = -0.42 - 0.24 * pull
    // Aim the club in the avatar frame, compensating for shoulder and elbow motion.
    const theta = -0.99 - 1.04 * pull + 2.07 * follow
    direction
      .set(Math.sin(theta), 0.93 + 0.5 * pull - 0.99 * (load - recover), Math.cos(theta))
      .normalize()
    body.getWorldQuaternion(rotation)
    elbow.getWorldQuaternion(inverse).invert()
    direction.applyQuaternion(rotation).applyQuaternion(inverse)
    bat.quaternion.setFromUnitVectors(axis, direction)
    for (const [i, trail] of trails.entries()) {
      trail.visible = age > 0.15 && age < 0.455
      if (!trail.visible) continue
      const fade = 1 - smooth(age, 0.32, 0.455)
      trail.material.opacity = fade * [0.64, 0.95, 0.97][i]
      const pos = trail.geometry.attributes.position
      for (let j = 0; j <= 12; j++) {
        const t = j / 12,
          a = theta - (1 - t) * 2.48 * smooth(age, 0.15, 0.27)
        const width = [0.47, 0.18, 0.055][i] * Math.sin(Math.PI * t) ** 0.65
        for (let k = 0; k < 2; k++) {
          const r = 1.84 + i * 0.13 + (k - 0.5) * width
          pos.setXYZ(2 * j + k, r * Math.sin(a), 0.91 + 0.54 * (1 - t) + i * 0.035, r * Math.cos(a))
        }
      }
      pos.needsUpdate = true
    }
  }
  let skin
  update.select = (id = 'classic') => {
    if (skin?.name === id) return
    skin?.removeFromParent()
    skin = club(id)
    skin.name = id
    bat.add(skin)
    trails.forEach((trail, i) => trail.material.color.setHex(trailsByBat[id][i]))
  }
  update.select()
  update.tip = tip
  return update
}

export function particles(scene) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 160)
  mesh.frustumCulled = false
  mesh.count = 0
  scene.add(mesh)
  const live = [],
    free = [],
    dummy = new T.Object3D(),
    color = new T.Color()
  let hadLive = false
  function alloc(px, py, pz, vx, vy, vz, life, c, yaw = null) {
    const b = free.pop() || { p: new T.Vector3(), v: new T.Vector3() }
    b.p.set(px, py, pz)
    b.v.set(vx, vy, vz)
    b.age = 0
    b.life = life
    b.c = c
    b.yaw = yaw
    live.push(b)
    if (live.length > 160) free.push(live.shift())
  }
  function streak(pos, yaw) {
    const x = Math.sin(yaw),
      z = Math.cos(yaw)
    for (const side of [-0.48, 0.48]) {
      alloc(
        pos.x + side * z - 0.52 * x,
        pos.y + 0.22 + Math.random() * 0.62,
        pos.z - side * x - 0.52 * z,
        -x * 2,
        0,
        -z * 2,
        0.18,
        Math.random() < 0.5 ? 0x56ffff : 0xffffff,
        yaw,
      )
    }
  }
  function burst(pos, palette, count, force) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.4,
        r = force * (0.3 + 0.7 * Math.random())
      alloc(
        pos.x,
        pos.y,
        pos.z,
        Math.sin(a) * r,
        Math.random() * 4 + 1,
        Math.cos(a) * r,
        0.36 + Math.random() * 0.43,
        palette[i % palette.length],
      )
    }
  }
  function update(dt) {
    if (!live.length && !hadLive) return
    mesh.count = 0
    for (let i = live.length - 1; i >= 0; i--) {
      const b = live[i]
      b.age += dt
      if (b.age > b.life) {
        free.push(b)
        live.splice(i, 1)
        continue
      }
      if (b.yaw == null) b.v.y -= 12 * dt
      b.p.addScaledVector(b.v, dt)
      dummy.position.copy(b.p)
      dummy.rotation.set(i + b.age * 6, b.age * 8, i + b.age * 5)
      const s = 0.16 * (1 - b.age / b.life)
      dummy.scale.set(s, 1.65 * s, s * 0.6)
      if (b.yaw != null) {
        dummy.rotation.set(0, b.yaw, 0)
        dummy.scale.set(s * 0.36, s * 0.36, s * 9)
      }
      dummy.updateMatrix()
      mesh.setColorAt(mesh.count, color.setHex(b.c))
      mesh.setMatrixAt(mesh.count++, dummy.matrix)
    }
    hadLive = mesh.count > 0
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return { burst, update, streak }
}
