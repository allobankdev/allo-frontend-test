#!/usr/bin/env node
// Builds the app, runs Lighthouse CI (lighthouserc.cjs) for the mobile and
// desktop presets, then prints a score table from the representative
// (median) runs.
//
// Default: build to dist-lh/ against the same origin LL2 mock served by
// scripts/lh-preview.mjs. LH_LIVE=1: build to dist/ against the real API.
//
// Usage: node scripts/lighthouse.mjs [mobile|desktop ...]   (default: both)
// Env:   LH_RUNS (runs per URL, default 3), LH_LIVE, CHROME_PATH
import { spawnSync } from 'node:child_process'
import { appendFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = fileURLToPath(new URL('..', import.meta.url))
const presets = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ['mobile', 'desktop']
const lhci = join(root, 'node_modules', '.bin', 'lhci')
const vite = join(root, 'node_modules', '.bin', 'vite')
const live = !!process.env.LH_LIVE
const PORT = 4174

// Prefer an explicit CHROME_PATH, else Playwright's Chromium (always installed for e2e).
const chromePath = process.env.CHROME_PATH || chromium.executablePath()

const pct = value => (typeof value === 'number' ? String(Math.round(value * 100)).padStart(4) : ' n/a')

const build = spawnSync(
  vite,
  live ? ['build'] : ['build', '--outDir', 'dist-lh', '--emptyOutDir'],
  {
    cwd: root,
    stdio: 'inherit',
    env: live ? process.env : { ...process.env, VITE_LL2_BASE_URL: `http://127.0.0.1:${PORT}/ll2/2.2.0` },
  },
)
if (build.status !== 0) process.exit(build.status ?? 1)

const rows = []
let failed = false

for (const preset of presets) {
  console.log(`\n=== Lighthouse CI, ${preset}${live ? ' (live API)' : ' (mocked API)'} ===\n`)
  const result = spawnSync(lhci, ['autorun', '--config=lighthouserc.cjs'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, LH_PRESET: preset, CHROME_PATH: chromePath },
  })
  if (result.status !== 0) failed = true

  let manifest = []
  try {
    manifest = JSON.parse(await readFile(join(root, '.lighthouseci', 'reports', `${live ? 'live-' : ''}${preset}`, 'manifest.json'), 'utf8'))
  } catch {
    console.error(`No manifest for ${preset}`)
    continue
  }
  for (const entry of manifest.filter(item => item.isRepresentativeRun)) {
    const report = JSON.parse(await readFile(entry.jsonPath, 'utf8'))
    const audit = id => report.audits[id]?.numericValue
    rows.push({
      preset,
      url: new URL(entry.url).pathname,
      ...entry.summary,
      lcp: audit('largest-contentful-paint'),
      tbt: audit('total-blocking-time'),
      cls: audit('cumulative-layout-shift'),
      fcp: audit('first-contentful-paint'),
    })
  }
}

console.log('\nRepresentative runs (scores 0 to 100)\n')
console.log('preset   url              perf  a11y  bp   seo   FCP ms  LCP ms  TBT ms  CLS')
for (const row of rows) {
  console.log(
    `${row.preset.padEnd(8)} ${row.url.padEnd(16)} ${pct(row.performance)}  ${pct(row.accessibility)} ${pct(row['best-practices'])}  ${pct(row.seo)}  ${String(Math.round(row.fcp ?? 0)).padStart(6)}  ${String(Math.round(row.lcp ?? 0)).padStart(6)}  ${String(Math.round(row.tbt ?? 0)).padStart(6)}  ${(row.cls ?? 0).toFixed(3)}`,
  )
}
console.log(`\nBudgets: ${failed ? 'FAIL (see assertion output above)' : 'PASS'}\n`)

// GitHub Actions job summary (markdown), only when running in CI.
if (process.env.GITHUB_STEP_SUMMARY) {
  const ms = value => String(Math.round(value ?? 0))
  const lines = [
    `### Lighthouse (${live ? 'live API' : 'mocked API'}, representative runs)`,
    '',
    '| Preset | URL | Perf | A11y | Best practices | SEO | FCP ms | LCP ms | TBT ms | CLS |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...rows.map(row => `| ${row.preset} | \`${row.url}\` | ${pct(row.performance).trim()} | ${pct(row.accessibility).trim()} | ${pct(row['best-practices']).trim()} | ${pct(row.seo).trim()} | ${ms(row.fcp)} | ${ms(row.lcp)} | ${ms(row.tbt)} | ${(row.cls ?? 0).toFixed(3)} |`),
    '',
    `Budgets: **${failed ? 'FAIL' : 'PASS'}** (report only in CI, see the uploaded .lighthouseci artifact)`,
    '',
  ]
  await appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'))
}
process.exit(failed ? 1 : 0)
