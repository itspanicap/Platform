import * as T from 'three'
import { group, bake, tube, oval } from './models.js'

export function club() {
  const g = group()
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
  const bat = club()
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
  const trails = [0xff9226, 0xfff7ad, 0xffffff].map((color, i) => {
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
  update.tip = tip
  return update
}

export function particles(scene) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 160)
  mesh.frustumCulled = false
  scene.add(mesh)
  const live = [],
    dummy = new T.Object3D(),
    color = new T.Color()
  function streak(pos,yaw){
    const x=Math.sin(yaw),z=Math.cos(yaw)
    for(const side of [-.48,.48]){
      live.push({yaw,p:pos.clone().add(new T.Vector3(side*z-.52*x,.22+Math.random()*.62,-side*x-.52*z)),v:new T.Vector3(-x*2,0,-z*2),age:0,life:.18,c:Math.random()<.5?0x56ffff:0xffffff})
    }
    if(live.length>160)live.splice(0,live.length-160)
  }
  function burst(pos, palette, count, force) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.4,
        r = force * (0.3 + 0.7 * Math.random())
      live.push({
        p: pos.clone(),
        v: new T.Vector3(Math.sin(a) * r, Math.random() * 4 + 1, Math.cos(a) * r),
        age: 0,
        life: 0.36 + Math.random() * 0.43,
        c: palette[i % palette.length],
      })
    }
    if (live.length > 160) live.splice(0, live.length - 160)
  }
  function update(dt) {
    mesh.count = 0
    for (let i = live.length - 1; i >= 0; i--) {
      const b = live[i]
      b.age += dt
      if (b.age > b.life) {
        live.splice(i, 1)
        continue
      }
      if(b.yaw==null)b.v.y -= 12 * dt
      b.p.addScaledVector(b.v, dt)
      dummy.position.copy(b.p)
      dummy.rotation.set(i + b.age * 6, b.age * 8, i + b.age * 5)
      const s = 0.16 * (1 - b.age / b.life)
      dummy.scale.set(s, 1.65 * s, s * 0.6)
      if(b.yaw!=null){
        dummy.rotation.set(0,b.yaw,0)
        dummy.scale.set(s*.36,s*.36,s*9)
      }
      dummy.updateMatrix()
      mesh.setColorAt(mesh.count, color.setHex(b.c))
      mesh.setMatrixAt(mesh.count++, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return { burst, update, streak }
}
