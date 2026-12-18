import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const loader = new GLTFLoader()

function loadGlb(url) {
  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, reject)
  })
}

function normalizeModel(root, targetHeight, centerXZ = true) {
  const box = new T.Box3().setFromObject(root)
  const size = new T.Vector3()
  const center = new T.Vector3()
  box.getSize(size)
  box.getCenter(center)
  const maxDim = Math.max(size.x, size.y, size.z, 0.001)
  const s = targetHeight / maxDim
  root.scale.multiplyScalar(s)
  root.updateMatrixWorld(true)
  const box2 = new T.Box3().setFromObject(root)
  const c2 = new T.Vector3()
  box2.getCenter(c2)
  if (centerXZ) {
    root.position.x -= c2.x
    root.position.z -= c2.z
  }
  root.position.y -= box2.min.y
  return root
}

let cachedPromise = null

export function loadKeywarModels() {
  if (cachedPromise) return cachedPromise
  cachedPromise = Promise.all([
    loadGlb('/keywar/models/key2.glb'),
    loadGlb('/keywar/models/crown.glb'),
    loadGlb('/keywar/models/bomb.glb'),
    loadGlb('/keywar/models/tnt.glb'),
    loadGlb('/keywar/models/nuke.glb'),
  ]).then(([keyGltf, crownGltf, bombGltf, tntGltf, nukeGltf]) => {
    // Extract exact key2 mesh & normalize to 1.64 footprint for 1.7 spacing
    let keyGeo = null
    let keyMat = null
    keyGltf.scene.traverse((obj) => {
      if (obj.isMesh && !keyGeo) {
        keyGeo = obj.geometry.clone()
        keyGeo.applyMatrix4(obj.matrixWorld)
        keyMat = obj.material
      }
    })
    keyGeo.computeBoundingBox()
    const kb = keyGeo.boundingBox
    const kw = kb.max.x - kb.min.x
    const kd = kb.max.z - kb.min.z
    const kScale = 1.64 / Math.max(kw, kd, 0.001)
    const kcx = (kb.min.x + kb.max.x) * 0.5
    const kcz = (kb.min.z + kb.max.z) * 0.5
    keyGeo.translate(-kcx, -kb.min.y, -kcz)
    keyGeo.scale(kScale, kScale, kScale)
    keyGeo.computeBoundingBox()
    keyGeo.computeVertexNormals()
    const keyTopY = keyGeo.boundingBox.max.y

    if (keyMat) {
      keyMat = keyMat.clone()
      keyMat.color.setHex(0xffffff)
      keyMat.vertexColors = false
    } else {
      keyMat = new T.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.04,
      })
    }

    const crown = normalizeModel(crownGltf.scene, 0.85)
    const bomb = normalizeModel(bombGltf.scene, 1.55)
    const tnt = normalizeModel(tntGltf.scene, 1.55)
    const nuke = normalizeModel(nukeGltf.scene, 3.0)

    return {
      keyGeo,
      keyMat,
      keyTopY,
      crown,
      bomb,
      tnt,
      nuke,
    }
  })
  return cachedPromise
}

export function createKeyAtlasTexture() {
  const cols = 6
  const rows = Math.ceil(ALPHABET.length / cols)
  const cell = 128
  const canvas = document.createElement('canvas')
  canvas.width = cols * cell
  canvas.height = rows * cell
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.font = '900 82px Montserrat, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#3d3d3d'

  for (let i = 0; i < ALPHABET.length; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    ctx.fillText(ALPHABET[i], col * cell + cell / 2, row * cell + cell / 2 + 4)
  }

  const tex = new T.CanvasTexture(canvas)
  tex.flipY = false
  tex.colorSpace = T.SRGBColorSpace
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return { tex, cols, rows }
}

export function createLabelMaterial(atlas) {
  return new T.ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlas.tex },
      uGrid: { value: new T.Vector2(1 / atlas.cols, 1 / atlas.rows) },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec4 aLetter;
      varying vec2 vUv;
      varying float vGreen;
      uniform vec2 uGrid;
      void main() {
        float pad = 0.03;
        vec2 localUv = vec2(uv.x, 1.0 - uv.y);
        vec2 cellUv = pad + localUv * (1.0 - 2.0 * pad);
        vUv = (aLetter.xy + cellUv) * uGrid;
        vGreen = aLetter.z;
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      varying vec2 vUv;
      varying float vGreen;
      void main() {
        vec4 col = texture2D(uAtlas, vUv);
        if (vGreen > 0.5) {
          float a = col.a;
          float t1 = 0.004;
          float outline = max(
            max(texture2D(uAtlas, vUv + vec2(t1, 0.0)).a, texture2D(uAtlas, vUv - vec2(t1, 0.0)).a),
            max(texture2D(uAtlas, vUv + vec2(0.0, t1)).a, texture2D(uAtlas, vUv - vec2(0.0, t1)).a)
          );
          float alpha = max(a, outline * 0.95);
          if (alpha < 0.05) discard;
          vec3 darkGreen = vec3(0.10, 0.42, 0.06);
          vec3 limeGreen = vec3(0.667, 1.0, 0.0);
          float w = smoothstep(0.2, 0.7, a);
          gl_FragColor = vec4(mix(darkGreen, limeGreen, w), alpha);
        } else {
          if (col.a < 0.05) discard;
          gl_FragColor = col;
        }
      }
    `,
  })
}

export function createShockwaveMesh() {
  const geo = new T.RingGeometry(0.55, 0.95, 28)
  geo.rotateX(-Math.PI / 2)
  const mat = new T.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.85,
    side: T.DoubleSide,
    depthWrite: false,
  })
  return new T.Mesh(geo, mat)
}
