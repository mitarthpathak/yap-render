import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ttf': 'font/ttf',
  '.wav': 'audio/wav',
}
/** Serves the work folder and hands raw frames posted to /frame/<name> to onFrame. */
export const serve = (root, onFrame) =>
  new Promise((ok) => {
    const s = http
      .createServer((q, r) => {
        const u = decodeURIComponent(new URL(q.url, 'http://x').pathname)
        if (q.method === 'POST') {
          const b = []
          q.on('data', (d) => b.push(d))
          q.on('end', async () => {
            await onFrame?.(u.slice(7), Buffer.concat(b))
            r.end('ok')
          })
          return
        }
        if (u === '/') {
          r.setHeader('content-type', 'text/html')
          return r.end(
            '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#000}</style><canvas></canvas>',
          )
        }
        const f = path.join(root, u)
        if (!f.startsWith(root) || !fs.existsSync(f)) {
          r.statusCode = 404
          return r.end()
        }
        r.setHeader('content-type', TYPES[path.extname(f)] ?? 'application/octet-stream')
        fs.createReadStream(f).pipe(r)
      })
      .listen(0, '127.0.0.1', () => ok({ port: s.address().port, close: () => s.close() }))
  })
export const FLAGS = [
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--disable-gpu-vsync',
  '--js-flags=--max-old-space-size=4096',
]

/** The machine's own Playwright if it has one, else the one installed here. */
export const { chromium } = (() => {
  for (const at of ['/opt/', import.meta.url])
    try {
      return createRequire(at)('playwright')
    } catch {}
  throw new Error('Playwright is missing: npm install playwright && npx playwright install chromium')
})()
