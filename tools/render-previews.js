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
    cards.map(({ id, frames }) =>
      writeFile(
        new URL('../src/previews/' + id + '.webp', import.meta.url),
        encodeCard(frames),
      ),
    ),
  )
  console.log('Rendered ' + cards.length + ' wardrobe cards.')
} finally {
  await browser?.close()
  await server.close()
}

// Animated WebP with independent transparent frames. Keep card rendering
// offline and avoid a second WebGL context in the wardrobe.
function encodeCard(frames) {
  const images = frames.map((frame) => Buffer.from(frame, 'base64'))
  if (images.length === 1) return images[0]
  function chunk(tag, data) {
    const header = Buffer.alloc(8)
    header.write(tag)
    header.writeUInt32LE(data.length, 4)
    return Buffer.concat([header, data, Buffer.alloc(data.length % 2)])
  }
  const header = Buffer.from(images[0].subarray(20, 30))
  header[0] = 0x12
  const body = Buffer.concat([
    Buffer.from('WEBP'),
    chunk('VP8X', header),
    chunk('ANIM', Buffer.alloc(6)),
    ...images.map((frame) => {
      if (frame.toString('ascii', 12, 16) !== 'VP8X')
        throw new Error('Expected a transparent WebP')
      const rect = Buffer.alloc(16)
      header.copy(rect, 6, 4, 10)
      rect.writeUIntLE(63, 12, 3)
      rect[15] = 2
      // ICC profiles written by some browsers are not valid inside ANMF.
      const payload = [rect]
      for (let offset = 30; offset < frame.length;) {
        const length = frame.readUInt32LE(offset + 4)
        const end = offset + 8 + length + (length % 2)
        if (
          ['ALPH', 'VP8 ', 'VP8L'].includes(
            frame.toString('ascii', offset, offset + 4),
          )
        )
          payload.push(frame.subarray(offset, end))
        offset = end
      }
      return chunk('ANMF', Buffer.concat(payload))
    }),
  ])
  return chunk('RIFF', body)
}
