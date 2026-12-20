import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import {
  encodePose,
  encodePeersPose,
  decodePeersPose,
  MSG_POSE,
  POSE_BYTES,
} from '../src/protocol.js'
import { validateNickname, validateChat } from '../server/moderation.js'
import {
  formatTransferCode,
  normalizeTransferCode,
  sanitizeSave,
  verifyJwtWithKey,
} from '../server/auth.js'

test('binary pose protocol round-trips player coordinates, yaw and jump state', () => {
  const pkt = encodePose(3.45, 0.82, -7.12, 1.2345, 0.75, 0.4, {
    height: 1.15,
    velocity: -2.5,
    compression: 0.5,
  })
  assert.equal(pkt.length, POSE_BYTES + 1)
  assert.equal(pkt[0], MSG_POSE)
  const batch = encodePeersPose([{ id: 42, raw: pkt.subarray(1) }])
  const decoded = decodePeersPose(batch)
  assert.equal(decoded.length, 1)
  assert.equal(decoded[0].id, 42)
  const s = decoded[0].state
  assert.ok(Math.abs(s.x - 3.45) < 0.02)
  assert.ok(Math.abs(s.y - 0.82) < 0.02)
  assert.ok(Math.abs(s.z - -7.12) < 0.02)
  assert.ok(Math.abs(s.yaw - 1.2345) < 0.002)
  assert.ok(Math.abs(s.speed - 0.75) < 0.01)
  assert.ok(Math.abs(s.swim - 0.4) < 0.01)
  assert.ok(Math.abs(s.height - 1.15) < 0.02)
  assert.ok(Math.abs(s.velocity - -2.5) < 0.1)
  assert.ok(Math.abs(s.compression - 0.5) < 0.01)
})

test('nickname and chat moderation allow normal text and block links, reserved names and profanity', () => {
  assert.deepEqual(validateNickname('Meowbo'), { error: 'reserved' })
  assert.deepEqual(validateNickname('  Котик_01  '), { value: 'Котик_01' })
  assert.deepEqual(validateNickname('Мандаринка'), { value: 'Мандаринка' })
  assert.equal(validateNickname('').error, 'length')
  assert.equal(validateNickname('Admin').error, 'reserved')
  assert.equal(validateNickname('t.me/test').error, 'contact')
  assert.equal(validateNickname('hello@world').error, 'symbols')
  assert.equal(validateChat('Привет! Пошли к озеру!').value, 'Привет! Пошли к озеру!')
  assert.equal(validateChat('Я себе купил шапку, а тебе и хлеб в небе!').value, 'Я себе купил шапку, а тебе и хлеб в небе!')
  assert.equal(validateChat('Ребёнок читает учебник про мебель и команду').value, 'Ребёнок читает учебник про мебель и команду')
  assert.equal(validateChat('Hello class, pass the glass document!').value, 'Hello class, pass the glass document!')
  assert.equal(validateChat('https://example.com').error, 'contact')
  assert.equal(validateChat('fuck off').error, 'language')
  assert.equal(validateChat('f u c k').error, 'language')
  assert.equal(validateChat('f.u.c.k').error, 'language')
  assert.equal(validateChat('sh1t happens').error, 'language')
  assert.equal(validateChat('you are a bitch').error, 'language')
  assert.equal(validateChat('stfu noob').error, 'language')
  assert.equal(validateChat('б л я т ь').error, 'language')
  assert.equal(validateChat('на хуй иди').error, 'language')
  assert.equal(validateChat('п*и*з*д*е*ц').error, 'language')
  assert.equal(validateChat('съебался отсюда').error, 'language')
  assert.equal(validateChat('ты сука').error, 'language')
  assert.equal(validateChat('pizdec blyat').error, 'language')
})

test('RS256 JWT verification, save sanitization, and transfer code formatting work cleanly', () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
  })
  const b64url = (obj) =>
    Buffer.from(JSON.stringify(obj))
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
  const sign = (payload) => {
    const input = `${b64url({ alg: 'RS256', typ: 'JWT' })}.${b64url(payload)}`
    const sig = crypto
      .sign('RSA-SHA256', Buffer.from(input), privateKey)
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
    return `${input}.${sig}`
  }

  const future = Math.floor(Date.now() / 1000) + 3600
  const validTok = sign({ userId: 'cg-user-123', gameId: '999', exp: future })
  assert.equal(verifyJwtWithKey(validTok, publicKey).userId, 'cg-user-123')

  const tampered = validTok.slice(0, -3) + 'AAA'
  assert.throws(() => verifyJwtWithKey(tampered, publicKey), /invalid_signature/)

  const expiredTok = sign({ userId: 'cg-user-123', exp: Math.floor(Date.now() / 1000) - 120 })
  assert.throws(() => verifyJwtWithKey(expiredTok, publicKey), /token_expired/)

  const clean = sanitizeSave({
    nickname: 'Nodey',
    balance: 250,
    outfit: { hair: 'wolf', badSlot: 'nope', onNeck: true },
    owned: ['wolf', 'bad item!'],
    favorites: [0, -5, 'x'],
    language: 'en',
  })
  assert.notEqual(clean.nickname, 'Nodey')
  assert.ok(clean.nickname.length >= 4)
  assert.equal(clean.verified, false)
  assert.equal(clean.balance, 250)
  assert.deepEqual(clean.outfit, { hair: 'wolf', onNeck: true })
  assert.deepEqual(clean.owned, ['wolf'])
  assert.deepEqual(clean.favorites, [0])
  assert.equal(clean.language, 'en')

  assert.equal(normalizeTransferCode('k7m9-p2x4'), 'K7M9P2X4')
  assert.equal(formatTransferCode('k7m9p2x4'), 'K7M9-P2X4')
})

test('pass with digits is allowed without relaxing moderation of other words', () => {
  assert.equal(validateChat('Pass42!').value, 'Pass42!')
  assert.equal(validateNickname('Pass42').value, 'Pass42')
  assert.equal(validateChat('pass42! asshole').error, 'language')
})

test('reserved name checks the configured secret before public nickname rules', async () => {
  const original = process.env.NODEY_SECRET_HASH
  const sample = 'pass' + crypto.randomInt(100000, 999999) + '!'
  try {
    process.env.NODEY_SECRET_HASH = crypto.createHash('sha256').update(sample).digest('hex')
    const mod = await import('../server/moderation.js?reserved-test')
    assert.deepEqual(mod.validateNickname('Nodey ' + sample), { value: 'Nodey', verified: true })
    assert.equal(mod.validateNickname('Nodey ' + sample + 'x').error, 'reserved')
  } finally {
    if (original === undefined) delete process.env.NODEY_SECRET_HASH
    else process.env.NODEY_SECRET_HASH = original
  }
})
