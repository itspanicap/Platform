import * as T from 'three'
import { makeModels } from './models.js'
import { surface } from './finish.js'

// Bake rigid, opaque parts into the local frame of their nearest animated
// joint. Retain shared indices, normal transforms and the original finishes.
export function batch(root, joints, deforming, palette) {
  const inverse = root.matrixWorld.clone().invert()
  const groups = new Map()
  const collect = (node) => {
    if (node !== root && joints.has(node)) return
    const mat = node.material
    if (
      node.isMesh &&
      node.geometry !== deforming &&
      mat.userData?.finish != null &&
      (!mat.vertexColors || node.geometry.attributes.color) &&
      (!mat.map || node.geometry.attributes.uv) &&
      !mat.transparent &&
      node.matrixWorld.determinant() > 0
    ) {
      const key = mat.map ? mat : mat.userData.finish * 3 + mat.side
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(node)
    }
    node.children.forEach(collect)
  }
  collect(root)
  for (const [key, meshes] of groups) {
    if (meshes.length < 2) continue
    const count = meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0)
    const pos = new T.BufferAttribute(new Float32Array(count * 3), 3)
    const normals = new T.BufferAttribute(new Float32Array(count * 3), 3)
    const colors = new T.BufferAttribute(new Float32Array(count * 3), 3)
    const uv = key.map && new T.BufferAttribute(new Float32Array(count * 2), 2)
    const indexCount = meshes.reduce(
      (n, { geometry }) => n + (geometry.index?.count ?? geometry.attributes.position.count),
      0,
    )
    const indices = count > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount)
    let cursor = 0
    const p = new T.Vector3(),
      n = new T.Vector3()
    let start = 0
    for (const mesh of meshes) {
      const matrix = new T.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld)
      const normalMatrix = new T.Matrix3().getNormalMatrix(matrix)
      const g = mesh.geometry,
        { position, normal } = g.attributes
      const vertColor = mesh.material.vertexColors ? g.attributes.color : null
      const { r, g: green, b } = mesh.material.color
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i).applyMatrix4(matrix)
        n.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix)
        pos.setXYZ(start + i, p.x, p.y, p.z)
        normals.setXYZ(start + i, n.x, n.y, n.z)
        if (vertColor) colors.setXYZ(start + i, vertColor.getX(i) * r, vertColor.getY(i) * green, vertColor.getZ(i) * b)
        else colors.setXYZ(start + i, r, green, b)
        if (uv) uv.setXY(start + i, g.attributes.uv.getX(i), g.attributes.uv.getY(i))
      }
      if (g.index) for (const index of g.index.array) indices[cursor++] = start + index
      else for (let i = 0; i < position.count; i++) indices[cursor++] = start + i
      start += position.count
      mesh.removeFromParent()
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', pos)
    geo.setAttribute('normal', normals)
    if (uv) geo.setAttribute('uv', uv)
    else geo.setAttribute('color', colors)
    geo.setIndex(new T.BufferAttribute(indices, 1))
    if (uv) palette.set(key, key)
    else if (!palette.has(key)) {
      const material = surface({ specStrength: [0, 0.24, 0.55][Math.floor(key / 3)], side: key % 3 })
      material.vertexColors = true
      palette.set(key, material)
    }
    root.add(new T.Mesh(geo, palette.get(key)))
  }
}

export function collection({ separateBoxes = false } = {}) {
  const { models, animate, moving, catTailGeo } = makeModels()
  const joints = new Set(moving)
  const palette = new Map()
  for (const root of Object.values(models)) {
    root.updateMatrixWorld()
    root.traverse((node) => {
      if (!node.isMesh && !node.isSprite) return
      const materials = Array.isArray(node.material) ? node.material : [node.material]
      for (const mat of materials) {
        if (mat.map) mat.map.colorSpace = T.SRGBColorSpace
      }
    })
    // Keep the flaps and labels with each individual disguise in Prop Hunt.
    if (!separateBoxes || root !== models.boxes) batch(root, joints, catTailGeo, palette)
  }
  for (const joint of joints) batch(joint, joints, catTailGeo, palette)
  return { models, animate, joints }
}
