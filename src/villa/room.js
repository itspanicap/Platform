import { huntMatch, CAPACITY, STEP, validPose } from './match.js'
import { pushPose, interpolatePose } from '../movement.js'

// Allocate whole bots by measured round-trip time. Stable ordering avoids shuffling on ties.
export function distribute(bots, clients) {
  const peers = clients.map(([id, ms]) => ({
    id,
    cost: 60 + Math.min(500, Math.max(0, ms)),
    count: 0,
  }))
  const owners = new Map()
  for (const id of bots) {
    const best = peers.reduce((a, b) => ((a.count + 1) * a.cost <= (b.count + 1) * b.cost ? a : b))
    owners.set(id, best.id)
    best.count++
  }
  return owners
}
const bounds = [-22, 22, -48, 34]
export function clientRoom(self, peers, send, draw) {
  const match = huntMatch({ frameDriven: true, capacity: CAPACITY, networked: true })
  const roster = new Map([
    ...peers.map((p) => [p.id, { away: p.away, ms: 100 }]),
    [self, { ms: 100 }],
  ])
  const tracks = new Map()
  let owners = new Map(),
    leader,
    acc = 0,
    poseAge = 0,
    syncAge = 0,
    retry = 0,
    lastPose = '',
    dirty = true
  const owns = (id) => id === self || owners.get(id) === self
  const active = () => [...roster].filter(([, p]) => !p.away)
  function balance() {
    const bots = [...match.players.values()].filter((p) => p.id < 0 && !p.hunter && !p.caught)
    const available = active().map(([id, p]) => [id, p.ms])
    if (!available.length) return
    owners = distribute(
      bots.map((p) => p.id),
      available,
    )
    for (const p of match.players.values())
      if (p.id < 0 && (p.hunter || p.caught)) owners.set(p.id, leader)
    dirty = true
  }
  function elect() {
    leader = active()[0]?.[0] ?? roster.keys().next().value
    if (leader !== self) return
    // A departing hunter or the last bot slot being filled triggers a fresh server draw.
    if (draw.winner > 0 ? !roster.has(draw.winner) : roster.size === CAPACITY) return
    if (match.round !== draw.round) {
      match.startNetworkRound(draw, roster.keys())
      tracks.clear()
      acc = retry = 0
    }
    for (const id of roster.keys()) if (!match.players.has(id)) match.add(id)
    for (const id of match.players.keys()) if (id > 0 && !roster.has(id)) match.remove(id)
    balance()
  }
  elect()
  function track(p) {
    if (owns(p.id)) return
    if (!tracks.has(p.id)) tracks.set(p.id, { samples: [], delayMs: 120 })
    pushPose(tracks.get(p.id), { ...p, y: 0, height: 0, velocity: 0, swim: 0, compression: 0 })
  }
  function receive(from, packet) {
    if (from === 0) {
      if (packet.draw?.round > draw.round) {
        draw = packet.draw
        elect()
      }
      return
    }
    const peer = roster.get(from)
    if (!peer || !packet || typeof packet !== 'object') return
    if (typeof packet.away === 'boolean') {
      peer.away = packet.away
      elect()
    }
    if (Number.isFinite(packet.ms)) {
      peer.ms = Math.max(0, Math.min(1000, packet.ms))
      if (leader === self) balance()
    }
    if (from === leader && packet.sync && Array.isArray(packet.owners)) {
      const next = new Map()
      for (const pair of packet.owners)
        if (Array.isArray(pair) && pair[0] < 0 && roster.has(pair[1])) next.set(pair[0], pair[1])
      const round = match.round
      if (
        !match.restore(
          packet.sync,
          (id) => owns(id) && (id === self || next.get(id) === self),
          draw,
        )
      )
        return
      owners = next
      if (round !== match.round) tracks.clear()
      for (const p of match.players.values()) if (!tracks.has(p.id)) track(p)
    }
    if (packet.round !== match.round || !Array.isArray(packet.poses)) return
    for (const row of packet.poses) {
      if (!Array.isArray(row)) continue
      const [id, x, z, f, yaw, speed, jump, retreat] = row
      const p = match.players.get(id)
      if (!p || (id !== from && (id > 0 || owners.get(id) !== from))) continue
      if (p.respawn || Boolean(row[8]) !== p.caught) continue
      const pose = { x, z, f, yaw, speed, jump }
      if (!validPose(pose)) continue
      Object.assign(p, pose, {
        vx: speed * 5.928 * Math.sin(yaw),
        vz: speed * 5.928 * Math.cos(yaw),
      })
      if (id < 0 && Number.isFinite(retreat)) p.power = Math.max(0, Math.min(9, retreat))
      track(p)
    }
    if (leader === self && ['signal', 'power', 'use'].includes(packet.action)) {
      match.input(from, { action: packet.action })
      dirty = true
    }
  }
  function update(dt, input) {
    if (!match.players.has(self)) return null
    const host = leader === self
    const { action } = input
    match.input(self, host ? input : { ...input, action: null })
    acc += dt
    while (acc >= STEP) {
      match.step(owns, host)
      acc -= STEP
    }
    if (
      host &&
      [...match.players.values()].some((p) => p.id < 0 && p.caught && owners.get(p.id) !== leader)
    )
      balance()
    match.frame(self, dt, owns)
    const state = match.state(self)
    retry -= dt
    if (host && !state.time && ['hunters', 'props'].includes(state.phase) && retry <= 0) {
      retry = 1
      send({ nextRound: match.round })
    }
    poseAge += dt
    syncAge += dt
    if (roster.size > 1 && (poseAge >= STEP || action || dirty)) {
      const poses = []
      for (const p of match.players.values())
        if (owns(p.id)) {
          poses.push(
            [
              p.id,
              p.x,
              p.z,
              p.f,
              p.yaw,
              p.speed,
              p.jump,
              p.id < 0 ? p.power : 0,
              Number(p.caught),
            ].map((v) => Math.round(v * 1000) / 1000),
          )
        }
      const current = JSON.stringify(poses)
      const packet = { poses, round: match.round, action }
      if (host && (dirty || action || syncAge >= 0.2)) {
        packet.sync = match.snapshot()
        packet.owners = [...owners]
        syncAge = 0
      }
      if (packet.sync || action || current !== lastPose || poseAge >= 0.5) {
        send(packet)
        lastPose = current
        poseAge = 0
      }
      dirty = false
    }
    const now = performance.now()
    for (const p of state.actors) {
      if (p.respawn) {
        tracks.delete(p.id)
        continue
      }
      const track = tracks.get(p.id)
      if (!track || owns(p.id)) continue
      const sm = interpolatePose(track, now, dt, bounds)
      if (sm) Object.assign(p, { x: sm.x, z: sm.z, speed: sm.speed, yaw: sm.yaw })
    }
    return state
  }
  return {
    receive,
    update,
    join(id) {
      if (!roster.has(id)) {
        roster.set(id, { ms: 100 })
        elect()
      }
    },
    leave(id) {
      roster.delete(id)
      tracks.delete(id)
      elect()
    },
    latency(ms) {
      receive(self, { ms })
      send({ ms })
    },
    away(away) {
      send({ away })
      receive(self, { away })
    },
  }
}
