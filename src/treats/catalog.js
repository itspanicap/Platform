// Throw Treats for Pets — Compact plaza + Biome 1 (Snowy Village) vertical slice catalog.
// Rotated 90° so the Throw Runway extends straight North (-Z) from the cliff edge,
// matching Meowbo's 3rd-person camera framing while preserving exact Throw a cookie proportions.

export const THROW_LINE_Z = -8.5
export const THROW_LINE_HALF_W = 11.2
export const STAND_Z = -10.5
export const RUNWAY_START_Z = -12.5
export const BIOME1_LENGTH = 60
export const BIOME1_END_Z = RUNWAY_START_Z - BIOME1_LENGTH // -72.5
export const TUNNEL_HALF_W = 11.6
export const LANDING_FLOOR_Y = -7.5

// Throwing constants ported 1:1 from Throw a cookie (biomeCatalog.ts & throwController.ts)
export const THROW_DISTANCE_PER_POWER = 0.72
export const LUCK_PER_BIOME = 2.55
export const LUCK_PER_BLOCK = LUCK_PER_BIOME / BIOME1_LENGTH
export const STARTING_STRENGTH = 10

export function computeThrowDistance(totalPower) {
  const safe = Number.isFinite(totalPower) ? Math.max(1, totalPower) : 1
  return Math.min(BIOME1_LENGTH - 3, Math.max(4, safe * THROW_DISTANCE_PER_POWER))
}

export function computeFlightLuck(distanceBlocks) {
  return 1 + Math.max(0, distanceBlocks) * LUCK_PER_BLOCK
}

export function getRunwayDistanceFromZ(worldZ) {
  return Math.max(0, RUNWAY_START_Z - worldZ)
}

// 5 Player Plots in a compact U-shape around the winter plaza (10.9m from Plot 2 spawn to Throw Line!)
export const PLOT_HALF = 4.6
export const PLOTS = [
  { number: 1, cx: -10.8, cz: 9.0, yaw: 0 },
  { number: 2, cx: 0, cz: 9.0, yaw: 0 },
  { number: 3, cx: 10.8, cz: 9.0, yaw: 0 },
  { number: 4, cx: -18.5, cz: -1.2, yaw: Math.PI / 2 },
  { number: 5, cx: 18.5, cz: -1.2, yaw: -Math.PI / 2 },
]

// Local offsets inside each plot (front edge at dz = -PLOT_HALF = -4.6):
export const PLOT_SPAWN_LOCAL = [0, -6.5]
export const PULLUP_BAR_LOCAL = [2.75, -6.6]
export const TREATS_TABLE_LOCAL = [-2.75, -6.4]

export function plotToWorld(plot, lx, lz) {
  const c = Math.cos(plot.yaw)
  const s = Math.sin(plot.yaw)
  return {
    x: plot.cx + lx * c + lz * s,
    z: plot.cz - lx * s + lz * c,
  }
}

// Gentle meandering curve of the Biome 1 central golden-orange dirt/cobble path.
export function biome1PathCenterX(z) {
  if (z > RUNWAY_START_Z + 1) return 0
  const u = Math.max(0, RUNWAY_START_Z - z)
  return Math.sin(u * 0.092) * 1.35 + Math.sin(u * 0.22 + 0.6) * 0.32
}

export const BIOME_1 = {
  id: 'snowy_village',
  name: 'Snowy Village',
  minDistance: 0,
  luckResistance: 1,
  colorTop: '#ffe985',
  colorBottom: '#ff9929',
  twemojiCode: '1f3d8',
}

export const CREATURES = [
  {
    id: 'hamster',
    biomeId: 'snowy_village',
    name: 'Snow Hamster',
    rarity: 'Common',
    chanceDenom: 2,
    weight: 60,
    incomePerSec: 1,
    animType: 'hop',
    povEyeHeight: 0.68,
    labelOffsetY: 1.55,
  },
  {
    id: 'bunny',
    biomeId: 'snowy_village',
    name: 'Snow Bunny',
    rarity: 'Common',
    chanceDenom: 3,
    weight: 32,
    incomePerSec: 2,
    animType: 'hop',
    povEyeHeight: 0.78,
    labelOffsetY: 1.82,
  },
  {
    id: 'snowman',
    biomeId: 'snowy_village',
    name: 'Plump Snowman',
    rarity: 'Common',
    chanceDenom: 5,
    weight: 18,
    incomePerSec: 3,
    animType: 'penguin',
    povEyeHeight: 0.92,
    labelOffsetY: 1.95,
  },
]

export const PULLUP_BAR_1 = {
  id: 'birch',
  name: 'Birch Log Bar',
  rarity: 'Common',
  xpPerRep: 5,
  speedMult: 1.0,
}

export const TREAT_1 = {
  id: 'cookie',
  name: 'Chocolate Cookie',
  rarity: 'Common',
  luckMult: 1.0,
  price: 0,
  landingHalfHeight: 0.14,
  bounceRestitution: 0,
  bounceHorizDamp: 0,
  flatMagnetStrength: 1.0,
  trailColor: [0.91, 0.66, 0.28],
}

export function getXpForNextLevel(level) {
  return Math.round(25 + (level - 1) * 18)
}

export function rollTestCreature(luck = 1) {
  const safeLuck = Math.max(1, luck)
  const weighted = CREATURES.map((c, idx) => ({
    c,
    w: c.weight * Math.pow(safeLuck, idx * 0.75),
  }))
  const total = weighted.reduce((sum, item) => sum + item.w, 0)
  let r = Math.random() * total
  for (const item of weighted) {
    r -= item.w
    if (r <= 0) return item.c
  }
  return CREATURES[0]
}

// Walkable bounds on the upper plaza (keeps player safely inside fences & behind the cliff drop)
export function createGroundCollider(obstacles) {
  return function walk(p, vx, vz, dt) {
    let x = p.x + vx * dt
    let z = p.z + vz * dt

    // Upper Plaza bounds: X in [-24, 24], Z in [RUNWAY_START_Z + 1.2, 14.5]
    x = Math.max(-23.5, Math.min(23.5, x))
    z = Math.max(RUNWAY_START_Z + 1.2, Math.min(14.2, z))

    // Guard left/right cliff flanks outside the glowing throw line
    if (z < THROW_LINE_Z + 0.2 && Math.abs(x) > THROW_LINE_HALF_W - 0.6) {
      z = THROW_LINE_Z + 0.2
    }

    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i]
      if (o.type === 'circle') {
        const dx = x - o.x
        const dz = z - o.z
        const d = Math.hypot(dx, dz)
        if (d < o.r) {
          const k = o.r / Math.max(0.001, d)
          x = o.x + dx * k
          z = o.z + dz * k
        }
      } else {
        const r = 0.45
        const minX = o.x - o.hw - r
        const maxX = o.x + o.hw + r
        const minZ = o.z - o.hd - r
        const maxZ = o.z + o.hd + r
        if (x > minX && x < maxX && z > minZ && z < maxZ) {
          const dl = x - minX
          const dr = maxX - x
          const dtz = z - minZ
          const db = maxZ - z
          const m = Math.min(dl, dr, dtz, db)
          if (m === dl) x = minX
          else if (m === dr) x = maxX
          else if (m === dtz) z = minZ
          else z = maxZ
        }
      }
    }

    p.x = x
    p.z = z
  }
}
