import { RESPAWN } from './transform.js'
import { moveAvatar } from '../movement.js'
import { distance, onStairs, wings } from './villa.js'
import { getPlan } from './layouts.js'
import { DRAW, HIDE } from '../../server/hunt-maps.js'
export { DRAW, HIDE }
export const STEP = 0.05
export const RANGE = 2.25
export const CAPACITY = 8
export const REVEAL = 1.3
export const SEEK = 150
const SILENCE = 60
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const round2 = (n) => Math.round(n * 100) / 100
const active = (p) => !p.hunter && !p.caught
const spawnSites = [
  [
    [-3.85, -0.51],
    [2.13, -2.65],
    [2.84, 0.42],
    [-1.27, -2.43],
  ],
  [
    [0, 19],
    [11, 22],
    [-10, 23],
    [6, 32],
    [-17, 29],
    [17, 28],
  ],
  [
    [0, -18],
    [-3, -32],
    [10, -32],
    [16.5, -20.3],
    [-14, -32],
    [0, -44],
  ],
]
const routes = new Map()
function navigation(plan) {
  if (routes.has(plan)) return routes.get(plan)
  const { props, targets, clear, inReach } = plan
  const kinds = [...new Set(props.flat().map((p) => p.kind))]
  const allowed = new Set(targets.flat().map((p) => p.kind))

  // A one-metre navigation grid. The search uses the same obstacles as human movement.
  function navigationGrid() {
    const nodes = new Map()
    for (let x = -22; x <= 22; x++)
      for (let z = -48; z <= 34; z++) {
        if (clear(x, z)) nodes.set(x * 100 + z, { x, z })
      }
    for (const [key, n] of nodes)
      n.edges = [100, -100, 1, -1]
        .map((d) => nodes.get(key + d))
        .filter((m) => m && clear((n.x + m.x) / 2, (n.z + m.z) / 2))
    // Exclude isolated cells behind furniture, even if their centres are clear.
    const reachable = new Set([nodes.get(0)])
    for (const n of reachable) for (const edge of n.edges) reachable.add(edge)
    return [...reachable]
  }
  const graph = navigationGrid()
  const accessible = new Set(graph.map(({ x, z }) => x * 100 + z))

  // Pair a disguise with a free grid cell beside a real object of the same kind.
  // Leave room for the model itself and avoid doorways, stairs and open corridors.
  const cover = props.map((floor) => {
    const spots = []
    for (const prop of floor) {
      const { x, z, kind } = prop
      for (const [dx, dz] of [
        [1.6, 0],
        [-1.6, 0],
        [0, 1.6],
        [0, -1.6],
      ]) {
        const spot = { x: Math.round(x + dx), z: Math.round(z + dz), kind }
        if (!accessible.has(spot.x * 100 + spot.z)) continue
        if (onStairs(spot.x, spot.z) || !inReach(spot, prop, 2.2)) continue
        if (floor.some((item) => distance(item, spot) < 1.24)) continue
        if (![-0.36, 0.36].every((d) => clear(spot.x + d, spot.z) && clear(spot.x, spot.z + d)))
          continue
        if (Math.abs(spot.z - wings[prop.f][1]) < 2.5 || Math.abs(spot.x) < 2.5) continue
        spots.push(spot)
      }
    }
    return spots
  })

  function escapeSpot(p, threat) {
    let best,
      score = -Infinity
    for (const spot of cover[p.f]) {
      const travel = distance(p, spot)
      if (travel < 5 || travel > 14) continue
      // Prefer breaking line of sight and returning to a plausible hiding place.
      const value =
        distance(spot, threat) -
        0.5 * travel +
        (inReach(spot, threat, 20) ? 0 : 5) +
        (spot.kind === p.kind ? 4 : 0)
      if (value > score) {
        score = value
        best = spot
      }
    }
    return best || pick(props[p.f])
  }

  function route(bot, goal) {
    const nearest = (p) => graph.reduce((a, b) => (distance(a, p) < distance(b, p) ? a : b))
    const start = nearest(bot),
      end = nearest(goal)
    const queue = [start],
      parent = new Map([[start, null]])
    for (const node of queue) {
      if (node === end) break
      for (const n of node.edges) {
        if (parent.has(n)) continue

        parent.set(n, node)
        queue.push(n)
      }
    }
    const path = []
    if (parent.has(end)) for (let n = end; n !== start; n = parent.get(n)) path.push(n)
    // Join the grid before turning around furniture from a fractional spawn.
    if (path.length && active(bot) && distance(bot, start) > 0.34) path.push(start)
    return path
  }

  const nav = { ...plan, kinds, allowed, cover, escapeSpot, route }
  routes.set(plan, nav)
  return nav
}

export function huntMatch({ frameDriven = false, capacity = 4, networked = false } = {}) {
  let nav
  const players = new Map()
  let phase,
    time,
    round = 0,
    brains = new Map()
  const list = () => [...players.values()]
  const hiding = () => list().filter(active)
  const human = () => list().filter((p) => p.id > 0)
  function setup(p, hunter, slot) {
    const f = slot % 3 === 2 ? 1 : 0
    const candidates = (nav.spawns || spawnSites)[slot % 3]
    const sites = candidates.filter(
      ([x, z]) => !list().some((q) => q !== p && q.f === f && distance(q, { x, z }) < 1),
    )
    const [x, z] = hunter ? [0, 0.4] : pick(sites.length ? sites : candidates)
    Object.assign(p, {
      x,
      z,
      f: hunter ? 0 : f,
      hunter,
      caught: false,
      respawn: 0,
      kind: hunter ? '' : pick(nav.kinds),
      speed: 0,
      vx: 0,
      vz: 0,
      dx: 0,
      dz: 0,
      jump: 0,
      yaw: -0.35,
      strike: 0,
      impact: null,
      cool: 0,
      power: 0,
      note: '',
      notice: 0,
      scan: null,
      age: 0,
      shield: 0,
      hp: hunter ? 0 : 2,
      boost: 0,
      silence: SILENCE,
      signal: null,
      cover: -1,
    })
    if (p.id < 0 && !hunter) {
      const spots = nav.cover[f]
      const taken = list().filter((q) => q !== p && q.f === f && spots[q.cover])
      const options = spots.filter((spot) => {
        const d = distance(p, spot)
        return d > 4 && d < 15 && !taken.some((q) => distance(spots[q.cover], spot) < 3)
      })
      if (options.length) {
        const spot = pick(options)
        p.kind = spot.kind
        p.cover = spots.indexOf(spot)
      }
    }
  }
  function begin(draw) {
    if (networked && !draw) return
    nav = navigation(getPlan(draw?.map))
    const previous = list().find((p) => p.hunter)?.id
    for (const p of list()) p.f = -1
    for (const id of players.keys()) if (id < 0) players.delete(id)
    const people = human()
    round = draw?.round ?? round + 1
    const bots = Math.max(0, capacity - people.length)
    for (let i = 1; i <= bots; i++) players.set(-i, { id: -i })
    // A late handover can have fewer bots than the original draw.
    const seeker = networked ? draw.winner : pick(list().filter((p) => p.id !== previous)).id
    if (seeker < 0 && !players.has(seeker)) {
      players.delete(-bots)
      players.set(seeker, { id: seeker })
    }
    let slot = 0
    for (const [index, p] of list().entries()) {
      p.drawSlot = index
      setup(p, p.id === seeker, p.id === seeker ? 0 : slot++)
    }
    phase = 'draw'
    time = DRAW
    brains.clear()
  }
  function startNetworkRound(draw, ids) {
    players.clear()
    for (const id of ids) players.set(id, { id })
    begin(draw)
  }
  function add(id) {
    const p = { id }
    players.set(id, p)
    if (!round) begin()
    else if (phase === 'draw') {
      const substitute = hiding().find((q) => q.id < 0)
      if (substitute) {
        players.delete(substitute.id)
        Object.assign(p, substitute, { id })
      } else {
        const spare = list().find((q) => q.id < 0 && q.caught)
        if (spare) players.delete(spare.id)
        else if (players.size > capacity && list().some((q) => q.id < 0 && q.hunter)) {
          begin()
          return
        }
        setup(p, false, hiding().length)
      }
      p.dx = p.dz = p.vx = p.vz = p.speed = 0
    } else {
      // Joining mid-round turns the newcomer into a seeker rather than a hider.
      const spare = list().find((q) => q.id < 0 && q.caught)
      if (spare) {
        players.delete(spare.id)
      } else if (players.size > capacity) {
        const hidingBot = hiding().find((q) => q.id < 0)
        if (hidingBot) players.delete(hidingBot.id)
        else if (list().some((q) => q.id < 0 && q.hunter)) {
          begin()
          return
        }
      }
      setup(p, false, 0)
      Object.assign(p, {
        caught: true,
        kind: '',
        hp: 0,
        x: 0,
        z: 0.4,
        f: 0,
        yaw: -0.35,
        respawn: 0,
      })
      if (phase === 'seek' && !hiding().length) {
        phase = 'hunters'
        time = 5
      }
    }
  }
  function remove(id) {
    const former = players.get(id)
    players.delete(id)
    if (capacity === CAPACITY && former && active(former) && human().length) {
      let bot = -1
      while (players.has(bot)) bot--
      players.set(bot, { ...former, id: bot, vx: 0, vz: 0, dx: 0, dz: 0 })
    }
    if (!networked && human().length && (!list().some((p) => p.hunter) || !hiding().length)) begin()
  }
  function notify(p, note, duration = 1.45) {
    p.note = note
    p.notice = duration
  }
  function inspect(p) {
    p.strike++
    const target = hiding().find((q) => !(q.shield > 0) && nav.inReach(p, q, RANGE))
    p.impact = target ? [round2(target.x), round2(target.z), target.hp - 1] : null
    p.cool = target ? 0.45 : 1.75
    if (!target) return notify(p, 'miss')
    if (--target.hp > 0) {
      target.shield = 1.25
      target.boost = 1.65
      notify(p, 'hit')
      notify(target, 'hurt')
      return
    }
    notify(p, 'found')
    Object.assign(target, {
      caught: true,
      respawn: RESPAWN,
      x: 0,
      z: 0.4,
      f: 0,
      vx: 0,
      vz: 0,
      dx: 0,
      dz: 0,
      jump: 0,
      speed: 0,
      yaw: -0.35,
    })
    brains.delete(target.id)
    target.kind = ''
    target.cool = target.power = 0
    notify(target, 'caught', 3)
    if (!hiding().length) {
      phase = 'hunters'
      time = 5
    }
  }
  function signal(p) {
    p.signal = { x: round2(p.x), z: round2(p.z), f: p.f }
    p.silence = SILENCE
  }
  function action(p, key) {
    if (key === 'signal' && active(p) && phase === 'seek' && !p.signal) signal(p)
    if (p.hunter || p.caught) {
      if (key === 'use' && !p.cool) inspect(p)
      if (key === 'power' && !p.power && hiding().length) {
        const score = (q) => distance(p, q) + (q.f === p.f ? 0 : 24)
        const q = hiding().sort((a, b) => score(a) - score(b))[0]
        p.scan = { x: q.x, z: q.z, f: q.f }
        notify(p, 'scan', 4)
        p.power = 24
      }
    } else if (key === 'use' && !p.cool) {
      const nearest = nav.nearestTarget(p)
      if (nearest) {
        p.kind = nearest.kind
        p.cool = 0.6
      }
      notify(p, nearest ? 'copy' : 'near')
    } else if (key === 'power' && !p.power) {
      p.power = 10
      notify(p, 'dash')
    }
  }
  function input(id, msg) {
    const p = players.get(id)
    if (!p || id < 0) return
    if (phase !== 'seek' && (phase !== 'hide' || !active(p))) return
    if (Number.isFinite(msg.x) && Number.isFinite(msg.z)) {
      const norm = Math.max(1, Math.hypot(msg.x, msg.z))
      p.dx = msg.x / norm
      p.dz = msg.z / norm
      p.age = 0
    }
    if (msg.jump === true && !p.jump) p.jump = 0.67
    if (msg.action && !p.respawn) action(p, msg.action)
  }
  function think(p) {
    let brain = brains.get(p.id)
    if (!brain || brain.caught !== p.caught) {
      brain = { caught: p.caught, path: [], plan: 0, focus: 0, stuck: 0 }
      brains.set(p.id, brain)
    }
    const seek = !active(p)
    const nearby = list()
      .filter((q) => active(q) !== active(p) && !q.respawn)
      .sort((a, b) => distance(a, p) - distance(b, p))
    const threat = nearby.find((q) => nav.inReach(p, q, 5))
    brain.plan -= STEP
    brain.focus -= STEP
    if (brain.last && distance(p, brain.last) < 0.025 && (p.dx || p.dz)) brain.stuck += STEP
    else brain.stuck = 0
    brain.last = { x: p.x, z: p.z }
    const blocked = brain.stuck > 0.45
    if (blocked) {
      brain.stuck = 0
      brain.plan = 0
      brain.path = []
    }
    if (seek) {
      let prey = nearby.find((q) => q.id === brain.lock)
      const seen =
        nearby.find(
          (q) => nav.inReach(p, q, 8) && (q.speed > 0.1 || q.boost || distance(p, q) < 2.6),
        ) || nearby.find((q) => q.signal)
      if (!prey || brain.focus <= 0) {
        prey = seen || (time < 35 ? nearby[0] : null)
        brain.lock = prey?.id
        if (prey) {
          brain.focus = 6
          brain.plan = 0
        }
      }
      if (prey && nav.inReach(p, prey, 1.95) && !p.cool && !prey.shield) inspect(p)
      // Sample scenery during patrol, using the same reach and miss penalty as players.
      brain.check = (brain.check || 0) - STEP
      if (!prey && !p.cool && brain.check <= 0) {
        const item = nav.nearestTarget(p)
        if (item && item !== brain.checked && nav.inReach(p, item, RANGE)) {
          brain.checked = item
          brain.check = 0.8 + Math.random() * 2.2
          if (Math.random() < 0.65) {
            inspect(p)
            brain.pause = 0.35
            p.vx = p.vz = 0
            p.yaw = Math.atan2(item.x - p.x, item.z - p.z)
          }
        }
      }
      if (brain.pause > 0) {
        brain.pause -= STEP
        p.dx = p.dz = 0
        return
      }
      if (brain.plan <= 0 || (!prey && !brain.path.length)) {
        const floor = nearby.some((q) => q.f === p.f) ? p.f : 1 - p.f
        const goal = prey || pick(nav.props[floor])
        brain.path = nav.route(p, goal)
        brain.plan = prey ? 0.55 : floor === p.f ? 6 : 14
      }
      if (
        prey &&
        active(prey) &&
        nav.inReach(p, prey, 2.4) &&
        nav.clear((p.x + prey.x) / 2, (p.z + prey.z) / 2)
      ) {
        brain.path = [prey]
      }
    } else {
      // Rotate the runners between rounds, consistently across bot owners.
      const runner = (round - p.id) % 3 === 0
      const exposed = p.boost > 0 || p.signal
      const flee = phase === 'seek' && threat && (runner || exposed)
      if (flee && (!brain.flee || brain.plan <= 0)) {
        if (!p.power) p.power = 10
        brain.path = nav.route(p, nav.escapeSpot(p, threat))
        brain.plan = 1.6
      } else if (phase === 'hide' && brain.plan <= 0) {
        const spot = Number.isInteger(p.cover) && nav.cover[p.f][p.cover]
        brain.path = nav.route(p, spot || pick(nav.props[p.f]))
        brain.plan = Infinity
      }
      brain.flee = !!flee
    }
    while (brain.path.length && distance(brain.path.at(-1), p) < 0.34) brain.path.pop()
    const n = brain.path.at(-1)
    if (!seek && !n && p.speed < 0.08 && phase === 'hide') {
      // Match the nearly straight placement of villa furniture before seekers enter.
      const turn = Math.atan2(Math.sin(-p.yaw), Math.cos(p.yaw))
      p.yaw += turn * 0.3
    }
    const d = n ? Math.max(0.1, distance(p, n)) : 1
    p.dx = n ? (n.x - p.x) / d : 0
    p.dz = n ? (n.z - p.z) / d : 0
  }
  function step(owns = () => true, coordinator = true) {
    time = round2(time - STEP)
    if (time <= 0 && !coordinator) {
      time = 0
      return
    }
    if (time <= 0) {
      if (phase === 'draw') {
        phase = 'hide'
        time = HIDE
      } else if (phase === 'hide') {
        phase = 'seek'
        time = SEEK
      } else if (phase === 'seek') {
        phase = 'props'
        time = 5
      } else if (networked) time = 0
      else begin()
    }
    if (phase !== 'seek' && phase !== 'hide') {
      for (const p of list()) p.respawn = Math.max(0, round2(p.respawn - STEP))
      return
    }
    for (const p of list()) {
      if (!active(p) && phase === 'hide') continue
      for (const k of ['cool', 'power', 'notice', 'jump', 'shield', 'boost', 'respawn'])
        p[k] = Math.max(0, round2((p[k] || 0) - STEP))
      if (phase === 'seek' && active(p)) {
        p.silence = round2(p.silence - STEP)
        if (p.silence <= 0) signal(p)
        else if (p.silence <= SILENCE - 3) p.signal = null
      }
      if (p.id < 0) {
        if (!owns(p.id)) {
          brains.delete(p.id)
          continue
        }
        if (!p.respawn) think(p)
      } else if ((p.age += STEP) > 0.5) p.dx = p.dz = 0
      if (!frameDriven) move(p, STEP)
    }
  }
  function move(p, dt) {
    if (p.respawn) return
    const burst = active(p) ? Math.max(p.boost / 1.65, (p.power - 8.4) / 1.6, 0) : 0
    const speed = (p.id < 0 ? 4.65 : 5.928) * (1 + Math.min(1, burst * 3) * 0.63)
    moveAvatar(p, p.dx, p.dz, dt, nav.walk, speed)
  }
  function frame(id, dt, owns = () => true) {
    const p = players.get(id)
    if (!frameDriven || !['hide', 'seek'].includes(phase)) return
    if (p && (phase === 'seek' || active(p))) move(p, dt)
    for (const bot of players.values())
      if (bot.id < 0 && owns(bot.id) && (phase === 'seek' || active(bot))) move(bot, dt)
  }
  function state(id) {
    const me = players.get(id)
    const actors = list()
      .filter((p) => phase !== 'draw' || p === me)
      .filter((p) => !(phase === 'hide' && !active(me) && active(p)))
      .map((p) => ({
        id: p.id,
        x: frameDriven ? p.x : round2(p.x),
        z: frameDriven ? p.z : round2(p.z),
        f: p.f,
        yaw: frameDriven ? p.yaw : round2(p.yaw),
        jump: p.jump,
        speed: round2(p.speed),
        kind: p.kind,
        respawn: p.respawn,
        strike: p.strike,
        impact: p.impact,
        hp: p.hp,
        boost: active(p) && (p.boost > 0 || p.power > 8.4),
      }))
    return {
      type: 'hunt',
      map: nav.id,
      draw:
        phase === 'draw'
          ? {
              ids: list()
                .sort((a, b) => a.drawSlot - b.drawSlot)
                .map((p) => p.id),
              winner: list().find((p) => p.hunter).id,
            }
          : null,
      won: (phase === 'hunters' && me.hunter) || (phase === 'props' && active(me)),
      single: human().length === 1,
      round,
      phase,
      time,
      actors,
      left: hiding().length,
      seekDuration: SEEK,
      silence: active(me) ? me.silence : null,
      signalling: Boolean(me.signal),
      signals:
        phase === 'seek'
          ? hiding()
              .filter((p) => p.signal)
              .map((p) => p.signal)
          : [],
      cool: me.cool,
      power: me.power,
      note: me.notice ? me.note : '',
      noteTime: me.notice || 0,
      scan: me.notice && me.note === 'scan' ? me.scan : null,
    }
  }
  // A compact checkpoint lets a different browser take over the round.
  function snapshot() {
    return {
      round,
      time,
      phase,
      map: nav.id,
      rows: list().map((p) => fields.map((k) => (typeof p[k] === 'number' ? round2(p[k]) : p[k]))),
    }
  }
  function restore(data, keep, draw) {
    if (
      !data ||
      !Array.isArray(data.rows) ||
      !data.rows.length ||
      data.rows.length > CAPACITY ||
      !Number.isInteger(data.round) ||
      !Number.isFinite(data.time) ||
      !['draw', 'hide', 'seek', 'hunters', 'props'].includes(data.phase)
    )
      return false
    const incoming = navigation(getPlan(draw?.map))
    if ((data.map ?? 'villa') !== incoming.id) return false
    const rows = []
    for (const row of data.rows) {
      if (!Array.isArray(row) || row.length !== fields.length) return false
      const p = Object.fromEntries(fields.map((k, i) => [k, row[i]]))
      if (
        !Number.isInteger(p.id) ||
        !validPose(p) ||
        (p.kind !== '' && !incoming.allowed.has(p.kind))
      )
        return false
      const old = players.get(p.id)
      if (old && old.caught === p.caught && round === data.round && keep(p.id)) {
        for (const k of motionFields) p[k] = old[k]
        if (p.id < 0) p.power = old.power
      }
      rows.push(p)
    }
    const hunters = rows.filter((p) => p.hunter)
    if (
      hunters.length !== 1 ||
      (networked && (draw?.round !== data.round || hunters[0].id !== draw.winner))
    )
      return false
    nav = incoming
    if (round !== data.round) brains.clear()
    players.clear()
    for (const p of rows) players.set(p.id, p)
    ;({ round, time, phase } = data)
    if (!networked) brains.clear()
    return true
  }
  return {
    startNetworkRound,
    add,
    remove,
    step,
    state,
    input,
    frame,
    snapshot,
    restore,
    players,
    get round() {
      return round
    },
  }
}
const motionFields = ['x', 'z', 'yaw', 'speed', 'f', 'jump', 'vx', 'vz', 'dx', 'dz', 'cover', 'age']
const fields = [
  'id',
  ...motionFields,
  'drawSlot',
  'hunter',
  'caught',
  'respawn',
  'kind',
  'strike',
  'impact',
  'cool',
  'power',
  'note',
  'notice',
  'scan',
  'shield',
  'hp',
  'boost',
  'silence',
  'signal',
]
export function validPose(p) {
  return (
    [p.x, p.z, p.yaw, p.speed, p.jump].every(Number.isFinite) &&
    Math.abs(p.x) < 32 &&
    Math.abs(p.z) < 60 &&
    Math.abs(p.speed) <= 1 &&
    Math.abs(p.yaw) < 1e5 &&
    (p.f === 0 || p.f === 1)
  )
}

// Only the original seeker and surviving props can win. Getting caught
// changes the player's abilities, but must not turn an elimination into a win.
export function roundRewards(grant) {
  let played = 0,
    settled = 0,
    earned = false
  return ({ round, phase, won }) => {
    if (phase === 'seek' || phase === 'hide') played = round
    if (phase !== 'hunters' && phase !== 'props') return false
    if (round > settled) {
      settled = round
      earned = round === played && won && grant(round)
    }
    return round === settled && earned
  }
}
