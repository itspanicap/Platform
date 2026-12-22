import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const { Pool } = pg
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export function loadEnvFile(customPath) {
  const candidates = [
    customPath,
    process.env.BOPIKO_ENV_FILE,
    process.env.BOPIKO_ROOT && path.join(process.env.BOPIKO_ROOT, '.env'),
    '/opt/bopiko-server/.env',
    path.resolve(__dirname, '.env'),
  ].filter(Boolean)

  for (const file of candidates) {
    if (!fs.existsSync(file)) continue
    try {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith('#')) continue
        const eq = trimmed.indexOf('=')
        if (eq <= 0) continue
        const key = trimmed.slice(0, eq).trim()
        const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
        if (!(key in process.env) || process.env[key] === '') {
          process.env[key] = val
        }
      }
      return file
    } catch {
      // Ignore unreadable env files.
    }
  }
  return null
}

loadEnvFile()

let pool = null
let initPromise = null

const SCHEMA_SQL = `
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS account_identities (
  provider TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, provider_user_id),
  UNIQUE (account_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_account_identities_account
  ON account_identities (account_id);

CREATE TABLE IF NOT EXISTS account_sessions (
  token_hash TEXT PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  env TEXT NOT NULL DEFAULT 'prod',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_account_sessions_account
  ON account_sessions (account_id);

CREATE TABLE IF NOT EXISTS account_saves (
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  env TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT 'Player_01',
  verified BOOLEAN NOT NULL DEFAULT false,
  balance INTEGER NOT NULL DEFAULT 10,
  next_ad BIGINT NOT NULL DEFAULT 0,
  outfit JSONB NOT NULL DEFAULT '{}'::jsonb,
  owned JSONB NOT NULL DEFAULT '[]'::jsonb,
  favorites JSONB NOT NULL DEFAULT '[]'::jsonb,
  language TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, env)
);

ALTER TABLE accounts ADD COLUMN IF NOT EXISTS orphaned_at TIMESTAMPTZ;
ALTER TABLE account_saves ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;
ALTER TABLE account_saves ADD COLUMN IF NOT EXISTS hunt JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE account_saves ADD COLUMN IF NOT EXISTS played_ms BIGINT NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS transfer_codes (
  code TEXT PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  source_env TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transfer_codes_account
  ON transfer_codes (account_id);

CREATE TABLE IF NOT EXISTS friendships (
  requester_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  addressee_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (requester_id, addressee_id),
  CHECK (requester_id <> addressee_id)
);

CREATE INDEX IF NOT EXISTS idx_friendships_addressee
  ON friendships (addressee_id, status);

CREATE TABLE IF NOT EXISTS account_avatars (
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  env TEXT NOT NULL DEFAULT 'prod',
  data BYTEA NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, env)
);
`

export function isDbConfigured() {
  return Boolean(process.env.DATABASE_URL)
}

export function getPool() {
  if (pool) return pool
  const url = process.env.DATABASE_URL
  if (!url) return null
  pool = new Pool({
    connectionString: url,
    max: parseInt(process.env.PG_POOL_MAX || '5', 10),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  })
  pool.on('error', (err) => {
    console.error('[DB] Idle client error:', err.message)
  })
  return pool
}

export async function ensureDb() {
  const p = getPool()
  if (!p) return false
  if (!initPromise) {
    initPromise = p
      .query(SCHEMA_SQL)
      .then(() =>
        p
          .query(
            `DO $$
             BEGIN
               IF NOT EXISTS (
                 SELECT 1 FROM information_schema.columns
                 WHERE table_name = 'account_avatars' AND column_name = 'env'
               ) THEN
                 ALTER TABLE account_avatars ADD COLUMN env TEXT NOT NULL DEFAULT 'prod';
               END IF;
               IF EXISTS (
                 SELECT 1 FROM pg_constraint
                 WHERE conrelid = 'account_avatars'::regclass
                   AND contype = 'p'
                   AND array_length(conkey, 1) = 1
               ) THEN
                 ALTER TABLE account_avatars DROP CONSTRAINT account_avatars_pkey;
                 ALTER TABLE account_avatars ADD PRIMARY KEY (account_id, env);
               END IF;
             END $$;`,
          )
          .catch(() => {}),
      )
      .then(() => true)
      .catch((err) => {
        console.error('[DB] Schema init failed:', err.message)
        initPromise = null
        return false
      })
  }
  return initPromise
}

export async function withTx(fn) {
  const p = getPool()
  if (!p) throw new Error('db_unavailable')
  await ensureDb()
  const client = await p.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    try {
      await client.query('ROLLBACK')
    } catch {
      // Ignore rollback errors.
    }
    throw err
  } finally {
    client.release()
  }
}

export async function closeDb() {
  if (pool) {
    const p = pool
    pool = null
    initPromise = null
    await p.end().catch(() => {})
  }
}

// Accounts span both environments. A session, linked login or usable transfer
// code anywhere keeps the account alive. Friendships cascade on final deletion.
const unreachable = `
  NOT EXISTS (SELECT 1 FROM account_sessions s WHERE s.account_id = a.id)
  AND NOT EXISTS (SELECT 1 FROM account_identities i WHERE i.account_id = a.id)
  AND NOT EXISTS (SELECT 1 FROM transfer_codes t WHERE t.account_id = a.id
                  AND t.used_at IS NULL AND t.expires_at > now())`

export async function sweepAccounts(pool) {
  await pool.query(`UPDATE accounts a SET orphaned_at = NULL
    WHERE orphaned_at IS NOT NULL AND NOT (${unreachable})`)
  await pool.query(`UPDATE accounts a SET orphaned_at = now()
    WHERE orphaned_at IS NULL AND ${unreachable}`)
  await pool.query(`DELETE FROM accounts a
    WHERE orphaned_at <= now() - interval '72 hours' AND ${unreachable}`)
}
