import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  // Keep the renderer cacheable when the wardrobe changes.
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
          if (id.endsWith('/three/build/three.module.js')) return 'three-webgl'
        },
      },
    },
  },
  plugins: [
    {
      name: 'portal-assets',
      generateBundle() {
        const emit = (fileName, source) =>
          this.emitFile({ type: 'asset', fileName, source })
        emit(
          'nunito-license.txt',
          readFileSync('node_modules/@fontsource-variable/nunito/LICENSE'),
        )
        emit('three-license.txt', readFileSync('node_modules/three/LICENSE'))
        emit(
          'montserrat-license.txt',
          readFileSync('node_modules/@fontsource/montserrat/LICENSE'),
        )
        emit(
          'cannon-license.txt',
          readFileSync('node_modules/cannon-es/LICENSE'),
        )
        if (mode === 'playgama') {
          emit(
            'playgama-bridge-config.json',
            JSON.stringify({
              loadingScreenType: 'none',
              forciblySetPlatformId: 'playgama',
            }),
          )
          emit(
            'playgama-bridge.js',
            readFileSync(
              'node_modules/@playgama/bridge/dist/playgama-bridge.js',
            ),
          )
          emit('GPL-3.txt', readFileSync('tools/GPL-3.txt'))
          emit(
            'bridge-license.txt',
            readFileSync('node_modules/@playgama/bridge/LICENSE'),
          )
        }
      },
    },
  ],
}))
