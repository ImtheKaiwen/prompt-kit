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

import fs from 'node:fs'

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf-8'))
let token = process.env.GH_TOKEN || ''
try {
  if (!token && fs.existsSync('.env')) {
    const envContent = fs.readFileSync('.env', 'utf-8')
    const match = envContent.match(/^GH_TOKEN=(.+)$/m)
    if (match) token = match[1].trim()
  }
} catch {}

export default defineConfig({
  base: './',
  define: {
    '__APP_VERSION__': JSON.stringify(pkg.version || '0.1.0'),
  },
  plugins: [
    react(),
    preloadEsbuildPlugin(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          define: {
            'process.env.GH_TOKEN': JSON.stringify(token),
            '__APP_VERSION__': JSON.stringify(pkg.version || '0.1.0'),
          },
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
