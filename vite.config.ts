import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import path from 'node:path'
import esbuild from 'esbuild'

function preloadEsbuildPlugin(): Plugin {
  const compilePreload = () => {
    try {
      esbuild.buildSync({
        entryPoints: ['electron/preload.ts'],
        bundle: true,
        platform: 'node',
        external: ['electron'],
        format: 'cjs',
        outfile: 'dist-electron/preload.cjs',
      })
    } catch (err) {
      console.error('[Preload Plugin] esbuild error:', err)
    }
  }

  return {
    name: 'preload-esbuild-plugin',
    buildStart() {
      compilePreload()
    },
    handleHotUpdate({ file, server }) {
      if (file.includes('electron/preload.ts')) {
        compilePreload()
        server.ws.send({ type: 'full-reload' })
      }
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    preloadEsbuildPlugin(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
          },
        },
      },
    ]),
    renderer(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
})
