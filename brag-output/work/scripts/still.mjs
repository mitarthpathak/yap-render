// node scripts/still.mjs out.png <seconds> [width] [samples] : one large still from the film
import { build } from 'esbuild'
import path from 'node:path'
import fs from 'node:fs'
import sharp from 'sharp'
import { serve, FLAGS, chromium } from './serve.mjs'
const [out, t, width = '3840', samples = '24'] = process.argv.slice(2),
  W = +width,
  H = Math.round((W * 9) / 16)
const bundle = `build/film-${process.pid}.js`
await build({
  entryPoints: ['src/film.js'],
  bundle: true,
  format: 'iife',
  outfile: bundle,
  alias: { '@': path.resolve('../..') },
  logLevel: 'error',
})
let got
const s = await serve(path.resolve('.'), (name, buf) => {
    got = buf
    return Promise.resolve()
  }),
  b = await chromium.launch({ args: FLAGS }),
  p = await b.newPage()
p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 400)))
await p.goto(`http://127.0.0.1:${s.port}/`)
await p.addScriptTag({ url: `/${bundle}` })
await p.evaluate(([a, c]) => film.load(document.querySelector('canvas'), a, c), [W, H])
await p.evaluate(
  async ([f, n]) => {
    film.draw(f, n)
    await fetch('/frame/x', { method: 'POST', body: film.eng.pixels() })
  },
  [Math.round(+t * 30), +samples],
)
await b.close()
s.close()
fs.unlinkSync(bundle)
await sharp(got, { raw: { width: W, height: H, channels: 4 } })
  .flip()
  .removeAlpha()
  .toFile(out)
console.log(out, W, H)
