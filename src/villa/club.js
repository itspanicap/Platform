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
  bat.position.set(-0.14, -0.21, 0.04)
  return (age) => {
    const wind = Math.sin(Math.PI * Math.min(1, age / 0.21))
    const swing = Math.sin(Math.PI * Math.min(1, Math.max(0, age - 0.16) / 0.42))
    arm.rotation.x = 0.44 + wind * 1.6 + swing * 0.46
    arm.rotation.z = -0.66 - 0.57 * wind + 0.95 * swing
    elbow.rotation.x = 0.18
    bat.rotation.set(0.16 + 1.94 * swing, -0.1, 1.42 - 0.83 * swing)
  }
}

export function particles(scene) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 160)
  mesh.frustumCulled = false
  scene.add(mesh)
  const live = [],
    dummy = new T.Object3D(),
    color = new T.Color()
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
      b.v.y -= 12 * dt
      b.p.addScaledVector(b.v, dt)
      dummy.position.copy(b.p)
      dummy.rotation.set(i + b.age * 6, b.age * 8, i + b.age * 5)
      const s = 0.16 * (1 - b.age / b.life)
      dummy.scale.set(s, 1.65 * s, s * 0.6)
      dummy.updateMatrix()
      mesh.setColorAt(mesh.count, color.setHex(b.c))
      mesh.setMatrixAt(mesh.count++, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return { burst, update }
}
