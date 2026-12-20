import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Raycaster, Vector3 } from 'three'
import { createChibi } from '../src/chibi.js'
import {
  readOutfit,
  items,
  createWardrobe,
  variants,
  variantCard,
} from '../src/wardrobe.js'

const full = readOutfit({
  hat: 'hat',
  shirt: 'white',
  pants: 'jeans',
  eyes: 'shades',
  neck: 'scarf',
  hair: 'wave',
  skin: '673a2a',
  hairColor: '5967ef',
})

test('saved choices survive reload, including a removed default hat', () => {
  const saved = { ...full, hat: null }
  assert.deepEqual(readOutfit(JSON.parse(JSON.stringify(saved))), saved)
  assert.deepEqual(
    readOutfit({ skin: 'x', hairColor: '#333', shirt: 'jeans', hat: false }),
    readOutfit(),
  )
})

test('each item has a distinct 512px WebP preview', () => {
  const cards = new Set()
  for (const { id } of items) {
    const data = readFileSync(
      new URL('../src/previews/' + id + '.webp', import.meta.url),
    )
    assert.equal(data.toString('ascii', 8, 16), 'WEBPVP8X')
    assert.equal(data.readUIntLE(24, 3) + 1, 512)
    assert.equal(data.readUIntLE(27, 3) + 1, 512)
    cards.add(data.toString('base64'))
  }
  assert.equal(cards.size, items.length)
})

test('independent layers recolor and reuse meshes without changing another player', () => {
  const { body, dress, parts } = createChibi()
  const second = createChibi()
  const item = (name) => body.getObjectByName(name)
  assert.equal(item('shirt'), undefined)
  dress(full)
  const tee = item('shirt')
  const hair = item('hair')
  const white = tee.material.color.getHex()
  for (const name of ['eyes', 'neck', 'SantaHat', 'hair', 'pants', 'shirt'])
    assert.ok(item(name).visible)
  for (const part of Object.values(parts))
    assert.equal(part.material.color.getHexString(), full.skin)
  assert.equal(hair.material.color.getHexString(), full.hairColor)
  assert.equal(second.parts.HeadShell.material.color.getHexString(), 'ffbe09')
  const height = hair.scale.y
  dress({ ...full, shirt: 'black', hat: null, neck: null })
  assert.equal(item('shirt'), tee)
  assert.notEqual(tee.material.color.getHex(), white)
  assert.ok(
    !item('SantaHat').visible && !item('neck').visible && item('eyes').visible,
  )
  assert.equal(hair.scale.y, height)
  dress(readOutfit({ shirt: null, pants: null, hair: null }))
  for (const part of Object.values(parts)) {
    assert.ok(part.visible)
    assert.equal(part.geometry.drawRange.count, Infinity)
  }
  for (const name of ['eyes', 'neck', 'hair', 'pants', 'shirt'])
    assert.equal(item(name).visible, false)
})

test('equipping mid-dance shares the original limb bindings through locomotion', () => {
  const { body, parts, dress, preview, animate } = createChibi()
  preview(15.3, 0.02)
  body.updateMatrixWorld(true)
  dress(full)
  const clothes = []
  for (const part of Object.values(parts)) {
    if (!part.isSkinnedMesh) continue
    const mesh = part.parent.children.find((m) => m.isSkinnedMesh && m !== part)
    assert.equal(mesh.skeleton, part.skeleton)
    assert.ok(mesh.bindMatrix.equals(part.bindMatrix))
    assert.ok(part.geometry.drawRange.count < part.geometry.index.count)
    clothes.push(mesh)
  }
  assert.equal(clothes.length, 4)
  for (let i = 0; i < 90; i++) {
    body.position.set(i / 4, 0, -i / 3)
    body.rotation.y = i / 8
    animate(i / 30, 1 / 30, 1, i > 60, i >= 30 && i < 60 ? 1 : 0, 1, 0.6, 0.2)
    body.updateMatrixWorld(true)
    for (const mesh of clothes) {
      const p = mesh
        .getVertexPosition(i, new Vector3())
        .applyMatrix4(mesh.matrixWorld)
      assert.ok(p.distanceTo(body.position) < 1.6)
    }
  }
})

const hairstyles = items
  .filter((item) => item.slot === 'hair')
  .map((item) => item.id)

test('hat tucks in the crown, keeping the exact fringe and lengths of each haircut', () => {
  const { body, dress } = createChibi()
  for (const hair of hairstyles) {
    dress({ ...full, hair, hat: null })
    const style = body.getObjectByName('hair')
    const loose = style.geometry.attributes.position
    for (const { id: hat } of items.filter((item) => item.slot === 'hat')) {
      dress({ ...full, hair, hat })
      const tucked = style.geometry.attributes.position
      assert.equal(style.scale.y, 1)
      assert.equal(style.position.y, 0)
      assert.equal(tucked.count, loose.count)
      for (let i = 0; i < loose.count; i++) {
        if (loose.getY(i) <= (hat === 'hat' ? 0.39 : 0.335)) {
          assert.equal(tucked.getX(i), loose.getX(i))
          assert.equal(tucked.getY(i), loose.getY(i))
          assert.equal(tucked.getZ(i), loose.getZ(i))
        }
        assert.ok(tucked.getY(i) < 0.59)
      }
    }
  }
})

test('old matte setting is discarded and old outfit remains owned', () => {
  const legacy = { ...full, glossy: false }
  const closet = createWardrobe(legacy, () => {})
  assert.deepEqual(closet.outfit, full)
  assert.ok(closet.owns('hat') && closet.owns('wave'))
  for (const item of items)
    if (full[item.slot] === item.id) assert.ok(closet.owns(item.id))
  assert.equal(closet.owns('round'), false)
})

test('fitting does not save a locked item, even when changing its color', () => {
  let saved
  const shop = createWardrobe(full, (data) => (saved = data))
  const cut = items.find((item) => item.id === 'frost')
  shop.select(cut)
  assert.equal(shop.outfit.hair, 'frost')
  assert.equal(saved, undefined)
  shop.recolor('hairColor', 'f5f2e9')
  assert.equal(saved.hair, 'wave')
  assert.ok(!saved.owned.includes('frost'))
  shop.cancel()
  assert.equal(shop.outfit.hair, 'wave')
  assert.equal(shop.outfit.hairColor, 'f5f2e9')
  shop.select(cut)
  shop.select(cut)
  assert.equal(shop.fitting, null)
})

test('a fresh avatar wears only free items and can switch to a free bob', () => {
  const shop = createWardrobe(null, () => {})
  assert.equal(shop.balance, 10)
  for (const slot of ['shirt', 'pants', 'hair']) {
    const item = items.find((item) => item.id === shop.outfit[slot])
    assert.equal(item.price, 0)
    assert.ok(shop.owns(item.id))
  }
  assert.equal(shop.outfit.hat, null)
  assert.ok(shop.owns('bob'))
  shop.select({ id: 'bob' })
  assert.equal(shop.outfit.hair, 'bob')
  assert.equal(shop.balance, 10)
})

test('purchases debit the catalog price once and stay unlocked after removal', () => {
  let saved
  let remaining = items.reduce((sum, item) => sum + item.price, 0)
  const shop = createWardrobe({ balance: remaining }, (data) => (saved = data))
  for (const item of items.filter((item) => item.price)) {
    assert.ok(!shop.owns(item.id))
    shop.select(item)
    shop.buy()
    remaining -= item.price
    shop.buy()
    assert.equal(shop.balance, remaining)
    assert.equal(shop.outfit[item.slot], item.id)
    shop.select(item)
    assert.equal(
      shop.outfit[item.slot],
      item.slot === 'eyeStyle' ? 'classic' : null,
    )
  }
  const restored = createWardrobe(saved, () => {})
  for (const item of items) {
    assert.ok(restored.owns(item.id))
    assert.equal(restored.balance, 0)
  }
})

test('neckwear and eyewear swap independently and reuse the silk mesh', () => {
  const { body, dress } = createChibi()
  dress(full)
  dress({ ...full, neck: 'tieRed', eyes: 'round' })
  const tie = body.getObjectByName('tie')
  const red = tie.material.color.getHex()
  assert.ok(tie.visible && body.getObjectByName('round').visible)
  assert.ok(
    !body.getObjectByName('neck').visible &&
      !body.getObjectByName('eyes').visible,
  )
  dress({ ...full, neck: 'tieWhite' })
  assert.equal(body.getObjectByName('tie'), tie)
  assert.notEqual(tie.material.color.getHex(), red)
  assert.ok(!body.getObjectByName('round').visible)
  dress(full)
  assert.ok(!tie.visible && body.getObjectByName('neck').visible)
})

test('haircuts are closed meshes with consistent triangle winding', () => {
  const { body, dress } = createChibi()
  for (const hair of hairstyles) {
    dress({ ...full, hair })
    const geometry = body.getObjectByName('hair').geometry
    const indices = geometry.index.array
    const edges = new Set()
    const count = geometry.attributes.position.count
    for (let i = 0; i < indices.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = indices[i + j],
          b = indices[i + ((j + 1) % 3)]
        if (!edges.delete(b * count + a)) edges.add(a * count + b)
      }
    }
    assert.equal(edges.size, 0, hair)
  }
})

test('ears follow hat, hair color and dance while long hair bends in motion', () => {
  const { body, dress, preview, animate } = createChibi()
  for (const hair of ['silk', 'tails', 'bob', 'ringlets', 'braids']) {
    const outfit = { ...full, hair, ears: 'kitty' }
    dress({ ...outfit, hat: null })
    preview(1, 0.03)
    const ear = body.getObjectByName('ears')
    const x = Math.abs(ear.position.x)
    const idle = Math.abs(ear.rotation.z)
    assert.equal(ear.material.userData.fur.value.getHexString(), full.hairColor)
    preview(15.3, 0.03)
    assert.ok(Math.abs(ear.rotation.z) > idle + 0.3)
    dress(outfit)
    assert.ok(Math.abs(ear.position.x) > x)
    animate(2, 0.03, 1, false, 0, 1, 0, 0)
    const weights = body.getObjectByName('hair').morphTargetInfluences
    assert.ok(weights.every(Number.isFinite) && weights[1] > 0)
    preview(2, 0.03, 0, true)
    assert.deepEqual(weights, [0, 0])
  }
})

test('all haircuts keep the same dye, including white and legacy ivory', () => {
  const { body, parts, dress } = createChibi()
  for (const hairColor of ['ffffff', 'f5f2e9', '714533']) {
    for (const hair of hairstyles) {
      const outfit = readOutfit({
        hair,
        hairColor,
        skin: 'ffffff',
        ears: 'kitty',
      })
      dress(outfit)
      assert.equal(parts.HeadShell.material.color.getHexString(), 'ffffff')
      const style = body.getObjectByName('hair')
      assert.equal(style.material.color.getHexString(), hairColor)
      assert.equal(
        body.getObjectByName('ears').material.userData.fur.value.getHexString(),
        hairColor,
      )
      const tones = style.geometry.attributes.color
      for (let i = 0; i < tones.count; i++) {
        assert.equal(tones.getX(i), tones.getY(i))
        assert.equal(tones.getX(i), tones.getZ(i))
      }
    }
  }
})

test('insufficient funds keep a fitting temporary, even with a forged price', () => {
  const shop = createWardrobe({ balance: 89 }, () =>
    assert.fail('must not save'),
  )
  shop.select({ id: 'kitty', price: 1, slot: 'shirt' })
  shop.buy()
  assert.ok(!shop.owns('kitty'))
  assert.equal(shop.balance, 89)
  assert.equal(shop.fitting.price, 90)
  shop.cancel()
  assert.equal(shop.outfit.ears, undefined)
})

test('braids respond to turning, with fixed roots and separate left and right arcs', () => {
  const hero = createChibi()
  hero.dress(readOutfit({ hair: 'braids' }))
  const hair = hero.body.getObjectByName('hair')
  const [sway, run] = hair.geometry.morphAttributes.position
  const pos = hair.geometry.attributes.position
  let left = false,
    right = false
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0.45) {
      assert.equal(Math.abs(sway.getX(i)), 0)
      assert.equal(Math.abs(run.getZ(i)), 0)
    }
    if (pos.getY(i) < -0.6) {
      assert.ok(run.getZ(i) < -0.17)
      if (sway.getZ(i) < -0.06) left = true
      if (sway.getZ(i) > 0.06) right = true
    }
  }
  assert.ok(left && right)
  hero.preview(1, 0.2, 0, false, 1)
  assert.ok(hair.morphTargetInfluences[0] < -0.5)
  hero.preview(1, 0.2, 0, false, -1)
  assert.ok(hair.morphTargetInfluences[0] > 0.5)
})

test('new cuts share geometry across rigs, but keep independent belts, hats and materials', () => {
  const a = createChibi(),
    b = createChibi()
  for (const shirt of ['plum', 'alpine', 'sorbet', 'mint', 'astro']) {
    const look = readOutfit({ shirt, pants: 'cargo', hat: 'frog' })
    a.dress(look)
    b.dress(look)
    assert.equal(
      a.body.getObjectByName('shirt').geometry,
      b.body.getObjectByName('shirt').geometry,
    )
    assert.ok(a.body.getObjectByName('headwear').visible)
    assert.equal(a.body.getObjectByName('SantaHat').visible, false)
    b.dress({ ...look, shirt: null, hat: 'hat' })
    assert.equal(b.body.getObjectByName('headwear').visible, false)
    assert.ok(
      a.body.getObjectByName('pants').geometry.drawRange.count < Infinity,
    )
    assert.equal(
      b.body.getObjectByName('pants').geometry.drawRange.count,
      Infinity,
    )
    assert.ok(a.body.getObjectByName('shirt').visible)
    for (const name of ['shirt', 'pants', 'headwear']) {
      const obj = a.body.getObjectByName(name)
      assert.ok(obj.geometry.attributes.position.array.every(Number.isFinite))
    }
  }
})

test('both ear roots sit inside the hat even with the crown raised or tilted', () => {
  const { body, dress } = createChibi()
  for (const { id: hat } of items.filter((item) => item.slot === 'hat')) {
    for (const hair of [null, 'wave', 'coils']) {
      dress(readOutfit({ hat, hair, ears: 'kitty' }))
      body.updateMatrixWorld(true)
      const cap = body.getObjectByName(hat === 'hat' ? 'SantaHat' : 'headwear')
      const ears = body.getObjectsByProperty('name', 'ears')
      assert.equal(ears.length, 2)
      for (const ear of ears) {
        const above = ear.position.clone()
        above.y += 1
        const ray = new Raycaster(
          ear.parent.localToWorld(above),
          new Vector3(0, -1, 0).transformDirection(ear.parent.matrixWorld),
        )
        const hits = ray.intersectObject(cap)
        assert.ok(
          hits.some(({ point }) => {
            const depth = ear.parent.worldToLocal(point).y - ear.position.y
            return depth > 0 && depth < 0.16
          }),
          hat + ' / ' + hair,
        )
      }
    }
  }
})

test('backpack only includes free and purchased pieces, including after reload', () => {
  let saved
  const shop = createWardrobe({ balance: 100 }, (data) => {
    saved = data
  })
  const free = items.filter((item) => item.price === 0)
  assert.deepEqual(shop.itemsFor('backpack'), free)
  const categories = ['face', 'hair', 'shirt', 'pants', 'glasses']
  assert.deepEqual(new Set(categories.flatMap(shop.itemsFor)), new Set(items))
  const curls = items.find((item) => item.id === 'coils')
  shop.select(curls)
  assert.deepEqual(shop.itemsFor('backpack'), free)
  shop.buy()
  assert.ok(shop.itemsFor('backpack').includes(curls))
  shop.select(curls)
  const reloaded = createWardrobe(saved, () => {})
  assert.equal(reloaded.outfit.hair, null)
  assert.deepEqual(reloaded.itemsFor('backpack'), shop.itemsFor('backpack'))
})

test('every hat retains its proportions over bare, short and full crowns', () => {
  const { body, dress } = createChibi()
  for (const { id: hat } of items.filter((item) => item.slot === 'hat')) {
    for (const hair of [null, ...hairstyles]) {
      dress(readOutfit({ hat, hair }))
      const { scale } = body.getObjectByName(
        hat === 'hat' ? 'SantaHat' : 'headwear',
      )
      assert.equal(scale.x, scale.y, hat + ' ' + hair)
      assert.equal(scale.z, scale.y)
    }
  }
})

test('headphone position is a fitting until purchase, then a saved free toggle', () => {
  let saved
  const closet = createWardrobe({ balance: 100 }, (data) => {
    saved = data
  })
  const phones = items.find((item) => item.id === 'phones')
  closet.select(phones)
  closet.placePhones(true)
  assert.equal(closet.outfit.onNeck, true)
  closet.cancel()
  assert.equal(saved, undefined)
  assert.equal(closet.outfit.onNeck, false)
  closet.select(phones)
  closet.placePhones(true)
  closet.buy()
  const reloaded = createWardrobe(saved, (data) => {
    saved = data
  })
  assert.equal(reloaded.outfit.onNeck, true)
  assert.equal(reloaded.outfit.audio, 'phones')
  reloaded.placePhones(false)
  assert.equal(saved.balance, 100 - phones.price)
  assert.equal(saved.onNeck, false)
  assert.equal(
    reloaded.itemsFor('backpack').filter(({ slot }) => slot === 'audio').length,
    1,
  )
})

test('headphones move between bones without removing other accessories or deforming loose hair', () => {
  const { body, dress } = createChibi()
  const look = readOutfit({
    audio: 'phones',
    eyes: 'hearts',
    neck: 'scarf',
    hair: 'ringlets',
    bag: 'hike',
  })
  dress(look)
  const phones = body.getObjectByName('audio')
  const hair = body.getObjectByName('hair')
  const band = hair.geometry
  assert.equal(phones.parent.name, 'Head')
  dress({ ...look, onNeck: true })
  assert.equal(phones.parent.name, 'Chest')
  assert.equal(hair.geometry, band)
  for (const name of ['hearts', 'neck', 'bag'])
    assert.ok(body.getObjectByName(name).visible)
  dress({ ...look, hat: 'cap' })
  assert.equal(phones.parent.name, 'Head')
  assert.ok(body.getObjectByName('headwear').visible)
  dress(look)
  assert.equal(hair.geometry, band)
  dress(readOutfit())
  for (const name of ['audio', 'hearts', 'neck', 'bag'])
    assert.equal(body.getObjectByName(name).visible, false)
})

test('different trouser cuts follow the knees through running and leave skin below shorts', () => {
  const { body, dress, animate, parts } = createChibi()
  const profiles = new Map()
  for (const pants of [
    'ash',
    'sprint',
    'biscuit',
    'flare',
    'skater',
    'slate',
    'hoops',
  ]) {
    dress(readOutfit({ pants }))
    const leg = parts['Leg.L']
    assert.equal(leg.geometry.drawRange.count === Infinity, pants === 'hoops')
    const cloth = leg.parent.children.find((m) => m.name === 'pants')
    assert.equal(cloth.skeleton, leg.skeleton)
    // Straight pants and flares can have the same hem width. Compare
    // the outer seam at the thigh, knee and ankle in the rest pose.
    const p = cloth.geometry.attributes.position
    const outline = [
      [-0.185, -0.08],
      [-0.32, -0.21],
      [-0.5, -0.405],
    ].map(([lo, hi]) => {
      let extent = 0
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) >= lo && p.getY(i) <= hi)
          extent = Math.max(extent, p.getX(i))
      }
      return Math.round(extent * 1000)
    })
    profiles.set(pants, outline)
    for (let i = 0; i < 12; i++) {
      animate(i / 20, 0.05, 1, false, 1, 1, 0.8, 0.5)
      body.updateMatrixWorld(true)
      const ankle = cloth
        .getVertexPosition(52, new Vector3())
        .applyMatrix4(cloth.matrixWorld)
      assert.ok(ankle.distanceTo(body.position) < 1.25)
    }
  }
  assert.equal(new Set([...profiles.values()].map((p) => p.join(','))).size, 7)
  const [hip, knee, hem] = profiles.get('ash')
  assert.ok(hip <= knee && knee <= hem)
  const [thigh, calf, opening] = profiles.get('flare')
  assert.ok(opening > calf && opening < 1.4 * calf && calf < 1.15 * thigh)
})

test('owned headphones retain their slot and tuck the band inside every hat', () => {
  const saved = {
    owned: ['phones', 'ash', 'flare'],
    audio: 'phones',
    pants: 'ash',
    balance: 7,
  }
  const shop = createWardrobe(saved, () => {})
  assert.equal(shop.outfit.audio, 'phones')
  assert.equal(shop.balance, 7)
  assert.ok(saved.owned.every(shop.owns))
  const { body, dress } = createChibi()
  for (const hair of [null, 'wave', 'ringlets']) {
    dress({ ...shop.outfit, hair })
    const phones = body.getObjectByName('audio')
    const top = () => {
      phones.geometry.computeBoundingBox()
      return phones.geometry.boundingBox.max.y
    }
    const open = top()
    for (const { id: hat } of items.filter((item) => item.slot === 'hat')) {
      dress({ ...shop.outfit, hair, hat })
      assert.ok(phones.visible && top() < open - 0.17)
      assert.ok(top() <= (hair ? 0.54 : 0.39))
    }
  }
})

test('face choices stack with legacy glasses and restore independently', () => {
  let saved
  const shop = createWardrobe(
    { balance: 300, eyes: 'round', hair: null },
    (data) => (saved = data),
  )
  assert.equal(shop.outfit.eyeStyle, 'classic')
  assert.ok(!shop.itemsFor('face').some((item) => item.slot === 'eyes'))
  assert.deepEqual(
    shop.itemsFor('glasses').filter((item) => item.slot === 'eyes'),
    items.filter((item) => item.slot === 'eyes'),
  )
  for (const id of ['feline', 'soft', 'scar', 'curl', 'lumber']) {
    shop.select({ id })
    shop.buy()
  }
  shop.recolor('eyeColor', '4286ec')
  shop.recolor('hairColor', '26232b')
  assert.equal(saved.hair, null)
  const reloaded = createWardrobe(saved, () => {})
  assert.deepEqual(
    reloaded.outfit,
    readOutfit({
      hair: null,
      eyes: 'round',
      eyeStyle: 'feline',
      brows: 'soft',
      mark: 'scar',
      moustache: 'curl',
      beard: 'lumber',
      eyeColor: '4286ec',
      hairColor: '26232b',
      beardColor: '714533',
    }),
  )
  reloaded.select({ id: 'stubble' })
  assert.equal(reloaded.outfit.moustache, 'curl')
  reloaded.select({ id: 'feline' })
  assert.equal(reloaded.outfit.eyeStyle, 'classic')
  assert.equal(reloaded.outfit.eyes, 'round')
  reloaded.restore({
    balance: 10,
    eyes: 'shades',
    beard: 'pixel',
    eyeStyle: 'scar',
    eyeColor: 'bad',
  })
  assert.deepEqual(reloaded.outfit, readOutfit({ eyes: 'shades' }))
})

test('face materials keep independent animation and dyes across players and pooled rigs', () => {
  const player = createChibi(),
    peer = createChibi()
  const look = readOutfit({
    eyeColor: '4bb687',
    eyeStyle: 'starry',
    mark: 'scar',
    brows: 'bold',
    beard: 'lumber',
    moustache: 'curl',
    eyes: 'pixel',
  })
  player.dress(look)
  peer.dress(readOutfit())
  function uniforms(hero) {
    const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
    hero.parts.HeadShell.material.onBeforeCompile(shader)
    return shader.uniforms
  }
  const a = uniforms(player),
    b = uniforms(peer)
  assert.equal(a.eyeTint.value.getHexString(), look.eyeColor)
  assert.notEqual(a.eyeTint.value, b.eyeTint.value)
  assert.deepEqual(a.features.value.toArray(), [3, 2, 1, 0])
  assert.deepEqual(b.features.value.toArray(), [0, 0, 0, 0])
  player.preview(2.8, 0.02)
  assert.equal(a.expression.value.y, 1)
  assert.equal(b.expression.value.y, 0)
  for (const id of ['curl', 'lumber', 'pixel'])
    assert.ok(player.body.getObjectByName(id).visible)
  player.dress(readOutfit())
  for (const id of ['curl', 'lumber', 'pixel'])
    assert.equal(player.body.getObjectByName(id).visible, false)
  assert.deepEqual(a.features.value.toArray(), [0, 0, 0, 0])
})

test('printed outfits and packs reuse buffers and follow the legs during jumps', () => {
  const a = createChibi(),
    b = createChibi()
  for (const [shirt, pants, bag] of [
    ['orbit', 'cosmos', 'burger'],
    ['neko', 'tide', 'arcade'],
    ['rush', 'blaze', 'jetpack'],
    ['drift', 'rally', 'burger'],
  ]) {
    const look = readOutfit({ shirt, pants, bag })
    a.dress(look)
    b.dress(look)
    a.animate(1, 0.03, 1, false, 0, 1, 0.5, 0.2, {
      height: 0.3,
      velocity: 1,
      compression: 0,
    })
    a.body.updateMatrixWorld(true)
    for (const slot of ['shirt', 'pants', 'bag']) {
      assert.equal(
        a.body.getObjectByName(slot).geometry,
        b.body.getObjectByName(slot).geometry,
      )
    }
    const leg = a.parts['Leg.L']
    const fabric = leg.parent.children.find((m) => m.name === 'pants')
    assert.equal(fabric.skeleton, leg.skeleton)
    const chest = a.body
      .getObjectByName('Chest')
      .children.find((m) => m.name === 'shirt')
    for (const mesh of [fabric, chest]) {
      const { position, uv } = mesh.geometry.attributes
      assert.equal(uv.count, position.count)
      assert.ok(uv.array.every(Number.isFinite))
    }
    assert.ok(fabric.getVertexPosition(100, new Vector3()).length() < 1)
  }
})

test('choosing colours never equips removed hair, eyes or facial hair', () => {
  let saved
  const shop = createWardrobe(
    { hair: null, beard: null, moustache: null },
    (data) => (saved = data),
  )
  shop.select({ id: 'blank' })
  shop.buy()
  shop.recolor('eyeColor', '9c60ea')
  shop.recolor('beardColor', 'e6b977')
  shop.recolor('hairColor', '101016')
  const look = readOutfit(saved)
  assert.equal(look.eyeStyle, 'blank')
  assert.equal(look.eyeColor, '9c60ea')
  assert.equal(look.hair, null)
  assert.equal(look.beard, null)
  assert.equal(look.moustache, null)
  assert.equal(look.hairColor, '101016')
  assert.equal(look.beardColor, 'e6b977')
  const player = createChibi()
  for (const beard of ['trim', 'lumber']) {
    player.dress({ ...look, beard, moustache: 'curl' })
    for (const name of [beard, 'curl']) {
      const piece = player.body.getObjectByName(name)
      assert.equal(piece.material.color.getHexString(), look.beardColor)
      piece.geometry.computeBoundingBox()
      const box = piece.geometry.boundingBox
      assert.ok(box.min.z > 0 && box.max.x < 0.24 && box.min.x > -0.24)
    }
  }
})

test('selecting owned gear after a fitting restores it before a second click removes it', () => {
  let saved
  const shop = createWardrobe(
    { hair: 'wolf', owned: ['locs'], balance: 17 },
    (data) => (saved = data),
  )
  for (const id of ['wolf', 'locs', 'wave']) {
    shop.select({ id: 'static' })
    assert.equal(shop.outfit.hair, 'static')
    shop.select({ id })
    assert.equal(shop.fitting, null)
    assert.equal(shop.outfit.hair, id)
    assert.equal(saved.hair, id)
    assert.equal(saved.balance, 17)
    assert.ok(!saved.owned.includes('static'))
    shop.select({ id })
    assert.equal(saved.hair, null)
  }
  shop.select({ id: 'starry' })
  shop.select({ id: 'classic' })
  assert.equal(saved.eyeStyle, 'classic')
})

test('pixel silhouettes and packs stay closed and use a single indexed mesh each', () => {
  const { body, dress } = createChibi()
  for (const [id, slot, limit] of [
    ['pixel', 'eyes', 400],
    ['arcade', 'bag', 2500],
    ['burger', 'bag', 3000],
    ['jetpack', 'bag', 3000],
    ['bearpack', 'bag', 3000],
    ['hike', 'bag', 3000],
  ]) {
    dress(readOutfit({ [slot]: id }))
    const pieces = body.getObjectsByProperty(
      'name',
      slot === 'eyes' ? 'pixel' : 'bag',
    )
    assert.equal(pieces.length, 1)
    const [mesh] = pieces
    assert.ok(mesh.visible && mesh.isMesh && !Array.isArray(mesh.material))
    assert.equal(mesh.children.length, 0)
    const { index, attributes } = mesh.geometry
    assert.ok(index.count / 3 <= limit, id)
    assert.ok(attributes.position.array.every(Number.isFinite))
    const n = attributes.position.count,
      edges = new Set()
    for (let i = 0; i < index.count; i += 3)
      for (let j = 0; j < 3; j++) {
        const a = index.array[i + j],
          b = index.array[i + ((j + 1) % 3)]
        if (!edges.delete(b * n + a)) edges.add(a * n + b)
      }
    assert.equal(edges.size, 0, id)
  }
})

test('long locs cover the nape and drape over a backpack without changing another rig', () => {
  const a = createChibi(),
    b = createChibi()
  const look = readOutfit({ hair: 'longlocs' })
  a.dress(look)
  b.dress({ ...look, bag: 'burger' })
  for (const rig of [a, b]) rig.preview(0, 0, 0, true)
  const hair = a.body.getObjectByName('hair'),
    other = b.body.getObjectByName('hair')
  assert.equal(hair.geometry, other.geometry)
  assert.equal(hair.morphTargetInfluences[1], 0)
  assert.ok(other.morphTargetInfluences[1] > 0)
  const p = hair.geometry.attributes.position
  const coverage = new Set()
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < -0.38 && p.getZ(i) < -0.29)
      coverage.add(Math.round(p.getX(i) * 10))
  }
  for (let i = -4; i <= 4; i++) assert.ok(coverage.has(i))
})

test('variants preview temporarily and unlock together for the catalogue price', () => {
  let saved
  const shop = createWardrobe({ balance: 500 }, (data) => (saved = data))
  let balance = 500
  for (const [id, key, choice, alternate] of [
    ['square', 'squareTone', 'white', 'black'],
    ['wire', 'wireTone', 'black', 'white'],
    ['wings', 'wingTone', 'black', 'white'],
    ['phones', 'onNeck', true, false],
  ]) {
    const item = items.find((it) => it.id === id)
    const original = shop.outfit[key]
    shop.select(item)
    shop.chooseVariant(id, choice)
    shop.chooseVariant(id, 'invalid')
    assert.equal(shop.outfit[key], choice)
    shop.recolor('skin', 'ffffff')
    assert.equal(saved[key], original)
    shop.cancel()
    assert.equal(shop.outfit[key], original)
    shop.select(item)
    shop.chooseVariant(id, choice)
    shop.buy()
    balance -= item.price
    assert.equal(saved[key], choice)
    assert.equal(saved.balance, balance)
    shop.chooseVariant(id, alternate)
    assert.equal(saved[key], alternate)
    shop.select(item)
    shop.chooseVariant(id, choice)
    assert.equal(saved[key], alternate)
    shop.select(item)
    assert.equal(saved.balance, balance)
    assert.equal(saved.owned.filter((x) => x === id).length, 1)
  }
  const reloaded = createWardrobe(saved, () => {})
  assert.equal(reloaded.outfit.wireTone, 'white')
  assert.equal(reloaded.outfit.squareTone, 'black')
  assert.equal(reloaded.outfit.wingTone, 'white')
  assert.equal(
    readOutfit({ wingTone: 'gold', wireTone: 'red', onNeck: 'true' }).wingTone,
    'white',
  )
})

test('wings, bee and effects animate independently and clear when a rig is reused', () => {
  const a = createChibi(),
    b = createChibi()
  const look = readOutfit({
    eyes: 'wire',
    treat: 'boba',
    bag: 'wings',
    ears: 'sparks',
    pet: 'bee',
    hat: 'ushanka',
  })
  a.dress(look)
  b.dress({ ...look, wingTone: 'black', wireTone: 'black' })
  for (const name of ['wings', 'frames', 'pet', 'sparks', 'treat']) {
    const l = a.body.getObjectByName(name),
      r = b.body.getObjectByName(name)
    assert.equal(l.geometry, r.geometry)
    if (name === 'frames' || name === 'wings')
      assert.notEqual(l.material.color.getHex(), r.material.color.getHex())
  }
  const wings = a.body.getObjectByName('wings')
  const bee = a.body.getObjectByName('pet')
  a.preview(1, 0.016)
  const flight = bee.position.clone(),
    beat = bee.morphTargetInfluences[0],
    fold = wings.morphTargetInfluences[0]
  a.preview(2, 0.016)
  assert.notEqual(bee.morphTargetInfluences[0], beat)
  assert.ok(bee.position.distanceTo(flight) > 0.5)
  assert.notEqual(wings.morphTargetInfluences[0], fold)
  assert.equal(b.body.getObjectByName('wings').morphTargetInfluences[0], 0)
  a.dress(readOutfit({ bag: 'pillow', ears: 'kitty' }))
  assert.ok(!wings.visible && !bee.visible)
  assert.ok(
    a.body.getObjectsByProperty('name', 'sparks').every((m) => !m.visible),
  )
  assert.equal(a.body.getObjectByName('floatingHearts').visible, true)
  a.dress(readOutfit())
  assert.equal(a.body.getObjectByName('floatingHearts').visible, false)
})

test('light strands and chain use the sleeve skeletons without changing the pose', () => {
  const a = createChibi(),
    b = createChibi()
  for (const wrap of ['festoon', 'chain']) {
    a.dress(readOutfit({ wrap, shirt: 'neko' }))
    b.dress(readOutfit({ shirt: 'neko' }))
    for (const h of [a, b]) h.preview(15.4, 0.016)
    const parts = a.body.getObjectsByProperty('name', 'wrap')
    assert.equal(parts.length, 3)
    for (const mesh of parts.filter((m) => m.isSkinnedMesh)) {
      const sleeve = a.body
        .getObjectsByProperty('name', 'shirt')
        .find((m) => m.parent === mesh.parent)
      assert.equal(sleeve.skeleton, mesh.skeleton)
      assert.deepEqual(
        mesh.parent.rotation.toArray(),
        b.body.getObjectByName(mesh.parent.name).rotation.toArray(),
      )
      assert.ok(
        mesh.geometry.attributes.skinWeight.count ===
          mesh.geometry.attributes.position.count,
      )
    }
  }
})

test('every variant has a card and the sparkler preview contains transparent animation frames', () => {
  const preview = (id) =>
    readFileSync(new URL('../src/previews/' + id + '.webp', import.meta.url))
  for (const [id, { options }] of Object.entries(variants)) {
    const cards = options.map((_, i) =>
      preview(variantCard(id, i)).toString('base64'),
    )
    assert.equal(new Set(cards).size, options.length)
  }
  const data = preview('sparks')
  assert.equal(data[20] & 0x12, 0x12)
  let count = 0
  for (let i = 12; i < data.length;) {
    const length = data.readUInt32LE(i + 4)
    if (data.toString('ascii', i, i + 4) === 'ANMF') {
      assert.ok(
        ['ALPH', 'VP8L'].includes(data.toString('ascii', i + 24, i + 28)),
      )
      count++
    }
    i += 8 + length + (length % 2)
  }
  assert.ok(count > 1)
})

test('skateboard ends turn away from the wheels and pillow has padded depth', () => {
  const { body, dress } = createChibi()
  dress(readOutfit({ bag: 'board' }))
  const bag = body.getObjectByName('bag')
  const deck = bag.geometry.attributes.position
  bag.geometry.computeBoundingBox()
  const origin = bag.geometry.boundingBox.getCenter(new Vector3())
  const point = new Vector3()
  let centre = -Infinity
  const tips = [-Infinity, -Infinity]
  for (let i = 0; i < deck.count; i++) {
    point.fromBufferAttribute(deck, i)
    const r = Math.hypot(point.x - origin.x, point.y - origin.y)
    if (r < 0.1) centre = Math.max(centre, point.z)
    if (r > 0.58) {
      const end = point.y > 0 ? 1 : 0
      tips[end] = Math.max(tips[end], point.z)
    }
  }
  assert.ok(Number.isFinite(centre))
  assert.ok(tips.every((z) => z > centre + 0.05))
  dress(readOutfit({ bag: 'pillow' }))
  bag.geometry.computeBoundingBox()
  const pillowDepth = bag.geometry.boundingBox.getSize(point).z
  assert.ok(pillowDepth > 0.22 && pillowDepth < 0.36)
})

test('only classic eyes are free and legacy face grants do not count as purchases', () => {
  const face = items.filter(item => ['eyeStyle', 'beard'].includes(item.slot))
  assert.deepEqual(face.filter(item => !item.price).map(item => item.id), ['classic'])
  const legacy = {
    balance: 30, eyeStyle: 'dreamy', beard: 'stubble',
    owned: ['dreamy', 'blank', 'stubble', 'starry', 'lumber'],
  }
  let saved
  const shop = createWardrobe(legacy, data => { saved = data })
  const check = () => {
    assert.equal(shop.outfit.eyeStyle, 'classic')
    assert.equal(shop.outfit.beard, null)
    assert.ok(shop.owns('lumber') && shop.owns('starry'))
    for (const id of ['dreamy', 'blank', 'stubble']) assert.ok(!shop.owns(id))
  }
  check()
  shop.restore(legacy)
  check()
  shop.replace({ ...legacy, outfit: legacy })
  check()
  for (const id of ['dreamy', 'blank', 'stubble']) {
    shop.select({ id })
    assert.equal(shop.fitting.price, 10)
    shop.buy()
  }
  assert.equal(shop.balance, 0)
  const cloud = shop.snapshot()
  const copy = createWardrobe(saved, () => {})
  for (const id of ['dreamy', 'blank', 'stubble']) assert.ok(copy.owns(id))
  shop.replace(legacy)
  check()
  shop.replace(cloud)
  assert.equal(shop.outfit.eyeStyle, 'blank')
  assert.equal(shop.outfit.beard, 'stubble')
  assert.ok(shop.owns('dreamy'))
})

test('wardrobe preview keeps the feet planted through the lobby dance interval', () => {
  const hero = createChibi()
  hero.dress(readOutfit())
  const hips = hero.body.getObjectByName('Hips')
  for (let i = 0; i < 90; i++) {
    hero.preview(13.8 + i / 20, 0.05, 0, false, 0, false)
    assert.equal(Math.abs(hips.position.x), 0)
    assert.equal(hero.body.getObjectByName('Thigh.L').position.y, 0)
    assert.equal(hero.body.getObjectByName('Thigh.R').position.y, 0)
  }
})

test('heart cushion is symmetric about the spine with a centred tip and notch', () => {
  const hero = createChibi()
  hero.dress(readOutfit({ bag: 'pillow' }))
  const { position } = hero.body.getObjectByName('bag').geometry.attributes
  const points = Array.from({ length: position.count }, (_, i) =>
    new Vector3().fromBufferAttribute(position, i),
  )
  const key = (x, y, z) => [x, y, z].join(',')
  const vertices = new Set(points.map(({ x, y, z }) => key(x, y, z)))
  for (const { x, y, z } of points) assert.ok(vertices.has(key(-x, y, z)))
  const centre = points.filter(p => Math.abs(p.x) < 1e-5)
  const top = list => Math.max(...list.map(p => p.y))
  assert.ok(top(points) - top(centre) > .10)
  assert.equal(points.sort((a, b) => a.y - b.y)[0].x, 0)
})
