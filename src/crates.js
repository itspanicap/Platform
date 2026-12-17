import { neighborSite } from './neighbor.js'
import * as T from 'three'
import { World, Body, Box, Vec3, Plane, Sphere, Cylinder } from 'cannon-es'
import { Sculpt, paint, tint, disk, vec, cos, sin } from './mesh.js'
import { delivery } from './gifts.js'
import { gardens, pond } from './ground.js'

// One indexed timber mesh, six framed faces. Each board has planed corners,
// bevels and a darker cut along the edges. The same mesh is shared by all bodies.
function timber() {
  const g = new Sculpt()
  const oak = 0xce7337,
    pine = 0xf3a353,
    dark = 0x854123
  for (let i = 0; i < 6; i++) {
    const normal =
      i < 4 ? vec(sin((i * Math.PI) / 2), 0, cos((i * Math.PI) / 2)) : vec(0, i === 4 ? 1 : -1, 0)
    const u = i < 4 ? vec(normal.z, 0, -normal.x) : vec(1, 0, 0)
    const v = normal.clone().cross(u)
    function board(x, y, z, w, h, a, c, bevel = 0.012) {
      const points = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]
      const start = g.positions.length / 3
      for (let j = 0; j < 4; j++) {
        for (const [du, dv] of points) {
          const b = j > 1 ? bevel : 0
          const px = du * (w * 0.5 - b),
            py = dv * (h * 0.5 - b)
          const p = normal
            .clone()
            .multiplyScalar(z + [-0.045, -bevel, 0, 0][j])
            .addScaledVector(u, x + px * cos(a) - py * sin(a))
            .addScaledVector(v, y + px * sin(a) + py * cos(a))
          g.point(p.x, p.y, p.z, tint(c, [0.42, 0.76, 1.21, 1][j]))
        }
      }
      for (let k = 0; k < 4; k++) {
        for (let j = 0; j < 2; j++) {
          const l = start + j * 4 + k,
            r = start + j * 4 + ((k + 1) % 4)
          g.indices.push(l, r, r + 4, l, r + 4, l + 4)
        }
      }
      g.indices.push(start + 12, start + 13, start + 14, start + 12, start + 14, start + 15)
    }
    board(0, 0, 0.4, 0.91, 0.91, 0, dark)
    for (let k = -1; k <= 1; k++) board(k * 0.242, 0, 0.427, 0.238, 0.74, 0, k === 0 ? 0xb75c29 : oak, 0.009)
    for (const a of [-1, 1]) {
      board(a * 0.405, 0, 0.471, 0.123, 0.934, 0, pine)
      board(0, a * 0.405, 0.47, 0.695, 0.123, 0, 0xe88a40)
      for (const b of [-1, 1]) board(a * 0.405, b * 0.403, 0.48, 0.042, 0.042, Math.PI / 4, 0x684331, 0.005)
    }
    board(0, 0, 0.465, 0.87, 0.122, ((i % 2 ? 1 : -1) * Math.PI) / 4, 0xffb65d)
  }
  return g.geometry()
}

const spawns = [
  [-4.12, 0.471, 2.62, 0.15],
  [-3.13, 0.471, 2.47, 0.15],
  [-3.64, 1.414, 2.55, -0.05],
  [-3.04, 0.471, 3.64, -0.23],
  [0.74, 0.471, -6.52, 0.25],
  [1.93, 0.471, -6.68, -0.16],
  [2.35, 0.471, 5.87, 0.34],
]
const step = 1 / 90
export function crates(scene, impact = () => {}) {
  let strongest = 0,
    hitX,
    hitZ
  const world = new World({ gravity: new Vec3(0, -14, 0), allowSleep: true })
  world.solver.iterations = 12
  world.defaultContactMaterial.friction = 0.42
  world.defaultContactMaterial.restitution = 0.095
  function add(shape, x, y, z, options = {}) {
    const body = new Body({ shape, position: new Vec3(x, y, z), ...options })
    world.addBody(body)
    return body
  }
  add(new Plane(), 0, 0, 0).quaternion.setFromEuler(-Math.PI / 2, 0, 0)
  for (const sign of [-1, 1]) {
    add(new Box(new Vec3(0.2, 3, 12)), sign * 11.97, 2, 0)
    add(new Box(new Vec3(13, 3, 0.2)), 0, 2, sign * 10.97)
  }
  for (const [x, z, s] of gardens) add(new Cylinder(0.24 * s, 0.42 * s, 2.3 * s, 8), x, s, z)
  add(new Cylinder(0.48, 0.61, 0.61, 10), delivery.x, 0.3, delivery.z - 0.14)
  add(new Cylinder(0.378, 0.39, 1.97, 10), neighborSite.x, 0.99, neighborSite.z)
  const player = add(new Sphere(0.423), 0, 0.49, 0, { type: Body.KINEMATIC, allowSleep: false })
  player.addShape(new Sphere(0.36), new Vec3(0, 0.66, 0))
  const shape = timber()
  const material = paint({
    rim: 0.076,
    gloss: 0.036,
    fragment: `
    vec3 p=abs(pos);
    vec2 uv=p.z>max(p.x,p.y)?pos.xy:(p.x>p.y?pos.zy:pos.xz);
    if(abs(uv.y)>.345&&abs(uv.x)<.345)uv=uv.yx;
    float grain=uv.x*95.+sin(uv.y*14.+uv.x*19.)*.76+sin(uv.y*6.)*1.14;
    outgoingLight*=.983+.032*sin(grain)+.021*sin(grain*2.7);
  `,
  })
  const items = spawns.map(([x, y, z, yaw]) => {
    const mesh = new T.Mesh(shape, material)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    const shadow = disk(scene, x, 0.008, z, 1, 1, 0.41)
    const body = add(new Box(new Vec3(0.47, 0.47, 0.47)), x, y, z, {
      mass: 1.2,
      linearDamping: 0.39,
      angularDamping: 0.52,
      sleepSpeedLimit: 0.09,
      sleepTimeLimit: 0.52,
    })
    // A single collision can report multiple contacts on both bodies.
    body.addEventListener('collide', ({ contact }) => {
      const force = contact.getImpactVelocityAlongNormal()
      if (force > strongest) {
        strongest = force
        hitX = body.position.x
        hitZ = body.position.z
      }
    })
    body.quaternion.setFromEuler(0, yaw, 0)
    body.previousQuaternion.copy(body.quaternion)
    return { mesh, body, shadow }
  })
  const rotation = new T.Quaternion()
  let accumulator = 0
  function update(dt, x, z, height = 0) {
    accumulator += dt
    while (accumulator >= step) {
      // Kinematic motion sampled at a fixed rate preserves impulses on slow frames.
      const vx = (x - player.position.x) / accumulator,
        vz = (z - player.position.z) / accumulator
      player.velocity.set(vx, (0.49 + height - player.position.y) / accumulator, vz)
      for (const { body } of items) {
        const p = body.position
        if (pond(p.x, p.z) < 0.99 && p.y < 0.82) {
          body.velocity.x *= 0.952
          body.velocity.z *= 0.952
        }
      }
      world.step(step)
      accumulator -= step
    }
    if (strongest > 1.05) impact(strongest, hitX - x, hitZ - z)
    strongest = 0
    for (const { mesh, body, shadow } of items) {
      const a = accumulator / step
      mesh.position.lerpVectors(body.previousPosition, body.position, a)
      mesh.quaternion.copy(body.previousQuaternion)
      mesh.quaternion.slerp(rotation.copy(body.quaternion), a)
      const p = mesh.position
      shadow.position.set(p.x, 0.008, p.z)
      shadow.scale.setScalar(Math.max(0.001, 1.41 - p.y * 0.75))
    }
  }
  function reset() {
    accumulator = strongest = 0
    player.position.set(0, 0.49, 0)
    player.velocity.setZero()
    items.forEach(({ body }, i) => {
      const [x, y, z, yaw] = spawns[i]
      body.position.set(x, y, z)
      body.previousPosition.copy(body.position)
      body.quaternion.setFromEuler(0, yaw, 0)
      body.previousQuaternion.copy(body.quaternion)
      body.velocity.setZero()
      body.angularVelocity.setZero()
      body.aabbNeedsUpdate = true
      body.wakeUp()
    })
  }
  return { items, update, reset }
}
