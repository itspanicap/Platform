import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SERVER_SRC = path.join(ROOT, 'server')

const targetEnv = process.argv[2]
const customBuild = process.argv[3]
const mode = process.argv[4] || 'all'
if (
  !['test', 'prod', 'both'].includes(targetEnv) ||
  !['all', 'stage', 'activate'].includes(mode)
) {
  console.error(
    'Usage: node scripts/deploy-server.mjs <test|prod|both> [buildId] [all|stage|activate]',
  )
  process.exit(1)
}

async function loadSsh2() {
  try {
    return (await import('ssh2')).Client
  } catch {
    const fallback =
      'file:///C:/Users/vsevolod/Desktop/Playtopia2/node_modules/ssh2/lib/index.js'
    return (await import(fallback)).Client
  }
}

function loadCredentials() {
  let host = process.env.BOPIKO_VPS_HOST || process.env.VPS_HOST
  let username = process.env.BOPIKO_VPS_USER || process.env.VPS_USER || 'root'
  let password = process.env.BOPIKO_VPS_PASSWORD || process.env.VPS_PASSWORD

  if (!host || !password) {
    const credPath =
      process.env.BOPIKO_VPS_CREDS ||
      'C:\\Users\\vsevolod\\Desktop\\Playtopia2\\vps-credentials.txt'
    if (fs.existsSync(credPath)) {
      const txt = fs.readFileSync(credPath, 'utf8')
      host ||= txt.match(/Host\s*\/\s*IP:\s*(\S+)/i)?.[1]
      username = txt.match(/User:\s*(\S+)/i)?.[1] || username
      password ||= txt.match(/Password:\s*(\S+)/i)?.[1]
    }
  }
  if (!host || !password) {
    throw new Error(
      'Missing VPS credentials. Set BOPIKO_VPS_HOST / BOPIKO_VPS_PASSWORD.',
    )
  }
  return { host, username, password }
}

function computeBuildId() {
  if (customBuild) return customBuild.replace(/[^a-zA-Z0-9._-]/g, '')
  let sha = 'local'
  try {
    sha = execSync('git rev-parse --short HEAD', { cwd: ROOT })
      .toString()
      .trim()
  } catch {
    // Ignore if git unavailable.
  }
  const stamp = new Date()
    .toISOString()
    .replace(/[-:T.Z]/g, '')
    .slice(0, 14)
  return `${sha}-${stamp}`
}

function execRemote(conn, cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err)
      let stdout = ''
      let stderr = ''
      stream.on('data', (d) => {
        stdout += d.toString()
      })
      stream.stderr.on('data', (d) => {
        stderr += d.toString()
      })
      stream.on('close', (code) => {
        if (code === 0) resolve(stdout)
        else reject(new Error(`Remote exit ${code}: ${stderr || stdout}`))
      })
    })
  })
}

function uploadFile(sftp, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    const data = fs.readFileSync(localPath)
    sftp.writeFile(remotePath, data, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })
}

const NGINX_SNIPPET = `
    # --- BOPIKO MULTIPLAYER BEGIN ---
    location ^~ /bopiko-test/ {
        proxy_pass http://127.0.0.1:3100;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }

    location ^~ /bopiko/ {
        proxy_pass http://127.0.0.1:3100;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }
    # --- BOPIKO MULTIPLAYER END ---
`

const SYSTEMD_UNIT = `[Unit]
Description=Meowbo Zero-Downtime Multi-Version Game Gateway
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/bopiko-server
ExecStart=/usr/bin/node /opt/bopiko-server/gateway.js
Restart=always
RestartSec=3
Environment=PORT=3100 HOST=127.0.0.1 BOPIKO_ROOT=/opt/bopiko-server NODE_ENV=production

[Install]
WantedBy=multi-user.target
`

async function main() {
  const Client = await loadSsh2()
  const { host, username, password } = loadCredentials()
  const buildId = computeBuildId()
  const envs = targetEnv === 'both' ? ['test', 'prod'] : [targetEnv]

  console.log(
    `[Meowbo Deploy] Target=${envs.join(',')} Build=${buildId} Host=${host}`,
  )

  const conn = new Client()
  await new Promise((resolve, reject) => {
    conn
      .on('ready', async () => {
        try {
          const sftp = await new Promise((res, rej) =>
            conn.sftp((e, s) => (e ? rej(e) : res(s))),
          )

          // 1. Ensure base directories exist
          await execRemote(
            conn,
            'mkdir -p /opt/bopiko-server/releases/test /opt/bopiko-server/releases/prod',
          )

          if (mode !== 'activate') {
            // 2. Upload package.json and install ws if needed
            await uploadFile(
              sftp,
              path.join(SERVER_SRC, 'package.json'),
              '/opt/bopiko-server/package.json',
            )
            await execRemote(
              conn,
              'cd /opt/bopiko-server && ([ -d node_modules/ws ] && [ -d node_modules/pg ] || npm install --omit=dev)',
            )

            // 3. Upload gateway.js ONLY if changed (avoid unnecessary restarts!)
            const localGateway = fs.readFileSync(
              path.join(SERVER_SRC, 'gateway.js'),
              'utf8',
            )
            const remoteGateway = await execRemote(
              conn,
              'cat /opt/bopiko-server/gateway.js 2>/dev/null || true',
            )
            let gatewayChanged = localGateway !== remoteGateway
            if (gatewayChanged) {
              await uploadFile(
                sftp,
                path.join(SERVER_SRC, 'gateway.js'),
                '/opt/bopiko-server/gateway.js',
              )
              console.log('[Meowbo Deploy] Uploaded updated gateway.js')
            }

            // 4. Upload new immutable release folder(s) for worker.js + moderation.js + db.js + auth.js
            for (const env of envs) {
              const relDir = `/opt/bopiko-server/releases/${env}/${buildId}`
              await execRemote(conn, `mkdir -p ${relDir}`)
              for (const file of [
                'worker.js',
                'friends.js',
                'moderation.js',
                'db.js',
                'auth.js',
                'hunt-economy.js',
                'hunt-maps.js',
              ]) {
                await uploadFile(
                  sftp,
                  path.join(SERVER_SRC, file),
                  `${relDir}/${file}`,
                )
              }
              console.log(`[Meowbo Deploy] Uploaded release ${env}/${buildId}`)
            }

            // 5. Ensure systemd service bopiko-server is installed & running
            const prevUnit = await execRemote(
              conn,
              'cat /etc/systemd/system/bopiko-server.service 2>/dev/null || true',
            )
            if (prevUnit.trim() !== SYSTEMD_UNIT.trim()) {
              await execRemote(
                conn,
                `cat << 'EOF' > /etc/systemd/system/bopiko-server.service\n${SYSTEMD_UNIT}EOF\nsystemctl daemon-reload && systemctl enable bopiko-server`,
              )
              gatewayChanged = true
            }
            const isActive = (
              await execRemote(
                conn,
                'systemctl is-active bopiko-server 2>/dev/null || true',
              )
            ).trim()
            if (isActive !== 'active' || gatewayChanged) {
              await execRemote(conn, 'systemctl restart bopiko-server')
              // Wait for gateway /health
              await execRemote(
                conn,
                'for i in $(seq 1 30); do curl -sf http://127.0.0.1:3100/health && break || sleep 0.2; done',
              )
              console.log('\n[Meowbo Deploy] bopiko-server gateway started')
            }
          }

          if (mode === 'stage') {
            console.log(
              `[Meowbo Deploy] Staged ${envs.join(',')}/${buildId} (waiting for Pages before activate)`,
            )
            conn.end()
            resolve()
            return
          }

          // 6. Zero-downtime release activation via gateway admin API (NO RESTART, NO KICKS!)
          for (const env of envs) {
            const out = await execRemote(
              conn,
              `curl -sf -X POST "http://127.0.0.1:3100/admin/release?env=${env}&build=${buildId}"`,
            )
            console.log(`[Meowbo Deploy] Activated ${env}/${buildId}:`, out)
          }

          // 7. Ensure Nginx has /bopiko-test/ and /bopiko/ reverse proxy blocks (without touching OneShot!)
          const nginxConf = await execRemote(
            conn,
            'cat /etc/nginx/sites-available/node-oneshot.com',
          )
          if (!nginxConf.includes('# --- BOPIKO MULTIPLAYER BEGIN ---')) {
            const anchor = '    # API endpoints'
            if (!nginxConf.includes(anchor)) {
              throw new Error('Could not locate Nginx anchor in node-oneshot.com')
            }
            const updatedConf = nginxConf.replace(
              anchor,
              NGINX_SNIPPET + '\n' + anchor,
            )
            const tmpPath = '/tmp/node-oneshot.com.bopiko.new'
            await new Promise((res, rej) =>
              sftp.writeFile(tmpPath, Buffer.from(updatedConf, 'utf8'), (e) =>
                e ? rej(e) : res(),
              ),
            )
            await execRemote(
              conn,
              `cp /etc/nginx/sites-available/node-oneshot.com /etc/nginx/sites-available/node-oneshot.com.bak.bopiko && mv ${tmpPath} /etc/nginx/sites-available/node-oneshot.com && nginx -t && systemctl reload nginx`,
            )
            console.log('[Meowbo Deploy] Nginx updated and reloaded cleanly')
          }

          // 8. Verify public HTTPS health & OneShot still healthy!
          for (const env of envs) {
            const prefix = env === 'test' ? 'bopiko-test' : 'bopiko'
            const res = await execRemote(
              conn,
              `curl -sf https://node-oneshot.com/${prefix}/status`,
            )
            console.log(`[Meowbo Deploy] Public /${prefix}/status:`, res)
          }
          const oneshotHealth = await execRemote(
            conn,
            'curl -sf https://node-oneshot.com/health || true',
          )
          console.log('[Meowbo Deploy] OneShot health check:', oneshotHealth.slice(0, 120))

          conn.end()
          resolve()
        } catch (err) {
          conn.end()
          reject(err)
        }
      })
      .on('error', reject)
      .connect({ host, port: 22, username, password, readyTimeout: 20000 })
  })
}

main().catch((err) => {
  console.error('[Meowbo Deploy] FAILED:', err.message)
  process.exit(1)
})
