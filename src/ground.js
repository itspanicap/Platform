import * as T from 'three'
import { paint, TAU, sin, cos } from './mesh.js'

export const pool = { x: 6.92, z: -0.12, w: 3.67, h: 4.38 }
// Tree origin, tree size, lawn radii. Outside these patches the checkerboard continues.
export const gardens = [
  [-5.92, -0.87, 1.04, 2.14, 1.86],
  [-5.08, -7.15, 0.94, 2.35, 1.53],
  [5.28, -7.49, 1.06, 2.19, 1.84],
  [-7.85, 6.48, 1.1, 2.47, 1.95],
  [7.89, 6.7, 0.96, 1.95, 1.68],
  [-0.43, 9.31, 1.02, 2.14, 1.52],
  [-11.36, -3.46, 0.87, 1.55, 2.15],
  [12.35, 0.65, 0.93, 1.57, 1.83],
]
export function pond(x, z) {
  x = (x - pool.x) / pool.w
  z = (z - pool.z) / pool.h
  return Math.hypot(x, z) + 0.047 * sin(z * 5 + x * 3) + 0.036 * cos(x * 7 - z * 3)
}
export function lawn(x, z) {
  let edge = -100
  for (const [cx, cz, , w, h] of gardens) {
    const u = (x - cx) / w,
      v = (z - cz) / h
    edge = Math.max(edge, 1 - u * u - v * v)
  }
  return edge + 0.094 * sin(3 * x + 2 * z) + 0.072 * cos(4 * z - 1.5 * x)
}
const borders = gardens
  .map(([x, z, , w, h]) => `vGarden=(p-vec2(${x},${z}))/vec2(${w},${h}); l=max(l,1.-dot(vGarden,vGarden));`)
  .join('\n')
export const swimmer = (x, z) => 1 - T.MathUtils.smoothstep(pond(x, z), 0.47, 0.83)
export function ground() {
  // An opaque surface clips submerged geometry without a second refraction pass.
  const mat = paint({
    color: 0xfefefe,
    rim: 0,
    gloss: 0,
    declarations: `
    float hash(vec2 p) {
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
  `,
    fragment: `
    vec2 p=pos.xz;
    float x=p.x,z=p.y;
    vec2 uv=p/1.42+vec2(.48,.5);
    vec2 fwUv=fwidth(uv);
    float mip=max(fwUv.x,fwUv.y);
    // Sun-washed sandstone, fine bevels and occasional inlaid diamonds.
    float seamFade = 1.-smoothstep(.036,.15,mip);
    vec2 tile = floor(uv);
    vec2 local = fract(uv)-.5;
    vec2 q = abs(local);
    float bevel = max(max(q.x,q.y),q.x+q.y-.431);
    float aaTile = max(.001,.55*mip);
    float grout = smoothstep(.492-aaTile,.492+aaTile,bevel);
    float bright = smoothstep(.475-aaTile,.475+aaTile,bevel);
    vec3 pavement = mix(vec3(.79,.62,.51),vec3(.98,.865,.685),hash(tile)*.64);
    pavement *= 1.+.042*(noise(.76*p)-.5);
    pavement += .10*bright*seamFade;
    pavement = mix(pavement,vec3(.59,.413,.378),grout*seamFade);
    float diamond = abs(fract(uv.x+.5)-.5)+abs(fract(uv.y+.5)-.5);
    pavement = mix(pavement,vec3(.93,.57,.32),seamFade*(1.-smoothstep(.046-aaTile,.046+aaTile,diamond)));
    float verge = smoothstep(11.5,14.,max(abs(x)*.9,abs(z))+.68*noise(p));
    pavement = mix(pavement,vec3(.36,.74,.27),verge);
    // Broad cloud shade, with small islands of light near the orchard.
    float clouds = noise(p*.22+vec2(.037*time,3.7))+.21*noise(p*.71);
    float cool = .28*(1.-smoothstep(.3,.85,clouds))+.48*(1.-smoothstep(.418,.43,clouds));
    pavement *= mix(vec3(1.),vec3(.59,.69,1.02),cool);
    vec2 vGarden;
    float l=-100.;
    ${borders}
    l+=.094*sin(3.*x+2.*z)+.072*cos(4.*z-1.5*x);
    float fwL=max(.008,fwidth(l)*.85);
    if(l>-.3){
    float grassMip=max(fwidth(p*16.).x,fwidth(p*16.).y);
    float grassSpeck=(hash(floor(p*16.))-.5)*.06*(1.-smoothstep(.25,.9,grassMip));
    float grassNoise=noise(p*2.1)*.34+noise(p*.64)*.46+grassSpeck+.10;
    vec3 lawn=mix(vec3(.052,.49,.196),vec3(.36,.81,.166),smoothstep(.17,.89,grassNoise));
    lawn=mix(lawn,vec3(.69,.93,.169),.62*(1.-smoothstep(.02,.12,l)));
    pavement*=.75+.25*smoothstep(-.015,.24,abs(l));
    pavement=mix(pavement,vec3(.043,.226,.096),smoothstep(-.082-fwL,-.055+fwL,l));
    pavement=mix(pavement,lawn,smoothstep(-.014-fwL,.012+fwL,l));
    }
    vec2 v=(p-vec2(${pool.x},${pool.z}))/vec2(${pool.w},${pool.h});
    float r=length(v)+.047*sin(v.y*5.+v.x*3.)+.036*cos(v.x*7.-v.y*3.);
    float fwR=max(.004,fwidth(r)*.75);
    pavement*=.62+.38*smoothstep(1.06,1.18,r);
    pavement=mix(pavement,vec3(.56,.392,.305),1.-smoothstep(1.083-fwR,1.09+fwR,r));
    pavement=mix(pavement,vec3(.98,.809,.567),1.-smoothstep(1.06-fwR,1.075+fwR,r));
    pavement=mix(pavement,vec3(.8,.574,.359),1.-smoothstep(1.006-fwR,1.035+fwR,r));
    vec3 light=outgoingLight*vec3(.84,.92,1.08);
    outgoingLight=light*pavement;
    if(r<1.01){
      float t=time*.55;
      vec2 w=p*vec2(1.47,2.75);
      float a=noise(w+vec2(t,.44*t)), b=noise(w*1.24-vec2(.46*t,t));
      float caustic=abs(a+b-1.);
      float foam=r+.014*sin(w.x*4.+t*2.)+.017*sin(w.y*3.-t)+.02*(a-b);
      vec3 blue=mix(vec3(.017,.29,.74),vec3(.021,.803,.866),smoothstep(.13,.86,r+.064*a));
      blue=mix(blue,vec3(.179,.949,.856),smoothstep(.77,.99,foam));
      blue+=.049*(a+b-.85)+vec3(.028,.083,.062)*(1.-smoothstep(.016,.062,caustic));
      float white=smoothstep(.953,.966,foam)+.56*(1.-smoothstep(.004,.012,abs(foam-.878)))*smoothstep(.32,.69,b);
      white+=.47*smoothstep(1.52,1.66,a+b)+.76*smoothstep(.855,.922,noise(p*vec2(2.3,12.)+t));
      // Short glints break up the broad colour patches on the pond.
      vec2 grid = p*vec2(1.75,3.6);
      float seed = hash(floor(grid));
      vec2 star = abs(fract(grid)-.5);
      float flash = smoothstep(.84,1.,sin(t*3.+seed*85.));
      float gleam = 1.-smoothstep(.02,.055,star.x*star.y*5.+dot(star,vec2(.22,.11)));
      blue=mix(blue,vec3(1.),min(white+gleam*flash,1.));
      outgoingLight=mix(outgoingLight,blue*(.49+.56*light),1.-smoothstep(.995-fwR,1.006+fwR,r));
    }
    float grainMip=max(fwidth(120.*p).x,fwidth(120.*p).y);
    float grainFade=1.-smoothstep(.2,.85,grainMip);
    outgoingLight*=mix(1.,.98+.04*hash(floor(120.*p)),grainFade);
  `,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(240, 240).rotateX(-TAU / 4), mat)
  mesh.receiveShadow = true
  return mesh
}
