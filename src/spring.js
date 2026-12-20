import * as T from 'three'
import { clock, Sculpt, sin, cos, TAU } from './mesh.js'

// A single ground quad per avatar. Read the pose after Three updates
// matrixWorld so the two contact points cost no extra skeleton traversal.
const plane = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)

export function playerShadow(scene, body) {
  const left = body.getObjectByName('Foot.L')
  const right = body.getObjectByName('Foot.R')
  const uniforms = {
    leftFoot: { value: new T.Vector3() },
    rightFoot: { value: new T.Vector3() },
    alpha: { value: 0 },
    lift: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xz;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform vec3 leftFoot, rightFoot;
      uniform float alpha, lift;
      float contact(vec3 foot) {
        vec2 delta = p-foot.xz;
        float weight = 1.-smoothstep(.12,.32,foot.y);
        float core = max(0.,1.-dot(delta,delta)*6.25);
        return weight*core*core;
      }
      void main() {
        float r2 = dot(p,p);
        float aa = max(.001, .55*fwidth(r2));
        float shade = 1.-smoothstep(.40-aa,.40+aa,r2);
        float stepShade = max(contact(leftFoot),contact(rightFoot));
        float opacity = alpha*shade*(.30+.30*stepShade);
        gl_FragColor = vec4(.063,.033,.14,opacity);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(plane, material)
  mesh.onBeforeRender = () => {
    // Coordinates relative to the ground quad, keeping absolute foot height.
    uniforms.leftFoot.value.setFromMatrixPosition(left.matrixWorld)
      .sub(mesh.position).divide(mesh.scale)
    uniforms.rightFoot.value.setFromMatrixPosition(right.matrixWorld)
      .sub(mesh.position).divide(mesh.scale)
  }
  scene.add(mesh)
  return mesh
}

export function moveShadow(mesh, x, z, height, shore, fade = 1) {
  mesh.visible = shore >= 0.98 && fade > 0
  if (!mesh.visible) return
  const lift = T.MathUtils.smoothstep(height, 0, 1.25)
  const radius = (.86 - .14 * lift) * (.55 + .45 * fade)
  mesh.position.set(x, .012, z)
  mesh.scale.set(radius, 1, radius)
  mesh.material.uniforms.lift.value = lift
  mesh.material.uniforms.alpha.value = (1 - .64 * lift) * fade
}

// Layered silhouettes at the edge of the map. Only two vertices per
// sample, with atmospheric perspective baked into the vertex colours.
export function landscape(scene) {
  const ridge = new Sculpt()
  const layers = [
    [37, 3.85, 0xade1fc, 0xb5ccf2],
    [26, 2.45, 0xa3e8da, 0x6fc6cf],
    [19, 1.05, 0xc8eda6, 0x69cfa0],
  ]
  layers.forEach(([radius, height, base, top], layer) => {
    const count = 384
    for (let i = 0; i <= count; i++) {
      const a = (TAU * i) / count
      const u = a + layer * 1.31
      const h = height * (1 + 0.32 * cos(8 * u) + 0.15 * sin(15 * u) + 0.08 * cos(26 * u))
      const x = radius * cos(a),
        z = radius * sin(a)
      const n = ridge.point(x, -0.15, z, base)
      ridge.point(x, h, z, top)
      if (i) ridge.indices.push(n - 2, n, n + 1, n - 2, n + 1, n - 1)
    }
  })
  // Little groups of evergreens break the continuous line of the hills.
  for (let i = 0; i < 112; i++) {
    const angle = (TAU * i) / 112
    if (sin(angle * 11) < -0.24) continue
    const h = 1.65 + 0.54 * sin(i * 2.38) + 0.38 * cos(11 * angle)
    const radius = 17.7 + 0.32 * sin(i * 3.73)
    const x = radius * cos(angle),
      z = radius * sin(angle)
    const tint = i % 3 === 0 ? 0x61bda4 : 0x79d79b
    for (let j = 0; j < 3; j++) {
      const r = (0.32 - 0.067 * j) * h
      const y = h * (0.08 + 0.21 * j)
      const n = ridge.point(x - r * sin(angle), y, z + r * cos(angle), tint)
      ridge.point(x + r * sin(angle), y, z - r * cos(angle), tint)
      ridge.point(x, y + h * 0.52, z, 0xb5ec98)
      ridge.indices.push(n, n + 1, n + 2)
    }
  }
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    fog: false,
  })
  scene.add(ridge.mesh(mat, false))
}

// A single batch of double-sided petals. Each vertex shares its petal's
// phase so falling, drifting and tumbling do not stretch it.
export function petals(scene) {
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, -1, 0, 0.7, 0, 0.13, 0.46, 0.94, 0, 0, 0.71, 0, -0.46, 0.94, 0, -0.7, 0, 0.13, 0,
        0, 0.31,
      ],
      3,
    ),
  )
  geo.setIndex([0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6])
  geo.instanceCount = 192
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { time: clock },
    vertexShader: `
      uniform float time;
      varying vec3 tint;
      void main(){
        float id=float(gl_InstanceID);
        vec3 seed=fract((id+.5)*vec3(.75487767,.56984029,.438579));
        float phase=6.283*seed.x+time*(1.5+seed.z);
        float y=fract(seed.y-time*.092);
        vec3 center=vec3(mod(seed.x*27.+time*.41,27.)-13.5, y*5.4, seed.z*26.-13.);
        center.xz+=vec2(.49*sin(phase),.34*cos(phase*.65));
        vec3 v=position*(.026+.052*seed.y)*smoothstep(0.,.09,min(y,1.-y));
        v.yz=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*v.yz;
        float a=phase*.57;
        v.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*v.xy;
        tint=mix(vec3(1.,.18,.38),vec3(1.,.85,.86),.53+.28*position.y+.19*cos(phase));
        gl_Position=projectionMatrix*viewMatrix*vec4(center+v,1.);
      }`,
    fragmentShader: `
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  scene.add(mesh)
}
