import * as T from 'three'
import { outline } from './terrain.js'

// Project a miniature of the actual playable hull with a moving scan plane.
export function hologram(scene, x, z) {
  const pad = new T.Group()
  scene.add(pad)
  pad.position.set(x, 0, z)
  const clock = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 n;
      varying float h;
      void main() {
        h=(modelMatrix*vec4(position,1.)).y;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      varying float h;
      uniform float clock;
      void main() {
        float rim=pow(1.-abs(normalize(n).z),2.);
        float wave=.5+.5*cos(10.*h-4.*clock);
        float scan=smoothstep(.4,.85,sin(h*51.-clock*5.));
        vec3 color=mix(vec3(.05,.46,1.),vec3(.4,1.,1.),rim+.35*wave+.28*scan);
        gl_FragColor=vec4(color,.67+.26*scan);
      }`,
  })
  const craft = new T.Group()
  pad.add(craft)
  const shape = new T.Shape(outline.map(([u, v]) => new T.Vector2(0.059 * u, -0.052 * (v + 7))))
  const body = new T.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelThickness: 0.055,
    bevelSize: 0.046,
    bevelSegments: 1,
  })
  body.rotateX(-Math.PI / 2)
  const jet = new T.Mesh(body, material)
  craft.add(jet)
  const ice = new T.LineBasicMaterial({
    color: 0xadffff,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  })
  jet.add(new T.LineSegments(new T.EdgesGeometry(body, 50), ice))
  const cabin = new T.Mesh(new T.SphereGeometry(1, 16, 10), material)
  cabin.scale.set(0.39, 0.49, 1.1)
  cabin.position.set(0, 0.18, -0.47)
  craft.add(cabin)
  const beam = new T.Mesh(
    new T.CylinderGeometry(1.82, 0.65, 1.92, 32, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 p;
      void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;
      void main(){gl_FragColor=vec4(.04,.83,1.,(.28+.22*pow(abs(cos(p.x*50.265)),18.))*(1.-p.y));}`,
    }),
  )
  beam.position.y = 1.82
  pad.add(beam)
  const orbit = new T.Group()
  pad.add(orbit)
  const arcs = []
  for (let i = 0; i < 96; i++) {
    if (i % 24 < 4) continue
    for (let j = 0; j <= 1; j++) {
      const a = ((i + j) * Math.PI) / 48
      arcs.push(2.28 * Math.cos(a), 2.48 + 0.55 * Math.cos(a), 2.28 * Math.sin(a))
    }
  }
  const path = new T.BufferGeometry()
  path.setAttribute('position', new T.Float32BufferAttribute(arcs, 3))
  orbit.add(new T.LineSegments(path, ice))
  const dots = []
  for (let j = 0; j < 46; j++) {
    const r = 1.3 + 0.56 * Math.cos(j * 4.51)
    dots.push(r * Math.cos(j * 7), 1.2 + j * 0.055, r * Math.sin(j * 7))
  }
  const sparks = new T.BufferGeometry()
  sparks.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  orbit.add(new T.Points(sparks, new T.PointsMaterial({ size: 0.078, color: 0x96ffff })))
  return (t) => {
    clock.value = t
    craft.position.y = 2.7 + 0.15 * Math.sin(2 * t)
    craft.rotation.set(-0.29, 0.6 * t, 0.25, 'YXZ')
    orbit.rotation.y = -t * 0.42
  }
}
