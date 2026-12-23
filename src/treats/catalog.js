// Throw Treats for Pets — Biome 1 vertical slice catalog & world geometry constants.
// Coordinates are oriented so the Throw Runway extends straight North (-Z),
// matching Meowbo's Lake Park 3rd-person camera framing.

export const THROW_LINE_Z = -18
export const THROW_LINE_HALF_W = 14
export const RUNWAY_START_Z = -23
export const BIOME1_LENGTH = 60
export const BIOME1_END_Z = RUNWAY_START_Z - BIOME1_LENGTH // -83
export const TUNNEL_HALF_W = 14

// 5 Player Plots in a U-shape around the central winter plaza (exact 90° rotation of Throw a cookie):
// Plots 1-3 along the South edge facing North (-Z) toward the glowing Throw Line,
// Plot 4 on the West edge facing East (+X), Plot 5 on the East edge facing West (-X).
export const PLOT_HALF = 6.2
export const PLOTS = [
  { number: 1, cx: -14.5, cz: 19.5, yaw: 0 },
  { number: 2, cx: 0, cz: 19.5, yaw: 0 },
  { number: 3, cx: 14.5, cz: 19.5, yaw: 0 },
  { number: 4, cx: -27, cz: -1.5, yaw: Math.PI / 2 },
  { number: 5, cx: 27, cz: -1.5, yaw: -Math.PI / 2 },
]

// Local offsets inside each plot (for Plot 1..3 where front faces -Z):
// Front edge of plot is at dz = -PLOT_HALF (-6.2).
export const PLOT_SPAWN_LOCAL = [0, -8.5]
export const PULLUP_BAR_LOCAL = [3.6, -8.8]
export const TREATS_TABLE_LOCAL = [-3.6, -8.5]

export function plotToWorld(plot, lx, lz) {
  const c = Math.cos(plot.yaw)
  const s = Math.sin(plot.yaw)
  return {
    x: plot.cx + lx * c + lz * s,
    z: plot.cz - lx * s + lz * c,
  }
}

// Gentle meandering curve of the Biome 1 central warm cobblestone/dirt path.
export function biome1PathCenterX(z) {
  if (z > RUNWAY_START_Z + 2) return 0
  const u = Math.max(0, RUNWAY_START_Z - z)
  return Math.sin(u * 0.088) * 1.45 + Math.sin(u * 0.21 + 0.7) * 0.35
}

export const BIOME_1 = {
  id: 'snowy_village',
  name: 'Snowy Village',
  nameRu: 'Снежная деревня',
  minDistance: 0,
  colorTop: '#ffe985',
  colorBottom: '#ff9929',
}

export const CREATURES = [
  {
    id: 'hamster',
    biomeId: 'snowy_village',
    name: 'Snow Hamster',
    nameRu: 'Снежный хомячок',
    rarity: 'Common',
    rarityRu: 'Обычный',
    chanceDenom: 2,
    weight: 60,
    incomePerSec: 1,
    animType: 'hop',
    revealColors: ['#ffffff', '#bfe6ff'],
    badgeColor: '#48e86b',
  },
  {
    id: 'bunny',
    biomeId: 'snowy_village',
    name: 'Snow Bunny',
    nameRu: 'Снежный зайчик',
    rarity: 'Common',
    rarityRu: 'Обычный',
    chanceDenom: 3,
    weight: 32,
    incomePerSec: 2,
    animType: 'hop',
    revealColors: ['#ffffff', '#ffd4eb'],
    badgeColor: '#48e86b',
  },
  {
    id: 'snowman',
    biomeId: 'snowy_village',
    name: 'Plump Snowman',
    nameRu: 'Пухлый снеговик',
    rarity: 'Common',
    rarityRu: 'Обычный',
    chanceDenom: 5,
    weight: 18,
    incomePerSec: 3,
    animType: 'penguin',
    revealColors: ['#e8f8ff', '#6ecbff'],
    badgeColor: '#48e86b',
  },
]

export const PULLUP_BAR_1 = {
  id: 'birch',
  name: 'Birch Log Bar',
  nameRu: 'Берёзовый турник',
  rarity: 'Common',
  xpPerRep: 5,
  speedMult: 1.0,
}

export const TREAT_1 = {
  id: 'cookie',
  name: 'Chocolate Cookie',
  nameRu: 'Шоколадное печенье',
  rarity: 'Common',
  luckMult: 1.0,
  price: 0,
}

export function rollTestCreature(powerNorm = 0.5) {
  const luck = 1 + powerNorm * 1.4
  const weighted = CREATURES.map((c, idx) => ({
    c,
    w: c.weight * Math.pow(luck, idx * 0.85),
  }))
  const total = weighted.reduce((sum, item) => sum + item.w, 0)
  let r = Math.random() * total
  for (const item of weighted) {
    r -= item.w
    if (r <= 0) return item.c
  }
  return CREATURES[0]
}

// Arena walkable bounds + simple circle/AABB collision resolver matching Lake Park smoothness.
export function createGroundCollider(obstacles) {
  return function walk(p, vx, vz, dt) {
    let x = p.x + vx * dt
    let z = p.z + vz * dt

    // Outer bounds: Plaza (z in [-23, 27], x in [-34, 34]) + Biome 1 tunnel (z in [-81, -23], x in [-13.1, 13.1])
    if (z < RUNWAY_START_Z + 0.5) {
      x = Math.max(-TUNNEL_HALF_W + 0.9, Math.min(TUNNEL_HALF_W - 0.9, x))
      z = Math.max(BIOME1_END_Z + 1.8, z)
    } else {
      x = Math.max(-33.2, Math.min(33.2, x))
      z = Math.min(26.2, z)
      // Narrow gently into the tunnel entrance walls at z = RUNWAY_START_Z
      if (z < THROW_LINE_Z - 3.6 && Math.abs(x) > TUNNEL_HALF_W - 0.9) {
        z = THROW_LINE_Z - 3.6
      }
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
        // AABB push-out with player radius 0.45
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
