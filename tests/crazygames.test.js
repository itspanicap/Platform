import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { verifyCrazyGamesToken } from '../server/auth.js'
import { crazyHost } from '../src/platform.js'

test('recognize CrazyGames subdomains without matching unrelated iframe hosts', () => {
  assert.ok(crazyHost('www.crazygames.com'))
  assert.ok(crazyHost('games.crazygames.com'))
  assert.ok(!crazyHost('notcrazygames.com'))
  assert.ok(!crazyHost('crazygames.com.example.org'))
  assert.ok(!crazyHost('meowbo.fun'))
})

test('CrazyGames requires a configured game and a valid token for that game', async (t) => {
  const prior = process.env.CRAZYGAMES_GAME_ID
  t.after(() => {
    if (prior === undefined) delete process.env.CRAZYGAMES_GAME_ID
    else process.env.CRAZYGAMES_GAME_ID = prior
  })
  delete process.env.CRAZYGAMES_GAME_ID
  await assert.rejects(verifyCrazyGamesToken(''), /not_configured/)
  process.env.CRAZYGAMES_GAME_ID = 'park'
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const kid = 'ingame-auth'
  const key = { ...publicKey.export({ format: 'jwk' }), kid, alg: 'RS256' }
  const fetch = t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, 'https://userportal.crazygames.com/.well-known/jwks.json')
    return Response.json({ keys: [key] })
  })
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  function token(gameId, exp = Date.now() / 1000 + 60) {
    const input = encode({ kid, alg: 'RS256' }) + '.' + encode({ gameId, userId: 'player', exp })
    return input + '.' + sign('RSA-SHA256', Buffer.from(input), privateKey).toString('base64url')
  }
  assert.equal((await verifyCrazyGamesToken(token('park'))).providerUserId, 'player')
  await assert.rejects(verifyCrazyGamesToken(token('other')), /invalid_game_id/)
  await assert.rejects(verifyCrazyGamesToken(token('park', 1)), /token_expired/)
  assert.equal(fetch.mock.callCount(), 1)
})
