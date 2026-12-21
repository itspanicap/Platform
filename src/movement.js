// Shared Lake Park controller. Games supply terrain constraints, never the network clock.
import { MathUtils } from 'three'
const { clamp, damp } = MathUtils
export function moveAvatar(p, dx, dz, dt, ground, maxSpeed = 4.56 * 1.3) {
  const x = p.x,
    z = p.z
  p.vx = damp(p.vx, maxSpeed * dx, 16, dt)
  p.vz = damp(p.vz, maxSpeed * dz, 16, dt)
  ground(p, p.vx, p.vz, dt)
  p.speed = Math.min(
    1,
    (dt > 0 ? Math.hypot(p.x - x, p.z - z) / dt : Math.hypot(p.vx, p.vz)) / maxSpeed,
  )
  if (p.speed > 0.08) {
    const diff = Math.atan2(p.vx, p.vz) - p.yaw
    p.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 17))
  }
}
export function pushPose(peer, state, hz = 20) {
  const now = performance.now()
  const prev = peer.samples.at(-1)
  if (prev) {
    const gap = now - prev.time
    if (gap > 220) {
      peer.samples.push({ ...prev, time: now - 1000 / hz })
    } else if (gap > 10) {
      const desired = clamp(gap * 1.9 + 28, 95, 175)
      peer.delayMs += (desired - peer.delayMs) * 0.14
    }
  }
  peer.samples.push({ ...state, time: now })
  if (peer.samples.length > 14) peer.samples.shift()
}
function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t
  const t3 = t2 * t
  const v =
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  const lo = Math.min(p1, p2) - 0.12
  const hi = Math.max(p1, p2) + 0.12
  return clamp(v, lo, hi)
}

const lakeBounds = [-11, 11, -10, 10]
export function interpolatePose(peer, now, dt, bounds = lakeBounds) {
  const { samples } = peer
  if (samples.length) {
    const targetTime = now - peer.delayMs
    while (samples.length > 2 && samples[2].time <= targetTime) samples.shift()
    let idx = 0
    while (idx + 1 < samples.length && samples[idx + 1].time <= targetTime) idx++
    const s0 = samples[idx]
    const s1 = samples[idx + 1] || s0
    const sPrev = samples[Math.max(0, idx - 1)]
    const sNext = samples[Math.min(samples.length - 1, idx + 2)]

    let tx, ty, tz, tyaw, tspeed, tswim, theight, tvel, tcomp
    if (s1 !== s0) {
      const alpha = clamp((targetTime - s0.time) / Math.max(1, s1.time - s0.time), 0, 1)
      const lerp = (k) => s0[k] + (s1[k] - s0[k]) * alpha
      tx = catmull(sPrev.x, s0.x, s1.x, sNext.x, alpha)
      tz = catmull(sPrev.z, s0.z, s1.z, sNext.z, alpha)
      ty = lerp('y')
      const dYaw = s1.yaw - s0.yaw
      tyaw = s0.yaw + Math.atan2(Math.sin(dYaw), Math.cos(dYaw)) * alpha
      tspeed = lerp('speed')
      tswim = lerp('swim')
      theight = lerp('height')
      tvel = lerp('velocity')
      tcomp = lerp('compression')
    } else {
      // Gentle short extrapolation when a packet is slightly late to prevent micro-freezes
      const lateSec = clamp((targetTime - s0.time) / 1000, 0, 0.12)
      const decay = Math.exp(-lateSec * 7)
      let vxEst = 0,
        vzEst = 0
      if (idx > 0) {
        const dtPrev = (s0.time - sPrev.time) / 1000
        if (dtPrev > 0.01 && dtPrev < 0.25) {
          vxEst = clamp((s0.x - sPrev.x) / dtPrev, -6, 6)
          vzEst = clamp((s0.z - sPrev.z) / dtPrev, -6, 6)
        }
      }
      tx = clamp(s0.x + vxEst * lateSec * decay, bounds[0], bounds[1])
      tz = clamp(s0.z + vzEst * lateSec * decay, bounds[2], bounds[3])
      ty = s0.y
      tyaw = s0.yaw
      tspeed = targetTime - s0.time > 260 ? 0 : s0.speed * decay
      tswim = s0.swim
      theight = s0.height
      tvel = s0.velocity
      tcomp = s0.compression
    }

    if (!peer.smoothed) {
      peer.smoothed = {
        x: tx,
        y: ty,
        z: tz,
        yaw: tyaw,
        speed: tspeed,
        swim: tswim,
        height: theight,
        velocity: tvel,
        compression: tcomp,
      }
    } else {
      const sm = peer.smoothed
      const jumpDist = Math.hypot(tx - sm.x, tz - sm.z)
      if (jumpDist > 3.5) {
        sm.x = tx
        sm.y = ty
        sm.z = tz
        sm.yaw = tyaw
      } else {
        sm.x = damp(sm.x, tx, 24, dt)
        sm.y = damp(sm.y, ty, 28, dt)
        sm.z = damp(sm.z, tz, 24, dt)
        const yd = tyaw - sm.yaw
        sm.yaw += Math.atan2(Math.sin(yd), Math.cos(yd)) * (1 - Math.exp(-dt * 22))
      }
      sm.speed = damp(sm.speed, tspeed, 16, dt)
      sm.swim = damp(sm.swim, tswim, 16, dt)
      sm.height = damp(sm.height, theight, 28, dt)
      if (sm.height < 0.015 && theight < 0.015) sm.height = 0
      sm.velocity = damp(sm.velocity, tvel, 22, dt)
      sm.compression = damp(sm.compression, tcomp, 22, dt)
      if (sm.compression < 0.005 && tcomp < 0.005) sm.compression = 0
    }
  }

  return peer.smoothed
}
