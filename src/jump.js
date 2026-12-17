// Integrate the arc analytically. Pose timing uses the same clock on both
// sides of touchdown so the rig never passes through a standing frame.
const gravity = 21,
  launch = 7,
  duration = (2 * launch) / gravity
function ease(start, end, time) {
  const x = Math.min(1, Math.max(0, (time - start) / (end - start)))
  return x * x * (3 - 2 * x)
}
const rest = {
  height: 0,
  velocity: 0,
  landed: false,
  compression: 0,
  ground: 1,
  air: 0,
  reach: 0,
  fall: 0,
}
export function jumpMotion() {
  const state = { ...rest },
    start = { ...rest }
  let time = Infinity
  function reset() {
    time = Infinity
    Object.assign(state, rest)
  }
  return {
    reset,
    step(dt, requested, swimming = false) {
      if (requested && !swimming && time >= duration) {
        // Preserve any remaining follow-through for consecutive jumps.
        Object.assign(start, state)
        time = 0
      }
      if (!Number.isFinite(time)) return state
      const flying = time < duration
      time += dt
      if (Math.abs(time - duration) < 1e-8) time = duration
      const contact = time - duration
      state.landed = flying && contact >= 0
      state.height = Math.max(0, time * (launch - (gravity * time) / 2))
      state.velocity = contact < 0 ? launch - gravity * time : 0
      const push = ease(0, 0.115, time)
      state.ground = start.ground * (1 - push) + ease(0.045, 0.235, contact)
      state.air =
        (start.air + (1 - start.air) * push) * (1 - ease(-0.17, 0.09, contact))
      state.reach =
        (start.reach + (1 - start.reach) * push) *
        (1 - ease(-0.155, 0.19, contact))
      state.fall = start.fall * (1 - push) + ease(0.23, 0.51, time)
      state.compression =
        start.compression * (1 - push) +
        ease(-0.085, 0.065, contact) * (1 - ease(0.065, 0.235, contact))
      if (contact >= 0.235) reset()
      return state
    },
  }
}
