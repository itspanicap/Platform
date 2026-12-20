import * as T from 'three'

export const TAU = Math.PI * 2,
  { sin, cos, pow, abs } = Math
export const vec = (...a) => new T.Vector3(...a)
export const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
export const clock = { value: 0 }
let seed = 1729
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const col = new T.Color()
export const tint = (c, m) => col.set(c).multiplyScalar(m).clone()
export const signed = (v, p) => Math.sign(v) * pow(abs(v), p)

// Indexed cross sections, stored in one vertex-colour batch per moving part.
export class Sculpt {
  positions = []
  colors = []
  indices = []
  point(x, y, z, c) {
    this.positions.push(x, y, z)
    col.set(c)
    this.colors.push(col.r, col.g, col.b)
    return this.positions.length / 3 - 1
  }
  surface(rows, n, sample, cap = true) {
    const start = this.positions.length / 3
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < n; i++) {
        const a = this.point(...sample(j, (TAU * i) / n, i)),
          b = i === n - 1 ? a - n + 1 : a + 1
        if (j) this.indices.push(a - n, a, b, b, b - n, a - n)
      }
    }
    if (cap) {
      const end = start + (rows - 1) * n
      for (let i = 1; i < n - 1; i++)
        this.indices.push(start, start + i, start + i + 1, end, end + i + 1, end + i)
    }
    return this
  }
  profile(rows, n, color, p = 1) {
    return this.surface(rows.length, n, (j, a) => {
      const [y, r, d = r, x = 0, z = 0, c = color] = rows[j]
      return [x + r * signed(cos(a), p), y, z + d * signed(sin(a), p), c]
    })
  }
  // Parallel transport frames along a curved stem, ribbon or blade.
  sweep(path, n, color, axis = [1, 0, 0], power = 1) {
    let u = vec(...axis),
      v,
      t
    return this.surface(path.length, n, (j, a, i) => {
      const [x, y, z, w, h = w, c = color] = path[j]
      if (!i) {
        t = vec(...path[Math.min(j + 1, path.length - 1)])
          .sub(vec(...path[Math.max(0, j - 1)]))
          .normalize()
        if (abs(t.dot(u)) > 0.999) u = vec(0, 1, 0)
        v = u.clone().cross(t).normalize()
        u = t.clone().cross(v)
      }
      return [
        ...vec(x, y, z)
          .addScaledVector(u, w * signed(cos(a), power))
          .addScaledVector(v, h * signed(sin(a), power))
          .toArray(),
        c,
      ]
    })
  }
  organic(x, y, z, w, h, d, c, n = 10, m = 7, noise = 0.1, tilt = 0) {
    const phase = rand() * TAU
    return this.surface(m, n, (j, a) => {
      const f = j / (m - 1),
        lat = (f - 0.5) * 2.86
      const r =
        cos(lat) * (1 + noise * (0.6 * sin(3 * a + phase + f) + 0.35 * cos(a * 5 - 2 * f) + rand() * 0.26))
      return [
        x + w * r * cos(a) + tilt * sin(lat),
        y + h * (sin(lat) + noise * r * 0.31 * cos(a * 4 + phase)),
        z + d * r * sin(a),
        tint(c, 0.62 + 0.54 * f),
      ]
    })
  }
  leaf(x, y, z, a, length, height, w, c) {
    const u = cos(a),
      v = sin(a)
    const point = (d, h, l, m) =>
      this.point(x + u * length * d - v * w * l, y + height * h, z + v * length * d + u * w * l, tint(c, m))
    const o = point(0, 0, 0, 0.43),
      l = point(0.46, 0.58, 1, 0.92),
      r = point(0.46, 0.58, -1, 1.08)
    const top = point(1, 1, 0, 1.44),
      ridge = point(0.49, 0.82, 0, 1.24),
      bottom = point(0.49, 0.48, 0, 0.67)
    this.indices.push(
      o,
      l,
      ridge,
      ridge,
      l,
      top,
      o,
      ridge,
      r,
      r,
      ridge,
      top,
      o,
      bottom,
      l,
      bottom,
      top,
      l,
      o,
      r,
      bottom,
      r,
      top,
      bottom,
    )
    return this
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    return g
  }
  mesh(mat, cast = true) {
    const mesh = new T.Mesh(this.geometry(), mat)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    return mesh
  }
}

export function paint({
  color = 0xffffff,
  rim = 0.12,
  gloss = 0.04,
  vertex = '',
  fragment = '',
  declarations = '',
  uniforms = {},
} = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: color === 0xffffff, color })
  m.customProgramCacheKey = () => [rim, gloss, vertex, fragment, declarations].join('|')
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { time: clock }, uniforms)
    const common = 'uniform float time; varying vec3 pos;\n'
    s.vertexShader =
      common +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      pos=position;
      ${vertex}`,
      )
    s.fragmentShader =
      common +
      declarations +
      '\n' +
      s.fragmentShader
        .replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>
          #include <shadowmask_pars_fragment>`)
        .replace('#include <lights_fragment_begin>', '')
        .replace('#include <lights_fragment_maps>', '')
        .replace('#include <lights_fragment_end>', '')
        .replace(
          '#include <opaque_fragment>',
          `
      vec3 eye = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
      vec3 keyDir = directionalLights[0].direction;
      float facing = clamp(abs(dot(normal,eye)),0.,1.);
      float sunDot = dot(normal,keyDir);
      // Widen transitions on tiny details to avoid flickering in motion.
      float aaBand = max(.02,.5*fwidth(sunDot));
      float visibleSun = getShadowMask();
      float midBand = smoothstep(-.04-aaBand,-.04+aaBand,sunDot)*visibleSun;
      float highBand = smoothstep(.48-aaBand,.48+aaBand,sunDot)*visibleSun;
      vec3 shade = mix(vec3(.61,.25,.215),vec3(.83,.64,.53),midBand);
      shade = mix(shade,vec3(1.,.94,.87),highBand);
      outgoingLight = diffuseColor.rgb*shade + vec3(.065,.022,.048)*(1.-midBand)
                    + totalEmissiveRadiance;

      float lineAA = min(.12,max(.012,.55*fwidth(facing)));
      float edge = (1.-smoothstep(.32-lineAA,.32+lineAA,facing))
                 * smoothstep(-.1,.25,sunDot)*visibleSun;
      float spec = pow(max(0.,dot(normal,normalize(eye+keyDir))),28.);
      float shine = smoothstep(.46,.50,spec)*visibleSun;
      outgoingLight = mix(outgoingLight,vec3(1.,.90,.84),${rim.toFixed(4)}*edge);
      outgoingLight = mix(outgoingLight,vec3(1.),${gloss.toFixed(4)}*shine);
      ${fragment}
      #ifndef NO_CONTOUR
      // Inner contour follows skinning and wind without duplicating meshes.
      float inkWidth = min(.30,.165+lineAA);
      float ink = 1.-smoothstep(inkWidth-lineAA,inkWidth+lineAA,facing);
      vec3 stroke = diffuseColor.rgb*vec3(.245,.12,.16)+vec3(.014,.005,.012);
      outgoingLight = mix(outgoingLight,stroke,ink);
      #endif
      #include <opaque_fragment>`,
        )
  }
  return m
}
// Keep pure white neutral even under the warm cel lighting.
export const snow = (base = 'diffuse') => `
  if (min(${base}.r,min(${base}.g,${base}.b)) > .999) {
    float light = dot(outgoingLight,vec3(.25,.6,.15));
    outgoingLight = vec3(.455 + .565*light);
  }
`
export const enamel = paint({ rim: 0.22, gloss: 0.105 })
export const matte = paint({ rim: 0.085, gloss: 0.015 })
export const plants = paint({
  rim: 0.13,
  gloss: 0.02,
  vertex: `
  transformed.x+=.058*sin(time*1.52+pos.z*1.67+pos.x)*smoothstep(.3,3.,pos.y);
`,
})
// Soft contact shadows and additive halos, no textures.
const quad = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)
const disks = new Map()
export function disk(parent, x, y, z, w, d, opacity = 0.45, color = 0x2b103e, glow = false) {
  const key = [color, opacity, glow].join()
  if (!disks.has(key))
    disks.set(
      key,
      new T.ShaderMaterial({
        uniforms: { tint: { value: new T.Color(color) }, alpha: { value: opacity } },
        vertexShader: `varying vec2 p;void main(){p=uv*2.-1.;vec4 loc=vec4(position,1.);
      #ifdef USE_INSTANCING
        loc=instanceMatrix*loc;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*loc;}`,
        fragmentShader: `varying vec2 p;uniform vec3 tint;uniform float alpha;
      void main(){float f=max(1.-dot(p,p),0.);gl_FragColor=vec4(tint,alpha*f*f);
        #include <colorspace_fragment>
      }`,
        transparent: true,
        depthWrite: false,
        blending: glow ? T.AdditiveBlending : T.NormalBlending,
      }),
    )
  const s = new T.Mesh(quad, disks.get(key))
  s.position.set(x, y, z)
  s.scale.set(w, 1, d)
  parent.add(s)
  return s
}

// Collect like-coloured ground decals into instance buffers, including hidden pickups.
export function batchDisks(scene, exclude) {
  const batches = []
  for (const mat of disks.values()) {
    const list = scene.children.filter((m) => m !== exclude && m.material === mat)
    if (list.length < 2) continue
    const batch = new T.InstancedMesh(quad, mat, list.length)
    batch.frustumCulled = false
    scene.remove(...list)
    scene.add(batch)
    batches.push({ batch, list })
  }
  return () => {
    for (const { batch, list } of batches) {
      batch.count = 0
      for (const m of list)
        if (m.visible) {
          m.updateMatrix()
          batch.setMatrixAt(batch.count++, m.matrix)
        }
      batch.instanceMatrix.needsUpdate = true
    }
  }
}
