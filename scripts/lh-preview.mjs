#!/usr/bin/env node
// `vite preview` of dist-lh/ plus a same origin mock of the Launch Library 2
// API, for Lighthouse runs that do not depend on third party hosts.
//
//   GET /ll2/2.2.0/config/launcher/        -> tests/fixtures/launchers.json
//   GET /ll2/2.2.0/config/launcher/:id/    -> matching row (numeric launch_cost)
//   GET /mock-images/:name                 -> placeholder rocket image (SVG)
//
// Build for it with VITE_LL2_BASE_URL=http://127.0.0.1:4174/ll2/2.2.0
// (scripts/lighthouse.mjs does this). Usage: node scripts/lh-preview.mjs [port]
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const port = Number(process.argv[2] ?? 4174)
const API_PREFIX = '/ll2/2.2.0/config/launcher/'
const IMAGE_PREFIX = '/mock-images/'

const fixture = JSON.parse(readFileSync(new URL('../tests/fixtures/launchers.json', import.meta.url), 'utf8'))
const localImage = url => (url ? `${IMAGE_PREFIX}${url.split('/').pop()}` : null)
const results = fixture.results.map(row => ({ ...row, image_url: localImage(row.image_url) }))
const listBody = JSON.stringify({ ...fixture, results })

const IMAGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2724"/><stop offset="1" stop-color="#4a423b"/></linearGradient></defs>
<rect width="800" height="600" fill="url(#g)"/><path d="M400 90 L452 380 L348 380 Z" fill="#ff8a3d"/><rect x="380" y="380" width="40" height="70" fill="#d6cfc7"/>
</svg>`

function send (res, status, type, body, extra = {}) {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', ...extra })
  res.end(body)
}

const mockApi = {
  name: 'mock-ll2',
  configurePreviewServer (server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://localhost')
      if (url.pathname.startsWith(IMAGE_PREFIX)) {
        return send(res, 200, 'image/svg+xml', IMAGE_SVG, { 'cache-control': 'public, max-age=31536000, immutable' })
      }
      if (!url.pathname.startsWith(API_PREFIX)) return next()
      const id = url.pathname.slice(API_PREFIX.length).replace(/\/$/, '')
      if (!id) return send(res, 200, 'application/json', listBody)
      const row = results.find(item => String(item.id) === id)
      if (!row) return send(res, 404, 'application/json', JSON.stringify({ detail: 'Not found.' }))
      const cost = row.launch_cost === null || row.launch_cost === '' ? null : Number(row.launch_cost)
      return send(res, 200, 'application/json', JSON.stringify({ ...row, launch_cost: cost }))
    })
  },
}

const server = await preview({
  root,
  configFile: false,
  logLevel: 'info',
  build: { outDir: 'dist-lh' },
  preview: { host: '127.0.0.1', port, strictPort: true },
  plugins: [mockApi],
})
server.printUrls()
