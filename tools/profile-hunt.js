// Compare scenery only, with identical cameras and no players or UI.
import { createServer } from 'vite'
import { chromium } from 'playwright-core'

const server = await createServer({ server: { host: '127.0.0.1', port: 5185 } })
await server.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await page.route('**/profile.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<body></body>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'profile.html')
  for (const id of ['orbit', 'roofs']) {
    console.log(
      id,
      await page.evaluate(async (id) => {
        const T = await import('/node_modules/three/build/three.module.js')
        const { buildVilla } = await import('/src/villa/scene.js')
        const { getPlan } = await import('/src/villa/layouts.js')
        if (id === 'roofs') await (await import('/src/villa/paintwork.js')).loadGraffiti()
        const { elevation } = await import('/src/villa/villa.js')
        const scene = new T.Scene(),
          plan = getPlan(id)
        const world = buildVilla(scene, plan)
        const camera = new T.PerspectiveCamera(38, 16 / 9, 0.18, 95)
        const renderer = new T.WebGLRenderer({ antialias: true })
        renderer.setSize(1280, 720)
        const samples = []
        // Sample only positions walkable in both the reference and current layouts.
        const points =
          id === 'orbit'
            ? [
                [0, 0],
                [-14, -1],
                [13, 6],
                [0, -20],
                [-4, -39],
                [9, -36],
                [-3, 25],
                [14, 25],
                [3, 4],
                [0, -13],
              ]
            : [
                [0, 0],
                [-14, -2],
                [14, 10],
                [0, -20],
                [-4, -39],
                [14, -38],
                [-3, 25],
                [14, 25],
                [10, 2],
                [0, -13],
              ]
        for (const [x, z] of points) {
          if (!plan.clear(x, z)) throw Error('Blocked camera at ' + [x, z])
          const y = (plan.elevation || elevation)(x, z)
          world.viewer.set(x, y, z)
          world.cullFloors(z, 0.9)
          world.animate?.(1)
          camera.position.set(x, y + 0.68 + 15.05 * Math.sin(0.9), z + 15.05 * Math.cos(0.9))
          camera.lookAt(x, y + 0.68, z)
          renderer.render(scene, camera)
          const { calls, triangles } = renderer.info.render
          samples.push([calls, triangles])
        }
        renderer.dispose()
        return {
          samples,
          mean: [0, 1].map((i) =>
            Math.round(samples.reduce((n, s) => n + s[i], 0) / samples.length),
          ),
        }
      }, id),
    )
  }
} finally {
  await browser.close()
  await server.close()
}
