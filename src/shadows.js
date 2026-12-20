import { Vector3, Box3, DirectionalLight } from 'three'

const axis = new Vector3(-0.62, 1, 0.36).normalize()

export function toonSun() {
  const sun = new DirectionalLight()
  sun.position.copy(axis)
  return sun
}

// Fit the light to the trapezoid on the ground AND to all visible points above
// it. The game camera only translates, so the fit is constant between resizes.
export function sunTracker(sun, camera) {
  const light = sun.shadow.camera
  const right = new Vector3().crossVectors(camera.up, axis).normalize()
  const up = new Vector3().crossVectors(axis, right)
  const bounds = new Box3(),
    point = new Vector3(),
    ray = new Vector3()
  let sizeX, sizeY, back
  function fit() {
    bounds.makeEmpty()
    camera.updateMatrixWorld()
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        ray.set(u, v, 0).unproject(camera).sub(camera.position).normalize()
        for (const y of [0, 4.6]) {
          point.copy(camera.position).addScaledVector(ray, (y - camera.position.y) / ray.y)
          point.x -= camera.position.x
          point.z -= camera.position.z
          bounds.expandByPoint(new Vector3(point.dot(right), point.dot(up), point.dot(axis)))
        }
      }
    bounds.expandByScalar(0.46)
    back = bounds.max.z + 6
    Object.assign(light, {
      left: bounds.min.x,
      right: bounds.max.x,
      bottom: bounds.min.y,
      top: bounds.max.y,
      near: 0.1,
      far: back - bounds.min.z + 3,
    })
    sizeX = (light.right - light.left) / sun.shadow.mapSize.x
    sizeY = (light.top - light.bottom) / sun.shadow.mapSize.y
    light.updateProjectionMatrix()
  }
  // Snap in the two axes of the light's texel grid to avoid shimmer in motion.
  return function track(resized) {
    if (resized) fit()
    point.set(camera.position.x, 0, camera.position.z)
    const x = point.dot(right),
      y = point.dot(up)
    sun.target.position
      .copy(point)
      .addScaledVector(right, Math.round(x / sizeX) * sizeX - x)
      .addScaledVector(up, Math.round(y / sizeY) * sizeY - y)
    sun.position.copy(sun.target.position).addScaledVector(axis, back)
  }
}
