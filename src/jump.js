// Ballistic arc integrated analytically, including frames spanning touchdown.
export function jumpMotion() {
  const gravity = 21,
    launch = 7
  const state = {
    height: 0,
    velocity: 0,
    landed: false,
    compression: 0,
    ground: 1,
    air: 0,
  }
  const ease = (x) => x * x * (3 - 2 * x)
  const duration = (2 * launch) / gravity
  let impact = 0,
    takeoff = 1
  return {
    reset() {
      impact = state.height = state.velocity = state.compression = 0
      state.landed = false
      state.ground = 1
      state.air = 0
    },
    step(dt, requested, swimming = false) {
      state.landed = false
      if (
        requested &&
        !swimming &&
        state.height === 0 &&
        state.velocity === 0
      ) {
        takeoff = state.ground
        state.velocity = launch
        impact = 0
      }
      if (state.velocity || state.height) {
        state.height += dt * (state.velocity - (gravity * dt) / 2)
        state.velocity -= gravity * dt
        if (state.height <= 1e-6 && state.velocity < 0) {
          impact = Math.max(0, 0.18 - (-state.velocity - launch) / gravity)
          state.height = state.velocity = 0
          state.landed = true
        }
      }
      // Hold the gait through touchdown. Bring it back as the knees recover.
      if (!state.landed) impact = Math.max(0, impact - dt)
      state.compression = Math.sin((Math.PI * impact) / 0.18) ** 2
      if (state.height || state.velocity) {
        const time = (launch - state.velocity) / gravity
        const push = ease(Math.min(1, time / 0.115))
        state.ground = takeoff * (1 - push)
        state.air = push * ease(Math.min(1, (duration - time) / 0.145))
      } else {
        state.air = 0
        state.ground = 1 - ease(Math.min(1, impact / 0.15))
      }
      return state
    },
  }
}
