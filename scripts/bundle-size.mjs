#!/usr/bin/env node
// Reports gzip / brotli sizes of the production build in dist/ and enforces
// the initial JS budget.
//
// "Initial" = what index.html loads before any route chunk: the entry
// <script type="module">, every <link rel="modulepreload"> and every
// stylesheet <link>. Route chunks (lazy pages) are listed separately.
//
// Usage: node scripts/bundle-size.mjs [distDir]   (default: dist)
// Env:   BUNDLE_BUDGET_JS_KB (default 200)
import { mdiAbacus, mdiZodiacPisces } from '@mdi/js'
import { appendFile, readdir, readFile, stat } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = join(root, process.argv[2] ?? 'dist')
const BUDGET_JS_KB = Number(process.env.BUNDLE_BUDGET_JS_KB ?? 200)

const kb = bytes => `${(bytes / 1024).toFixed(1)} KB`

async function sizes (file) {
  const buffer = await readFile(file)
  return {
    raw: buffer.length,
    gzip: gzipSync(buffer, { level: 9 }).length,
    brotli: brotliCompressSync(buffer, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
    text: buffer.toString('utf8'),
  }
}

async function * walk (dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) yield * walk(full)
    else yield full
  }
}

try {
  await stat(join(dist, 'index.html'))
} catch {
  console.error(`No build found at ${relative(root, dist) || dist}. Run "vite build" first.`)
  process.exit(1)
}

const html = await readFile(join(dist, 'index.html'), 'utf8')
// HTML tag and attribute names are case-insensitive.
const attr = (tag, name) => new RegExp(`${name}="([^"]+)"`, 'i').exec(tag)?.[1]
const initialJs = new Set()
const initialCss = new Set()
for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
  if (/^<script/i.test(tag) && /type="module"/i.test(tag)) {
    const src = attr(tag, 'src')
    if (src) initialJs.add(src)
  } else if (/rel="modulepreload"/i.test(tag)) {
    const href = attr(tag, 'href')
    if (href) initialJs.add(href)
  } else if (/rel="stylesheet"/i.test(tag)) {
    const href = attr(tag, 'href')
    if (href && !/^https?:/.test(href)) initialCss.add(href)
  }
}

const toFile = url => join(dist, url.replace(/^\//, ''))

const rows = []
for await (const file of walk(dist)) {
  if (!/\.(?:js|css)$/.test(file)) continue
  const url = `/${relative(dist, file).split('\\').join('/')}`
  const kind = file.endsWith('.js') ? 'js' : 'css'
  const initial = kind === 'js' ? initialJs.has(url) : initialCss.has(url)
  rows.push({ url, kind, initial, ...(await sizes(file)) })
}

// Make sure every initial asset referenced by index.html exists.
for (const url of [...initialJs, ...initialCss]) {
  if (!rows.some(row => row.url === url)) {
    try {
      await stat(toFile(url))
    } catch {
      console.error(`index.html references a missing file: ${url}`)
      process.exit(1)
    }
  }
}

rows.sort((a, b) => Number(b.initial) - Number(a.initial) || b.gzip - a.gzip)

const sum = (list, key) => list.reduce((total, row) => total + row[key], 0)
const pad = (value, width) => String(value).padStart(width)

console.log(`\nBundle report for ${relative(root, dist) || 'dist'}\n`)
console.log(`${'file'.padEnd(52)} ${pad('raw', 10)} ${pad('gzip', 10)} ${pad('brotli', 10)}  load`)
for (const row of rows) {
  console.log(
    `${row.url.slice(0, 52).padEnd(52)} ${pad(kb(row.raw), 10)} ${pad(kb(row.gzip), 10)} ${pad(kb(row.brotli), 10)}  ${row.initial ? 'initial' : 'lazy'}`,
  )
}

const initialJsRows = rows.filter(row => row.kind === 'js' && row.initial)
const initialCssRows = rows.filter(row => row.kind === 'css' && row.initial)
const lazyJsRows = rows.filter(row => row.kind === 'js' && !row.initial)
const allJs = rows.filter(row => row.kind === 'js')

const summary = {
  initialJs: { files: initialJsRows.length, raw: sum(initialJsRows, 'raw'), gzip: sum(initialJsRows, 'gzip'), brotli: sum(initialJsRows, 'brotli') },
  initialCss: { files: initialCssRows.length, raw: sum(initialCssRows, 'raw'), gzip: sum(initialCssRows, 'gzip'), brotli: sum(initialCssRows, 'brotli') },
  lazyJs: { files: lazyJsRows.length, raw: sum(lazyJsRows, 'raw'), gzip: sum(lazyJsRows, 'gzip'), brotli: sum(lazyJsRows, 'brotli') },
}

console.log('\nSummary')
for (const [name, value] of Object.entries(summary)) {
  console.log(`  ${name.padEnd(11)} ${pad(value.files, 3)} files  raw ${pad(kb(value.raw), 10)}  gzip ${pad(kb(value.gzip), 10)}  brotli ${pad(kb(value.brotli), 10)}`)
}

// First load per route: entry + the route chunk + its static imports (needs
// `vite build --manifest`). The entry's own budget above is what is enforced;
// this shows what a cold visit to each page actually downloads.
const routeRows = []
try {
  const manifest = JSON.parse(await readFile(join(dist, '.vite', 'manifest.json'), 'utf8'))
  const byFile = new Map(rows.map(row => [`/${row.url.replace(/^\//, '')}`, row]))
  const closure = (key, seen = new Set()) => {
    if (seen.has(key)) return seen
    seen.add(key)
    for (const dep of manifest[key]?.imports ?? []) closure(dep, seen)
    return seen
  }
  for (const [key, chunk] of Object.entries(manifest)) {
    if (!chunk.isDynamicEntry || !key.startsWith('src/pages/')) continue
    const keys = closure(key)
    const js = new Set([...keys].map(k => `/${manifest[k].file}`))
    const css = new Set([...keys].flatMap(k => (manifest[k].css ?? []).map(file => `/${file}`)))
    for (const url of initialJs) js.add(url)
    for (const url of initialCss) css.add(url)
    const pick = set => [...set].map(url => byFile.get(url)).filter(Boolean)
    routeRows.push({
      route: key.replace(/^src\/pages\//, ''),
      jsGzip: sum(pick(js), 'gzip'),
      cssGzip: sum(pick(css), 'gzip'),
    })
  }
} catch {
  // No manifest: skip the per route breakdown.
}
if (routeRows.length > 0) {
  console.log('\nFirst load per route (entry + route chunk + static imports, gzip)')
  for (const row of routeRows) {
    const flag = row.jsGzip >= BUDGET_JS_KB * 1024 ? '  over budget' : ''
    console.log(`  ${row.route.padEnd(24)} JS ${pad(kb(row.jsGzip), 10)}  CSS ${pad(kb(row.cssGzip), 10)}${flag}`)
  }
}

// @mdi/js tree shaking: icons the app never imports must not be in the bundle.
const unusedIconLeaked = allJs.some(row => row.text.includes(mdiAbacus) || row.text.includes(mdiZodiacPisces))
console.log(`\n@mdi/js tree shaken: ${unusedIconLeaked ? 'NO (unused icon paths found in the bundle)' : 'yes'}`)

const budgetBytes = BUDGET_JS_KB * 1024
const ok = summary.initialJs.gzip < budgetBytes && !unusedIconLeaked
console.log(`Initial JS gzip budget: ${kb(summary.initialJs.gzip)} / ${BUDGET_JS_KB} KB  ${summary.initialJs.gzip < budgetBytes ? 'PASS' : 'FAIL'}\n`)

// GitHub Actions job summary (markdown), only when running in CI.
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    '### Bundle size',
    '',
    '| Check | Value | Result |',
    '| --- | --- | --- |',
    `| Initial JS (gzip) | ${kb(summary.initialJs.gzip)} / ${BUDGET_JS_KB} KB | ${summary.initialJs.gzip < budgetBytes ? 'PASS' : 'FAIL'} |`,
    `| @mdi/js tree shaken | ${unusedIconLeaked ? 'no' : 'yes'} | ${unusedIconLeaked ? 'FAIL' : 'PASS'} |`,
    ...routeRows.map(row => `| First load \`${row.route}\` | JS ${kb(row.jsGzip)}, CSS ${kb(row.cssGzip)} | info |`),
    '',
  ]
  await appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'))
}

process.exit(ok ? 0 : 1)
