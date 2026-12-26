import { city, ship } from './terrain.js'
import { createPlan, villa, stairs } from './villa.js'

// World coordinates are shared by collisions, bot navigation and scenery.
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
  let spawns
  if (id === 'orbit') {
    // The forward deck narrows towards the cockpit. The rear splits into three pods.
    place('planet', 0, -37, 4.4, 4.4)
    place('console', 0, -44, 6, 2)
    place('projector', 0, 6, 4.4, 4.4)
    place('console', 0, 25, 5, 2, Math.PI)
    for (const s of [-1, 1]) {
      walls.push([(s * (9 + stairs.halfWidth)) / 2, -16, 9 - stairs.halfWidth, 0.65, 1])
      column(5 * s, -32, 6)
      row(8 * s, -29, 6)
      column(5 * s, -20, 5)
      row(5 * s, -8, 4.4)
      column(7 * s, -5, 6)
      row(12 * s, 3, 8)
      column(7 * s, 9, 6)
      row(5 * s, 16, 5)
      column(12 * s, 18, 6)
      place('flightBench', 8 * s, -32, 3.7, 1.25)
      place('cell', 3.5 * s, -26, 2.6, 2.6)
      place('pod', 9 * s, -25, 3, 3)
      place('console', 11 * s, -1, 5, 2)
      place('cell', 4.5 * s, -5, 2.6, 2.6)
      place('cargo', 12 * s, 8, 4, 3)
      place('engine', 14 * s, 28, 5, 5)
      place('cargo', 18 * s, 22, 3, 4)
      scatter('seat', [s * 1.5, -42], [s * 10, 1], [s * 12, 1], [s * 1.5, 23])
      scatter('bot', [s * 4, -41], [s * 7, -27.6], [s * 10, 5], [s * 6, 12], [s * 15, 24])
      scatter(
        'beacon',
        [s * 6, -36],
        [s * 3, -19],
        [s * 4, -12],
        [s * 5, 4],
        [s * 18, 9.4],
        [s * 4, 26],
      )
      scatter(
        'tank',
        [s * 7, -34],
        [s * 10, -30],
        [s * 7, -19],
        [s * 10, -7],
        [s * 15, 5],
        [s * 10, 16],
        [s * 18, 27],
      )
      scatter('hydro', [s * 3, -32], [s * 7, -22], [s * 4, -3], [s * 10, 12])
      scatter('rover', [s * 2, -23], [s * 6, -10], [s * 19, 8], [s * 4, 19], [s * 12, 32])
      scatter(
        'flux',
        [s * 9, -34],
        [s * 2, -28],
        [s * 9, -4],
        [s * 16, 7],
        [s * 14, 20],
        [s * 10, 25],
      )
      scatter('comm', [s * 3, -39], [s * 11, -27.6], [s * 15, 0], [s * 16, 32])
      scatter('medkit', [s * 6, -26], [s * 3, 2], [s * 13, 12], [s * 7, 18], [s * 19, 25])
    }
    scatter('alien', [-6, -30.6], [8, -21], [-12, -4], [8, 10], [3, 22], [-4, -37], [11, 22])
    scatter('sample', [7, -30], [-12, 24], [12, 14], [-2, -17], [3, 12], [-15, 11])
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
        [0, 21],
      ],
      [
        [0, -20],
        [0, -28],
        [-3, -35],
        [3, -35],
      ],
    ]
  } else {
    // Twelve terraces. Keep both ends of every bridge clear for a running turn.
    place('mural', 0, -47, 10, 0.9)
    place('pallet', -2, -42, 4.6, 1.7)
    place('board', -2, -39, 2.7, 1.4)
    place('tower', 15, -42, 4, 4)
    place('fans', -16, -43, 5, 3)
    place('solar', -18, -23, 5, 3)
    place('fans', 15, -20, 5, 3)
    place('foodCart', -2, -27, 4, 3)
    place('railSeat', 15, -28, 4, 1.25)
    place('dumpster', -14, -28, 4, 3)
    place('pallet', 3, -21, 4, 1.7)
    place('mural', -18.2, -7.15, 6.6, 0.9)
    place('fans', -16, 3, 5, 3)
    place('solar', 4, -6, 5, 3)
    place('dumpster', 18, -5, 4, 3)
    place('tower', 17, 5, 4, 4)
    place('railSeat', 0, 5, 4, 1.25, Math.PI)
    place('pallet', -5, -7, 4, 1.7)
    place('board', -5, -5, 2.7, 1.4)
    place('fans', -16, 17, 5, 3)
    place('solar', -17, 27, 6, 3)
    place('foodCart', 17, 19, 4, 3)
    place('dj', 17, 31, 4, 2)
    place('hoop', -2, 32, 2, 1)
    place('railSeat', 4, 16, 4, 1.25)
    scatter(
      'spray',
      [-5, -46],
      [4, -46],
      [5.6, -42],
      [1, -41],
      [-12, -38],
      [19, -35],
      [13, -23],
      [-5, -22],
      [-20, -5.9],
      [-18, -5.9],
      [-21, -9],
      [-13, 6],
      [4, 6],
      [18, 14],
      [-13, 19.7],
      [5, 29],
    )
    scatter(
      'boombox',
      [-5, -44],
      [5, -45],
      [-6, -37],
      [3, -40],
      [2, -28],
      [20, -19],
      [-16, -5.8],
      [-14, -5.7],
      [13, -8],
      [-7, 2],
      [20, 30],
      [14, 29],
      [-6, 31],
    )
    scatter(
      'cactus',
      [-20, -45],
      [-12, -45],
      [19, -45],
      [12, -35],
      [-6, -29],
      [5, -18],
      [-12, -18],
      [20, -8],
      [-20, 5],
      [-6, 6],
      [13, 6],
      [20, 16],
      [-13, 14.5],
      [-20, 23],
      [6, 31],
      [20, 32],
    )
    scatter(
      'barrel',
      [20, -40],
      [-20, -37],
      [19, -29],
      [-20, -18],
      [12, -17.5],
      [14, -6],
      [20, 7],
      [-20, 1.3],
      [-15, 20],
      [13, 22],
      [-20, 30],
    )
    scatter(
      'hoops',
      [12, -40],
      [-5, -35],
      [12, -27],
      [-13, -23],
      [-3, -2],
      [14, -3],
      [-4, 3],
      [2, 7],
      [5, 18],
      [-5, 25],
      [0, 30],
      [6, 22],
    )
    scatter(
      'tire',
      [2, -43],
      [4, -42],
      [-3, -24],
      [5, -27],
      [12, -36.5],
      [-2, 2],
      [-7, -3],
      [3, 4],
      [20, 3],
      [-20, -0.5],
    )
    scatter(
      'paint',
      [-20, -28],
      [-19, -27],
      [19, -23],
      [-14, -20],
      [-13, -19],
      [18.5, -17.5],
      [-20, -2],
      [-13, -1],
      [20, -2],
      [20, -0.5],
      [12.9, 0],
      [-20, 14],
      [-19.25, 15.1],
      [-17, 20],
      [17, 15],
      [20, 25],
    )
    scatter(
      'pigeon',
      [12, -45],
      [1, -37],
      [-17, -20],
      [2, -23],
      [-19, -40],
      [6, -9],
      [-5, 1],
      [14, 16],
      [-14, 30],
    )
    scatter(
      'crate',
      [-3, -19],
      [14, -36],
      [19, -26],
      [-12, -41],
      [-19, -20],
      [14.5, -8],
      [5, 2],
      [14, 26],
      [-18, 30],
      [6.6, 14.5],
    )
    scatter('cone', [16, 28], [18, 28], [14, 19], [19, 22], [-13, 24], [5, -35])
    scatter(
      'toolbox',
      [-20, 3],
      [15, -4],
      [6, -3],
      [-13, 28],
      [20, 14],
      [14, 21],
      [-15, 24],
      [0, -18],
    )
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
        [-6, 18],
        [14, 23],
      ],
      [
        [0, -20],
        [-5, -24],
        [4, -36],
        [14, -38],
      ],
    ]
  }
  return createPlan(id, walls, furniture, props, spawns, id === 'orbit' ? ship : city)
}

const plans = new Map([['villa', villa]])
export function getPlan(id) {
  if (id !== 'orbit' && id !== 'roofs') return villa
  if (!plans.has(id)) plans.set(id, layout(id))
  return plans.get(id)
}
