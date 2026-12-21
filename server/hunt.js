import { props, clear, inReach, distance, walk, onLanding } from './villa.js'

export const STEP = 0.05
export const RANGE = 2.25
export const CAPACITY = 8
const SEEK = 75
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const round2 = (n) => Math.round(n * 100) / 100
const active = (p) => !p.hunter && !p.caught
const spawnSites = [
  [
    [-3.85, -1.06],
    [3.38, -2.62],
    [3.36, 0.74],
    [-3.61, -4.58],
  ],
  [
    [-12.47, 6.52],
    [-8.84, -3.96],
    [12.72, 7.23],
    [7, 6.61],
    [-3.45, 5.92],
    [3.85, -6.12],
  ],
  [
    [-9.17, -3.95],
    [12.74, -5.24],
    [3.93, -3.66],
    [-4.5, 8.43],
    [-1.32, 0.82],
    [7.28, 5.31],
  ],
]
const kinds = [...new Set(props.flat().map((p) => p.kind))]

// A half-metre navigation grid. The search uses the same obstacles as human movement.
let graph
function route(bot, goal) {
  if (!graph) {
    graph = [0, 1].map((f) => {
      const nodes = new Map()
      for (let x = -13.5; x <= 13.5; x += 0.5)
        for (let z = -9.5; z <= 9.5; z += 0.5) {
          if (clear(x, z, f)) nodes.set(x * 100 + z, { x, z, f })
        }
      for (const [key, n] of nodes)
        n.edges = [50, -50, 0.5, -0.5].map((d) => nodes.get(key + d)).filter(Boolean)
      return [...nodes.values()]
    })
  }
  const nearest = (p) => graph[p.f].reduce((a, b) => (distance(a, p) < distance(b, p) ? a : b))
  const start = nearest(bot),
    end = nearest(goal)
  const queue = [start],
    parent = new Map([[start, null]])
  for (const node of queue) {
    if (node === end) break
    for (const n of node.edges) {
      if (parent.has(n)) continue
      if (onLanding(n) && !goal.stair) continue
      parent.set(n, node)
      queue.push(n)
    }
  }
  const path = []
  if (parent.has(end)) for (let n = end; n !== start; n = parent.get(n)) path.push(n)
  return path
}

export function huntMatch() {
  const players = new Map()
  let phase,
    time,
    round = 0,
    nextHunter = 0,
    botPath = [],
    botPlan = 0,
    botTarget = null
  const list = () => [...players.values()]
  const hiding = () => list().filter(active)
  const human = () => list().filter((p) => p.id > 0)
  function setup(p, hunter, slot) {
    const f = slot % 3 === 2 ? 1 : 0
    const sites = spawnSites[slot % 3].filter(
      ([x, z]) => !list().some((q) => q !== p && q.f === f && distance(q, { x, z }) < 1),
    )
    const [x, z] = hunter ? [0, 0.4] : pick(sites.length ? sites : spawnSites[slot % 3])
    Object.assign(p, {
      x,
      z,
      f: hunter ? 0 : f,
      hunter,
      caught: false,
      kind: hunter ? '' : pick(kinds),
      vx: 0,
      vz: 0,
      dx: 0,
      dz: 0,
      jump: 0,
      yaw: -0.35,
      onStairs: false,
      cool: 0,
      power: 0,
      note: '',
      notice: 0,
      scan: null,
      age: 0,
      shield: 0,
      wiggle: 3 + Math.random() * 6,
    })
  }
  function begin() {
    for (const p of list()) p.f = -1
    for (const id of players.keys()) if (id < 0) players.delete(id)
    const people = human()
    const solo = people.length === 1
    round++
    const seeker = solo && round % 2 === 0 ? -1 : people[nextHunter++ % people.length].id
    const bots = solo && seeker < 0 ? 1 : Math.max(0, 4 - people.length)
    for (let i = 1; i <= bots; i++) players.set(-i, { id: -i })
    let slot = 0
    for (const p of list()) setup(p, p.id === seeker, p.id === seeker ? 0 : slot++)
    phase = solo && seeker > 0 ? 'seek' : 'hide'
    time = phase === 'seek' ? SEEK : 10
    botPath = []
    botPlan = 0
    botTarget = null
  }
  function add(id) {
    const p = { id }
    players.set(id, p)
    if (!round) begin()
    else {
      const substitute = hiding().find((q) => q.id < 0)
      if (substitute) {
        players.delete(substitute.id)
        Object.assign(p, substitute, { id })
      } else setup(p, false, hiding().length)
      if (phase === 'seek') p.shield = 3
    }
  }
  function remove(id) {
    players.delete(id)
    if (human().length && (!list().some((p) => p.hunter) || !hiding().length)) begin()
  }
  function notify(p, note, duration = 1.45) {
    p.note = note
    p.notice = duration
  }
  function inspect(p) {
    const target = hiding().find((q) => !(q.shield > 0) && inReach(p, q, RANGE))
    p.cool = target ? 0.45 : 1.75
    notify(p, target ? 'found' : 'miss')
    if (!target) return
    target.caught = true
    target.kind = ''
    target.cool = target.power = 0
    notify(target, 'caught', 3)
    if (!hiding().length) {
      phase = 'hunters'
      time = 5
    }
  }
  function action(p, key) {
    if (p.hunter || p.caught) {
      if (key === 'use' && !p.cool) inspect(p)
      if (key === 'power' && !p.power && hiding().length) {
        const score = (q) => distance(p, q) + (q.f === p.f ? 0 : 24)
        const q = hiding().sort((a, b) => score(a) - score(b))[0]
        p.scan = { x: q.x, z: q.z, f: q.f }
        notify(p, 'scan', 4)
        p.power = 12
      }
    } else if (key === 'use' && !p.cool) {
      const nearest = props[p.f]
        .filter((q) => inReach(p, q, RANGE))
        .sort((a, b) => distance(p, a) - distance(p, b))[0]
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
    if (msg.action === 'swap') {
      if (human().length === 1) begin()
      return
    }
    if (phase !== 'seek' && (phase !== 'hide' || p.hunter)) return
    if (Number.isFinite(msg.x) && Number.isFinite(msg.z)) {
      const norm = Math.max(1, Math.hypot(msg.x, msg.z))
      p.dx = msg.x / norm
      p.dz = msg.z / norm
      p.age = 0
    }
    if (msg.jump === true && !p.jump) p.jump = 0.67
    if (msg.action) action(p, msg.action)
  }
  function think(p) {
    const priority = (q) => distance(q, p) + (q.f === p.f ? 0 : 24)
    const prey = hiding().sort((a, b) => priority(a) - priority(b))[0]
    if (!prey) return
    // Leave the landing before picking a route back through either stairwell.
    if (p.onStairs) {
      p.dx = p.x > 0 ? -1 : 1
      p.dz = 0
      botPlan = 0
      return
    }
    botPlan -= STEP
    if (botPlan <= 0 || !botTarget || botTarget.f !== p.f) {
      const chasing =
        time < 9 ||
        (inReach(p, prey, 7) && Math.hypot(prey.vx, prey.vz) > 0.6) ||
        (time < 61 && Math.random() < 0.12)
      const goal = chasing ? prey : pick(props.flat())
      botTarget = goal.f === p.f ? goal : { x: p.x < 0 ? -10 : 10, z: 0, f: p.f, stair: true }
      botPath = route(p, botTarget)
      botPlan = chasing ? 1 : 3.6
    }
    while (botPath.length && distance(botPath.at(-1), p) < 0.22) botPath.pop()
    const n = botPath.at(-1)
    p.dx = n ? (n.x - p.x) / Math.max(0.15, distance(p, n)) : 0
    p.dz = n ? (n.z - p.z) / Math.max(0.15, distance(p, n)) : 0
    if (
      !p.cool &&
      inReach(p, prey, 1.8) &&
      (time < 9 || botTarget === prey || Math.random() < 0.012)
    )
      inspect(p)
  }
  function step() {
    time = round2(time - STEP)
    if (time <= 0) {
      if (phase === 'hide') {
        phase = 'seek'
        time = SEEK
      } else if (phase === 'seek') {
        phase = 'props'
        time = 5
      } else begin()
    }
    if (phase !== 'seek' && phase !== 'hide') return
    for (const p of list()) {
      if (p.hunter && phase === 'hide') continue
      for (const k of ['cool', 'power', 'notice', 'jump', 'shield'])
        p[k] = Math.max(0, round2((p[k] || 0) - STEP))
      if (p.id < 0) {
        if (p.hunter) think(p)
        else if (active(p) && (p.wiggle -= STEP) <= 0) {
          p.jump = 0.48
          p.wiggle = 5 + Math.random() * 7
        }
      } else if ((p.age += STEP) > 0.5) p.dx = p.dz = 0
      const speed = p.id < 0 ? 3.55 : 5.928 * (active(p) && p.power > 8.6 ? 1.65 : 1)
      const ease = 1 - Math.exp(-16 * STEP)
      p.vx += (p.dx * speed - p.vx) * ease
      p.vz += (p.dz * speed - p.vz) * ease
      if (Math.hypot(p.vx, p.vz) > 0.18) p.yaw = Math.atan2(p.vx, p.vz)
      walk(p, p.vx, p.vz, STEP)
    }
  }
  function state(id) {
    const me = players.get(id)
    const actors = list()
      .filter((p) => !(phase === 'hide' && me.hunter && !p.hunter) && !(p.caught && p.id < 0))
      .map((p) => ({
        id: p.id,
        x: round2(p.x),
        z: round2(p.z),
        f: p.f,
        yaw: round2(p.yaw),
        jump: p.jump,
        speed: round2(Math.min(1, Math.hypot(p.vx, p.vz) / 5.928)),
        kind: p.kind,
      }))
    return {
      type: 'hunt',
      single: human().length === 1,
      round,
      phase,
      time,
      actors,
      left: hiding().length,
      cool: me.cool,
      power: me.power,
      note: me.notice ? me.note : '',
      scan: me.notice && me.note === 'scan' ? me.scan : null,
    }
  }
  return { add, remove, step, state, input }
}
