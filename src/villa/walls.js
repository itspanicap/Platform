import * as T from 'three'
import { toCreasedNormals, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { paint } from '../mesh.js'

// Subdivide only at partition endpoints. Shared edges disappear inside the
// union, so a T junction and an outside corner have a single continuous rim.
function outlines(rectangles) {
  const cuts = (axis) =>
    [
      ...new Set(
        rectangles.flatMap((r) =>
          [r[axis] - r[axis + 2] / 2, r[axis] + r[axis + 2] / 2].map(
            (n) => Math.round(n * 100) / 100,
          ),
        ),
      ),
    ].sort((a, b) => a - b)
  const xs = cuts(0),
    zs = cuts(1),
    edges = new Map()
  const point = (k) => new T.Vector2(xs[k % xs.length], -zs[Math.floor(k / xs.length)])
  const cells = new Set()
  for (let j = 0; j < zs.length - 1; j++)
    for (let i = 0; i < xs.length - 1; i++) {
      const x = (xs[i] + xs[i + 1]) / 2,
        z = (zs[j] + zs[j + 1]) / 2
      if (rectangles.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 && Math.abs(z - cz) < d / 2))
        cells.add(j * xs.length + i)
    }
  const row = xs.length
  for (const k of cells) {
    if (!cells.has(k - row)) edges.set(k, k + 1)
    if (!cells.has(k + 1)) edges.set(k + 1, k + 1 + row)
    if (!cells.has(k + row)) edges.set(k + 1 + row, k + row)
    if (!cells.has(k - 1)) edges.set(k + row, k)
  }
  const shapes = []
  while (edges.size) {
    const start = edges.keys().next().value,
      loop = []
    let k = start
    do {
      loop.push(point(k))
      const next = edges.get(k)
      edges.delete(k)
      if (next === undefined) throw new Error('Open wall contour')
      k = next
    } while (k !== start)
    const corners = loop.filter((p, i) => {
      const a = loop.at(i - 1),
        b = loop[(i + 1) % loop.length]
      return a.x !== b.x && a.y !== b.y
    })
    const shape = new T.Shape()
    corners.forEach((p, i) => {
      const a = corners.at(i - 1),
        b = corners[(i + 1) % corners.length]
      const r = Math.min(0.19, p.distanceTo(a) * 0.48, p.distanceTo(b) * 0.48)
      const from = p.clone().lerp(a, r / p.distanceTo(a)),
        to = p.clone().lerp(b, r / p.distanceTo(b))
      if (i) shape.lineTo(from.x, from.y)
      else shape.moveTo(from.x, from.y)
      shape.quadraticCurveTo(p.x, p.y, to.x, to.y)
    })
    shape.closePath()
    shapes.push(shape)
  }
  return shapes
}

export function wallShell(rectangles, viewer, base, id = 'villa') {
  const h = 3.25
  const geometry = new T.ExtrudeGeometry(outlines(rectangles), {
    depth: h - 0.2,
    bevelSize: 0.1,
    bevelThickness: 0.1,
    bevelOffset: -0.1,
    bevelSegments: 2,
    curveSegments: 3,
  })
  geometry.rotateX(-Math.PI / 2).translate(0, 0.1, 0)
  geometry.deleteAttribute('uv')
  const smooth = mergeVertices(toCreasedNormals(geometry, Math.PI * 0.31))
  const material = paint({
    color: id === 'orbit' ? 0x56668d : id === 'roofs' ? 0x965668 : 0xf7faff,
    gloss: 0.065,
    declarations: 'uniform vec3 viewer; uniform float base;',
    uniforms: { viewer: { value: viewer }, base: { value: base } },
    fragment: `
     // Fade just the section between the camera and the local character.
     vec3 world = pos + vec3(0.,base,0.);
     vec3 ray = normalize(cameraPosition-viewer);
     vec3 delta = world-viewer;
     float along = dot(delta,ray);
     float offset = length(delta-along*ray);
     float mask = smoothstep(.18,.72,delta.z)*(1.-smoothstep(1.45,2.65,offset));
     diffuseColor.a *= 1.-.89*mask;
     outgoingLight *= .74 + .26*smoothstep(.0,1.45,pos.y);
     ${
       id === 'roofs'
         ? `
       float row = pos.y * 2.4;
       float brick = (pos.x + pos.z) * .91 + mod(floor(row),2.)*.5;
       vec2 joint = abs(fract(vec2(brick,row))-.5);
       outgoingLight *= 1. - .22*smoothstep(.45,.5,max(joint.x,joint.y));
       if(pos.y > 3.02) outgoingLight = vec3(.71,.72,.79);
       else if(pos.y > 2.87) outgoingLight = vec3(1.,.53,.1);
     `
         : id === 'orbit'
           ? `
       float panel = abs(fract((pos.x+pos.z)*.33)-.5);
       outgoingLight *= 1. - .35*smoothstep(.48,.5,panel);
       if(pos.y > 3.07) outgoingLight = vec3(.65,.81,1.);
       else if(pos.y > 2.93 || (pos.y > .54 && pos.y < .62 && panel < .36))
         outgoingLight = vec3(.05,1.,1.);
       else if(pos.y < .82 || pos.y > 2.78) outgoingLight *= .52;
     `
           : ''
     }
     if(pos.y<.23) outgoingLight *= vec3(.18,.105,.073);
     else if(pos.y<.27) outgoingLight *= vec3(.81,.51,.27);
   `,
  })
  material.transparent = true
  return new T.Mesh(smooth, material)
}
