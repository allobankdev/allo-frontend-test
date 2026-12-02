#!/usr/bin/env node
// Appends the Vitest coverage totals (coverage/coverage-summary.json) to the
// GitHub Actions job summary. No-op outside CI or when coverage is missing.
import { appendFileSync, existsSync, readFileSync } from 'node:fs'

const file = 'coverage/coverage-summary.json'
const target = process.env.GITHUB_STEP_SUMMARY
if (!target || !existsSync(file)) process.exit(0)

const { total } = JSON.parse(readFileSync(file, 'utf8'))
const row = key => `| ${key} | ${total[key].pct}% | ${total[key].covered} / ${total[key].total} |`
const markdown = [
  '### Coverage (src/api, src/features, src/lib)',
  '',
  '| Metric | % | Covered |',
  '| --- | ---: | ---: |',
  ...['lines', 'statements', 'functions', 'branches'].map(row),
  '',
].join('\n')
appendFileSync(target, markdown)
