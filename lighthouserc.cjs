/**
 * Lighthouse CI config. One preset per run, picked with LH_PRESET:
 *   LH_PRESET=mobile  (default, Lighthouse mobile emulation + throttling)
 *   LH_PRESET=desktop
 * `bun run bench:lh` (scripts/lighthouse.mjs) builds once and runs both.
 *
 * The production build is served on 127.0.0.1:4174 (4173 is left for
 * Playwright):
 *   default    dist-lh/ via scripts/lh-preview.mjs (`vite preview` + a same
 *              origin LL2 mock with the captured fixture and placeholder
 *              images), so scores do not depend on third party hosts.
 *   LH_LIVE=1  dist/ via plain `vite preview`, calling the real lldev API and
 *              image CDN.
 */
const preset = process.env.LH_PRESET === 'desktop' ? 'desktop' : 'mobile'
const PORT = 4174
const BASE = `http://127.0.0.1:${PORT}`
const live = !!process.env.LH_LIVE

module.exports = {
  ci: {
    collect: {
      startServerCommand: live
        ? `vite preview --host 127.0.0.1 --port ${PORT} --strictPort`
        : `node scripts/lh-preview.mjs ${PORT}`,
      startServerReadyPattern: 'Local',
      startServerReadyTimeout: 30_000,
      url: [`${BASE}/`, `${BASE}/rockets/164`],
      numberOfRuns: Number(process.env.LH_RUNS ?? 3),
      // scripts/lighthouse.mjs points this at Playwright's Chromium when unset.
      chromePath: process.env.CHROME_PATH || undefined,
      settings: {
        ...(preset === 'desktop' ? { preset: 'desktop' } : {}),
        chromeFlags: '--headless=new --no-sandbox --disable-dev-shm-usage',
        // `vite preview` only speaks HTTP/1.1; a real host would serve HTTP/2.
        skipAudits: ['uses-http2'],
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'categories:best-practices': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05, aggregationMethod: 'median-run' }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: `.lighthouseci/reports/${live ? 'live-' : ''}${preset}`,
    },
  },
}
