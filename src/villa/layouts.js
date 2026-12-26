import { createPlan, villa, stairs } from './villa.js'

// Both new plans use world coordinates. The central stair landing is kept
// clear on each deck. All rooms have at least two ways in.
function layout(id) {
  const walls = [],
    furniture = [[], []],
    props = [[], []]
  const wall = (x, z, w, d) => walls.push([x, z, w, d, Number(z < -16)])
  const row = (x, z, w) => wall(x, z, w, 0.65)
  const column = (x, z, d) => wall(x, z, 0.65, d)
  const place = (kind, x, z, w, d, yaw = 0) =>
    furniture[Number(z < -16)].push([kind, x, z, w, d, yaw])
  const scatter = (kind, ...points) => {
    for (const [x, z] of points) {
      const f = Number(z < -16)
      props[f].push({ kind, x, z, f })
    }
  }
  row(0, -48, 44.6)
  row(0, 34, 44.6)
  for (const s of [-1, 1]) {
    column(22 * s, -32, 32)
    column(22 * s, 9, 50)
    const gap = stairs.halfWidth
    walls.push([(s * (22 + gap)) / 2, -16, 22 - gap, 0.65, 1])
  }
  let spawns
  if (id === 'orbit') {
    // Bridge and twin observation labs. Outer corridors loop around the labs.
    place('planet', 0, -37, 4.4, 4.4)
    place('console', 0, -45, 6, 2)
    for (const s of [-1, 1]) {
      column(8 * s, -43, 10)
      column(8 * s, -29, 9)
      row(12 * s, -33, 8)
      row(18 * s, -25, 8)
      row(7 * s, -21, 7)
      place('pod', 14 * s, -42, 3, 3)
      place('flightBench', 14 * s, -38, 3.7, 1.25)
      place('console', 15 * s, -31, 5, 2)
      place('cargo', 18 * s, -19, 4, 3)
      place('cell', 4 * s, -28, 2.6, 2.6)
      scatter('bot', [s * 4, -44], [s * 19, -29], [s * 10, -23])
      scatter('flux', [s * 10, -46], [s * 18, -38], [s * 3, -23])
      scatter('tank', [s * 19, -45], [s * 11, -40], [s * 6, -31], [s * 15, -18])
      scatter('hydro', [s * 6, -46], [s * 20, -35], [s * 10, -18])
      scatter('seat', [s * 1.5, -43], [s * 14, -29])
      scatter('beacon', [s * 19, -22], [s * 6, -35])
      scatter('rover', [s * 12, -36], [s * 5, -19])
      // Midship ring with short radial partitions and open cross aisles.
      column(7 * s, -10, 12)
      column(7 * s, 6, 6)
      row(11 * s, -4, 8)
      row(16 * s, 4, 12)
      row(7 * s, 13, 8)
      column(16 * s, 13, 10)
      place('pod', 14 * s, -10, 3, 3)
      place('console', 13 * s, -2.4, 5, 2)
      place('cell', 4.5 * s, -6, 2.6, 2.6)
      place('cargo', 11 * s, 8, 4, 3)
      place('cargo', 19 * s, 15, 3, 4)
      // Hangar, two engines, service lanes and loading apron.
      row(15 * s, 22, 8)
      place('engine', 14 * s, 28, 5, 5)
      place('cargo', 6 * s, 24, 3, 4)
      scatter(
        'tank',
        [s * 20, -13],
        [s * 10, -10],
        [s * 5, 8],
        [s * 14, 16],
        [s * 19, 24],
        [s * 18, 31],
      )
      scatter('bot', [s * 4, -1], [s * 19, 2], [s * 10, 18], [s * 6, 30])
      scatter('comm', [s * 17, -13], [s * 19, 9], [s * 10, 31])
      scatter('seat', [s * 12, 0], [s * 14, 0])
      scatter('rover', [s * 20, -6], [s * 3, 15], [s * 9, 23])
      scatter('flux', [s * 10, -14], [s * 5, 3], [s * 14, 9], [s * 20, 19], [s * 4, 27])
      scatter('medkit', [s * 14, 7], [s * 18, 12], [s * 5, 18], [s * 9, 26], [s * 20, 30])
      scatter('beacon', [s * 4, -12], [s * 19, -2], [s * 20, 6], [s * 4, 32])
    }
    place('planet', 0, 7, 4.4, 4.4)
    place('console', 0, 31, 5, 2, Math.PI)
    scatter('alien', [-12, -6], [8, 10], [2, 22], [-4, -37], [11, -27])
    scatter('sample', [19, -9], [-19, 25], [12, 12], [-12, -19], [20, -39])
    spawns = [
      [
        [-2, -3],
        [2, -3],
        [-2, 2],
        [2, 2],
      ],
      [
        [0, 18],
        [8, 20],
        [-8, 20],
        [0, 28],
      ],
      [
        [0, -20],
        [0, -28],
        [-5, -39],
        [5, -39],
      ],
    ]
  } else {
    // Upper graffiti terrace, a listening lounge and two maintenance yards.
    place('mural', 0, -46, 10, 0.9)
    place('pallet', -2, -41, 4.6, 1.7)
    place('board', -2, -38.5, 2.7, 1.4)
    place('tower', 15, -41, 4, 4)
    place('fans', -15, -42, 5, 3)
    column(-9, -40, 8)
    column(9, -39, 9)
    row(-13.5, -36, 9)
    row(15, -32, 14)
    row(0, -33, 9)
    column(-4.5, -29, 8)
    row(-11, -25, 7)
    column(7, -24, 9)
    place('solar', -13, -30, 6, 3)
    place('fans', 14, -26, 5, 3)
    place('foodCart', 1, -26, 4, 3)
    place('railSeat', 15, -18, 4, 1.25)
    place('dumpster', -17, -19, 4, 3)
    scatter(
      'spray',
      [-5, -45],
      [4, -45],
      [6, -42],
      [2, -40],
      [-11, -38],
      [20, -34],
      [9, -23],
      [-7, -27],
    )
    scatter('boombox', [-6, -43], [6, -44], [-6, -38], [4, -38], [3, -29], [19, -19])
    scatter('cactus', [-20, -46], [-11, -46], [19, -45], [10, -34], [-6, -31], [4, -21], [-12, -18])
    scatter('barrel', [20, -40], [-19, -39], [20, -29], [-19, -24], [11, -18])
    scatter('hoops', [12, -39], [-7, -34], [10, -29], [-9, -20])
    scatter('tire', [2, -42], [4, -41], [-2, -30], [5, -26], [11, -21])
    scatter('paint', [-20, -29], [-18, -32], [18, -28], [-14, -21], [-13, -20], [17, -23])
    scatter('pigeon', [11, -45], [1, -37], [-17, -27], [2, -23])
    scatter('crate', [-3, -25], [13, -35], [19, -24], [-11, -40])
    // Three staggered islands rather than mirrored rooms. The court stays open.
    row(-14, -6, 16)
    column(-6, -9, 6)
    row(12, -9, 11)
    column(10, -5, 8)
    row(14, 1, 8)
    column(-8, 3, 8)
    row(-13, 7, 10)
    row(2, 6, 9)
    column(6.5, 9, 6)
    row(16, 12, 12)
    column(-12, 16, 10)
    row(-6, 16, 12)
    row(10, 20, 9)
    place('mural', -15, -15, 10, 0.9)
    place('foodCart', 15, -13, 4, 3)
    place('fans', -15, 0, 5, 3)
    place('solar', 4, -5, 5, 3)
    place('dumpster', 16, -4, 4, 3)
    place('tower', 15, 7, 4, 4)
    place('railSeat', 0, 4.8, 4, 1.25, Math.PI)
    place('pallet', -5, 10, 4, 1.7)
    place('board', -5, 12.5, 2.7, 1.4)
    place('fans', -17, 16, 5, 3)
    place('solar', -16, 25, 6, 3)
    place('foodCart', 14, 27, 4, 3)
    place('dj', 14, 32, 4, 2)
    place('hoop', -3, 32, 2, 1)
    scatter(
      'spray',
      [-20, -13],
      [-18, -13],
      [-10, -14],
      [-11, -9],
      [-10, 5],
      [4, 8],
      [18, 14],
      [-10, 18],
      [5, 29],
    )
    scatter('boombox', [-19, -10], [-11, -12], [11, -14], [-7, 14], [18, 31], [10, 28], [-8, 31])
    scatter(
      'cactus',
      [20, -14],
      [19, -2],
      [-20, 5],
      [-10, 10],
      [11, 10],
      [20, 18],
      [-10, 14],
      [-20, 22],
      [8, 31],
      [20, 32],
    )
    scatter('hoops', [-3, -6], [12, -3], [-4, 2], [-1, 10], [5, 18], [-6, 25], [-1, 30], [7, 23])
    scatter(
      'paint',
      [-20, -3],
      [-11, -4],
      [19, -6],
      [19, -5],
      [10, 4],
      [-20, 12],
      [-19, 11],
      [-16, 20],
      [16, 17],
      [20, 25],
    )
    scatter('pigeon', [-11, 2], [7, -11], [3, 12], [13, 16], [-12, 28])
    scatter('barrel', [20, -10], [20, 9], [-10, 2], [-10, 21], [17, 23], [-20, 31])
    scatter('tire', [-2, 12], [-7, 12], [2, 8], [19, 4], [-16, -9])
    scatter('crate', [-4, -11], [18, -12], [3, 15], [11, 24], [-18, 29], [8, 18])
    scatter('cone', [13, 30], [15, 30], [12, -12], [11, 27])
    scatter('toolbox', [-19, 2], [12, -7], [5, -2], [-14, 12], [19, 16], [10, 22], [-14, 30])
    spawns = [
      [
        [-3, -3],
        [1, -2],
        [4, 2],
        [-1, 2],
      ],
      [
        [0, 21],
        [3, 25],
        [-8, 23],
        [14, 23],
      ],
      [
        [0, -19],
        [-7, -22],
        [4, -36],
        [11, -37],
      ],
    ]
  }
  return createPlan(id, walls, furniture, props, spawns)
}

const plans = new Map([['villa', villa]])
export function getPlan(id) {
  if (id !== 'orbit' && id !== 'roofs') return villa
  if (!plans.has(id)) plans.set(id, layout(id))
  return plans.get(id)
}
