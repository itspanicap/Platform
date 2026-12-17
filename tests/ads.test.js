import test from 'node:test'
import assert from 'node:assert/strict'
import { createAds, portalAd } from '../src/ads.js'
import { createWardrobe } from '../src/wardrobe.js'
import { lifecycle } from '../src/platform.js'

test('one rewarded ad credits once and persists earned coins across purchases', async () => {
  let saved, callbacks
  const shop = createWardrobe({ balance: 100 }, (data) => (saved = data))
  const crazy = {
    ad: {
      requestAd(type, events) {
        assert.equal(type, 'rewarded')
        callbacks = events
      },
    },
  }
  const sdk = lifecycle()
  const ads = createAds(
    (...args) => portalAd({ crazy }, ...args),
    sdk.advertising,
  )
  const show = () => ads.rewarded({ placement: 'menu', grant: shop.claimAd })
  const first = show()
  assert.ok(sdk.suspended)
  assert.equal(await show(), 'cancelled')
  callbacks.adFinished()
  callbacks.adFinished()
  assert.equal(await first, 'rewarded')
  assert.ok(!sdk.suspended)
  const second = show()
  callbacks.adError()
  assert.equal(await second, 'failed')
  shop.select({ slot: 'hair', id: 'braids' })
  shop.buy()
  assert.equal(createWardrobe(saved, () => {}).balance, 10)
})

test('Playgama requires a reward event and cleans up after close, abort and failure', async () => {
  let change,
    credits = 0
  const bridge = {
    EVENT_NAME: { REWARDED_STATE_CHANGED: 'event' },
    REWARDED_STATE: { REWARDED: 'earned', CLOSED: 'close', FAILED: 'error' },
    advertisement: {
      isRewardedSupported: true,
      on(event, fn) {
        change = fn
      },
      off(event, fn) {
        assert.equal(change, fn)
        change = null
      },
      showRewarded() {},
    },
  }
  const ads = createAds((...args) => portalAd({ bridge }, ...args))
  for (const result of ['close', 'error', 'abort', 'earned']) {
    const session = new AbortController()
    const shown = ads.rewarded({
      signal: session.signal,
      grant: () => credits++,
    })
    if (result === 'abort') session.abort()
    else change(result)
    if (result === 'earned') change('close')
    await shown
    assert.equal(change, null)
    assert.equal(credits, result === 'earned' ? 1 : 0)
  }
})

test('ad grant is capped at ten and the four-minute deadline survives buying and reloading', () => {
  let saved = { balance: 100 },
    now = 1000000
  const open = () =>
    createWardrobe(
      saved,
      (data) => (saved = data),
      () => now,
    )
  const shop = open()
  assert.ok(shop.claimAd(999))
  assert.equal(shop.balance, 110)
  assert.equal(shop.waitSeconds, 240)
  assert.ok(!shop.claimAd())
  shop.select({ id: 'astro' })
  shop.buy()
  const restored = open()
  now += 239999
  assert.equal(restored.waitSeconds, 1)
  assert.ok(!restored.claimAd())
  assert.equal(restored.balance, 65)
  now++
  assert.equal(restored.waitSeconds, 0)
  assert.ok(restored.claimAd())
  assert.equal(open().balance, 75)
  shop.restore(saved)
  assert.equal(shop.waitSeconds, 240)
  assert.ok(!shop.claimAd())
})

test('cancelled and failed ads never start the countdown', async () => {
  const shop = createWardrobe(null, () => assert.fail('must not persist'))
  for (const status of ['cancelled', 'failed']) {
    const ads = createAds(async () => status)
    assert.equal(await ads.rewarded({ grant: shop.claimAd }), status)
    assert.equal(shop.waitSeconds, 0)
    assert.equal(shop.balance, 10)
  }
})
