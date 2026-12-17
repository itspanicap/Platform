import { Vector3 } from 'three'
import { paint, smooth, sin } from './mesh.js'

// Draw both eyes directly on the curved vinyl surface. No decals to float
// off the cheeks at oblique angles, and no extra draw calls or textures.
export function faceMaterial(skin) {
  const expression = new Vector3()
  const material = paint({
    ...skin,
    uniforms: { expression: { value: expression } },
    declarations: 'uniform vec3 expression;',
    fragment:
      skin.fragment +
      `
      if (pos.z > .22) {
        vec2 p = pos.xy - vec2(.166*sign(pos.x)+expression.x, .126);
        float aa = max(.001, .6 * length(fwidth(pos.xy)));
        float blush = 1.-smoothstep(.012,.074,length(vec2(abs(pos.x)-.25,(pos.y-.042)*1.92)));
        outgoingLight = mix(outgoingLight, vec3(1.,.23,.28), blush*.27);
        float blink = expression.y;
        float arch = expression.z * (.028 - 8.*p.x*p.x);
        float h = mix(.081,.011,blink);
        vec2 q = vec2(p.x, (p.y-arch)*.056/h);
        float eyeDist = (length(q)-.056)*min(1.,h/.056);
        float shade = 1.-smoothstep(-.06,.014,q.y);
        vec3 iris = mix(vec3(.009,.006,.021),vec3(.19,.075,.066),shade);
        float glint = 1.-smoothstep(.015-aa,.015+aa,length(q-vec2(-.016,.019)));
        float spark = 1.-smoothstep(.008-aa,.008+aa,length(q-vec2(.021,-.018)));
        iris = mix(iris,vec3(1.2),max(glint,spark*.88)*(1.-blink));
        outgoingLight = mix(outgoingLight,iris,1.-smoothstep(-aa,aa,eyeDist));
      }
    `,
  })
  material.userData.look = (t, direction = 0, joy = 0, quiet = false) => {
    if (quiet) return expression.set(0, 0, 0)
    const phase = t % 9.7
    const pulse = Math.min(
      Math.abs(phase - 2.8),
      Math.abs(phase - 6.8),
      Math.abs(phase - 7.14),
    )
    const blink = 1 - smooth(0.016, 0.116, pulse)
    expression.set(
      0.021 * direction + 0.004 * sin(2 * t),
      Math.max(blink, joy),
      joy,
    )
  }
  return material
}
