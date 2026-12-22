import { MathUtils } from 'three'

export const RESPAWN = 1.45

// The simulation counts down at 20 Hz. Run a continuous visual clock across
// both models, gently correcting drift without replaying a phase on a late sync.
export function respawnTime(previous, remaining, dt) {
  if (!remaining) return 0
  if (!previous) return remaining
  const predicted = Math.max(0, previous - dt)
  return Math.min(previous, MathUtils.damp(predicted, remaining, 5, dt))
}

export function disguiseExit(remaining) {
  const t = MathUtils.smoothstep(RESPAWN - remaining, 0, RESPAWN - 1)
  const hop = Math.sin(Math.PI * t)
  return { scale: 1 - t + 0.44 * hop, height: 0.85 * hop, shadow: 1 - t }
}

export function hunterRise(remaining) {
  return MathUtils.smoothstep(1 - remaining, 0.22, 0.87)
}
