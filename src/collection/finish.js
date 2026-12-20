import * as T from 'three'
import { paint } from '../mesh.js'

// Use the park's actual lighting model. Quantise the original specular
// strengths so wood, ceramics and polished metal share three programs.
export function surface(o = {}) {
  const finish = o.specStrength > 0.37 ? 2 : o.specStrength > 0.12 ? 1 : 0
  const mat = paint({
    color: new T.Color(o.color ?? 0xffffff),
    rim: [0.082, 0.13, 0.18][finish],
    gloss: [0.012, 0.069, 0.16][finish],
  })
  mat.map = o.map || null
  mat.side = o.side ?? T.FrontSide
  mat.transparent = !!o.transparent
  mat.depthWrite = o.depthWrite ?? true
  mat.opacity = o.opacity ?? 1
  mat.userData.finish = finish
  return mat
}

export function glass() {
  const mat = paint({
    color: 0xccecff,
    rim: 0.23,
    gloss: 0.38,
    fragment: `
      float border = 1.-smoothstep(.24,.5,facing);
      float glint = smoothstep(.955,.973,halfDot);
      float base = 1.-smoothstep(.015,.09,pos.y);
      outgoingLight = mix(vec3(.10,.18,.42),vec3(.65,.84,1.),.46*sunlight+.22*fill)
                      +.32*border +.55*glint;
      diffuseColor.a = clamp(.095+.54*border+.47*base+.47*glint,0.,.93);
    `,
  })
  mat.transparent = true
  mat.depthWrite = false
  return mat
}

const shade = new T.MeshBasicMaterial({
  color: 0x3d2148,
  transparent: true,
  opacity: 0.23,
  depthWrite: false,
})
const oval = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2)
export function addContactShadow(parent, w, d, x = 0, z = 0) {
  const shadow = new T.Mesh(oval, shade)
  shadow.name = 'contact'
  shadow.position.set(x + 0.045 * w, 0.005, z - 0.025 * d)
  shadow.scale.set(w * 0.78, 1, d * 0.74)
  parent.add(shadow)
}
