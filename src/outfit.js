import * as T from 'three'
import { Sculpt, paint, snow, signed, cos, sin, smooth, tint } from './mesh.js'
import { sunglasses, scarf, rounds, tie, catEar } from './accessories.js'
import { hairGeometry } from './hair.js'

// Head-local base of each ear (mirrored X, Y, Z) and outward tilt.
const earFit = {
  bare: [0.287, 0.411, 0.147, 0.35],
  wave: [0.348, 0.586, 0.168, 0.35],
  fluffy: [0.348, 0.684, 0.216, 0.38],
  frost: [0.348, 0.664, 0.19, 0.4],
  silk: [0.348, 0.581, 0.157, 0.35],
  tails: [0.348, 0.59, 0.147, 0.42],
  hat: [0.382, 0.544, 0.341, 0.445],
  bareHat: [0.33, 0.459, 0.295, 0.445],
}

// All cloth details live in rest coordinates so they bend with the player.
// Fade the weave before its repeat drops below a pixel.
function fabric() {
  return paint({
    rim: 0.26,
    gloss: 0.047,
    fragment: `
      float thread = 305.*(pos.x + pos.z) - 421.*pos.y;
      float detail = 1.-smoothstep(1., 3., fwidth(thread));
      outgoingLight *= 1.+.075*detail*sin(thread);
      outgoingLight += diffuseColor.rgb*vec3(.06,.095,.16);
    `,
  })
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

const denim = 0x22232e,
  seam = 0x525360,
  ink = 0x151622
function waist() {
  const g = new Sculpt().profile(
    [
      [-0.313, 0.136, 0.119],
      [-0.288, 0.222, 0.189],
      [-0.231, 0.287, 0.234],
      [-0.182, 0.316, 0.264],
      [-0.135, 0.32, 0.27],
      [-0.13, 0.323, 0.274, 0, 0, seam],
      [-0.124, 0.322, 0.274, 0, 0, ink],
      [-0.078, 0.319, 0.269],
      [-0.072, 0.313, 0.267, 0, 0, seam],
      [-0.074, 0.272, 0.229],
    ],
    40,
    denim,
    0.85,
  )
  const covered = g.indices.length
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
      0x363743,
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

function trouser(s) {
  const g = new Sculpt()
  const rows = [
    [-0.409, 0.15, 0.164, ink],
    [-0.413, 0.188, 0.201, ink],
    [-0.401, 0.199, 0.211, 0x454755],
    [-0.343, 0.199, 0.212, 0x414352],
    [-0.336, 0.195, 0.207, seam],
    [-0.331, 0.183, 0.193, ink],
    [-0.302, 0.189, 0.199, 0x292a38],
    [-0.264, 0.189, 0.196, denim],
    [-0.193, 0.185, 0.191, 0x292b38],
    [-0.095, 0.183, 0.188, denim],
    [-0.012, 0.178, 0.182, denim],
    [0.041, 0.146, 0.155, ink],
    [0.078, 0.092, 0.1, ink],
  ]
  g.surface(rows.length, 32, (i, a) => {
    const [y, w, d, c] = rows[i]
    const fold =
      0.009 *
      sin(2 * a + 0.4) *
      smooth(-0.34, -0.27, y) *
      (1 - smooth(-0.27, -0.14, y))
    return [w * signed(cos(a), 0.8), y + fold, d * signed(sin(a), 0.8), c]
  })
  g.sweep(
    [
      [s * 0.184, -0.332, 0, 0.005],
      [s * 0.191, -0.294, 0, 0.005],
      [s * 0.181, -0.065, 0, 0.005],
    ],
    6,
    seam,
  )
  // Patch pocket with folded lip on the back.
  g.profile(
    [
      [-0.225, 0.012, 0.007, 0, -0.191],
      [-0.192, 0.089, 0.012, 0, -0.184],
      [-0.112, 0.092, 0.014, 0, -0.18],
      [-0.1, 0.093, 0.015, 0, -0.18, seam],
    ],
    14,
    0x343543,
    0.46,
  )
  return g.geometry()
}

const tieColors = { tieBlack: 0x20202a, tieWhite: 0xf7fbff, tieRed: 0xef1a38 }

export function createOutfit({ spine, head, sides, parts, bend }) {
  const hat = head.getObjectByName('SantaHat')
  const cotton = fabric()
  const jeans = fabric()
  const pieces = {}
  function attach(parent, mesh) {
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  // Reuse the limb's original bind matrix even if first equipped mid-dance.
  function fitted(source, geometry, material, angle) {
    bend(geometry, source.skeleton.bones[1], angle)
    const mesh = new T.SkinnedMesh(geometry, material)
    mesh.bind(source.skeleton, source.bindMatrix)
    mesh.frustumCulled = false
    return attach(source.parent, mesh)
  }
  function show(slot, active, build) {
    if (active && !pieces[slot]) {
      pieces[slot] = build()
      for (const mesh of pieces[slot]) mesh.name = slot
    }
    for (const mesh of pieces[slot] ?? []) mesh.visible = !!active
  }
  let sway = 0,
    trail = 0
  function move(t, dt, speed, turn, dance, quiet = false) {
    const style = pieces.hair?.[0]
    if (style?.visible && style.geometry.morphAttributes.position) {
      const damp = T.MathUtils.damp
      sway = damp(
        sway,
        0.12 * sin(t * 2) +
          0.45 * speed * sin(t * 9) +
          0.68 * dance * sin(t * 6) -
          0.45 * turn,
        9,
        dt,
      )
      trail = damp(
        trail,
        speed * (0.74 + 0.18 * sin(t * 12)) + 0.22 * dance,
        7,
        dt,
      )
      style.morphTargetInfluences[0] = quiet ? 0 : sway
      style.morphTargetInfluences[1] = quiet ? 0 : trail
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
  function dress({
    ears,
    skin,
    hairColor,
    shirt,
    pants,
    hair,
    eyes,
    neck,
    hat: festive,
  }) {
    parts.HeadShell.material.color.set('#' + skin)
    parts.Torso.visible = !(shirt && pants)
    for (const { armMesh, legMesh } of sides) {
      const arm = armMesh.geometry,
        leg = legMesh.geometry
      arm.setDrawRange(0, shirt ? arm.userData.exposed : Infinity)
      leg.setDrawRange(0, pants ? leg.userData.exposed : Infinity)
    }
    hat.visible = !!festive
    const brim = hair ? 1.16 : 1
    hat.scale.set(brim, 1, brim)
    hat.position.y = hair ? 0.366 : 0.281
    cotton.color.set(shirt === 'white' ? 0xeff4ff : 0x22232d)
    show('shirt', shirt, () => [
      attach(spine, new T.Mesh(tee(), cotton)),
      ...sides.map(({ armMesh, elbow }) =>
        fitted(
          armMesh,
          sleeve(),
          cotton,
          Math.atan2(elbow.position.x, -elbow.position.y),
        ),
      ),
    ])
    show('pants', pants, () => [
      attach(spine, new T.Mesh(waist(), jeans)),
      ...sides.map(({ s, legMesh }) => fitted(legMesh, trouser(s), jeans, 0)),
    ])
    if (pants) {
      const belt = pieces.pants[0].geometry
      belt.setDrawRange(0, shirt ? belt.userData.withoutBelt : Infinity)
    }
    show('eyes', eyes === 'shades', () => [attach(head, sunglasses())])
    show('round', eyes === 'round', () => [attach(head, rounds())])
    show('neck', neck === 'scarf', () => [attach(spine, scarf())])
    if (neck === 'scarf') pieces.neck[0].position.z = shirt ? 0.025 : 0
    const silk = tieColors[neck]
    show('tie', silk, () => [attach(spine, tie())])
    if (silk) {
      const [accessory] = pieces.tie
      accessory.material.color.set(silk)
      accessory.scale.z = shirt ? 1 : 0.86
    }
    show('ears', ears, () => [-1, 1].map(() => attach(head, catEar())))
    if (ears)
      pieces.ears.forEach((ear, i) => {
        const s = i ? 1 : -1
        const [x, y, z, angle] = festive
          ? hair
            ? earFit.hat
            : earFit.bareHat
          : (earFit[hair] ?? earFit.bare)
        ear.position.set(s * x, y, z)
        ear.userData.angle = angle
        ear.rotation.z = -s * ear.userData.angle
        ear.material.userData.fur.value.set('#' + hairColor)
      })
    const styleGeometry = hair && hairGeometry(hair, !!festive)
    show('hair', hair, () => [
      attach(
        head,
        new T.Mesh(
          styleGeometry,
          paint({
            rim: 0.22,
            gloss: 0.074,
            fragment: `outgoingLight += .09*diffuseColor.rgb + edge*vec3(.042,.028,.056);
              ${snow()}`,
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
      style.material.color.set('#' + hairColor)
    }
  }
  return { dress, move }
}
