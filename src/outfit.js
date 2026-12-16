import * as T from 'three'
import { Sculpt, paint, signed, cos, sin, smooth } from './mesh.js'
import { hairStyle, sunglasses, scarf } from './accessories.js'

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

// Each profile starts just inside a hem and rolls around to the outside.
function tee() {
  const cloth = new Sculpt()
  cloth.profile(
    [
      [-0.172, 0.28, 0.236, 0, 0, 0x888894],
      [-0.178, 0.328, 0.28, 0, 0, 0xb7b7bd],
      [-0.165, 0.341, 0.302],
      [-0.149, 0.342, 0.302],
      [-0.144, 0.336, 0.297, 0, 0, 0xd1cfd5],
      [-0.139, 0.338, 0.299],
      [-0.065, 0.335, 0.298],
      [0.065, 0.314, 0.263],
      [0.156, 0.299, 0.236],
      [0.211, 0.271, 0.215],
      [0.254, 0.231, 0.204],
      [0.265, 0.178, 0.158, 0, 0, 0xcac9d2],
      [0.278, 0.185, 0.163],
      [0.302, 0.159, 0.141],
      [0.305, 0.127, 0.115],
      [0.28, 0.118, 0.105, 0, 0, 0x86838e],
      [0.227, 0.114, 0.101, 0, 0, 0x595866],
    ],
    40,
    0xffffff,
    0.84,
  )
  return cloth.geometry()
}

function sleeve() {
  return new Sculpt()
    .profile(
      [
        [-0.211, 0.144, 0.145, 0, 0, 0x898999],
        [-0.22, 0.169, 0.178, 0, 0, 0xbab9c4],
        [-0.212, 0.183, 0.192],
        [-0.185, 0.181, 0.19],
        [-0.18, 0.174, 0.184, 0, 0, 0xccc9d1],
        [-0.174, 0.179, 0.188],
        [-0.09, 0.179, 0.184],
        [0.003, 0.176, 0.178],
        [0.073, 0.166, 0.166],
        [0.134, 0.128, 0.129],
        [0.161, 0.069, 0.07],
        [0.164, 0.018, 0.019],
      ],
      28,
      0xffffff,
      0.88,
    )
    .geometry()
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
  return g.geometry()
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
  return function dress({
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
    hat.scale.setScalar(hair ? 1.065 : 1)
    hat.position.y = hair ? 0.325 : 0.281
    cotton.color.set(shirt === 'white' ? 0xf9fbff : 0x20212a)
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
    show('eyes', eyes, () => [attach(head, sunglasses())])
    show('neck', neck, () => [attach(spine, scarf())])
    show('hair', hair, () => [attach(head, hairStyle())])
    if (hair) {
      const [style] = pieces.hair
      style.material.color.set('#' + hairColor)
      if (festive) style.scale.set(0.93, 0.61, 0.945)
      else style.scale.setScalar(1)
      style.position.y = festive ? 0.112 : 0
    }
  }
}
