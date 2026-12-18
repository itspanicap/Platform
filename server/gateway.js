import http from 'node:http'
import net from 'node:net'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = parseInt(process.env.PORT || '3100', 10)
const HOST = process.env.HOST || '127.0.0.1'
const ROOT = path.resolve(process.env.BOPIKO_ROOT || __dirname)
const RELEASES_DIR = path.join(ROOT, 'releases')
const STATE_FILE = path.join(ROOT, 'state.json')
const DRAIN_IDLE_MS = 60 * 1000
const BASE_WORKER_PORT = 4300
let portCounter = 0

const ENVS = ['test', 'prod']
const envState = {
  test: { activeBuild: null, workers: new Map() },
  prod: { activeBuild: null, workers: new Map() },
}

function sanitizeTag(raw) {
  if (!raw || typeof raw !== 'string') return ''
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .slice(0, 48)
}

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const data = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
      for (const env of ENVS) {
        const tag = sanitizeTag(data?.[env])
        if (tag && workerEntryExists(env, tag)) {
          envState[env].activeBuild = tag
        }
      }
    }
  } catch (err) {
    console.error('[Gateway] Failed to load state.json:', err.message)
  }
  // Auto-discover latest release folder on disk if activeBuild is unset
  for (const env of ENVS) {
    if (!envState[env].activeBuild) {
      const dir = path.join(RELEASES_DIR, env)
      if (fs.existsSync(dir)) {
        const builds = fs
          .readdirSync(dir, { withFileTypes: true })
          .filter((d) => d.isDirectory() && workerEntryExists(env, d.name))
          .map((d) => ({
            name: d.name,
            mtime: fs.statSync(path.join(dir, d.name, 'worker.js')).mtimeMs,
          }))
          .sort((a, b) => b.mtime - a.mtime)
        if (builds.length) envState[env].activeBuild = builds[0].name
      }
    }
  }
}

function saveState() {
  try {
    fs.mkdirSync(ROOT, { recursive: true })
    fs.writeFileSync(
      STATE_FILE,
      JSON.stringify(
        {
          test: envState.test.activeBuild,
          prod: envState.prod.activeBuild,
          updatedAt: new Date().toISOString(),
        },
        null,
        2,
      ),
    )
  } catch (err) {
    console.error('[Gateway] Failed to save state.json:', err.message)
  }
}

function workerEntryExists(env, build) {
  return fs.existsSync(path.join(RELEASES_DIR, env, build, 'worker.js'))
}

function allocPort() {
  const used = new Set()
  for (const env of ENVS) {
    for (const w of envState[env].workers.values()) used.add(w.port)
  }
  for (let i = 0; i < 200; i++) {
    const candidate = BASE_WORKER_PORT + ((portCounter++ + i) % 200)
    if (!used.has(candidate)) return candidate
  }
  return BASE_WORKER_PORT + (portCounter++ % 200)
}

function waitForHealth(port, timeoutMs = 6000) {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(`http://127.0.0.1:${port}/health`, (res) => {
        res.resume()
        if (res.statusCode === 200) resolve()
        else retry()
      })
      req.on('error', retry)
      req.setTimeout(500, () => {
        req.destroy()
        retry()
      })
    }
    const retry = () => {
      if (Date.now() - started >= timeoutMs) {
        reject(new Error(`Worker on port ${port} did not become healthy`))
      } else {
        setTimeout(attempt, 50)
      }
    }
    attempt()
  })
}

async function ensureWorker(env, build) {
  const state = envState[env]
  if (!build || !workerEntryExists(env, build)) {
    throw new Error(`Release not found: ${env}/${build}`)
  }
  let worker = state.workers.get(build)
  if (!worker) {
    worker = {
      env,
      build,
      port: allocPort(),
      proc: null,
      ready: false,
      startingPromise: null,
      activeConnections: 0,
      lastActiveAt: Date.now(),
    }
    state.workers.set(build, worker)
  }
  worker.lastActiveAt = Date.now()
  if (worker.proc && worker.ready) return worker
  if (worker.startingPromise) {
    await worker.startingPromise
    return worker
  }

  worker.startingPromise = (async () => {
    const entry = path.join(RELEASES_DIR, env, build, 'worker.js')
    console.log(
      `[Gateway] Spawning worker ${env}/${build} on 127.0.0.1:${worker.port}`,
    )
    const child = spawn(process.execPath, [entry], {
      cwd: ROOT,
      env: {
        ...process.env,
        PORT: String(worker.port),
        HOST: '127.0.0.1',
        BOPIKO_ENV: env,
        BUILD_ID: build,
        CURRENT_BUILD: state.activeBuild || build,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    worker.proc = child
    child.stdout.on('data', (d) =>
      process.stdout.write(`[${env}/${build}] ${d.toString()}`),
    )
    child.stderr.on('data', (d) =>
      process.stderr.write(`[${env}/${build}] ${d.toString()}`),
    )
    child.on('exit', (code, sig) => {
      if (worker.proc === child) {
        worker.proc = null
        worker.ready = false
        worker.startingPromise = null
        console.log(
          `[Gateway] Worker ${env}/${build} exited (code=${code}, sig=${sig})`,
        )
      }
    })
    await waitForHealth(worker.port)
    worker.ready = true
    worker.startingPromise = null
  })()

  try {
    await worker.startingPromise
    return worker
  } catch (err) {
    worker.startingPromise = null
    stopWorker(worker)
    state.workers.delete(build)
    throw err
  }
}

function stopWorker(worker) {
  if (!worker) return
  worker.ready = false
  worker.startingPromise = null
  if (worker.proc) {
    const proc = worker.proc
    worker.proc = null
    try {
      proc.kill('SIGTERM')
    } catch {
      // Ignore already exited process.
    }
  }
}

function notifyWorkerUpdate(worker, newBuild) {
  return new Promise((resolve) => {
    if (!worker.ready || !worker.proc) return resolve(0)
    const payload = JSON.stringify({ build: newBuild })
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: worker.port,
        path: '/internal/notify-update',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
        timeout: 2000,
      },
      (res) => {
        let data = ''
        res.on('data', (c) => (data += c))
        res.on('end', () => {
          try {
            resolve(JSON.parse(data).notified || 0)
          } catch {
            resolve(0)
          }
        })
      },
    )
    req.on('error', () => resolve(0))
    req.write(payload)
    req.end()
  })
}

function fetchWorkerJson(worker, routePath) {
  return new Promise((resolve) => {
    if (!worker.ready || !worker.proc) return resolve(null)
    const req = http.get(
      `http://127.0.0.1:${worker.port}${routePath}`,
      { timeout: 1500 },
      (res) => {
        let data = ''
        res.on('data', (c) => (data += c))
        res.on('end', () => {
          try {
            resolve(JSON.parse(data))
          } catch {
            resolve(null)
          }
        })
      },
    )
    req.on('error', () => resolve(null))
  })
}

function pruneOldReleases(env) {
  const state = envState[env]
  const dir = path.join(RELEASES_DIR, env)
  if (!fs.existsSync(dir)) return
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({
      name: d.name,
      mtime: fs.statSync(path.join(dir, d.name)).mtimeMs,
    }))
    .sort((a, b) => b.mtime - a.mtime)
  const keep = new Set(entries.slice(0, 4).map((e) => e.name))
  if (state.activeBuild) keep.add(state.activeBuild)
  for (const build of state.workers.keys()) keep.add(build)
  for (const entry of entries) {
    if (!keep.has(entry.name)) {
      try {
        fs.rmSync(path.join(dir, entry.name), { recursive: true, force: true })
      } catch {
        // Ignore cleanup errors.
      }
    }
  }
}

function parseRoute(rawUrl) {
  const url = new URL(rawUrl || '/', `http://${HOST}:${PORT}`)
  const p = url.pathname
  if (p === '/bopiko-test' || p.startsWith('/bopiko-test/')) {
    return {
      env: 'test',
      subpath: (p.slice('/bopiko-test'.length) || '/') + url.search,
      pathname: p.slice('/bopiko-test'.length) || '/',
      url,
    }
  }
  if (p === '/bopiko' || p.startsWith('/bopiko/')) {
    return {
      env: 'prod',
      subpath: (p.slice('/bopiko'.length) || '/') + url.search,
      pathname: p.slice('/bopiko'.length) || '/',
      url,
    }
  }
  return { env: null, subpath: p + url.search, pathname: p, url }
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

function isLocal(req) {
  const addr = req.socket.remoteAddress || ''
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1'
}

function proxyHttp(req, res, worker, targetPath) {
  const headers = { ...req.headers, host: `127.0.0.1:${worker.port}` }
  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: worker.port,
      path: targetPath,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      setCors(res)
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers)
      proxyRes.pipe(res)
    },
  )
  proxyReq.on('error', () => {
    if (!res.headersSent) {
      setCors(res)
      res.writeHead(503, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'offline' }))
    }
  })
  req.pipe(proxyReq)
}

const server = http.createServer(async (req, res) => {
  setCors(res)
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  const { env, subpath, pathname, url } = parseRoute(req.url)

  // Localhost-only zero-downtime release activation
  if (req.method === 'POST' && pathname === '/admin/release') {
    if (!isLocal(req)) {
      res.writeHead(403, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'forbidden' }))
      return
    }
    const targetEnv = url.searchParams.get('env')
    const build = sanitizeTag(url.searchParams.get('build'))
    if (!ENVS.includes(targetEnv) || !build || !workerEntryExists(targetEnv, build)) {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'invalid_release', targetEnv, build }))
      return
    }
    try {
      const state = envState[targetEnv]
      // 1. Spawn and health-check the NEW worker before switching traffic!
      const nextWorker = await ensureWorker(targetEnv, build)
      // 2. Switch activeBuild atomically so new players join the new worker
      state.activeBuild = build
      saveState()
      // 3. Notify all OLD running workers so existing players get the update banner (NO KICK!)
      let notified = 0
      for (const [oldBuild, oldWorker] of state.workers.entries()) {
        if (oldBuild !== build) {
          notified += await notifyWorkerUpdate(oldWorker, build)
        }
      }
      await notifyWorkerUpdate(nextWorker, build)
      pruneOldReleases(targetEnv)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(
        JSON.stringify({
          ok: true,
          env: targetEnv,
          activeBuild: build,
          port: nextWorker.port,
          notifiedOldPlayers: notified,
          runningWorkers: [...state.workers.keys()],
        }),
      )
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: err.message }))
    }
    return
  }

  // Gateway health check
  if (req.method === 'GET' && !env && pathname === '/health') {
    const summary = {}
    for (const e of ENVS) {
      summary[e] = {
        activeBuild: envState[e].activeBuild,
        workers: [...envState[e].workers.values()].map((w) => ({
          build: w.build,
          port: w.port,
          ready: w.ready,
          connections: w.activeConnections,
        })),
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true, gateway: 'meowbo', envs: summary }))
    return
  }

  if (!env) {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'not_found' }))
    return
  }

  const state = envState[env]
  if (!state.activeBuild) {
    res.writeHead(503, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'offline', env }))
    return
  }

  // Aggregated status across all live workers in this isolated env
  if (req.method === 'GET' && (pathname === '/status' || pathname === '/health')) {
    try {
      await ensureWorker(env, state.activeBuild)
      let online = 0
      let roomsCount = 0
      const workers = []
      for (const w of state.workers.values()) {
        if (!w.ready) continue
        const info = await fetchWorkerJson(w, '/health')
        if (info) {
          online += info.online || 0
          roomsCount += info.rooms || 0
          workers.push({ build: w.build, online: info.online || 0 })
        }
      }
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      })
      res.end(
        JSON.stringify({
          ok: true,
          env,
          build: state.activeBuild,
          online,
          rooms: roomsCount,
          workers,
        }),
      )
    } catch {
      res.writeHead(503, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'offline' }))
    }
    return
  }

  // Proxy other HTTP endpoints (e.g. POST /name) to active worker of this env
  try {
    const worker = await ensureWorker(env, state.activeBuild)
    proxyHttp(req, res, worker, subpath)
  } catch {
    res.writeHead(503, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'offline' }))
  }
})

// Raw TCP WebSocket upgrade proxy with per-env, per-build routing & connection tracking
server.on('upgrade', async (req, clientSocket, head) => {
  const { env, subpath, url } = parseRoute(req.url)
  if (!env) {
    clientSocket.destroy()
    return
  }
  const state = envState[env]
  if (!state.activeBuild) {
    clientSocket.destroy()
    return
  }

  // If client explicitly requests an older still-running build, let them stay on it (they'll receive the update banner);
  // otherwise route to activeBuild.
  const requestedBuild = sanitizeTag(url.searchParams.get('build'))
  const targetBuild =
    requestedBuild &&
    state.workers.has(requestedBuild) &&
    state.workers.get(requestedBuild).ready
      ? requestedBuild
      : state.activeBuild

  let worker
  try {
    worker = await ensureWorker(env, targetBuild)
  } catch {
    clientSocket.destroy()
    return
  }

  const upstream = net.connect(worker.port, '127.0.0.1', () => {
    worker.activeConnections++
    worker.lastActiveAt = Date.now()
    let headerLines = `${req.method} ${subpath} HTTP/${req.httpVersion}\r\n`
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      headerLines += `${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}\r\n`
    }
    headerLines += '\r\n'
    upstream.write(headerLines)
    if (head && head.length) upstream.write(head)
    upstream.pipe(clientSocket)
    clientSocket.pipe(upstream)
  })

  let closed = false
  const cleanup = () => {
    if (closed) return
    closed = true
    worker.activeConnections = Math.max(0, worker.activeConnections - 1)
    worker.lastActiveAt = Date.now()
    clientSocket.destroy()
    upstream.destroy()
  }

  upstream.on('error', cleanup)
  upstream.on('close', cleanup)
  clientSocket.on('error', cleanup)
  clientSocket.on('close', cleanup)
})

// Drain and stop old non-active workers once all players have moved on
setInterval(() => {
  const now = Date.now()
  for (const env of ENVS) {
    const state = envState[env]
    for (const [build, worker] of state.workers.entries()) {
      if (build === state.activeBuild) continue
      if (
        worker.activeConnections === 0 &&
        now - worker.lastActiveAt >= DRAIN_IDLE_MS
      ) {
        console.log(`[Gateway] Drained idle old worker ${env}/${build}, stopping.`)
        stopWorker(worker)
        state.workers.delete(build)
      }
    }
  }
}, 15000)

function shutdownAll() {
  for (const env of ENVS) {
    for (const worker of envState[env].workers.values()) stopWorker(worker)
  }
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 2000).unref()
}

process.on('SIGTERM', shutdownAll)
process.on('SIGINT', shutdownAll)

loadState()
server.listen(PORT, HOST, async () => {
  console.log(`[Gateway] Meowbo Gateway listening on ${HOST}:${PORT}`)
  for (const env of ENVS) {
    if (envState[env].activeBuild) {
      ensureWorker(env, envState[env].activeBuild).catch((err) =>
        console.error(`[Gateway] Warmup failed for ${env}:`, err.message),
      )
    }
  }
})
