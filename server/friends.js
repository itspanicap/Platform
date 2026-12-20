import { ensureDb, getPool } from './db.js'
import { resolveSessionToken } from './auth.js'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(payload))
}

function readBinaryBody(req, limit = 65536) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('too_large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function isWebp(buf) {
  return (
    Buffer.isBuffer(buf) &&
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  )
}

async function authAccount(req) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  if (!token) return null
  return resolveSessionToken(token)
}

// Older saves only have session timestamps. Never mix activity across environments.
const lastSeen = `COALESCE(s.last_seen_at, (
  SELECT max(last_seen_at) FROM account_sessions
  WHERE account_id = s.account_id AND env = s.env
))`

export function createFriendsHandler({
  env = 'prod',
  readBody,
  getPresence,
  roomMembers,
  touchPresence,
  notifyAccount,
}) {
  return async function handleFriends(req, res, pathname, url) {
    // Public avatar image endpoint
    if (req.method === 'GET' && pathname.startsWith('/account/avatar/')) {
      const id = pathname.slice('/account/avatar/'.length).trim()
      if (!UUID_RE.test(id)) {
        res.writeHead(404)
        res.end()
        return true
      }
      if (!(await ensureDb())) {
        res.writeHead(503)
        res.end()
        return true
      }
      const { rows } = await getPool().query(
        'SELECT data FROM account_avatars WHERE account_id = $1 AND env = $2',
        [id, env],
      )
      if (!rows.length) {
        res.writeHead(404)
        res.end()
        return true
      }
      res.writeHead(200, {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=300',
      })
      res.end(rows[0].data)
      return true
    }

    if (
      pathname !== '/account/avatar' &&
      !pathname.startsWith('/friends/')
    ) {
      return false
    }

    if (!(await ensureDb())) {
      sendJson(res, 503, { error: 'db_unavailable' })
      return true
    }

    const me = await authAccount(req)
    if (!me) {
      sendJson(res, 401, { error: 'unauthorized' })
      return true
    }
    touchPresence?.(me)

    const pool = getPool()

    if (req.method === 'POST' && pathname === '/account/avatar') {
      try {
        const buf = await readBinaryBody(req, 65536)
        if (!isWebp(buf)) {
          sendJson(res, 400, { error: 'invalid_webp' })
          return true
        }
        const { rows } = await pool.query(
          `INSERT INTO account_avatars (account_id, env, data, updated_at)
           VALUES ($1, $2, $3, now())
           ON CONFLICT (account_id, env) DO UPDATE
           SET data = EXCLUDED.data, updated_at = now()
           RETURNING EXTRACT(EPOCH FROM updated_at)::bigint AS ts`,
          [me, env, buf],
        )
        sendJson(res, 200, { ok: true, avatarAt: Number(rows[0].ts) })
      } catch (err) {
        sendJson(res, err?.message === 'too_large' ? 413 : 400, {
          error: 'avatar_failed',
        })
      }
      return true
    }

    if (req.method === 'GET' && pathname === '/friends/room') {
      const ids = roomMembers(me)
      const { rows } = await pool.query(
        `SELECT s.account_id AS id, s.nickname, s.verified,
                extract(epoch FROM av.updated_at)::int AS "avatarAt"
         FROM account_saves s LEFT JOIN account_avatars av USING (account_id, env)
         WHERE s.env = $1 AND s.account_id = ANY($2::uuid[]) ORDER BY s.nickname`,
        [env, ids],
      )
      sendJson(res, 200, { players: rows })
      return true
    }

    if (req.method === 'GET' && pathname === '/friends/profile') {
      const id = url.searchParams.get('id') || ''
      if (!UUID_RE.test(id)) {
        sendJson(res, 400, { error: 'invalid_target' })
        return true
      }
      const { rows } = await pool.query(
        `SELECT a.id, a.created_at AS joined, s.nickname, s.verified,
                s.outfit, s.played_ms, ${lastSeen} AS "lastSeen",
                extract(epoch FROM av.updated_at)::int AS "avatarAt",
                (SELECT count(*)::int FROM friendships
                 WHERE status = 'accepted' AND (requester_id = a.id OR addressee_id = a.id)) AS friends,
                CASE WHEN f.status = 'accepted' THEN 'friend'
                     WHEN f.requester_id = $3 THEN 'pending_out'
                     WHEN f.addressee_id = $3 THEN 'pending_in' ELSE 'none' END AS relation
         FROM accounts a JOIN account_saves s ON s.account_id = a.id AND s.env = $2
         LEFT JOIN account_avatars av ON av.account_id = a.id AND av.env = $2
         LEFT JOIN friendships f ON (f.requester_id = $3 AND f.addressee_id = a.id)
                                OR (f.addressee_id = $3 AND f.requester_id = a.id)
         WHERE a.id = $1`, [id, env, me],
      )
      if (!rows.length) sendJson(res, 404, { error: 'not_found' })
      else {
        const { played_ms, ...profile } = rows[0]
        const presence = getPresence(id)
        sendJson(res, 200, { ...profile, online: !!presence,
          playedMs: Number(played_ms) + (presence?.elapsed || 0) })
      }
      return true
    }

    if (req.method === 'GET' && pathname === '/friends/list') {
      await pool.query(
        `UPDATE account_saves SET last_seen_at = now() WHERE account_id = $1 AND env = $2
         AND (last_seen_at IS NULL OR last_seen_at < now() - interval '30 seconds')`, [me, env],
      )
      const { rows } = await pool.query(
        `SELECT
           ${lastSeen} AS last_seen_at,
           f.requester_id,
           f.addressee_id,
           f.status,
           CASE WHEN f.requester_id = $1 THEN f.addressee_id ELSE f.requester_id END AS other_id,
           COALESCE(s.nickname, 'Player_01') AS nickname,
           COALESCE(s.verified, false) AS verified,
           COALESCE(EXTRACT(EPOCH FROM av.updated_at)::bigint, 0) AS avatar_at
         FROM friendships f
         LEFT JOIN account_saves s
           ON s.account_id = (CASE WHEN f.requester_id = $1 THEN f.addressee_id ELSE f.requester_id END)
          AND s.env = $2
         LEFT JOIN account_avatars av
           ON av.account_id = (CASE WHEN f.requester_id = $1 THEN f.addressee_id ELSE f.requester_id END)
          AND av.env = $2
         WHERE f.requester_id = $1 OR f.addressee_id = $1
         ORDER BY f.updated_at DESC`,
        [me, env],
      )

      const friends = []
      const incoming = []
      const outgoing = []

      for (const r of rows) {
        const base = {
          id: r.other_id,
          nickname: r.nickname,
          verified: Boolean(r.verified),
          avatarAt: Number(r.avatar_at) || 0,
        }
        if (r.status === 'accepted') {
          const pres = getPresence?.(r.other_id) || null
          friends.push({
            ...base,
            lastSeen: r.last_seen_at,
            online: Boolean(pres),
            game: pres?.game || '',
            room: pres?.room || '',
            canJoin: Boolean(pres?.canJoin),
          })
        } else if (r.addressee_id === me) {
          incoming.push(base)
        } else {
          outgoing.push(base)
        }
      }

      sendJson(res, 200, { friends, incoming, outgoing })
      return true
    }

    if (req.method === 'GET' && pathname === '/friends/search') {
      const q = String(url?.searchParams.get('q') || '').trim()
      if (!q) {
        sendJson(res, 200, { results: [] })
        return true
      }
      const escaped = q.replace(/[%_\\]/g, '\\$&')
      const { rows } = await pool.query(
        `SELECT
           s.account_id AS id,
           s.nickname,
           s.verified,
           COALESCE(EXTRACT(EPOCH FROM av.updated_at)::bigint, 0) AS avatar_at,
           f.requester_id,
           f.addressee_id,
           f.status
         FROM account_saves s
         LEFT JOIN account_avatars av ON av.account_id = s.account_id AND av.env = $2
         LEFT JOIN friendships f
           ON (f.requester_id = $1 AND f.addressee_id = s.account_id)
           OR (f.addressee_id = $1 AND f.requester_id = s.account_id)
         WHERE s.env = $2
           AND s.account_id <> $1
           AND s.nickname <> 'Player_01'
           AND s.nickname ILIKE $3 ESCAPE '\\'
         ORDER BY s.updated_at DESC
         LIMIT 20`,
        [me, env, `%${escaped}%`],
      )
      const results = rows.map((r) => {
        let relation = 'none'
        if (r.status === 'accepted') relation = 'friend'
        else if (r.status === 'pending') {
          relation = r.requester_id === me ? 'pending_out' : 'pending_in'
        }
        return {
          id: r.id,
          nickname: r.nickname,
          verified: Boolean(r.verified),
          avatarAt: Number(r.avatar_at) || 0,
          relation,
        }
      })
      sendJson(res, 200, { results })
      return true
    }

    if (req.method === 'POST' && pathname === '/friends/request') {
      const body = JSON.parse((await readBody(req, 1024)) || '{}')
      const targetId = String(body.targetId || '').trim()
      if (!UUID_RE.test(targetId) || targetId === me) {
        sendJson(res, 400, { error: 'invalid_target' })
        return true
      }
      // If target already sent us a pending request, accept it
      const existing = await pool.query(
        `SELECT requester_id, status FROM friendships
         WHERE (requester_id = $1 AND addressee_id = $2)
            OR (requester_id = $2 AND addressee_id = $1)`,
        [me, targetId],
      )
      if (existing.rows.length) {
        const row = existing.rows[0]
        if (row.status === 'pending' && row.requester_id === targetId) {
          await pool.query(
            `UPDATE friendships SET status = 'accepted', updated_at = now()
             WHERE requester_id = $1 AND addressee_id = $2`,
            [targetId, me],
          )
          notifyAccount?.(targetId, { type: 'friends_update' })
          sendJson(res, 200, { ok: true, relation: 'friend' })
          return true
        }
        sendJson(res, 200, {
          ok: true,
          relation: row.status === 'accepted' ? 'friend' : 'pending_out',
        })
        return true
      }

      await pool.query(
        `INSERT INTO friendships (requester_id, addressee_id, status)
         VALUES ($1, $2, 'pending')
         ON CONFLICT DO NOTHING`,
        [me, targetId],
      )
      notifyAccount?.(targetId, { type: 'friends_update' })
      sendJson(res, 200, { ok: true, relation: 'pending_out' })
      return true
    }

    if (req.method === 'POST' && pathname === '/friends/respond') {
      const body = JSON.parse((await readBody(req, 1024)) || '{}')
      const requesterId = String(body.requesterId || '').trim()
      const action = body.action === 'accept' ? 'accept' : 'decline'
      if (!UUID_RE.test(requesterId)) {
        sendJson(res, 400, { error: 'invalid_target' })
        return true
      }
      if (action === 'accept') {
        await pool.query(
          `UPDATE friendships SET status = 'accepted', updated_at = now()
           WHERE requester_id = $1 AND addressee_id = $2 AND status = 'pending'`,
          [requesterId, me],
        )
      } else {
        await pool.query(
          `DELETE FROM friendships
           WHERE requester_id = $1 AND addressee_id = $2 AND status = 'pending'`,
          [requesterId, me],
        )
      }
      notifyAccount?.(requesterId, { type: 'friends_update' })
      sendJson(res, 200, { ok: true })
      return true
    }

    if (req.method === 'POST' && pathname === '/friends/remove') {
      const body = JSON.parse((await readBody(req, 1024)) || '{}')
      const targetId = String(body.targetId || '').trim()
      if (!UUID_RE.test(targetId)) {
        sendJson(res, 400, { error: 'invalid_target' })
        return true
      }
      await pool.query(
        `DELETE FROM friendships
         WHERE (requester_id = $1 AND addressee_id = $2)
            OR (requester_id = $2 AND addressee_id = $1)`,
        [me, targetId],
      )
      notifyAccount?.(targetId, { type: 'friends_update' })
      sendJson(res, 200, { ok: true })
      return true
    }

    return false
  }
}
