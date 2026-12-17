// npm run previews [-- id ...] — generate cards from the actual game meshes.
import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { items } from '../src/wardrobe.js'

const requested = process.argv.slice(2)
const ids = requested.length ? requested : items.map((item) => item.id)
for (const id of ids) {
  if (!items.some((item) => item.id === id))
    throw new Error('Unknown item: ' + id)
}
const executablePath =
  process.env.CHROMIUM_PATH ||
  ['/usr/bin/chromium', '/usr/bin/google-chrome'].find((path) =>
    existsSync(path),
  )
const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-previews',
  server: { host: '127.0.0.1', hmr: false, open: false },
  optimizeDeps: { include: ['three'] },
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({
    executablePath,
    args: ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  // Empty same-origin document. No lobby, saved outfit or animation loop.
  await page.route('**/studio.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><link rel="icon" href="data:,">',
    }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'studio.html')
  const cards = await page.evaluate(async (ids) => {
    const { renderCards } = await import('/tools/studio.js')
    return renderCards(ids)
  }, ids)
  if (errors.length) throw new Error(errors.join('\n'))
  await Promise.all(
    cards.map(({ id, webp }) =>
      writeFile(
        new URL('../src/previews/' + id + '.webp', import.meta.url),
        Buffer.from(webp, 'base64'),
      ),
    ),
  )
  console.log('Rendered ' + cards.length + ' wardrobe cards.')
} finally {
  await browser?.close()
  await server.close()
}
