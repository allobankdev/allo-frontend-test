/**
 * Playwright end to end config.
 *
 * - Runs against a production build (`vite build`, test hooks enabled so
 *   `?failCreate=1` works) served by `vite preview` on 127.0.0.1:4173.
 *   The build goes to `dist-e2e/` so it never clobbers the real `dist/`.
 * - The LL2 API is mocked per test with `page.route` (see e2e/fixtures.ts).
 *   Tests tagged `@live` hit the real lldev API and only run with
 *   `bun run test:e2e:live` (PW_LIVE=1).
 * - WebKit: on hosts where Playwright's WebKit build cannot run natively
 *   (for example non Ubuntu/Debian Linux), start a remote browser server with
 *   `bun run e2e:webkit-server` (Docker) and export
 *   PW_WEBKIT_WS=ws://127.0.0.1:3123/ before running the suite.
 */
import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const HOST = '127.0.0.1'
const BASE_URL = `http://${HOST}:${PORT}`
const isCI = !!process.env.CI
const runLive = !!process.env.PW_LIVE
const webkitWs = process.env.PW_WEBKIT_WS

/** Remote WebKit (Docker) when PW_WEBKIT_WS is set, local otherwise. */
const webkitConnect = webkitWs ? { connectOptions: { wsEndpoint: webkitWs } } : {}

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: isCI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  // Live smoke tests are opt in: they depend on the network and the real API.
  grep: runLive ? /@live/ : undefined,
  grepInvert: runLive ? undefined : /@live/,
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], ...webkitConnect },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 15'], ...webkitConnect },
    },
  ],
  webServer: {
    command: `vite build --outDir dist-e2e --emptyOutDir && vite preview --outDir dist-e2e --host ${HOST} --port ${PORT} --strictPort`,
    url: BASE_URL,
    env: { VITE_ENABLE_TEST_HOOKS: 'true' },
    reuseExistingServer: !isCI && !!process.env.PW_REUSE_SERVER,
    timeout: 180_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
