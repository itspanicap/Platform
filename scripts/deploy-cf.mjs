import { execSync } from 'node:child_process'

const project = process.env.CF_PAGES_PROJECT || 'bopiko'
console.log(`[Cloudflare Pages] Deploying dist -> ${project}...`)
execSync(`npx wrangler pages deploy dist --project-name=${project}`, {
  stdio: 'inherit',
})
console.log('[Cloudflare Pages] Deploy complete!')
