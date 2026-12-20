import { Vector3, Vector4, Color } from 'three'
import { paint, smooth, sin, Sculpt, cos, tint } from './mesh.js'

// Draw both eyes directly on the curved vinyl surface. No decals to float
// off the cheeks at oblique angles, and no extra draw calls or textures.
export function faceMaterial(skin) {
  const expression = new Vector3()
  const eyeTint = new Color(0x794d49),
    beardTint = new Color(0x714533),
    hairTint = new Color(0x714533)
  const features = new Vector4(0, 0, 0, 0)
  const material = paint({
    ...skin,
    uniforms: {
      expression: { value: expression },
      eyeTint: { value: eyeTint },
      hairTint: { value: hairTint },
      beardTint: { value: beardTint },
      features: { value: features },
    },
    declarations: `
      uniform vec3 expression, eyeTint, hairTint, beardTint;
      uniform vec4 features;
      float whisker(vec2 p, vec2 center, float lean) {
        vec2 v = p - center;
        v.x -= lean * v.y;
        v.y = max(0.,abs(v.y)-.005);
        return length(v)-.005;
      }
      float inkMask(float d, float aa) {return 1.-smoothstep(-aa,aa,d);}
    `,
    fragment:
      skin.fragment +
      `
      float aa = max(.001, .6 * length(fwidth(pos.xy)));
      if (pos.z > .125 && pos.y < .32) {
        vec2 cheek = vec2(abs(pos.x),pos.y);
        vec3 ink = hairTint * .53 + .004;
        vec2 spot = (cheek-vec2(.25,.045))*vec2(1.,1.83);
        float blush = 1.-smoothstep(.012,.098,length(spot));
        float strokes = abs(fract((spot.x-.23*spot.y)*43.+.5)-.5);
        blush += .55*(1.-smoothstep(.08,.23,strokes))*(1.-smoothstep(.02,.046,length(spot)));
        float smile = length(vec2(max(0.,cheek.x-.031),pos.y-.026-6.*cheek.x*cheek.x));
        if(features.x!=4. && features.w==0.)
          outgoingLight = mix(outgoingLight,vec3(.18,.044,.066),inkMask(smile-.006,aa));
        outgoingLight = mix(outgoingLight, vec3(1.,.13,.21), blush*mix(.13,.42,vinylLight));

        if (features.z == 1. && pos.x > 0.) {
          vec2 cut = cheek - vec2(.22,.14);
          float slash = abs(cut.x-.31*cut.y) + .058*abs(cut.y);
          outgoingLight = mix(outgoingLight, mix(vec3(.68,.29,.22),vec3(.38,.075,.058),vinylLight),
            inkMask(slash-.010,aa)*inkMask(abs(cut.y)-.145,aa));
        } else if (features.z == 2.) {
          vec2 f = cheek - vec2(.235,.038);
          float dots = min(length(f),min(length(f-vec2(.036,.015)),length(f-vec2(-.027,.022))));
          outgoingLight = mix(outgoingLight,mix(vec3(.43,.18,.09),vec3(.18,.045,.02),vinylLight),.73*inkMask(dots-.009,aa));
        }
        // Sparse individual strokes on the chin. Leave the skin between
        // them untouched. The full beard has its own sculpted silhouette.
        if (features.w == 1. && pos.y < .0 && cheek.x < .25) {
          float d = whisker(cheek,vec2(.0,-.079),.0);
          d = min(d,whisker(cheek,vec2(.036,-.104),.12));
          d = min(d,whisker(cheek,vec2(.071,-.069),.19));
          d = min(d,whisker(cheek,vec2(.108,-.093),.23));
          d = min(d,whisker(cheek,vec2(.146,-.055),.38));
          d = min(d,whisker(cheek,vec2(.188,-.042),.54));
          outgoingLight = mix(outgoingLight,beardTint,.84*inkMask(d,aa));
        }
        if (features.y > 0.) {
          float x = cheek.x - .17;
          float y = features.y == 1. ? .247-3.6*x*x : .245+.32*x;
          float brow = length(vec2(max(0.,abs(x)-.061), pos.y-y));
          outgoingLight = mix(outgoingLight,ink,inkMask(brow-(features.y == 1. ? .011 : .018),aa));
        }
        if (features.x != 4. && pos.y > -.01 && cheek.x < .3) {
          vec2 p = pos.xy - vec2(.166*sign(pos.x)+expression.x, .126);
          float blink = expression.y;
          float arch = expression.z * (.028 - 8.*p.x*p.x);
          bool sleepy = features.x == 1.;
          bool cat = features.x == 2.;
          bool star = features.x == 3.;
          float h = mix(sleepy ? .052 : .089,.011,blink);
          float w = star ? .07 : (sleepy || cat ? .064 : .063);
          vec2 q = vec2(p.x*.056/w, (p.y-arch)*.056/h);
          float eyeDist = length(q)-.056;
          if (sleepy) eyeDist = max(eyeDist,q.y-mix(.009,.056,blink));
          if (cat) eyeDist = max(eyeDist,q.y-.038-.43*q.x*sign(pos.x)-.05*blink);
          float shade = 1.-smoothstep(-.06,.014,q.y);
          vec3 iris = mix(vec3(.009,.006,.021),eyeTint,shade);
          if (features.x == 0.) {
            // A dark upper lash, luminous crescent and two crisp catchlights.
            vec3 pupil = vec3(.023,.011,.043);
            float crescent = smoothstep(.032,.045,length(q-vec2(0.,.008)))*shade;
            iris = mix(pupil,eyeTint*1.36+vec3(.10,.045,.055),shade);
            iris += crescent*vec3(.39,.24,.09);
            iris = mix(iris,pupil,1.-smoothstep(.023,.031,length(q-vec2(0.,.01))));
            iris = mix(iris,pupil,smoothstep(-.011,-.005,eyeDist));
            float lash = length(q-vec2(0.,-.004))-.059;
            outgoingLight = mix(outgoingLight,pupil,inkMask(lash,aa)*smoothstep(0.,.02,q.y));
          }
          if (cat) {
            iris = eyeTint*(.38+.65*shade);
            iris = mix(iris,vec3(.008),inkMask(abs(q.x)+.22*abs(q.y)-.013,aa));
            iris = mix(iris,vec3(.01),smoothstep(-.01,-.003,eyeDist));
          }
          float glint = inkMask(length(q-vec2(-.016,sleepy ? -.009 : .019))-.015,aa);
          float spark = inkMask(length(q-vec2(.021,-.018))-.008,aa);
          if (star) {
            vec2 ray = sqrt(abs(q*vec2(1.18,1.)));
            glint = inkMask(ray.x+ray.y-.21,aa*3.);
            spark = inkMask(length(q-vec2(-.026,.03))-.007,aa);
          }
          iris = mix(iris,vec3(1.2),max(glint,spark*.88)*(1.-blink));
          outgoingLight = mix(outgoingLight,iris,inkMask(eyeDist*min(1.,h/.056),aa));
        }
      }
    `,
  })
  material.userData.customize = ({
    eyeColor = '794d49',
    eyeStyle,
    hairColor,
    beardColor = hairColor,
    brows,
    mark,
    beard,
  }) => {
    eyeTint.set('#' + eyeColor)
    hairTint.set('#' + hairColor)
    beardTint.set('#' + beardColor)
    features.set(
      ['dreamy', 'feline', 'starry', 'blank'].indexOf(eyeStyle) + 1,
      ['soft', 'bold'].indexOf(brows) + 1,
      ['scar', 'freckles'].indexOf(mark) + 1,
      beard === 'stubble' ? 1 : 0,
    )
  }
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

// Thicker styles follow the curved jaw in head space. Both are dyed
// separately from the skin and can be worn together or without a haircut.
export function facialHair(id) {
  const g = new Sculpt()
  if (id === 'curl') {
    for (const s of [-1, 1])
      g.sweep(
        [
          [0, 0.002, 0.373, 0.022, 0.027],
          [0.043 * s, 0.005, 0.386, 0.036, 0.042],
          [0.092 * s, -0.01, 0.375, 0.04, 0.039],
          [0.147 * s, -0.023, 0.376, 0.029, 0.025],
          [0.192 * s, -0.011, 0.377, 0.014, 0.014],
          [0.204 * s, 0.024, 0.381, 0.006, 0.006],
        ],
        12,
        0xffffff,
        [0, 1, 0],
      )
  } else if (id === 'santaBeard') {
    // Rounded curls across the chin, layered over a full, tapered base.
    g.profile(
      [
        [-0.279, 0.058, 0.043, 0, 0.254],
        [-0.245, 0.143, 0.087, 0, 0.248],
        [-0.163, 0.217, 0.125, 0, 0.219],
        [-0.084, 0.232, 0.112, 0, 0.204],
        [-0.046, 0.188, 0.081, 0, 0.214],
      ],
      22,
      0xffffff,
    )
    for (let i = -3; i <= 3; i++) {
      const u = i / 3,
        x = 0.192 * u,
        y = 0.116 * u * u,
        z = 0.337 - 0.079 * u * u
      g.sweep(
        [
          [x * 0.81, -0.294 + y, z - 0.092, 0.024, 0.022],
          [x * 0.88, -0.281 + y, z - 0.035, 0.051, 0.046],
          [x, -0.236 + y, z + 0.004, 0.069, 0.066],
          [x * 1.02, -0.176 + y * 0.84, z + 0.015, 0.075, 0.07],
          [x, -0.107 + y * 0.62, z + 0.005, 0.074, 0.066],
          [x, -0.063 + y * 0.41, z - 0.012, 0.062, 0.054],
          [x, -0.048 + y * 0.3, z - 0.049, 0.039, 0.032],
        ],
        10,
        tint(0xffffff, 0.95 + 0.05 * cos(i * 3)),
      )
    }
  } else if (id === 'trim') {
    // Short tufts curve under the front of the chin.
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.049,
        u = (i / 3) ** 2
      g.sweep(
        [
          [x * 0.82, -0.171 + 0.045 * u, 0.18, 0.012, 0.025],
          [x * 0.96, -0.15 + 0.041 * u, 0.223, 0.043, 0.051],
          [x, -0.118 + 0.034 * u, 0.267, 0.045, 0.045],
          [x, -0.091 + 0.03 * u, 0.284, 0.04, 0.035],
          [x, -0.071 + 0.026 * u, 0.255, 0.021, 0.021],
        ],
        10,
        tint(0xffffff, 0.96 - 0.12 * u),
      )
    }
  } else {
    g.profile(
      [
        [-0.199, 0.074, 0.052, 0, 0.24],
        [-0.145, 0.157, 0.093, 0, 0.234],
        [-0.091, 0.177, 0.086, 0, 0.237],
        [-0.062, 0.164, 0.061, 0, 0.223],
      ],
      24,
      0xffffff,
    )
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.073,
        u = Math.abs(i) / 2,
        y = 0.049 * u * u
      g.sweep(
        [
          [x * 0.75, -0.221 + y, 0.256 - 0.038 * u * u, 0.018, 0.015],
          [x * 0.92, -0.165 + y, 0.29 - 0.044 * u * u, 0.055, 0.054],
          [x, -0.112 + y, 0.302 - 0.038 * u * u, 0.067, 0.064],
          [x, -0.076 + y * 0.75, 0.294 - 0.028 * u * u, 0.062, 0.061],
          [x, -0.052 + y * 0.62, 0.253 - 0.026 * u * u, 0.032, 0.026],
        ].map(([x, y, z, w, d], j) => [
          x,
          y,
          z + 0.023,
          w,
          d,
          tint(0xffffff, 0.76 + 0.21 * cos(j - 2)),
        ]),
        10,
        0xffffff,
      )
    }
  }
  return g.geometry()
}
