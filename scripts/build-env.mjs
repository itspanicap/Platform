import { execSync } from 'node:child_process'

const env = process.argv[2] === 'prod' ? 'prod' : 'test'
const outDir = process.argv[3] || (env === 'prod' ? 'dist' : 'dist-test')
const serverUrl =
  process.env.VITE_SERVER_URL ||
  (env === 'prod'
    ? 'https://server.meowbo.fun/bopiko'
    : 'https://server.meowbo.fun/bopiko-test')

let buildId = process.env.VITE_BUILD_ID
if (!buildId) {
  let sha = 'dev'
  try {
    sha = execSync('git rev-parse --short HEAD').toString().trim()
  } catch {
    // Ignore if git unavailable.
  }
  const stamp = new Date()
    .toISOString()
    .replace(/[-:T.Z]/g, '')
    .slice(0, 14)
  buildId = `${sha}-${stamp}`
}

console.log(
  `[Build:${env}] outDir=${outDir} server=${serverUrl} buildId=${buildId}`,
)
execSync(`npx vite build --base ./ --outDir ${outDir}`, {
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_SERVER_URL: serverUrl,
    VITE_BUILD_ID: buildId,
  },
})
