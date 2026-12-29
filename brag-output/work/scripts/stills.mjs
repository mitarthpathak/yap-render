// node scripts/stills.mjs out.png "0.2 0.5 1.0" [samples] [width] [columns]
import { build } from 'esbuild'
import path from 'node:path'
import sharp from 'sharp'
import { serve, FLAGS, chromium } from './serve.mjs'
const root = path.resolve('.')
const [out, list, samples = '5', width = '960', cols = '3', tile = '640'] = process.argv.slice(2)
const times = list.trim().split(/\s+/).map(Number),
  W = +width,
  H = Math.round((W * 9) / 16)
import('node:fs').then((f) => f.rmSync(out, { force: true }))
const bundle = `build/film-${process.pid}.js`
await build({
  entryPoints: ['src/film.js'],
  bundle: true,
  format: 'iife',
  outfile: bundle,
  alias: { '@': path.resolve('../..') },
  logLevel: 'error',
})
const s = await serve(root),
  workers = Math.min(times.length, times.length > 5 ? 3 : 2),
  shots = []
await Promise.all(
  [...Array(workers)].map(async (_, w) => {
    const b = await chromium.launch({ args: FLAGS }),
      p = await b.newPage()
    p.on(
      'console',
      (m) =>
        ['error', 'warning'].includes(m.type()) &&
        !/GPU stall|swiftshader|fallback/i.test(m.text()) &&
        console.log(m.text().slice(0, 700)),
    )
    p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 600)))
    await p.goto(`http://127.0.0.1:${s.port}/`)
    await p.addScriptTag({ url: `/${bundle}` })
    await p.evaluate(([a, c]) => film.load(document.querySelector('canvas'), a, c), [W, H])
    for (let i = w; i < times.length; i += workers) {
      const url = await p.evaluate(
        ([f, n]) => {
          film.draw(f, n)
          return document.querySelector('canvas').toDataURL('image/png')
        },
        [Math.round(times[i] * 30), +samples],
      )
      shots[i] = Buffer.from(url.split(',')[1], 'base64')
    }
    await b.close()
  }),
)
s.close()
const { unlinkSync } = await import('node:fs')
unlinkSync(bundle)
if (times.length === 1) await sharp(shots[0]).toFile(out)
else {
  const C = +cols,
    tw = +tile,
    th = Math.round((tw * 9) / 16),
    R = Math.ceil(times.length / C)
  await sharp({ create: { width: tw * C, height: th * R, channels: 3, background: '#000' } })
    .composite(
      (
        await Promise.all(
          shots.map(async (b, i) => [
            { input: await sharp(b).resize(tw, th).toBuffer(), left: (i % C) * tw, top: Math.floor(i / C) * th },
            {
              input: Buffer.from(
                `<svg width="70" height="22"><rect width="70" height="22" fill="#000a"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#fff">${times[i].toFixed(2)}</text></svg>`,
              ),
              left: (i % C) * tw,
              top: Math.floor(i / C) * th,
            },
          ]),
        )
      ).flat(),
    )
    .png()
    .toFile(out)
}
