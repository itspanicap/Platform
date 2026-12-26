// Run with CHROMIUM_PATH pointing at a local Chromium installation.
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { writeFile } from 'node:fs/promises'

const server = await createServer({ server: { host: '127.0.0.1', port: 5181 } })
await server.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await page.route('**/capture.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<body></body>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'capture.html')
  const views = {
    orbit: [0, 5, 6, 8, 11],
    roofs: [-4, -40, -10, 10, 14],
    villa: [2, 25, 9, 11, 14],
  }
  for (const [id, view] of Object.entries(views)) {
    const data = await page.evaluate(
      async ({ id, view }) => {
        const T = await import('/node_modules/three/build/three.module.js')
        const { buildVilla } = await import('/src/villa/scene.js')
        const { getPlan } = await import('/src/villa/layouts.js')
        if (id === 'roofs') await (await import('/src/villa/paintwork.js')).loadGraffiti()
        const scene = new T.Scene()
        const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
        const world = buildVilla(scene, getPlan(id))
        const [x, z, dx, dy, dz] = view
        const h = getPlan(id).elevation(x, z)
        const camera = new T.PerspectiveCamera(40, 16 / 9, 0.18, 130)
        renderer.setSize(1280, 720)
        camera.position.set(x + dx, h + dy, z + dz)
        camera.lookAt(x, h + 1, z)
        world.viewer.set(0, -100, 0)
        world.updateWater(1)
        world.animate?.(1.3)
        renderer.render(scene, camera)
        const full = renderer.domElement.toDataURL()
        const thumb = document.createElement('canvas')
        thumb.width = 768
        thumb.height = 432
        thumb.getContext('2d').drawImage(renderer.domElement, 0, 0, 768, 432)
        renderer.dispose()
        return [full, thumb.toDataURL('image/webp', 0.92)]
      },
      { id, view },
    )
    if (process.env.SHOTS)
      await writeFile(
        process.env.SHOTS + '/' + id + '.png',
        Buffer.from(data[0].split(',')[1], 'base64'),
      )
    await writeFile('src/villa/' + id + '.webp', Buffer.from(data[1].split(',')[1], 'base64'))
    console.log(id)
  }
} finally {
  await browser.close()
  await server.close()
}
