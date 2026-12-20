import { bee, frames, horns, treat, wrap } from './trinkets.js'
import { backItems, backwear } from './backwear.js'
import { particles, bulbs, jetLight, arcadeLight } from './wearable-effects.js'
import { facialHair } from './face.js'
import {
  pixelGlasses,
  heartGlasses,
  headphones,
  luggage,
  isPack,
} from './extras.js'
import { cuts as tailored, tailoredLeg, backPocket } from './trousers.js'
import { headwear, fitHat, mountEar } from './headwear.js'
import * as T from 'three'
import { Sculpt, paint, snow, signed, cos, sin, smooth, tint } from './mesh.js'
import { sunglasses, scarf, rounds, tie, catEar } from './accessories.js'
import { knitwear, knittedTop } from './knits.js'
import { hairGeometry } from './hair.js'

// Head-local base of each ear (mirrored X, Y, Z) and outward tilt.
const earFit = {
  highfade: [0.33, 0.716, 0.147, 0.33],
  locs: [0.35, 0.59, 0.18, 0.38],
  longlocs: [0.35, 0.619, 0.18, 0.38],
  ribbon: [0.33, 0.59, 0.145, 0.36],
  static: [0.35, 0.65, 0.19, 0.4],
  wolf: [0.35, 0.6, 0.17, 0.38],
  bare: [0.287, 0.411, 0.147, 0.35],
  coils: [0.35, 0.645, 0.19, 0.38],
  quiff: [0.35, 0.612, 0.178, 0.36],
  ringlets: [0.36, 0.617, 0.175, 0.41],
  braids: [0.35, 0.598, 0.176, 0.38],
  bob: [0.35, 0.598, 0.176, 0.38],
  wave: [0.348, 0.586, 0.168, 0.35],
  fluffy: [0.348, 0.684, 0.216, 0.38],
  frost: [0.348, 0.664, 0.19, 0.4],
  silk: [0.348, 0.581, 0.157, 0.35],
  tails: [0.348, 0.59, 0.147, 0.42],
}

// All cloth details live in rest coordinates so they bend with the player.
// Fade the weave before its repeat drops below a pixel.
function fabric(print = false, torso = false) {
  const fabricMaterial = paint({
    rim: 0.26,
    gloss: 0.047,
    fragment: `
      // Matte folds retain blue skylight and a thin sunlit hem.
      outgoingLight = albedo*mix(vec3(.39,.34,.75),vec3(1.08,1.12,1.13),
        .66*sunlight+.34*fill) + bounce;
      outgoingLight += .19*edge*fringe*(.35+backLight);
      ${torso ? `
        float collar = pos.y-.13-.86*pos.x*pos.x-.11*pos.x;
        outgoingLight *= mix(vec3(1.),vec3(.58,.62,.85),smoothstep(-.012,.012,collar));
        float hem = abs(pos.y+.151);
        outgoingLight += .07*(1.-smoothstep(.002,.009,hem))*albedo;
      ` : ''}
      outgoingLight *= .72+.28*smoothstep(.03,.19,facing);
    `,
  })
  // A transparent print sits over the vertex-coloured fabric, without
  // adding a second mesh, material pass, or animated texture coordinates.
  if (print) {
    const compile = fabricMaterial.onBeforeCompile
    const key = fabricMaterial.customProgramCacheKey()
    fabricMaterial.customProgramCacheKey = () => key + '|print'
    fabricMaterial.onBeforeCompile = (shader) => {
      compile(shader)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <map_fragment>', '')
        .replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        #ifdef USE_MAP
          vec4 decal = texture2D(map, vec2(pos.z > 0. ? vMapUv.x : 0., vMapUv.y));
          diffuseColor.rgb = mix(diffuseColor.rgb,decal.rgb,decal.a);
        #endif
      `,
        )
    }
  }
  return fabricMaterial
}

// A straight hem, a little ease below the armholes and shallow, mirrored
// folds at the side seams. Keep the front panel clear.
function jersey(rows, segments, sleeve = false) {
  return new Sculpt()
    .surface(rows.length, segments, (i, a) => {
      const [height, width, depth, shade = 1] = rows[i]
      const side = Math.abs(cos(a))
      const fold =
        0.004 *
        cos(8 * a + height * 1.5) *
        smooth(0.35, 0.88, side) *
        (1 - smooth(-0.15, 0.13, height))
      const occlusion = sleeve ? 1 : 0.98 - 0.17 * smooth(0.12, 0.24, height)
      return [
        (width + fold) * signed(cos(a), 0.86),
        height,
        (depth + fold) * signed(sin(a), 0.86),
        tint(0xffffff, shade * occlusion * (1 + 6 * fold)),
      ]
    })
    .geometry()
}

function tee() {
  return jersey(
    [
      [-0.201, 0.28, 0.255, 0.42],
      [-0.212, 0.337, 0.294, 0.72],
      [-0.207, 0.352, 0.307, 0.95],
      [-0.193, 0.355, 0.31],
      [-0.132, 0.354, 0.309],
      [-0.055, 0.351, 0.303],
      [0.049, 0.339, 0.28],
      [0.154, 0.324, 0.248],
      [0.211, 0.303, 0.224],
      [0.249, 0.25, 0.204],
      [0.277, 0.214, 0.178],
      [0.29, 0.174, 0.142],
      [0.291, 0.084, 0.071],
    ],
    32,
  )
}

function sleeve() {
  return jersey(
    [
      [-0.23, 0.143, 0.15, 0.38],
      [-0.243, 0.18, 0.188, 0.68],
      [-0.238, 0.193, 0.201, 0.94],
      [-0.223, 0.195, 0.202],
      [-0.133, 0.193, 0.2],
      [-0.026, 0.188, 0.192],
      [0.052, 0.18, 0.181],
      [0.111, 0.152, 0.153],
      [0.15, 0.107, 0.107],
      [0.168, 0.053, 0.054],
      [0.17, 0.015, 0.016],
    ],
    32,
    true,
  )
}

const pantsColors = {
  ...tailored,
  jeans: [0x22232e, 0x525360, 0x151622],
  denim: [0x315a9c, 0x709bdd, 0x203c71],
  ice: [0x9ac9ee, 0xd8f5ff, 0x5885ba],
  cargo: [0x717543, 0xb1ab7c, 0x444c33],
  sand: [0xc68f60, 0xf5d392, 0x996035],
  track: [0x292840, 0xff674a, 0x19192b],
  lavender: [0xa379df, 0xffedfa, 0x6c4b9f],
}
function waist(id) {
  const [denim, seam, ink] = pantsColors[id]
  const g = new Sculpt().profile(
    [
      [-0.313, 0.136, 0.119],
      [-0.288, 0.222, 0.189],
      [-0.231, 0.287, 0.234],
      [-0.182, 0.316, 0.264],
      [-0.135, 0.32, 0.27],
      [-0.13, 0.323, 0.274, 0, 0, seam],
      [-0.124, 0.322, 0.274, 0, 0, ink],
      [-0.078, 0.319, 0.269, 0, 0, ink],
      [-0.072, 0.313, 0.267, 0, 0, seam],
      [-0.074, 0.272, 0.229],
    ],
    40,
    denim,
    0.85,
  )
  if (id === 'ash') {
    for (const s of [-1, 1]) {
      g.sweep(
        [
          [s * 0.027, -0.156, 0.273, 0.009],
          [s * 0.03, -0.214, 0.27, 0.01],
          [s * 0.046, -0.278, 0.246, 0.01],
          [s * 0.038, -0.345 + s * 0.019, 0.226, 0.009],
          [s * 0.038, -0.373 + s * 0.019, 0.222, 0.009, 0.009, 0x585965],
        ],
        8,
        0xfff8ed,
      )
    }
  }
  const covered = g.indices.length
  if (['ash', 'hoops', 'sprint', 'biscuit'].includes(id)) {
    // An elastic waist and tied drawcord instead of belt loops.
    g.surface(4, 80, (i, a) => {
      const r = 0.004 * cos(a * 40)
      return [
        (0.323 + r) * signed(cos(a), 0.85),
        [-0.14, -0.131, -0.08, -0.07][i],
        (0.276 + r) * signed(sin(a), 0.85),
        i === 1 ? seam : denim,
      ]
    })
    for (const side of [-1, 1]) {
      g.sweep(
        [
          [0, -0.104, 0.29, 0.009],
          [side * 0.05, -0.084, 0.292, 0.009],
          [side * 0.08, -0.103, 0.295, 0.009],
          [side * 0.059, -0.126, 0.296, 0.009],
          [side * 0.009, -0.112, 0.303, 0.009],
          [side * 0.023, -0.188 - side * 0.015, 0.285, 0.011],
        ],
        8,
        0xfff8e5,
      )
    }
    const geometry = g.geometry()
    geometry.userData.withoutBelt = covered
    return geometry
  }
  g.sweep(
    [
      [0, -0.101, 0.267, 0.023],
      [0, -0.101, 0.281, 0.024],
      [0, -0.101, 0.288, 0.018],
    ],
    14,
    0xd99554,
  )
  for (const s of [-1, 1]) {
    g.sweep(
      [
        [s * 0.13, -0.146, 0.256, 0.015, 0.009],
        [s * 0.13, -0.068, 0.255, 0.014, 0.008],
      ],
      8,
      ink,
      [1, 0, 0],
      0.5,
    )
    g.sweep(
      [
        [s * 0.144, -0.133, 0.246, 0.005],
        [s * 0.178, -0.166, 0.235, 0.006],
        [s * 0.227, -0.194, 0.207, 0.005],
        [s * 0.265, -0.2, 0.172, 0.004],
      ],
      6,
      seam,
      [0, 1, 0],
    )
  }
  const geometry = g.geometry()
  geometry.userData.withoutBelt = covered
  return geometry
}

function trouser(id, s) {
  if (tailored[id]) return tailoredLeg(id, s)
  const [denim, seam, ink] = pantsColors[id]
  const cargo = id === 'cargo' || id === 'sand'
  const sport = id === 'track' || id === 'lavender'
  const cuff = sport ? ink : tint(denim, 1.47)
  const g = new Sculpt()
  const rows = [
    [-0.409, 0.15, 0.164, ink],
    [-0.413, 0.188, 0.201, ink],
    [-0.401, 0.199, 0.211, cuff],
    [-0.343, 0.199, 0.212, cuff],
    [-0.336, 0.195, 0.207, seam],
    [-0.331, 0.183, 0.193, ink],
    [-0.302, 0.189, 0.199, tint(denim, 1.1)],
    [-0.264, 0.189, 0.196, denim],
    [-0.193, 0.185, 0.191, tint(denim, 1.12)],
    [-0.095, 0.183, 0.188, denim],
    [-0.012, 0.178, 0.182, denim],
    [0.041, 0.146, 0.155, ink],
    [0.078, 0.092, 0.1, ink],
  ]
  function point(i, a) {
    const [y, w, d, c] = rows[i]
    const fold =
      0.009 *
      sin(2 * a + 0.4) *
      smooth(-0.34, -0.27, y) *
      (1 - smooth(-0.27, -0.14, y))
    const ease = sport && i < 6 ? 0.95 : cargo ? 1.045 : 1
    const stripe = sport && i >= 5 && Math.abs(sin(a)) < 0.26 && cos(a) * s > 0
    return [
      ease * w * signed(cos(a), 0.8),
      y + fold,
      ease * d * signed(sin(a), 0.8),
      stripe ? seam : c,
    ]
  }
  g.surface(rows.length, 32, point)
  g.sweep(
    [
      [s * 0.184, -0.332, 0, 0.005],
      [s * 0.191, -0.294, 0, 0.005],
      [s * 0.181, -0.065, 0, 0.005],
    ],
    6,
    seam,
  )
  if (cargo) {
    g.profile(
      [
        [-0.298, 0.033, 0.088, s * 0.184, 0.043, ink],
        [-0.288, 0.044, 0.107, s * 0.183, 0.043],
        [-0.167, 0.049, 0.106, s * 0.18, 0.043],
        [-0.165, 0.056, 0.112, s * 0.182, 0.043, ink],
        [-0.158, 0.059, 0.117, s * 0.182, 0.043, seam],
        [-0.105, 0.052, 0.114, s * 0.182, 0.043],
      ],
      16,
      tint(denim, 1.23),
      0.34,
    )
    g.sweep(
      [
        [s * 0.221, -0.139, 0.033, 0.014],
        [s * 0.246, -0.139, 0.033, 0.014],
      ],
      8,
      ink,
      [0, 1, 0],
    )
  }
  backPocket(g, rows, point, s, denim, seam)
  return g.geometry()
}

const tees = {
  white: 0xeff4ff,
  black: 0x22232d,
  sky: 0x38aff7,
  astro: 0x282653,
  sunset: 0xffb441,
  berry: 0xff91b7,
}
const prints = {
  orbit: new URL('./orbit.svg', import.meta.url),
  rush: new URL('./rush.svg', import.meta.url),
  drift: new URL('./drift.svg', import.meta.url),
  neko: new URL('./neko.svg', import.meta.url),
  cosmos: new URL('./cosmos.svg', import.meta.url),
  tide: new URL('./tide.svg', import.meta.url),
  blaze: new URL('./blaze.svg', import.meta.url),
  rally: new URL('./rally.svg', import.meta.url),
  astro: new URL('./astro.svg', import.meta.url),
  sunset: new URL('./sunset.svg', import.meta.url),
  berry: new URL('./berry.svg', import.meta.url),
}
const textures = new Map()
function printTexture(id) {
  if (!prints[id] || typeof document === 'undefined') return null
  if (!textures.has(id)) {
    const map = new T.TextureLoader().load(prints[id].href)
    map.colorSpace = T.SRGBColorSpace
    textures.set(id, map)
  }
  return textures.get(id)
}

// The cut and bone weights are identical across rigs. Bind each player's
// meshes separately and share only their immutable geometry buffers.
const bagFabric = fabric()
const chainMetal = paint({ rim: 0.25, gloss: 0.48 })
const cuts = new Map()
function cut(id, build) {
  if (!cuts.has(id)) cuts.set(id, build())
  return cuts.get(id)
}
function projectPrint(
  geometry,
  width = 0.45,
  height = 0.45,
  center = 0.01125,
  side = 1,
) {
  const p = geometry.attributes.position,
    uv = []
  for (let i = 0; i < p.count; i++) {
    uv.push(
      0.5 + (side * p.getX(i)) / width,
      0.5 + (p.getY(i) - center) / height,
    )
  }
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return geometry
}
function applyPrint(material, id) {
  const map = printTexture(id)
  if (!!map !== !!material.map) material.needsUpdate = true
  material.map = map
}
const tieColors = { tieBlack: 0x20202a, tieWhite: 0xf7fbff, tieRed: 0xef1a38 }

export function createOutfit({ spine, head, sides, parts, bend }) {
  const hat = head.getObjectByName('SantaHat')
  const cotton = fabric()
  const chest = fabric(true, true)
  const legs = fabric(true)
  const jeans = fabric()
  const pieces = {}
  const dipDye = { value: false },
    cuffs = { value: false }
  function attach(parent, mesh) {
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  // Reuse the limb's original bind matrix even if first equipped mid-dance.
  function fitted(source, geometry, material) {
    const mesh = new T.SkinnedMesh(geometry, material)
    mesh.bind(source.skeleton, source.bindMatrix)
    mesh.frustumCulled = false
    return attach(source.parent, mesh)
  }
  function garment(slot, id, torso, limb, cloth, sleeves = cloth) {
    const shapes =
      id &&
      cut(id, () => [
        torso(),
        ...sides.map(({ s, elbow, knee }) => {
          const geo = limb(s)
          const arm = slot === 'shirt'
          bend(
            geo,
            arm ? elbow : knee,
            arm ? Math.atan2(elbow.position.x, -elbow.position.y) : 0,
          )
          return geo
        }),
      ])
    show(slot, id, () => [
      attach(spine, new T.Mesh(shapes[0], cloth)),
      ...sides.map(({ armMesh, legMesh }, i) =>
        fitted(slot === 'shirt' ? armMesh : legMesh, shapes[i + 1], sleeves),
      ),
    ])
    if (id) pieces[slot].forEach((mesh, i) => (mesh.geometry = shapes[i]))
  }
  function show(slot, active, build) {
    if (active && !pieces[slot]) {
      pieces[slot] = build()
      for (const mesh of pieces[slot]) mesh.name = slot
    }
    for (const mesh of pieces[slot] ?? []) mesh.visible = !!active
  }
  let sway = 0,
    trail = 0,
    packClearance = 0
  function move(t, dt, speed, turn, dance, quiet = false) {
    const style = pieces.hair?.[0]
    if (style?.visible && style.geometry.morphAttributes.position) {
      const damp = T.MathUtils.damp
      sway = damp(
        sway,
        0.12 * sin(t * 2) +
          0.45 * speed * sin(t * 9) +
          0.68 * dance * sin(t * 6) -
          0.86 * turn,
        9,
        dt,
      )
      trail = damp(
        trail,
        speed * (0.87 + 0.18 * sin(t * 12)) + 0.22 * dance,
        7,
        dt,
      )
      style.morphTargetInfluences[0] = quiet ? 0 : sway
      style.morphTargetInfluences[1] =
        packClearance + (quiet ? 0 : trail * (1 - packClearance * 0.6))
    }
    const wings = pieces.wings?.[0]
    if (wings?.visible)
      wings.morphTargetInfluences[0] = quiet
        ? 0
        : 0.46 + 0.37 * sin(2.72 * t) + 0.1 * speed * sin(7 * t)
    const pet = pieces.pet?.[0]
    if (pet?.visible) {
      const phase = quiet ? 0 : 0.97 * t
      pet.position.set(
        1.28 * cos(phase),
        1.06 + 0.14 * sin(phase * 3) + 0.046 * sin(phase * 7),
        1.16 * sin(phase),
      )
      pet.rotation.set(
        0.13 * sin(phase * 4),
        -phase - 0.39,
        0.2 * cos(phase * 3),
      )
      pet.morphTargetInfluences[0] = quiet ? 0.19 : 0.48 + 0.48 * sin(48 * t)
    }
    if (!pieces.ears?.[0].visible) return
    for (const ear of pieces.ears) {
      const s = Math.sign(ear.position.x)
      const pulse = (t + s * 0.11 + 6) % 5.6
      const flick = pulse < 0.46 ? sin(pulse * 28) * sin(pulse * 6.83) : 0
      const fold = quiet
        ? 0
        : 0.21 * flick +
          dance * (0.63 + 0.15 * sin(6 * t + s)) +
          0.06 * speed * sin(t * 10)
      ear.rotation.z = -s * (ear.userData.angle + fold)
      ear.rotation.x = quiet ? 0 : -0.12 * speed - 0.18 * dance
    }
  }
  function dress(look) {
    const {
      beard,
      moustache,
      audio,
      onNeck,
      bag,
      ears,
      skin,
      hairColor,
      shirt,
      pants,
      hair,
      eyes,
      neck,
      hat: hatId,
    } = look
    parts.HeadShell.material.color.set('#' + skin)
    parts.HeadShell.material.userData.customize(look)
    for (const id of ['curl', 'trim', 'lumber', 'santaBeard']) {
      show(id, moustache === id || beard === id, () => [
        attach(
          head,
          new T.Mesh(
            cut(id, () => facialHair(id)),
            paint({
              rim: 0,
              gloss: 0,
              fragment: `
                float bLight = smoothstep(.004, .065, dot(diffuse, vec3(.25, .6, .15)));
                outgoingLight += mix(.28, 1., bLight) * .08*edge*(diffuseColor.rgb+.28)*vec3(1.,.86,.69)
                  + mix(.22, 1., bLight) * .035*shine*vec3(1.,.95,.8);
              `,
            }),
          ),
        ),
      ])
      if (pieces[id])
        pieces[id][0].material.color.set('#' + (look.beardColor ?? hairColor))
    }
    parts.Torso.visible = !(shirt && pants)
    for (const { armMesh, legMesh } of sides) {
      const arm = armMesh.geometry,
        leg = legMesh.geometry
      arm.setDrawRange(0, shirt ? arm.userData.exposed : Infinity)
      leg.setDrawRange(
        0,
        pants && pants !== 'hoops' ? leg.userData.exposed : Infinity,
      )
    }
    hat.visible = hatId === 'hat'
    const other = hatId && !hat.visible
    show('headwear', other, () => [
      attach(head, new T.Mesh(headwear(hatId), fabric())),
    ])
    if (other) {
      const [piece] = pieces.headwear
      piece.geometry = headwear(hatId)
      fitHat(piece, hatId, hair)
    }
    const brim = hair ? 1.23 : 1
    hat.scale.setScalar(brim)
    hat.position.y = hair ? 0.394 : 0.281
    cotton.color.set(tees[shirt] ?? 0xffffff)
    applyPrint(chest, shirt)
    chest.color.set(chest.map ? 0xffffff : cotton.color)
    const knit = knitwear[shirt]
    garment(
      'shirt',
      shirt && (knit ? shirt : 'tee'),
      () => {
        if (!knit) return projectPrint(tee())
        const top = knittedTop(shirt)
        return prints[shirt] ? projectPrint(top, 0.5, 0.35, 0.036) : top
      },
      knit ? () => knittedTop(shirt, true) : sleeve,
      chest,
      cotton,
    )
    applyPrint(legs, pants)
    garment(
      'pants',
      pants,
      () => waist(pants),
      (s) => {
        const leg = trouser(pants, s)
        return prints[pants]
          ? projectPrint(leg, 0.34, 0.36, -0.23, pants === 'rally' ? 1 : s)
          : leg
      },
      jeans,
      legs,
    )
    if (pants && shirt) {
      pieces.pants[0].geometry = cut(pants + '-covered', () => {
        const belt = pieces.pants[0].geometry.clone()
        belt.setDrawRange(0, belt.userData.withoutBelt)
        return belt
      })
    }
    show('pixel', eyes === 'pixel', () => [
      attach(
        head,
        new T.Mesh(
          cut('pixel', pixelGlasses),
          paint({
            rim: 0.08,
            gloss: 0.06,
            fragment: `
            // Both glints are printed on the continuous lens face.
            if (pos.z > .482) {
              vec2 cell = floor(vec2(pos.x-.214*sign(pos.x)+.082,.186-pos.y)/.041);
              if (cell.y>=0. && cell.y<=2. && cell.x==cell.y) outgoingLight=vec3(1.,.94,.82);
              if (cell.y>=0. && cell.y<=1. && cell.x==cell.y+2.) outgoingLight=vec3(.38,.85,1.);
            }`,
          }),
        ),
      ),
    ])
    show('hearts', eyes === 'hearts', () => [
      attach(
        head,
        new T.Mesh(
          cut('hearts', heartGlasses),
          paint({ rim: 0.22, gloss: 0.16 }),
        ),
      ),
    ])
    if (audio) {
      const parent = onNeck ? spine : head
      const mode = onNeck
        ? 'neck'
        : (hatId ? 'hat-' : '') + (hair ? 'hair' : 'bare')
      const geo = cut('phones-' + mode, () =>
        headphones(onNeck, !!hair, !!hatId),
      )
      show('audio', true, () => [
        attach(
          parent,
          new T.Mesh(
            geo,
            paint({
              rim: 0.16,
              gloss: 0.12,
              fragment: `
        float metalLight = dot(outgoingLight,vec3(.25,.6,.15));
        outgoingLight = mix(outgoingLight,metalLight*vec3(.984,1.,1.025),.84);
        `,
            }),
          ),
        ),
      ])
      const phones = pieces.audio[0]
      if (phones.parent !== parent) parent.add(phones)
      phones.geometry = geo
      // The earflaps cover the temples. Seat the cups just outside the fur.
      phones.scale.x = !onNeck && hatId === 'ushanka' ? (hair ? 1.24 : 1.21) : 1
      phones.position.z = onNeck ? (neck ? 0.114 : knit ? 0.066 : 0.033) : 0
    } else show('audio', false)
    const custom = backItems.includes(bag)
    if (bag && bag !== 'wings') {
      const geo = cut(bag, () => (custom ? backwear(bag) : luggage(bag)))
      show('bag', true, () => [attach(spine, new T.Mesh(geo, bagFabric))])
      const pack = pieces.bag[0]
      pack.material =
        bag === 'jetpack'
          ? jetLight
          : bag === 'arcade'
            ? arcadeLight
            : bagFabric
      pack.geometry = geo
      pack.scale.z = custom ? 1 : knit ? 1.089 : shirt ? 1 : 0.92
      pack.position.z = custom
        ? knit
          ? -0.022
          : shirt
            ? 0
            : 0.041
        : !isPack(bag) && neck
          ? 0.052
          : 0
    } else show('bag', false)
    show('floatingHearts', bag === 'pillow', () => {
      const hearts = particles(false)
      spine.add(hearts)
      return [hearts]
    })
    show('wings', bag === 'wings', () => [
      attach(
        spine,
        new T.Mesh(
          cut('wings', () => backwear('wings')),
          paint({
            rim: 0.32,
            gloss: 0.092,
            fragment: `
      outgoingLight += edge*vec3(.058,.077,.13);
    `,
          }),
        ),
      ),
    ])
    if (bag === 'wings')
      pieces.wings[0].material.color.set(
        look.wingTone === 'black' ? 0x3d3951 : 0xffffff,
      )
    show('pet', look.pet, () => [
      attach(
        spine,
        new T.Mesh(cut('bee', bee), paint({ rim: 0.22, gloss: 0.16 })),
      ),
    ])
    if (look.treat) {
      const geo = cut(look.treat, () => treat(look.treat))
      show('treat', true, () => [
        attach(head, new T.Mesh(geo, paint({ rim: 0.15, gloss: 0.2 }))),
      ])
      pieces.treat[0].geometry = geo
    } else show('treat', false)
    if (eyes === 'square' || eyes === 'wire') {
      const geo = cut(eyes, () => frames(eyes === 'square'))
      show('frames', true, () => [
        attach(head, new T.Mesh(geo, paint({ rim: 0.18, gloss: 0.37 }))),
      ])
      const frame = pieces.frames[0]
      frame.geometry = geo
      frame.material.color.set(
        { gold: 0xffb12b, black: 0x161520, white: 0xffffff }[
          look[eyes + 'Tone']
        ] ?? 0xffb12b,
      )
    } else show('frames', false)
    if (look.wrap) {
      const fit = knit ? 2 : shirt ? 1 : 0
      const geo = cut(look.wrap + fit, () => [
        wrap(look.wrap, 0, fit),
        ...sides.map(({ s, elbow }) => {
          const cuff = wrap(look.wrap, s, fit)
          bend(cuff, elbow, Math.atan2(elbow.position.x, -elbow.position.y))
          return cuff
        }),
      ])
      const mat = look.wrap === 'festoon' ? bulbs : chainMetal
      show('wrap', true, () => [
        attach(spine, new T.Mesh(geo[0], mat)),
        ...sides.map(({ armMesh }, i) => fitted(armMesh, geo[i + 1], mat)),
      ])
      pieces.wrap.forEach((mesh, i) => {
        mesh.geometry = geo[i]
        mesh.material = mat
      })
    } else show('wrap', false)
    show('eyes', eyes === 'shades', () => [attach(head, sunglasses())])
    show('round', eyes === 'round', () => [attach(head, rounds())])
    show('neck', neck === 'scarf', () => [attach(spine, scarf())])
    if (neck === 'scarf') pieces.neck[0].position.z = shirt ? 0.025 : 0
    const silk = tieColors[neck]
    show('tie', silk, () => [attach(spine, tie())])
    if (silk) {
      const [accessory] = pieces.tie
      accessory.position.y = 0.012
      accessory.material.color.set(silk)
      accessory.scale.z = knit ? 1.1 : shirt ? 1 : 0.86
    }
    show('sparks', ears === 'sparks', () => {
      const light = particles(true)
      head.add(light)
      return [
        attach(head, new T.Mesh(cut('horns', horns), paint({ gloss: 0.16 }))),
        light,
      ]
    })
    if (ears === 'sparks') {
      const [x, y, z] = earFit[hair] ?? earFit.bare
      const base = pieces.sparks[0]
      if (hatId) {
        mountEar(base, other ? pieces.headwear[0] : hat, hatId, 1)
        base.position.y += hatId === 'ushanka' ? 0.109 : 0.054
      } else base.position.set(x, y, z)
      base.position.x = 0
      pieces.sparks[1].position.copy(base.position)
    }
    show('ears', ears === 'kitty', () =>
      [-1, 1].map(() => attach(head, catEar())),
    )
    if (ears === 'kitty')
      pieces.ears.forEach((ear, i) => {
        const s = i ? 1 : -1
        if (hatId) mountEar(ear, other ? pieces.headwear[0] : hat, hatId, s)
        else {
          const [x, y, z, angle] = earFit[hair] ?? earFit.bare
          ear.position.set(s * x, y, z)
          ear.userData.angle = angle
        }
        ear.rotation.z = -s * ear.userData.angle
        ear.material.userData.fur.value.set('#' + hairColor)
      })
    // The locs drape over a pack as one curtain, even in a still preview.
    packClearance =
      hair === 'longlocs' && isPack(bag) ? (bag === 'burger' ? 0.92 : 0.42) : 0
    const styleGeometry = hair && hairGeometry(hair, hatId)
    show('hair', hair, () => [
      attach(
        head,
        new T.Mesh(
          styleGeometry,
          paint({
            uniforms: { dipDye, cuffs },
            declarations: 'uniform bool dipDye,cuffs;',
            rim: 0,
            gloss: 0,
            fragment: `float hairLight = smoothstep(.004, .065, dot(diffuse, vec3(.25, .6, .15)));
              // Follow the crown across adjacent locks. Break the ribbon into
              // tapered strokes with the local normal, independent of skin tone.
              float crown = pos.y + .39*pos.x*pos.x + .16*pos.z*pos.z;
              float wave = crown + .034*normal.x + .017*sin(pos.x*26.+pos.z*13.);
              float aaHair = max(.005, fwidth(wave)*.66);
              float brush = smoothstep(.03,.67,normal.y+.24*normal.z);
              float ribbon = 1.-smoothstep(.023-aaHair,.023+aaHair,abs(wave-.65));
              float fleck = 1.-smoothstep(.008-aaHair,.008+aaHair,abs(wave-.58));
              float gaps = smoothstep(-.56,.38,cos(pos.x*31.+pos.z*14.+normal.x*1.5));
              float glossBand = (ribbon+.46*fleck)*(.18+.82*gaps)*brush*smoothstep(-.27,.65,sunDot);
              vec3 roots = albedo*vec3(.53,.40,.65) + vec3(.018,.006,.027);
              vec3 honey = albedo*vec3(1.49,1.18,1.12) + vec3(.023,.008,.005);
              outgoingLight = mix(roots,honey,.54*sunlight+.46*fill);
              outgoingLight += mix(.26,1.,hairLight)*(
                (vec3(.30,.148,.081)+.32*albedo)*glossBand
                + .19*edge*fringe*(.34+backLight) + .042*shine);
              outgoingLight *= 1.-.39*(1.-smoothstep(.035,.16,facing));
              ${snow()}
              if (cuffs && pos.y < -.21 && abs(pos.x)>.36) {
                float band = abs(pos.y + .336 + .062*sign(pos.x));
                if (band<.026 || abs(band-.046)<.007)
                  outgoingLight=vec3(1.,.55,.09)*(.56+shine+.46*abs(normal.z));
              }
              if (dipDye && pos.y < -.16) {
                vec3 dye = mix(vec3(.08,.74,1.),vec3(.68,.15,1.),smoothstep(-.62,-.32,pos.y));
                if (pos.y > -.478 && pos.y < -.405) dye = vec3(1.,.51,.084);
                outgoingLight = mix(outgoingLight, dye*(.38+.66*max(0.,normal.y)+.35*normal.z),
                  1.-smoothstep(-.39,-.16,pos.y));
              }`,
          }),
        ),
      ),
    ])
    if (hair) {
      const [style] = pieces.hair
      if (style.geometry !== styleGeometry) {
        style.geometry = styleGeometry
        style.updateMorphTargets()
      }
      dipDye.value = hair === 'braids'
      cuffs.value = hair === 'longlocs'
      style.material.color.set('#' + hairColor)
    }
  }
  return { dress, move }
}
