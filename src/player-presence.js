// Lake Park's entrance and exit, applied relative to each model's normal size.
export function advancePresence(peer, dt) {
  peer.fade = peer.leaving
    ? Math.max(0, peer.fade - dt / 0.24)
    : Math.min(1, peer.fade + dt / 0.28)
  return !peer.leaving || peer.fade > 0.001
}

export function presenceScale({ fade, leaving }) {
  if (leaving) return 0.25 + 0.75 * fade * fade
  const t = fade - 1
  return Math.max(0.01, 1 + 2.15 * t * t * t + 1.15 * t * t)
}

export const presenceLift = ({ fade }) => (fade - 1) * 0.14
