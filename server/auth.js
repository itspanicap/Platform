import { adTokens, bats, exchange, readHunt, tokenPacks, winTokens } from './hunt-economy.js'
import crypto from 'node:crypto'
import { ensureDb, getPool, isDbConfigured, withTx } from './db.js'
import { signVerified, validateNickname, verifyToken } from './moderation.js'

const TRANSFER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const TRANSFER_TTL_MS = 10 * 60 * 1000
const AD_REWARD_COINS = 10
const AD_COOLDOWN_MS = 4 * 60 * 1000
const AD_SESSION_TTL_MS = 5 * 60 * 1000
const HUNT_WIN_COOLDOWN_MS = 14_000
const pendingAds = new Map()
const lastHuntWin = new Map()

const ALLOWED_OUTFIT_SLOTS = [
  'skin',
  'hairColor',
  'eyeColor',
  'beardColor',
  'eyeStyle',
  'brows',
  'mark',
  'moustache',
  'beard',
  'hair',
  'shirt',
  'pants',
  'hat',
  'eyes',
  'neck',
  'ears',
  'audio',
  'bag',
  'treat',
  'wrap',
  'pet',
  'wireTone',
  'squareTone',
  'wingTone',
]

function sha256(str) {
  return crypto.createHash('sha256').update(str).digest('hex')
}

function b64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  return Buffer.from(padded + '='.repeat(padLen), 'base64')
}

export function parseJwt(token) {
  if (typeof token !== 'string') throw new Error('invalid_token')
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('invalid_token')
  const header = JSON.parse(b64UrlDecode(parts[0]).toString('utf8'))
  const payload = JSON.parse(b64UrlDecode(parts[1]).toString('utf8'))
  const signature = b64UrlDecode(parts[2])
  const signingInput = Buffer.from(`${parts[0]}.${parts[1]}`, 'utf8')
  return { header, payload, signature, signingInput }
}

export function verifyJwtWithKey(token, key) {
  const { header, payload, signature, signingInput } = parseJwt(token)
  if (header.alg !== 'RS256') throw new Error('unsupported_alg')
  const ok = crypto.verify('RSA-SHA256', signingInput, key, signature)
  if (!ok) throw new Error('invalid_signature')
  const nowSec = Math.floor(Date.now() / 1000)
  if (!payload.exp || Number(payload.exp) < nowSec - 30) {
    throw new Error('token_expired')
  }
  return payload
}

// --- Google JWKS cache ---
let googleKeysCache = { keys: [], fetchedAt: 0 }
async function fetchGoogleKeys(force = false) {
  const now = Date.now()
  if (!force && googleKeysCache.keys.length && now - googleKeysCache.fetchedAt < 3600_000) {
    return googleKeysCache.keys
  }
  const res = await fetch('https://www.googleapis.com/oauth2/v3/certs', {
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) throw new Error('google_certs_unavailable')
  const data = await res.json()
  googleKeysCache = { keys: Array.isArray(data.keys) ? data.keys : [], fetchedAt: now }
  return googleKeysCache.keys
}

export async function verifyGoogleIdToken(idToken) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim()
  if (!clientId) throw new Error('google_not_configured')
  const { header } = parseJwt(idToken)
  if (!header.kid) throw new Error('invalid_token')

  let keys = await fetchGoogleKeys(false)
  let jwk = keys.find((k) => k.kid === header.kid)
  if (!jwk) {
    keys = await fetchGoogleKeys(true)
    jwk = keys.find((k) => k.kid === header.kid)
  }
  if (!jwk) throw new Error('unknown_key')

  const keyObj = crypto.createPublicKey({ key: jwk, format: 'jwk' })
  const payload = verifyJwtWithKey(idToken, keyObj)

  if (
    payload.iss !== 'https://accounts.google.com' &&
    payload.iss !== 'accounts.google.com'
  ) {
    throw new Error('invalid_issuer')
  }
  if (payload.aud !== clientId) throw new Error('invalid_audience')
  if (!payload.sub || typeof payload.sub !== 'string') throw new Error('invalid_subject')

  return {
    provider: 'google',
    providerUserId: payload.sub,
    email: typeof payload.email === 'string' ? payload.email.slice(0, 120) : null,
    displayName: typeof payload.name === 'string' ? payload.name.slice(0, 80) : null,
    avatarUrl: typeof payload.picture === 'string' ? payload.picture.slice(0, 300) : null,
  }
}

export async function verifyGoogleAccessToken(accessToken) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim()
  if (!clientId) throw new Error('google_not_configured')
  if (typeof accessToken !== 'string' || accessToken.length < 20 || accessToken.length > 4096) {
    throw new Error('invalid_token')
  }

  const infoRes = await fetch(
    `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
    { signal: AbortSignal.timeout(5000) },
  )
  if (!infoRes.ok) throw new Error('invalid_token')
  const info = await infoRes.json()
  if (info.aud !== clientId && info.azp !== clientId) {
    throw new Error('invalid_audience')
  }
  if (!info.expires_in || Number(info.expires_in) <= 0) {
    throw new Error('token_expired')
  }

  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(5000),
  })
  if (!userRes.ok) throw new Error('google_userinfo_unavailable')
  const profile = await userRes.json()
  if (!profile.sub || typeof profile.sub !== 'string') {
    throw new Error('invalid_subject')
  }
  if (info.sub && info.sub !== profile.sub) {
    throw new Error('invalid_subject')
  }

  return {
    provider: 'google',
    providerUserId: profile.sub,
    email: typeof profile.email === 'string' ? profile.email.slice(0, 120) : null,
    displayName: typeof profile.name === 'string' ? profile.name.slice(0, 80) : null,
    avatarUrl: typeof profile.picture === 'string' ? profile.picture.slice(0, 300) : null,
  }
}

// CrazyGames SDK v3 signs IN_GAME_AUTH tokens with this rotating RSA key.
let cgKeyCache
async function fetchCrazyGamesKey(force = false) {
  if (!force && cgKeyCache?.expires > Date.now()) return cgKeyCache.key
  const res = await fetch('https://userportal.crazygames.com/.well-known/jwks.json', {
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) throw new Error('cg_key_unavailable')
  const { keys } = await res.json()
  const jwk = keys?.find((k) => k.kid === 'ingame-auth' && k.kty === 'RSA' && k.alg === 'RS256')
  if (!jwk) throw new Error('cg_key_invalid')
  const key = crypto.createPublicKey({ key: jwk, format: 'jwk' })
  cgKeyCache = { key, expires: Date.now() + 3600_000 }
  return key
}

export async function verifyCrazyGamesToken(cgToken) {
  const expectedGameId = (process.env.CRAZYGAMES_GAME_ID || '').trim()
  if (!expectedGameId) throw new Error('crazygames_not_configured')
  const { header } = parseJwt(cgToken)
  if (header.kid !== 'ingame-auth' || header.alg !== 'RS256') throw new Error('invalid_token')
  const key = await fetchCrazyGamesKey()
  let payload
  try {
    payload = verifyJwtWithKey(cgToken, key)
  } catch (err) {
    if (err.message !== 'invalid_signature') throw err
    payload = verifyJwtWithKey(cgToken, await fetchCrazyGamesKey(true))
  }
  if (payload.gameId !== expectedGameId) throw new Error('invalid_game_id')
  if (!Number.isFinite(payload.exp)) throw new Error('token_expired')
  if (!payload.userId || typeof payload.userId !== 'string') {
    throw new Error('invalid_user')
  }
  return {
    provider: 'crazygames',
    providerUserId: payload.userId,
    email: null,
    displayName: typeof payload.username === 'string' ? payload.username.slice(0, 80) : null,
    avatarUrl:
      typeof payload.profilePictureUrl === 'string'
        ? payload.profilePictureUrl.slice(0, 300)
        : null,
  }
}

export function sanitizeOutfitData(raw) {
  const out = {}
  if (!raw || typeof raw !== 'object') return out
  if (typeof raw.onNeck === 'boolean') out.onNeck = raw.onNeck
  for (const key of ALLOWED_OUTFIT_SLOTS) {
    const val = raw[key]
    if (val === null) {
      out[key] = null
    } else if (typeof val === 'string' && /^[a-zA-Z0-9]{1,24}$/.test(val)) {
      out[key] = val
    }
  }
  return out
}

const NICK_WORDS = [
  'Meow',
  'Kitten',
  'Fox',
  'Lynx',
  'Puma',
  'Neko',
  'Mochi',
  'Boba',
  'Cloud',
  'Pixel',
]
export function randomNickname() {
  const word = NICK_WORDS[crypto.randomInt(NICK_WORDS.length)]
  const num = crypto.randomInt(1000, 10000)
  return `${word}_${num}`
}

export function sanitizeSave(raw, existing = null) {
  const base = existing || {
    nickname: randomNickname(),
    verified: false,
    balance: 10,
    hunt: readHunt(),
    nextAd: 0,
    outfit: {},
    owned: [],
    favorites: [],
    language: null,
  }
  if (!raw || typeof raw !== 'object') return { ...base }

  let nickname = base.nickname
  let verified = Boolean(base.verified)
  if (typeof raw.nickname === 'string') {
    const trimmed = raw.nickname.replace(/\s+/g, ' ').trim()
    if (trimmed === 'Nodey' && (verified || verifyToken('Nodey', raw.verifiedToken || ''))) {
      nickname = 'Nodey'
      verified = true
    } else if (trimmed && trimmed !== 'Nodey') {
      const checked = validateNickname(trimmed)
      if (checked.value) {
        nickname = checked.value
        verified = Boolean(checked.verified)
      }
    }
  }

  let balance = base.balance
  if (Number.isSafeInteger(raw.balance) && raw.balance >= 0 && raw.balance <= 10_000_000) {
    balance = raw.balance
  }

  let nextAd = base.nextAd
  if (Number.isSafeInteger(raw.nextAd) && raw.nextAd >= 0) {
    nextAd = Math.max(base.nextAd || 0, raw.nextAd)
  }

  const outfit =
    raw.outfit && typeof raw.outfit === 'object'
      ? sanitizeOutfitData(raw.outfit)
      : sanitizeOutfitData(base.outfit)

  let owned = Array.isArray(base.owned) ? [...base.owned] : []
  if (Array.isArray(raw.owned)) {
    const set = new Set()
    for (const id of raw.owned) {
      if (typeof id === 'string' && /^[a-zA-Z0-9]{1,24}$/.test(id)) {
        set.add(id)
        if (set.size >= 250) break
      }
    }
    owned = [...set]
  }

  let favorites = Array.isArray(base.favorites) ? [...base.favorites] : []
  if (Array.isArray(raw.favorites)) {
    const set = new Set()
    for (const id of raw.favorites) {
      if (Number.isSafeInteger(id) && id >= 0 && id < 1000) {
        set.add(id)
        if (set.size >= 100) break
      }
    }
    favorites = [...set]
  }

  let language = base.language
  if (raw.language === 'en' || raw.language === 'ru') language = raw.language

  const hunt = readHunt(raw.hunt ?? base.hunt)
  return { nickname, verified, balance, nextAd, hunt, outfit, owned, favorites, language }
}

export function formatTransferCode(raw) {
  const clean = normalizeTransferCode(raw)
  return clean.length === 8 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean
}

export function normalizeTransferCode(raw) {
  if (typeof raw !== 'string') return ''
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8)
}

function generateTransferCode() {
  const bytes = crypto.randomBytes(8)
  let out = ''
  for (let i = 0; i < 8; i++) {
    out += TRANSFER_ALPHABET[bytes[i] % TRANSFER_ALPHABET.length]
  }
  return out
}

function rowToSave(row) {
  const verified = Boolean(row.verified)
  return {
    nickname: row.nickname || randomNickname(),
    verified,
    verifiedToken: verified && row.nickname === 'Nodey' ? signVerified('Nodey') : '',
    balance: Number(row.balance) || 0,
    nextAd: Number(row.next_ad) || 0,
    hunt: readHunt(row.hunt),
    outfit: row.outfit || {},
    owned: Array.isArray(row.owned) ? row.owned : [],
    favorites: Array.isArray(row.favorites) ? row.favorites : [],
    language: row.language || null,
    version: Number(row.version) || 1,
    updatedAt: row.updated_at,
  }
}

async function createSession(client, accountId, env) {
  const token = crypto.randomBytes(32).toString('hex')
  await client.query(
    'INSERT INTO account_sessions (token_hash, account_id, env) VALUES ($1, $2, $3)',
    [sha256(token), accountId, env],
  )
  return token
}

async function getAccountPayload(client, accountId, env, initialSave = null) {
  const idRes = await client.query(
    'SELECT provider, email, display_name, avatar_url FROM account_identities WHERE account_id = $1 ORDER BY created_at ASC',
    [accountId],
  )
  let saveRes = await client.query(
    'SELECT * FROM account_saves WHERE account_id = $1 AND env = $2',
    [accountId, env],
  )
  if (!saveRes.rows.length) {
    const otherRes = await client.query(
      'SELECT nickname, verified FROM account_saves WHERE account_id = $1 AND env <> $2 LIMIT 1',
      [accountId, env],
    )
    const clean = sanitizeSave(initialSave)
    if (otherRes.rows[0]?.nickname) {
      clean.nickname = otherRes.rows[0].nickname
      clean.verified = Boolean(otherRes.rows[0].verified)
    }
    saveRes = await client.query(
      `INSERT INTO account_saves
         (account_id, env, nickname, verified, balance, next_ad, outfit, owned, favorites, language, hunt)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10, $11::jsonb)
       RETURNING *`,
      [
        accountId,
        env,
        clean.nickname,
        clean.verified,
        clean.balance,
        clean.nextAd,
        JSON.stringify(clean.outfit),
        JSON.stringify(clean.owned),
        JSON.stringify(clean.favorites),
        clean.language,
        JSON.stringify(clean.hunt),
      ],
    )
  }
  const providers = idRes.rows.map((r) => ({
    provider: r.provider,
    email: r.email || null,
    displayName: r.display_name || null,
    avatarUrl: r.avatar_url || null,
  }))
  return {
    account: {
      id: accountId,
      isGuest: providers.length === 0,
      providers,
      env,
    },
    save: rowToSave(saveRes.rows[0]),
  }
}

function getBearer(req) {
  const h = req.headers.authorization || ''
  const m = /^Bearer\s+([a-f0-9]{32,128})$/i.exec(h.trim())
  return m ? m[1] : ''
}

async function resolveSession(client, token) {
  if (!token) return null
  const hash = sha256(token)
  const res = await client.query(
    'UPDATE account_sessions SET last_seen_at = now() WHERE token_hash = $1 RETURNING account_id',
    [hash],
  )
  return res.rows[0]?.account_id || null
}

export async function resolveSessionToken(token) {
  if (!token || typeof token !== 'string' || !isDbConfigured()) return null
  if (!(await ensureDb())) return null
  try {
    const res = await getPool().query(
      'SELECT account_id FROM account_sessions WHERE token_hash = $1',
      [sha256(token)],
    )
    return res.rows[0]?.account_id || null
  } catch {
    return null
  }
}

// Simple per-IP sliding-window rate limiter
const rateBuckets = new Map()
function checkRate(bucket, key, limit, windowMs) {
  const fullKey = `${bucket}:${key}`
  const now = Date.now()
  const list = (rateBuckets.get(fullKey) || []).filter((ts) => now - ts < windowMs)
  if (list.length >= limit) {
    rateBuckets.set(fullKey, list)
    return false
  }
  list.push(now)
  rateBuckets.set(fullKey, list)
  return true
}

function clientIp(req) {
  return (
    String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
      .split(',')[0]
      .trim() || 'unknown'
  )
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(data))
}

export function createAuthHandler({ env, readBody }) {
  return async function handleAuthRequest(req, res, pathname) {
    if (
      !pathname.startsWith('/auth/') &&
      !pathname.startsWith('/ads/') &&
      !pathname.startsWith('/hunt/') &&
      pathname !== '/save'
    ) {
      return false
    }

    if (req.method === 'GET' && pathname === '/auth/config') {
      const dbReady = isDbConfigured() ? await ensureDb() : false
      sendJson(res, 200, {
        env,
        dbReady,
        googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
        crazyGamesConfigured: Boolean((process.env.CRAZYGAMES_GAME_ID || '').trim()),
      })
      return true
    }

    if (!isDbConfigured() || !(await ensureDb())) {
      sendJson(res, 503, { error: 'db_unavailable' })
      return true
    }

    const ip = clientIp(req)

    try {
      // POST /auth/guest — create guest account + session
      if (req.method === 'POST' && pathname === '/auth/guest') {
        if (!checkRate('guest', ip, 30, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const rawText = await readBody(req, 16384).catch(() => '')
        const body = rawText ? JSON.parse(rawText) : {}
        const result = await withTx(async (client) => {
          const acc = await client.query('INSERT INTO accounts DEFAULT VALUES RETURNING id')
          const accountId = acc.rows[0].id
          const token = await createSession(client, accountId, env)
          const payload = await getAccountPayload(client, accountId, env, body.save || null)
          return { token, ...payload }
        })
        sendJson(res, 200, result)
        return true
      }

      // GET /auth/me — restore session + isolated env save
      if (req.method === 'GET' && pathname === '/auth/me') {
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const pool = getPool()
        const client = await pool.connect()
        try {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) {
            sendJson(res, 401, { error: 'unauthorized' })
            return true
          }
          const payload = await getAccountPayload(client, accountId, env)
          sendJson(res, 200, payload)
        } finally {
          client.release()
        }
        return true
      }

      // PUT /save — persist player's save for current env (prod or test)
      if ((req.method === 'PUT' || req.method === 'POST') && pathname === '/save') {
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const rawText = await readBody(req, 32768)
        const body = rawText ? JSON.parse(rawText) : {}
        const result = await withTx(async (client) => {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) return null
          const curRes = await client.query(
            'SELECT * FROM account_saves WHERE account_id = $1 AND env = $2 FOR UPDATE',
            [accountId, env],
          )
          const existing = curRes.rows[0] ? rowToSave(curRes.rows[0]) : null
          const clean = sanitizeSave(body, existing)
          let savedRow
          if (curRes.rows[0]) {
            const up = await client.query(
              `UPDATE account_saves
                 SET nickname = $3,
                     verified = $4,
                     balance = $5,
                     next_ad = $6,
                     outfit = $7::jsonb,
                     owned = $8::jsonb,
                     favorites = $9::jsonb,
                     language = $10,
                     hunt = $11::jsonb,
                     version = version + 1,
                     updated_at = now()
               WHERE account_id = $1 AND env = $2
               RETURNING *`,
              [
                accountId,
                env,
                clean.nickname,
                clean.verified,
                clean.balance,
                clean.nextAd,
                JSON.stringify(clean.outfit),
                JSON.stringify(clean.owned),
                JSON.stringify(clean.favorites),
                clean.language,
                JSON.stringify(clean.hunt),
              ],
            )
            savedRow = up.rows[0]
          } else {
            const ins = await client.query(
              `INSERT INTO account_saves
                 (account_id, env, nickname, verified, balance, next_ad, outfit, owned, favorites, language, hunt)
               VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10, $11::jsonb)
               RETURNING *`,
              [
                accountId,
                env,
                clean.nickname,
                clean.verified,
                clean.balance,
                clean.nextAd,
                JSON.stringify(clean.outfit),
                JSON.stringify(clean.owned),
                JSON.stringify(clean.favorites),
                clean.language,
                JSON.stringify(clean.hunt),
              ],
            )
            savedRow = ins.rows[0]
          }
          // Keep nickname & verified badge synced across prod and test for the same account
          await client.query(
            `UPDATE account_saves
                SET nickname = $3,
                    verified = $4,
                    updated_at = now()
              WHERE account_id = $1 AND env <> $2
                AND (nickname IS DISTINCT FROM $3 OR verified IS DISTINCT FROM $4)`,
            [accountId, env, clean.nickname, clean.verified],
          )
          return { ok: true, save: rowToSave(savedRow) }
        })
        if (!result) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        sendJson(res, 200, result)
        return true
      }

      // POST /ads/start — verify cooldown in DB and issue one-time ad session token
      if (req.method === 'POST' && pathname === '/ads/start') {
        if (!checkRate('ads_start', ip, 30, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const rawText = await readBody(req, 2048)
        const hunt = !!rawText && JSON.parse(rawText)?.placement === 'hunt_tokens'
        const pool = getPool()
        const client = await pool.connect()
        try {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) {
            sendJson(res, 401, { error: 'unauthorized' })
            return true
          }
          const saveRes = await client.query(
            'SELECT next_ad FROM account_saves WHERE account_id = $1 AND env = $2',
            [accountId, env],
          )
          const now = Date.now()
          const nextAd = Number(saveRes.rows[0]?.next_ad) || 0
          if (now < nextAd) {
            sendJson(res, 200, {
              allowed: false,
              nextAd,
              waitSeconds: Math.max(1, Math.ceil((nextAd - now) / 1000)),
            })
            return true
          }
          for (const [k, v] of pendingAds) {
            if (v.expiresAt <= now) pendingAds.delete(k)
          }
          const adSessionId = crypto.randomBytes(16).toString('hex')
          pendingAds.set(adSessionId, {
            hunt,
            accountId,
            env,
            expiresAt: now + AD_SESSION_TTL_MS,
          })
          sendJson(res, 200, {
            allowed: true,
            adSessionId,
            nextAd,
          })
        } finally {
          client.release()
        }
        return true
      }

      // POST /ads/claim — grant ad coins on server and start cooldown
      if (req.method === 'POST' && pathname === '/ads/claim') {
        if (!checkRate('ads_claim', ip, 20, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const rawText = await readBody(req, 2048).catch(() => '')
        const body = rawText ? JSON.parse(rawText) : {}
        const adSessionId = typeof body.adSessionId === 'string' ? body.adSessionId.trim() : ''
        const pending = pendingAds.get(adSessionId)
        if (!pending || pending.expiresAt <= Date.now()) {
          pendingAds.delete(adSessionId)
          sendJson(res, 400, { error: 'invalid_ad_session' })
          return true
        }
        const result = await withTx(async (client) => {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) return { status: 401, data: { error: 'unauthorized' } }
          if (pending.accountId !== accountId || pending.env !== env) {
            return { status: 403, data: { error: 'forbidden' } }
          }
          pendingAds.delete(adSessionId)
          const curRes = await client.query(
            'SELECT * FROM account_saves WHERE account_id = $1 AND env = $2 FOR UPDATE',
            [accountId, env],
          )
          const now = Date.now()
          const curNextAd = Number(curRes.rows[0]?.next_ad) || 0
          if (now < curNextAd) {
            return {
              status: 200,
              data: { ok: false, reason: 'cooldown', nextAd: curNextAd },
            }
          }
          const nextAd = now + AD_COOLDOWN_MS
          const hunt = readHunt(curRes.rows[0]?.hunt)
          if (pending.hunt) {
            if (!Number.isSafeInteger(hunt.tokens + adTokens))
              return { status: 400, data: { error: 'balance_limit' } }
            hunt.tokens += adTokens
          }
          const coins = pending.hunt ? 0 : AD_REWARD_COINS
          const result = await client.query(
            `INSERT INTO account_saves (account_id, env, balance, next_ad, hunt)
             VALUES ($1, $2, 10 + $3, $4, $5::jsonb)
             ON CONFLICT (account_id, env) DO UPDATE
                SET balance = account_saves.balance + $3,
                    next_ad = $4,
                    hunt = EXCLUDED.hunt,
                    version = account_saves.version + 1,
                    updated_at = now()
              RETURNING *`,
            [accountId, env, coins, nextAd, JSON.stringify(hunt)],
          )
          const savedRow = result.rows[0]
          const save = rowToSave(savedRow)
          return {
            status: 200,
            data: { ok: true, balance: save.balance, nextAd: save.nextAd, save },
          }
        })
        sendJson(res, result.status, result.data)
        return true
      }

      // POST /hunt/exchange — atomic server-side exchange of Meow Coins for Prop Hunt tokens
      if (req.method === 'POST' && pathname === '/hunt/exchange') {
        if (!checkRate('hunt_exchange', ip, 30, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const rawText = await readBody(req, 2048).catch(() => '')
        const body = rawText ? JSON.parse(rawText) : {}
        const pack = body.packId
          ? tokenPacks.find((item) => item.id === body.packId)
          : exchange
        if (!pack) {
          sendJson(res, 400, { error: 'invalid_pack' })
          return true
        }
        const result = await withTx(async (client) => {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) return { status: 401, data: { error: 'unauthorized' } }
          const curRes = await client.query(
            'SELECT * FROM account_saves WHERE account_id = $1 AND env = $2 FOR UPDATE',
            [accountId, env],
          )
          const cur = curRes.rows[0]
          const balance = cur ? Number(cur.balance) || 0 : 10
          const hunt = readHunt(cur?.hunt)
          if (balance < pack.cost) {
            return { status: 400, data: { error: 'insufficient_funds' } }
          }
          if (!Number.isSafeInteger(hunt.tokens + pack.tokens)) {
            return { status: 400, data: { error: 'balance_limit' } }
          }
          const nextBalance = balance - pack.cost
          hunt.tokens += pack.tokens
          const up = cur
            ? await client.query(
                `UPDATE account_saves
                    SET balance = $3,
                        hunt = $4::jsonb,
                        version = version + 1,
                        updated_at = now()
                  WHERE account_id = $1 AND env = $2
                  RETURNING *`,
                [accountId, env, nextBalance, JSON.stringify(hunt)],
              )
            : await client.query(
                `INSERT INTO account_saves (account_id, env, balance, hunt)
                 VALUES ($1, $2, $3, $4::jsonb)
                 RETURNING *`,
                [accountId, env, nextBalance, JSON.stringify(hunt)],
              )
          const save = rowToSave(up.rows[0])
          return { status: 200, data: { ok: true, save } }
        })
        sendJson(res, result.status, result.data)
        return true
      }

      // POST /hunt/bat — atomic server-side bat purchase or selection
      if (req.method === 'POST' && pathname === '/hunt/bat') {
        if (!checkRate('hunt_bat', ip, 60, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const rawText = await readBody(req, 2048).catch(() => '')
        const body = rawText ? JSON.parse(rawText) : {}
        const bat = bats.find((item) => item.id === body.id)
        if (!bat) {
          sendJson(res, 400, { error: 'invalid_bat' })
          return true
        }
        const result = await withTx(async (client) => {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) return { status: 401, data: { error: 'unauthorized' } }
          const curRes = await client.query(
            'SELECT * FROM account_saves WHERE account_id = $1 AND env = $2 FOR UPDATE',
            [accountId, env],
          )
          const cur = curRes.rows[0]
          const hunt = readHunt(cur?.hunt)
          const owned = hunt.owned.includes(bat.id)
          if (!owned && hunt.tokens < bat.price) {
            return { status: 400, data: { error: 'insufficient_tokens' } }
          }
          const nextHunt = readHunt({
            tokens: hunt.tokens - (owned ? 0 : bat.price),
            owned: owned ? hunt.owned : [...hunt.owned, bat.id],
            bat: bat.id,
          })
          const up = cur
            ? await client.query(
                `UPDATE account_saves
                    SET hunt = $3::jsonb,
                        version = version + 1,
                        updated_at = now()
                  WHERE account_id = $1 AND env = $2
                  RETURNING *`,
                [accountId, env, JSON.stringify(nextHunt)],
              )
            : await client.query(
                `INSERT INTO account_saves (account_id, env, hunt)
                 VALUES ($1, $2, $3::jsonb)
                 RETURNING *`,
                [accountId, env, JSON.stringify(nextHunt)],
              )
          const save = rowToSave(up.rows[0])
          return { status: 200, data: { ok: true, save } }
        })
        sendJson(res, result.status, result.data)
        return true
      }

      // POST /hunt/win — server-side round win reward
      if (req.method === 'POST' && pathname === '/hunt/win') {
        if (!checkRate('hunt_win', ip, 40, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const result = await withTx(async (client) => {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) return { status: 401, data: { error: 'unauthorized' } }
          const winKey = `${env}:${accountId}`
          const now = Date.now()
          if (now - (lastHuntWin.get(winKey) || 0) < HUNT_WIN_COOLDOWN_MS) {
            return { status: 429, data: { error: 'cooldown' } }
          }
          const curRes = await client.query(
            'SELECT * FROM account_saves WHERE account_id = $1 AND env = $2 FOR UPDATE',
            [accountId, env],
          )
          const cur = curRes.rows[0]
          const hunt = readHunt(cur?.hunt)
          if (!Number.isSafeInteger(hunt.tokens + winTokens)) {
            return { status: 400, data: { error: 'balance_limit' } }
          }
          hunt.tokens += winTokens
          lastHuntWin.set(winKey, now)
          const up = cur
            ? await client.query(
                `UPDATE account_saves
                    SET hunt = $3::jsonb,
                        version = version + 1,
                        updated_at = now()
                  WHERE account_id = $1 AND env = $2
                  RETURNING *`,
                [accountId, env, JSON.stringify(hunt)],
              )
            : await client.query(
                `INSERT INTO account_saves (account_id, env, hunt)
                 VALUES ($1, $2, $3::jsonb)
                 RETURNING *`,
                [accountId, env, JSON.stringify(hunt)],
              )
          const save = rowToSave(up.rows[0])
          return { status: 200, data: { ok: true, save } }
        })
        sendJson(res, result.status, result.data)
        return true
      }

      // POST /auth/google — verify Google ID token or OAuth access token and sign in / upgrade guest
      if (req.method === 'POST' && pathname === '/auth/google') {
        if (!checkRate('auth', ip, 25, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const rawText = await readBody(req, 16384)
        const body = rawText ? JSON.parse(rawText) : {}
        const identity = body.accessToken
          ? await verifyGoogleAccessToken(body.accessToken)
          : await verifyGoogleIdToken(body.credential)
        const bearer = getBearer(req)
        const result = await withTx(async (client) => {
          const existingId = await client.query(
            'SELECT account_id FROM account_identities WHERE provider = $1 AND provider_user_id = $2',
            [identity.provider, identity.providerUserId],
          )
          let accountId = existingId.rows[0]?.account_id || null
          let upgraded = false
          if (accountId) {
            await client.query(
              'UPDATE account_identities SET email = $3, display_name = $4, avatar_url = $5 WHERE provider = $1 AND provider_user_id = $2',
              [
                identity.provider,
                identity.providerUserId,
                identity.email,
                identity.displayName,
                identity.avatarUrl,
              ],
            )
          } else {
            // Upgrade current session account if it doesn't already have a Google link
            const currentAccId = await resolveSession(client, bearer)
            if (currentAccId) {
              const hasGoogle = await client.query(
                'SELECT 1 FROM account_identities WHERE account_id = $1 AND provider = $2',
                [currentAccId, 'google'],
              )
              if (!hasGoogle.rows.length) {
                accountId = currentAccId
                upgraded = true
              }
            }
            if (!accountId) {
              const acc = await client.query('INSERT INTO accounts DEFAULT VALUES RETURNING id')
              accountId = acc.rows[0].id
            }
            await client.query(
              `INSERT INTO account_identities
                 (provider, provider_user_id, account_id, email, display_name, avatar_url)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [
                identity.provider,
                identity.providerUserId,
                accountId,
                identity.email,
                identity.displayName,
                identity.avatarUrl,
              ],
            )
          }
          const token = await createSession(client, accountId, env)
          const payload = await getAccountPayload(
            client,
            accountId,
            env,
            upgraded ? null : body.save || null,
          )
          return { token, upgraded, ...payload }
        })
        sendJson(res, 200, result)
        return true
      }

      // POST /auth/crazygames — verify CrazyGames SDK v3 JWT and sign in / link guest
      if (req.method === 'POST' && pathname === '/auth/crazygames') {
        if (!checkRate('auth', ip, 30, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const rawText = await readBody(req, 16384)
        const body = rawText ? JSON.parse(rawText) : {}
        const identity = await verifyCrazyGamesToken(body.token)
        const bearer = getBearer(req)
        const result = await withTx(async (client) => {
          const existingId = await client.query(
            'SELECT account_id FROM account_identities WHERE provider = $1 AND provider_user_id = $2',
            [identity.provider, identity.providerUserId],
          )
          let accountId = existingId.rows[0]?.account_id || null
          let linked = false
          if (accountId) {
            await client.query(
              'UPDATE account_identities SET display_name = $3, avatar_url = $4 WHERE provider = $1 AND provider_user_id = $2',
              [
                identity.provider,
                identity.providerUserId,
                identity.displayName,
                identity.avatarUrl,
              ],
            )
          } else {
            const currentAccId =
              body.linkCurrent !== false ? await resolveSession(client, bearer) : null
            if (currentAccId) {
              const hasCg = await client.query(
                'SELECT 1 FROM account_identities WHERE account_id = $1 AND provider = $2',
                [currentAccId, 'crazygames'],
              )
              if (!hasCg.rows.length) {
                accountId = currentAccId
                linked = true
              }
            }
            if (!accountId) {
              const acc = await client.query('INSERT INTO accounts DEFAULT VALUES RETURNING id')
              accountId = acc.rows[0].id
            }
            await client.query(
              `INSERT INTO account_identities
                 (provider, provider_user_id, account_id, email, display_name, avatar_url)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [
                identity.provider,
                identity.providerUserId,
                accountId,
                null,
                identity.displayName,
                identity.avatarUrl,
              ],
            )
          }
          const token = await createSession(client, accountId, env)
          const initialSave =
            !linked && body.save
              ? { ...body.save, nickname: body.save.nickname || identity.displayName || randomNickname() }
              : !linked && identity.displayName
                ? { nickname: identity.displayName }
                : null
          const payload = await getAccountPayload(client, accountId, env, initialSave)
          return { token, linked, ...payload }
        })
        sendJson(res, 200, result)
        return true
      }

      // POST /auth/logout — revoke current session
      if (req.method === 'POST' && pathname === '/auth/logout') {
        const bearer = getBearer(req)
        if (bearer) {
          await getPool().query(`WITH revoked AS (DELETE FROM account_sessions WHERE token_hash = $1 RETURNING account_id)
             UPDATE accounts SET orphaned_at = NULL WHERE id IN (SELECT account_id FROM revoked)`, [
            sha256(bearer),
          ])
        }
        sendJson(res, 200, { ok: true })
        return true
      }

      // POST /auth/transfer/create — generate 10-minute one-time sync code (XXXX-XXXX)
      if (req.method === 'POST' && pathname === '/auth/transfer/create') {
        if (!checkRate('transfer_create', ip, 10, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const bearer = getBearer(req)
        if (!bearer) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        const result = await withTx(async (client) => {
          const accountId = await resolveSession(client, bearer)
          if (!accountId) return null
          await client.query(
            'DELETE FROM transfer_codes WHERE account_id = $1 AND used_at IS NULL',
            [accountId],
          )
          await client.query('DELETE FROM transfer_codes WHERE expires_at < now()')
          const code = generateTransferCode()
          const expiresAt = new Date(Date.now() + TRANSFER_TTL_MS)
          await client.query(
            `INSERT INTO transfer_codes (code, account_id, source_env, expires_at)
             VALUES ($1, $2, $3, $4)`,
            [code, accountId, env, expiresAt.toISOString()],
          )
          return {
            code: formatTransferCode(code),
            expiresAt: expiresAt.toISOString(),
            ttlSeconds: Math.round(TRANSFER_TTL_MS / 1000),
          }
        })
        if (!result) {
          sendJson(res, 401, { error: 'unauthorized' })
          return true
        }
        sendJson(res, 200, result)
        return true
      }

      // POST /auth/transfer/redeem — redeem one-time sync code (switch & link providers if possible)
      if (req.method === 'POST' && pathname === '/auth/transfer/redeem') {
        if (!checkRate('transfer_redeem', ip, 12, 600_000)) {
          sendJson(res, 429, { error: 'slow' })
          return true
        }
        const rawText = await readBody(req, 2048)
        const body = rawText ? JSON.parse(rawText) : {}
        const code = normalizeTransferCode(body.code)
        if (code.length !== 8) {
          sendJson(res, 400, { error: 'invalid_code' })
          return true
        }
        const bearer = getBearer(req)
        const result = await withTx(async (client) => {
          const resCode = await client.query(
            `SELECT code, account_id, source_env, expires_at, used_at
               FROM transfer_codes
              WHERE code = $1
              FOR UPDATE`,
            [code],
          )
          const row = resCode.rows[0]
          if (
            !row ||
            row.used_at ||
            new Date(row.expires_at).getTime() <= Date.now() ||
            row.source_env !== env
          ) {
            return { error: 'invalid_code' }
          }
          const targetAccountId = row.account_id
          const currentAccountId = await resolveSession(client, bearer)
          let linkedProviders = 0

          if (currentAccountId && currentAccountId !== targetAccountId) {
            // If current session has a provider (e.g. Google or CrazyGames) not yet bound
            // on the target account, move that identity over so both platforms share one account.
            const curIds = await client.query(
              'SELECT provider, provider_user_id FROM account_identities WHERE account_id = $1',
              [currentAccountId],
            )
            for (const idRow of curIds.rows) {
              const conflict = await client.query(
                'SELECT 1 FROM account_identities WHERE account_id = $1 AND provider = $2',
                [targetAccountId, idRow.provider],
              )
              if (!conflict.rows.length) {
                await client.query(
                  'UPDATE account_identities SET account_id = $1 WHERE provider = $2 AND provider_user_id = $3',
                  [targetAccountId, idRow.provider, idRow.provider_user_id],
                )
                linkedProviders++
              }
            }
          }

          await client.query(
            'UPDATE transfer_codes SET used_at = now() WHERE code = $1',
            [code],
          )
          const token = await createSession(client, targetAccountId, env)
          const payload = await getAccountPayload(client, targetAccountId, env)
          return { token, linked: linkedProviders > 0, ...payload }
        })
        if (result.error) {
          sendJson(res, 400, result)
          return true
        }
        sendJson(res, 200, result)
        return true
      }

      sendJson(res, 404, { error: 'not_found' })
      return true
    } catch (err) {
      const known = new Set([
        'google_not_configured',
        'crazygames_not_configured',
        'invalid_token',
        'unsupported_alg',
        'invalid_signature',
        'token_expired',
        'unknown_key',
        'invalid_issuer',
        'invalid_audience',
        'invalid_subject',
        'invalid_game_id',
        'invalid_user',
      ])
      if (known.has(err.message)) {
        const status = err.message.endsWith('_not_configured') ? 503 : 401
        sendJson(res, status, { error: err.message })
        return true
      }
      console.error('[Auth] Error:', err.message)
      sendJson(res, 500, { error: 'server_error' })
      return true
    }
  }
}
