import { rmSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// Keeps the mock service worker out of builds where mocks are not allowed.
function removeMockWorker(): Plugin {
  let outDir = ''
  return {
    name: 'remove-mock-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      rmSync(resolve(outDir, 'mockServiceWorker.js'), { force: true })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const mocksAllowed = mode !== 'staging' && mode !== 'production'
  // Where the built app is served from. The address of its files in `index.html` starts with it.
  const base = loadEnv(mode, process.cwd(), 'VITE_BASE_PATH').VITE_BASE_PATH || '/'
  return {
    base,
    plugins: [react(), ...(mocksAllowed ? [] : [removeMockWorker()])],
    define: { __MOCKS_ALLOWED__: JSON.stringify(mocksAllowed) },
    // Local backend, reached through the dev server so no cross-origin setup is needed.
    server: {
      proxy: { '/loan-app': process.env.BACKEND_PROXY_TARGET ?? 'http://localhost:8080' },
    },
    test: {
      environment: 'jsdom',
      // End-to-end tests in e2e/ belong to Playwright.
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['./src/test/setup.ts'],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.d.ts', 'src/test/**'],
        reporter: ['text', 'lcov'],
        thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
      },
    },
  }
})
