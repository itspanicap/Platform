import * as T from 'three'
import { Sculpt, paint } from '../mesh.js'
import { collection } from './pack.js'
import { surface } from './finish.js'

// Alternating canvas strips and rounded valance, in one draw call.
function awning() {
  const cloth = new Sculpt()
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.49,
      color = i % 2 ? 0xffedcc : 0xef585c
    cloth.sweep(
      [
        [x, 2.95, -0.66, 0.245, 0.045],
        [x, 2.87, -0.14, 0.245, 0.048],
        [x, 2.7, 0.36, 0.245, 0.048],
        [x, 2.64, 0.39, 0.245, 0.043],
      ],
      12,
      color,
      [1, 0, 0],
      0.28,
    )
    cloth.profile(
      [
        [2.44, 0.05, 0.028, x, 0.39],
        [2.47, 0.16, 0.034, x, 0.39],
        [2.54, 0.229, 0.04, x, 0.39],
        [2.61, 0.245, 0.043, x, 0.39],
        [2.68, 0.245, 0.043, x, 0.39],
      ],
      12,
      color,
      0.56,
    )
  }
  return cloth.mesh(paint({ gloss: 0.012 }), false)
}

// Lake Park sample layout. Coordinates on a counter are relative to its
// centre, so moving a whole setting never separates food from its table.
export function setUpMarket(scene, obstacles) {
  const { models, animate } = collection()
  const market = new T.Group()
  scene.add(market)
  function place(name, x, z, scale = 1, yaw = 0) {
    const base = new T.Group()
    base.position.set(x, 0, z)
    base.rotation.y = yaw
    base.scale.setScalar(scale)
    base.add(models[name])
    market.add(base)
    return base
  }
  function on(base, name, x, y, z, s = 1, angle = 0) {
    const item = models[name]
    item.position.set(x, y, z)
    item.rotation.y += angle
    item.scale.multiplyScalar(s)
    base.add(item)
    return item
  }
  function solid(base, x, z, radius) {
    const p = base.localToWorld(new T.Vector3(x, 0, z))
    obstacles.push([p.x, p.z, radius * base.scale.x + 0.23])
  }

  // Match working surfaces to the chibi shoulders (y ~1.05). Lower the
  // furniture and its sockets together without flattening food or gadgets.
  function lowerTop(base, factor) {
    for (const child of base.children) {
      if (child === base.children[0]) child.scale.y *= factor
      else child.position.y *= factor
    }
  }

  // Open-air kitchen behind the café. Join the separate modular cabinets.
  const kitchen = place('kitchen', 0.35, -7.6, 1)
  const tile = new T.Mesh(new T.BoxGeometry(6.2, 2.94, 0.09), surface({ color: 0x78bdac }))
  tile.position.set(0, 1.47, -0.575)
  kitchen.add(tile, awning())
  for (let i = -3; i <= 3; i++) solid(kitchen, i, 0, 0.54)
  on(kitchen, 'microwave', -1.28, 1.063, 0.06, 0.79, 0.22)
  on(kitchen, 'kettle', -2.5, 1.094, 0.05, 0.83)
  on(kitchen, 'toaster', 1.28, 1.064, 0.08, 0.83, 0.23)
  on(kitchen, 'timer', 1.62, 1.064, 0.28, 0.89)
  on(kitchen, 'dishes', 2.6, 1.066, 0.05, 0.74)
  const fridge = place('fridge', -3.66, -7.6, 1.12, 0.09)
  solid(fridge, 0, 0, 0.68)
  place('lamps', -3.4, -5.89, 1.15, 0.12)
  // Keep the central lane from spawn to the kitchen clear.
  const counter = place('bar', -2.38, -3.92, 1.13, 0.08)
  for (const x of [-0.91, 0, 0.91]) solid(counter, x, 0.12, 0.58)
  on(counter, 'blender', -1, 1.142, -0.06, 0.86)
  on(counter, 'iced', -0.49, 1.142, 0.19, 0.78)
  on(counter, 'milkshake', 0.02, 1.142, 0, 0.82)
  on(counter, 'espresso', 0.51, 1.142, 0.2, 0.78, 0.2)
  on(counter, 'fruits', 0.93, 1.142, -0.075, 0.73)
  lowerTop(counter, 0.84)
  const table = place('table', -3.62, -0.36, 1.1, 0.12)
  solid(table, 0, 0, 1.04)
  on(table, 'pizza', -0.4, 0.93, 0, 0.79, 0.24)
  on(table, 'caesar', 0.56, 0.93, 0.12, 0.76)
  on(table, 'chips', 0.5, 0.94, -0.35, 0.54)
  const picnic = place('picnic', 2.13, -4.12, 1, -0.08)
  models.picnic.rotation.y = 0
  solid(picnic, 0, 0, 1.15)
  on(picnic, 'waffles', -0.42, 1.103, 0.035, 0.78)
  on(picnic, 'dango', 0.62, 1.103, -0.21, 0.83)
  on(picnic, 'croissant', 0.5, 1.103, 0.23, 0.89)
  on(picnic, 'gummy', 0.96, 1.103, 0.18, 0.68)
  on(picnic, 'chocolate', 0.1, 1.103, -0.3, 0.72)
  lowerTop(picnic, 0.81)
  place('cat', 1.62, -1.05, 1.27)
  const pots = place('pots', -5.25, -3.96, 1.05, 0.19)
  for (const x of [-0.58, 0.02, 0.58]) solid(pots, x, 0, 0.18)
  place('bushes', 3.22, -2.31, 0.94, -0.4)
  const palm = place('palm', 4.42, -4.12, 1.15)
  solid(palm, 0, 0, 0.35)
  const orchard = place('trees', 6.66, -9.84, 1.12)
  solid(orchard, -1.18, 0.12, 0.42)
  solid(orchard, 1.28, -0.1, 0.41)

  // Street corner and delivery area, west of the path.
  const bin = place('dumpster', -9.8, -7.96, 0.85, 0.34)
  solid(bin, 0, 0, 1.3)
  solid(place('trashbag', -8.1, -6.3, 0.79), 0, 0, 0.4)
  place('litter', -9.14, -6.25, 1.36)
  solid(place('trashcan', -10.57, -5.64, 0.75), 0, 0, 0.69)
  place('boxes', -8.95, -0.87, 0.83, 1.42)
  for (const z of [-2.2, -0.9, 0.5]) obstacles.push([-9, z, 1.06])
  solid(place('tires', -10.1, 2.35, 0.93, 0.28), 0, 0, 0.66)
  place('bricks', -7.66, 2.89, 0.86)
  place('concrete', -6, 3.34)
  place('cone', -5.37, 2.34, 0.82)
  solid(place('trafficlight', -4.45, 3.28, 1.05, 0.32), 0, 0, 0.25)
  const signs = place('signs', -3.44, 6.64, 1, 0.16)
  for (const x of [-0.9, 0, 0.9]) solid(signs, x, 0, 0.11)
  solid(place('lamp', -3.2, 2.01, 1.12), 0, 0, 0.3)

  // Lakeside study table. Reuse the dining set geometry and material buffers.
  const desk = new T.Group()
  const deskSet = models.table.clone()
  lowerTop(table, 0.85)
  desk.add(deskSet)
  desk.position.set(3.76, 0, 5.67)
  desk.scale.setScalar(1.32)
  desk.rotation.y = -0.28
  market.add(desk)
  on(desk, 'gadgets', 0, 0.938, 0, 0.92)
  lowerTop(desk, 0.72)
  solid(desk, 0, 0, 1.04)

  // All contact patches sit on stationary surfaces, including the tabletops.
  market.updateMatrixWorld(true)
  const patches = []
  market.traverse((node) => {
    if (node.name === 'contact') patches.push(node)
  })
  const batch = new T.InstancedMesh(patches[0].geometry, patches[0].material, patches.length)
  patches.forEach((mesh, i) => {
    batch.setMatrixAt(i, mesh.matrixWorld)
    mesh.removeFromParent()
  })
  market.add(batch)

  return (t, camera) => animate(t, camera)
}
