import { defineConfig, devices } from '@playwright/test'

const port = 5180

// Tests tagged `@wide` check the table layout. Narrow screens show cards instead, so they do not run there.
const WIDE_ONLY = '@wide'
const app = 'node_modules/.e2e-dist'

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'node_modules/.e2e-results',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } },
    },
    {
      name: 'edge',
      use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: { width: 1920, height: 1080 } },
    },
    {
      name: 'safari-mac',
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'android-phone',
      grepInvert: new RegExp(WIDE_ONLY),
      use: { ...devices['Pixel 7'], viewport: { width: 360, height: 800 } },
    },
    {
      name: 'iphone',
      grepInvert: new RegExp(WIDE_ONLY),
      use: { ...devices['iPhone 14'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'ipad-portrait',
      grepInvert: new RegExp(WIDE_ONLY),
      use: { ...devices['iPad Mini'], viewport: { width: 768, height: 1024 } },
    },
    {
      name: 'ipad-landscape',
      use: { ...devices['iPad Mini landscape'], viewport: { width: 1024, height: 768 } },
    },
  ],
  webServer: {
    // A development build without the in-browser mocks: each test serves the mock API itself. The preview has the same
    // mode, or it would read .env.production and serve the app under that file's base path.
    command: `npx vite build --mode development --outDir ${app} && npx vite preview --mode development --outDir ${app} --port ${port} --strictPort`,
    // Set here so that a developer's own .env.*.local files cannot change the test build.
    env: {
      VITE_APP_ENV: 'development',
      VITE_ENABLE_MOCKS: 'false',
      VITE_API_BASE_URL: '/loan-app',
      VITE_DEV_OPERATOR_ID: '1',
      VITE_DEFAULT_MERCHANT_ID: '1',
      // A closed port: whatever a test does not mock must never reach a real backend.
      BACKEND_PROXY_TARGET: 'http://127.0.0.1:9',
    },
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
