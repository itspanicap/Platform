import * as T from 'three'
import { clock, Sculpt, sin, cos, TAU } from './mesh.js'

// Flat receivers only. Union the projected shapes before blending, so
// overlapping lobes never darken each other. One quad replaces each blob.
const plane = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)
function silhouette(fragment, opacity) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { alpha: { value: opacity } },
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xz;
        vec4 v = vec4(position, 1.);
        #ifdef USE_INSTANCING
          v = instanceMatrix*v;
        #endif
        gl_Position = projectionMatrix*modelViewMatrix*v;
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform float alpha;
      float oval(vec2 v, vec2 radius) {
        return (length(v/radius)-1.)*min(radius.x,radius.y);
      }
      void main() {
        ${fragment}
        float aa = max(.001,.64*fwidth(d));
        float coverage = 1.-smoothstep(-aa,aa,d);
        gl_FragColor = vec4(.087,.065,.223,alpha*coverage);
        #include <colorspace_fragment>
      }`,
  })
}

const playerPlane = plane.clone().translate(0.63 / 1.33, 0, -0.36 / 1.08)

export function playerShadow(scene) {
  const material = silhouette(
    `
    vec2 v = p*vec2(1.33,1.08);
    float d = oval(v-vec2(1.04,-.605),vec2(.79,.665));
    d = min(d,oval(v-vec2(.49,-.29),vec2(.56,.415)));
    d = min(d,oval(v-vec2(.08,-.05),vec2(.38,.21)));
    d = min(d,oval(v-vec2(.86,.034),vec2(.28,.195)));
    d = min(d,length(v-vec2(1.56,-.82))-.25);
  `,
    0.39,
  )
  const mesh = new T.Mesh(playerPlane, material)
  mesh.scale.set(1.33, 1, 1.08)
  scene.add(mesh)
  return mesh
}

export function moveShadow(mesh, x, z, height, shore, fade = 1) {
  mesh.visible = shore >= 0.98 && fade > 0
  mesh.position.set(x + 0.62 * height, 0.014, z - 0.36 * height)
  mesh.material.uniforms.alpha.value = 0.39 * Math.max(0.12, 1 - 0.72 * height) * fade
}

export function orchardShadows(scene, trees) {
  const material = silhouette(
    `
    vec2 v = p*vec2(2.35,2.12);
    float d = oval(v,vec2(1.65,1.41));
    d = min(d,length(v-vec2(1.21,-.52))-.79);
    d = min(d,length(v-vec2(.21,-1.03))-.81);
    d = min(d,length(v-vec2(-.96,-.66))-.82);
    d = min(d,length(v-vec2(-1.16,.36))-.66);
    d = min(d,length(v-vec2(.89,.54))-.86);
    d = min(d,length(v-vec2(-.46,.86))-.72);
  `,
    0.31,
  )
  const shadows = new T.InstancedMesh(plane, material, trees.length)
  const m = new T.Matrix4()
  trees.forEach(([x, z, s], i) => {
    m.makeScale(2.35 * s, 1, 2.12 * s).setPosition(x + 1.44 * s, 0.006, z - 0.83 * s)
    shadows.setMatrixAt(i, m)
  })
  scene.add(shadows)
  return shadows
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
