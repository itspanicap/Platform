import * as T from 'three'
const haircutHeight = {
  longlocs: 3.08,
  ribbon: 3.36,
  highfade: 3.18,
  wolf: 3.04,
  static: 3.23,
  locs: 3.04,
  wave: 2.9,
  coils: 3.19,
  quiff: 2.94,
  bob: 2.91,
  ringlets: 3.06,
  braids: 3.01,
  fluffy: 3.03,
  frost: 3.15,
  silk: 2.89,
  tails: 3.01,
}
export function previewHeight(look) {
  let targetHeight =
    look.hat === 'hat'
      ? look.hair
        ? 3.78
        : 3.43
      : Math.max(
          look.hat ? 3.4 : look.audio && !look.onNeck ? 3.22 : 0,
          look.ears ? (look.hat ? 3.54 : 3.16) : 0,
          haircutHeight[look.hair] ?? 2.62,
        )
  if (look.ears === 'sparks')
    targetHeight = Math.max(
      targetHeight,
      look.hat ? 4 : look.hair ? 3.73 : 3.39,
    )
  if (look.pet) targetHeight = Math.max(targetHeight, 3)
  return targetHeight
}

export function returnYaw(yaw, home, dt) {
  return T.MathUtils.damp(
    yaw,
    Math.round((yaw - home) / (2 * Math.PI)) * 2 * Math.PI + home,
    1.8,
    dt,
  )
}

export function posePreview(hero, yaw, time, dt, gaze, reduced, dance) {
  const lastYaw = hero.body.rotation.y
  hero.body.rotation.y = T.MathUtils.damp(hero.body.rotation.y, yaw, 14, dt)
  const turn = T.MathUtils.clamp(
    (hero.body.rotation.y - lastYaw) / Math.max(0.001, dt * 8),
    -1,
    1,
  )
  hero.preview(time, dt, gaze, reduced, turn, dance)
}
