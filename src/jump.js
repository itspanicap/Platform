// Ballistic arc integrated analytically, including frames spanning touchdown.
export function jumpMotion() {
  const gravity = 21,
    launch = 7
  const state = { height: 0, velocity: 0, landed: false, compression: 0 }
  let impact = 0
  return {
    reset() {
      impact = state.height = state.velocity = state.compression = 0
      state.landed = false
    },
    step(dt, requested, swimming = false) {
      state.landed = false
      if (
        requested &&
        !swimming &&
        state.height === 0 &&
        state.velocity === 0
      ) {
        state.velocity = launch
        impact = 0
      }
      if (state.velocity || state.height) {
        state.height += dt * (state.velocity - (gravity * dt) / 2)
        state.velocity -= gravity * dt
        if (state.height <= 1e-6 && state.velocity < 0) {
          state.height = state.velocity = 0
          state.landed = true
          impact = 0.18
        }
      }
      state.compression = Math.sin((Math.PI * impact) / 0.18)
      impact = Math.max(0, impact - dt)
      return state
    },
  }
}
