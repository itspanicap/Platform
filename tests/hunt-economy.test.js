import test from 'node:test'
import assert from 'node:assert/strict'
import { bats, exchange, readHunt, tokenPacks, winTokens } from '../server/hunt-economy.js'
import { sanitizeSave } from '../server/auth.js'
import { roundRewards } from '../src/villa/match.js'
import { createWardrobe } from '../src/wardrobe.js'
import { club, equip } from '../src/villa/club.js'
import { Group } from 'three'

test('a played round pays once across repeated result frames and restored snapshots', () => {
  const shop = createWardrobe(null, () => {})
  const settle = roundRewards(shop.winHunt)
  // Joining during results is not a victory.
  assert.equal(settle({ round: 1, phase: 'props', won: true }), false)
  settle({ round: 2, phase: 'seek' })
  for (let i = 0; i < 3; i++) {
    assert.equal(settle({ round: 2, phase: 'hunters', won: true }), true)
    settle({ round: 2, phase: 'seek' })
  }
  assert.equal(shop.hunt.tokens, winTokens)
  settle({ round: 3, phase: 'hide' })
  assert.equal(settle({ round: 3, phase: 'props', won: false }), false)
  settle({ round: 4, phase: 'seek' })
  assert.equal(settle({ round: 4, phase: 'props', won: true }), true)
  assert.equal(shop.hunt.tokens, 2 * winTokens)
  assert.equal(shop.balance, 10)
})

test('unlocking a bat spends only tokens once and selection survives local and cloud saves', () => {
  let save
  const shop = createWardrobe({ balance: 0 }, (data) => (save = data))
  assert.deepEqual(shop.hunt, readHunt())
  assert.equal(shop.selectBat('missing'), false)
  assert.equal(shop.selectBat('frost'), false)
  shop.winHunt()
  shop.winHunt()
  assert.equal(shop.selectBat('frost'), true)
  assert.equal(shop.hunt.tokens, 0)
  assert.equal(shop.selectBat('classic'), true)
  assert.equal(shop.selectBat('frost'), true)
  assert.equal(shop.selectBat('frost'), false)
  assert.equal(shop.balance, 0)
  assert.deepEqual(createWardrobe(save, () => {}).hunt, shop.hunt)
  const cloud = sanitizeSave(shop.snapshot())
  assert.deepEqual(sanitizeSave({ balance: 1 }, cloud).hunt, shop.hunt)
  shop.replace({ balance: 1 })
  assert.deepEqual(shop.hunt, readHunt())
  shop.replace(cloud)
  assert.deepEqual(shop.hunt, { tokens: 0, owned: ['classic', 'frost'], bat: 'frost' })
})

test('exchange updates both balances in one save and rejects insufficient funds', () => {
  const saves = []
  const shop = createWardrobe({ balance: exchange.cost }, (save) => saves.push(save))
  assert.equal(shop.exchangeMeow(), true)
  assert.equal(shop.exchangeMeow(), false)
  assert.equal(saves.length, 1)
  assert.equal(saves[0].balance, 0)
  assert.equal(saves[0].hunt.tokens, exchange.tokens)
})

test('token packs exchange Meow Coins for the configured token amounts', () => {
  const totalCost = tokenPacks.reduce((sum, p) => sum + p.cost, 0)
  const totalTokens = tokenPacks.reduce((sum, p) => sum + p.tokens, 0)
  const shop = createWardrobe({ balance: totalCost }, () => {})
  assert.equal(shop.exchangeMeow('missing'), false)
  for (const pack of tokenPacks) {
    assert.equal(shop.exchangeMeow(pack.id), true)
  }
  assert.equal(shop.balance, 0)
  assert.equal(shop.hunt.tokens, totalTokens)
  assert.equal(shop.exchangeMeow(tokenPacks[0].id), false)
})

test('invalid tokens, unknown purchases and locked selections are discarded', () => {
  for (const tokens of [-2, 0.1, Infinity, '55', 2 ** 53]) {
    const hunt = { tokens, bat: 'nova', owned: ['fake', 'candy', 'candy'] }
    assert.deepEqual(sanitizeSave({ hunt }).hunt, {
      tokens: 0,
      bat: 'classic',
      owned: ['classic', 'candy'],
    })
  }
})

test('reusing a hunter changes the visible model and keeps the swing tip', () => {
  const body = new Group()
  for (const name of ['UpperArm.R', 'Elbow.R', 'Chest']) {
    const part = new Group()
    part.name = name
    body.add(part)
  }
  const update = equip(body)
  const tip = update.tip
  for (const { id } of bats) {
    update.select(id)
    update(0.24)
    assert.equal(tip.parent.children.length, 2)
    assert.equal(tip.parent.children[1].name, id)
    assert.ok(club(id).children.some((child) => child.isMesh))
  }
  update.select()
  assert.equal(tip.parent.children[1].name, 'classic')
})
