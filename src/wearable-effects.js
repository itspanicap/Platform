import * as T from 'three'
import { clock, paint } from './mesh.js'

// Keep motion on the existing batches. GPU time is shared with the world.
export const arcadeLight = paint({
  vertex: `
    if (pos.z < -.568 && pos.y < -.10 && pos.x < -.03) {
      float push = smoothstep(.54,.96,sin(time*5.+step(-.135,pos.x)*3.14));
      transformed.z += .012*push;
    }
    if (pos.z < -.5995 && pos.y > -.05)
      transformed.y += .009*sin(4.*time);
  `,
  fragment: `
    if (pos.z < -.571 && pos.y < -.10 && pos.x < -.03)
      outgoingLight += diffuseColor.rgb * (.52+.5*sin(time*5.+step(-.135,pos.x)*3.14));
    if (pos.z < -.5995 && pos.y > -.05)
      outgoingLight = vec3(.19,.99,.66)*(.88+.12*sin(5.*time+pos.y*105.));
  `,
})
export const jetLight = paint({
  vertex: `
   if(pos.y < -.32) {
     float w=sin(time*19.+pos.x*17.)+.5*sin(time*32.);
     transformed.y += (pos.y+.32)*(.31+.34*w);
     transformed.x += .028*w*(-pos.y-.32)*5.;
   }
 `,
  fragment: `
   if (pos.y < -.321) outgoingLight = vec3(1.,.21,.027)+vec3(.45,.74,.24)*smoothstep(-.49,-.34,pos.y);
   else if(diffuseColor.g>.7 && diffuseColor.r<.2)
     outgoingLight+=vec3(.0,.56,.63)*(.5+.5*sin(7.*time+pos.y*35.));
 `,
})
export const bulbs = paint({
  fragment: `
   float flash=.5+.5*sin(5.*time+27.*pos.x+10.*pos.z+6.*pos.y);
   if(max(max(diffuseColor.r,diffuseColor.b),diffuseColor.g)>.7) {
     outgoingLight=diffuseColor.rgb*(.84+1.03*flash)+vec3(.032+.28*flash*flash+shine*.5);
   }
 `,
})

// One billboard batch for all particles on an item. Per-quad seeds produce
// independent lifetimes without updating buffers or allocating per frame.
const batches = new Map()
export function particles(sparks) {
  if (!batches.has(sparks)) {
    const count = sparks ? 94 : 9
    const points = [],
      uv = [],
      seeds = [],
      indices = []
    for (let i = 0; i < count; i++) {
      const s = i % 2 ? 1 : -1
      for (const [x, y] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        points.push(
          ...(sparks ? [s * 0.419, 0.32, 0] : [s * 0.31, 0.09, -0.672]),
        )
        uv.push(x, y)
        seeds.push(i, (i * 0.618034) % 1, s)
      }
      const a = 4 * i
      indices.push(a, a + 1, a + 2, a, a + 2, a + 3)
    }
    const geometry = new T.BufferGeometry()
    for (const [key, arr, size] of [
      ['position', points, 3],
      ['uv', uv, 2],
      ['seed', seeds, 3],
    ])
      geometry.setAttribute(key, new T.Float32BufferAttribute(arr, size))
    geometry.setIndex(indices)
    geometry.computeBoundingSphere()
    geometry.boundingSphere.radius += 0.62
    const material = new T.ShaderMaterial({
      defines: sparks ? { SPARKS: 1 } : {},
      transparent: true,
      depthWrite: false,
      uniforms: { time: clock },
      vertexShader: `
       uniform float time;
       attribute vec3 seed;
       varying vec2 p;
       varying vec2 state;
       float hash(float n){return fract(sin(n*163.29)*4375.7);}
       void main(){
         p=uv;
         vec4 centre=modelViewMatrix*vec4(position,1.);
         float scale=length(modelViewMatrix[0].xyz);
         float id=seed.x;
         #ifdef SPARKS
           float cycle=time*(1.65+seed.y*1.46)+19.*seed.y;
           float age=fract(cycle);
           float n=id+97.*floor(cycle);
           float angle=6.283*hash(n+14.);
           vec2 dir=vec2(cos(angle),sin(angle));
           vec2 travel=dir*age*(.12+.24*hash(n+8.));
           travel.y-=.108*age*age;
           float life=1.-age;
           state=vec2(life,id<2.?2.:hash(n));
           vec2 dim=vec2(.022+.042*life,.0045+.005*life);
           if(state.y<.26) dim=vec2(.022+.024*life);
           vec2 delta=travel+mat2(dir,vec2(-dir.y,dir.x))*(uv*dim);
           if(id<2.) delta=uv*(.129+.012*sin(time*31.+id));
         #else
           float age=fract(time*.64+seed.y);
           state=vec2(sin(3.14159*age),seed.y);
           vec2 delta=vec2(seed.z*(age*.4+.066*sin(5.*age+id)),.13+age*.49);
           delta+=uv*(.052+.067*seed.y)*state.x;
         #endif
         centre.xy+=delta*scale;
         gl_Position=projectionMatrix*centre;
       }`,
      fragmentShader: `
       varying vec2 p,state;
       void main(){
         float r=length(p);
         #ifdef SPARKS
           float k=max(0.,1.-r);
           float a=k*state.x;
           if(state.y<.26 || state.y>1.) {
             vec2 ray=abs(p);
             float star=max(0.,1.-min(ray.x,ray.y)*18.)*k;
             a=(star+pow(k,3.))*(state.y>1.?1.:state.x);
           }
           vec3 c=mix(vec3(1.,.27,.01),vec3(1.,1.,.78),smoothstep(.06,.57,a));
           gl_FragColor=vec4(c,min(1.,a*2.94));
         #else
           vec2 q=vec2(p.x,p.y-.62*sqrt(abs(p.x))+.21);
           float a=1.-smoothstep(.71,.8,length(q));
           vec3 c=mix(vec3(1.,.035,.16),vec3(1.,.49,.74),state.y);
           gl_FragColor=vec4(c,a*smoothstep(.0,.3,state.x));
         #endif
         #include <colorspace_fragment>
       }`,
    })
    batches.set(sparks, { geometry, material })
  }
  const { geometry, material } = batches.get(sparks)
  return new T.Mesh(geometry, material)
}
