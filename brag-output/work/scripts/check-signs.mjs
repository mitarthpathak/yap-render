// Compares every sign as it plays in the film with the app's own sign tables:
// joint angles at each key pose, order of the poses, and that no hand leaves the frame.
import { build } from 'esbuild'
import path from 'node:path'
import fs from 'node:fs'
import { serve, FLAGS, chromium } from './serve.mjs'
const root = path.resolve('.')
const bundle = `build/check-${process.pid}.js`
await build({
  entryPoints: ['src/film.js'],
  bundle: true,
  format: 'iife',
  outfile: bundle,
  alias: { '@': path.resolve('../..') },
  logLevel: 'error',
})
const s = await serve(root),
  b = await chromium.launch({ args: FLAGS }),
  p = await b.newPage()
p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 500)))
await p.goto(`http://127.0.0.1:${s.port}/`)
await p.addScriptTag({ url: `/${bundle}` })
await p.evaluate(() => film.load(document.querySelector('canvas'), 480, 270))
const r = await p.evaluate(() => film.checkSigns())
console.log(JSON.stringify(r, null, 1))
await b.close()
s.close()
fs.unlinkSync(bundle)
