import { moveAvatar } from '../movement.js'
import { targets, nearestTarget, props, clear, inReach, distance, walk } from './villa.js'

export const STEP = 0.05
export const RANGE = 2.25
export const CAPACITY = 8
export const DRAW = 4.5
export const REVEAL = 1.3
export const HIDE = 10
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
const kinds = [...new Set(props.flat().map((p) => p.kind))]
const allowed = new Set(targets.flat().map((p) => p.kind))

// A one-metre navigation grid. The search uses the same obstacles as human movement.
let graph
function route(bot, goal) {
  if (!graph) {
    const nodes = new Map()
    for (let x = -22; x <= 22; x++)
      for (let z = -48; z <= 34; z++) {
        if (clear(x, z)) nodes.set(x * 100 + z, { x, z })
      }
    for (const [key, n] of nodes)
      n.edges = [100, -100, 1, -1].map((d) => nodes.get(key + d)).filter(Boolean)
    graph = [...nodes.values()]
  }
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
  return path
}

export function huntMatch({ frameDriven = false, capacity = 4, networked = false } = {}) {
  const players = new Map()
  let phase,
    time,
    round = 0,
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
      wiggle: 3 + Math.random() * 6,
    })
  }
  function begin(draw) {
    if (networked && !draw) return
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
    botPath = []
    botPlan = 0
    botTarget = null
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
    else {
      const substitute = hiding().find((q) => q.id < 0)
      if (substitute) {
        players.delete(substitute.id)
        Object.assign(p, substitute, { id })
      } else {
        // A late arrival may take a slot previously occupied by a caught bot.
        const spare = list().find((q) => q.id < 0 && q.caught)
        if (spare) players.delete(spare.id)
        else if (players.size > capacity && list().some((q) => q.id < 0 && q.hunter)) {
          begin()
          return
        }
        setup(p, false, hiding().length)
      }
      p.dx = p.dz = p.vx = p.vz = p.speed = 0
      if (phase === 'seek') p.shield = 3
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
    const target = hiding().find((q) => !(q.shield > 0) && inReach(p, q, RANGE))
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
    target.caught = true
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
      const nearest = nearestTarget(p)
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
    botPlan -= STEP
    const spotted = hiding().filter(q=>q.signal || (inReach(p,q,8) && (q.speed>.15 || q.boost>0))).sort((a,b)=>priority(a)-priority(b))[0]
    if (botPlan <= 0 || !botTarget || (spotted && !botTarget.id)) {
      const chasing =
        time < 18 ||
        (inReach(p, prey, 7) && Math.hypot(prey.vx, prey.vz) > 0.6) ||
        (time < 61 && Math.random() < 0.12)
      const goal = spotted || (chasing ? prey : pick(props.flat()))
      botTarget = goal
      botPath = route(p, botTarget)
      botPlan = goal.id ? .45 : 5
    }
    while (botPath.length && distance(botPath.at(-1), p) < 0.22) botPath.pop()
    const n = botTarget.id && inReach(p,botTarget,3) ? botTarget : botPath.at(-1)
    if(!n) botPlan=Math.min(botPlan,.3)
    p.dx = n ? (n.x - p.x) / Math.max(0.15, distance(p, n)) : 0
    p.dz = n ? (n.z - p.z) / Math.max(0.15, distance(p, n)) : 0
    if (
      !p.cool &&
      inReach(p, prey, 1.8) &&
      (time < 18 || botTarget === prey || Math.random() < 0.012)
    )
      inspect(p)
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
    if (phase !== 'seek' && phase !== 'hide') return
    for (const p of list()) {
      if (p.hunter && phase === 'hide') continue
      for (const k of ['cool', 'power', 'notice', 'jump', 'shield', 'boost'])
        p[k] = Math.max(0, round2((p[k] || 0) - STEP))
      if (phase === 'seek' && active(p)) {
        p.silence = round2(p.silence - STEP)
        if (p.silence <= 0) signal(p)
        else if (p.silence <= SILENCE - 3) p.signal = null
      }
      if (p.id < 0) {
        if (!owns(p.id)) continue
        if (p.hunter) think(p)
        else if (active(p)) {
          if ((p.wiggle -= STEP) <= 0) {
            p.jump = 0.48
            p.wiggle = 5 + Math.random() * 7
          }
          // In full network rooms, break cover for a short sprint if approached.
          if (capacity === CAPACITY || p.boost > 0) {
            const threat = list().find((q) => !active(q) && inReach(p, q, 3.4))
            if (threat && !p.power && phase === 'seek') {
              p.power = 9
              const angle=Math.atan2(p.z-threat.z,p.x-threat.x)
              for(const turn of [0,.72,-.72,1.5,-1.5]){
                const dx=Math.cos(angle+turn),dz=Math.sin(angle+turn)
                if([.6,1.3,2].every(r=>clear(p.x+r*dx,p.z+r*dz,p.f))){
                  p.dx=dx;p.dz=dz;break
                }
              }
            }
          }
        }
        if (!p.hunter && p.power < 8.25) p.dx = p.dz = 0
      } else if ((p.age += STEP) > 0.5) p.dx = p.dz = 0
      if (!frameDriven) move(p, STEP)
    }
  }
  function move(p, dt) {
    const burst = active(p) ? Math.max(p.boost / 1.65, (p.power - 8.4) / 1.6, 0) : 0
    const speed = (p.id < 0 ? 4.65 : 5.928) * (1 + Math.min(1, burst * 3) * 0.63)
    moveAvatar(p, p.dx, p.dz, dt, walk, speed)
  }
  function frame(id, dt, owns = () => true) {
    const p = players.get(id)
    if (!frameDriven || !['hide', 'seek'].includes(phase)) return
    if (p && (phase === 'seek' || active(p))) move(p, dt)
    for (const bot of players.values())
      if (bot.id < 0 && owns(bot.id) && !bot.caught && (phase === 'seek' || active(bot)))
        move(bot, dt)
  }
  function state(id) {
    const me = players.get(id)
    const actors = list()
      .filter((p) => phase !== 'draw' || p === me)
      .filter((p) => !(phase === 'hide' && me.hunter && !p.hunter) && !(p.caught && p.id < 0))
      .map((p) => ({
        id: p.id,
        x: frameDriven ? p.x : round2(p.x),
        z: frameDriven ? p.z : round2(p.z),
        f: p.f,
        yaw: frameDriven ? p.yaw : round2(p.yaw),
        jump: p.jump,
        speed: round2(p.speed),
        kind: p.kind,
        strike: p.strike,
        impact: p.impact,
        hp: p.hp,
        boost: active(p) && (p.boost > 0 || p.power > 8.4),
      }))
    return {
      type: 'hunt',
      draw:
        phase === 'draw'
          ? {
              ids: list()
                .sort((a, b) => a.drawSlot - b.drawSlot)
                .map((p) => p.id),
              winner: list().find((p) => p.hunter).id,
            }
          : null,
      single: human().length === 1,
      round,
      phase,
      time,
      actors,
      left: hiding().length,
      seekDuration: SEEK,
      silence: active(me) ? me.silence : null,
      signals:
        phase === 'seek'
          ? hiding()
              .filter((p) => p.signal && (p === me || !active(me)))
              .map((p) => p.signal)
          : [],
      cool: me.cool,
      power: me.power,
      note: me.notice ? me.note : '',
      scan: me.notice && me.note === 'scan' ? me.scan : null,
    }
  }
  // A compact checkpoint lets a different browser take over the round.
  function snapshot() {
    return {
      round,
      time,
      phase,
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
    const rows = []
    for (const row of data.rows) {
      if (!Array.isArray(row) || row.length !== fields.length) return false
      const p = Object.fromEntries(fields.map((k, i) => [k, row[i]]))
      if (!Number.isInteger(p.id) || !validPose(p) || (p.kind !== '' && !allowed.has(p.kind)))
        return false
      const old = players.get(p.id)
      if (old && round === data.round && keep(p.id)) {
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
    players.clear()
    for (const p of rows) players.set(p.id, p)
    ;({ round, time, phase } = data)
    botPlan = 0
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
const motionFields = [
  'x',
  'z',
  'yaw',
  'speed',
  'f',
  'jump',
  'vx',
  'vz',
  'dx',
  'dz',
  'wiggle',
  'age',
]
const fields = [
  'id',
  ...motionFields,
  'drawSlot',
  'hunter',
  'caught',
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
