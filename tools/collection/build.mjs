// From repo root: node tools/collection/build.mjs /path/to/Meowbo-Collection.html
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const read = (f) => readFileSync(f, 'utf8')
const encode = (f) => readFileSync(f).toString('base64')
const js = await build({
  entryPoints: ['tools/collection/viewer.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  legalComments: 'inline',
})
const fonts = 'node_modules/@fontsource-variable/nunito/'
const html =
  read('tools/collection/index.html')
    .replace('LOGOFILE', encode('public/logo.png'))
    .replace('LATINFONT', encode(fonts + 'files/nunito-latin-wght-normal.woff2'))
    .replace('RUFONT', encode(fonts + 'files/nunito-cyrillic-wght-normal.woff2'))
    .replace('VIEWERJS', () => js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')) +
  '\n<!--\n' +
  read('node_modules/three/LICENSE') +
  read(fonts + 'LICENSE') +
  '\n-->\n'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 400))
  })
  await page.setContent(html.replace('THUMBNAILS', 'null'))
  const thumbs = await page.evaluate(() => window.previewCards())
  console.log('Cards:', Object.keys(thumbs).length)
  writeFileSync(
    resolve(process.argv[2] || 'Meowbo-Collection.html'),
    html.replace('THUMBNAILS', () => JSON.stringify(thumbs)),
  )
} finally {
  await browser.close()
}
