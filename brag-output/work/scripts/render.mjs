// node scripts/render.mjs <out-dir> [width] [quality] [workers] [from] [to]
// Renders the film in chunks of 30 frames, several at a time. Finished chunks are kept, so a stopped render carries on.
import { build } from 'esbuild'
import path from 'node:path'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { serve, FLAGS, chromium } from './serve.mjs'
const root = path.resolve('.')
const [dir, width = '1920', quality = '1', workers = '4', from = '0', to = ''] = process.argv.slice(2),
  W = +width,
  H = Math.round((W * 9) / 16),
  CHUNK = 30
fs.mkdirSync(dir, { recursive: true })
const bundle = `build/film-${process.pid}.js`
await build({
  entryPoints: ['src/film.js'],
  bundle: true,
  format: 'iife',
  outfile: bundle,
  alias: { '@': path.resolve('../..') },
  logLevel: 'error',
})
const pipes = new Map(),
  s = await serve(root, (name, buf) => {
    const f = pipes.get(name)
    return new Promise((ok) => (f.stdin.write(buf) ? ok() : f.stdin.once('drain', ok)))
  })
let queue,
  done = 0,
  frames = 0
const t0 = Date.now()
const name = (c) => path.join(dir, `chunk-${String(c).padStart(3, '0')}.mkv`)
await Promise.all(
  [...Array(+workers)].map(async (_, w) => {
    const b = await chromium.launch({ args: FLAGS }),
      p = await b.newPage()
    p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 600)))
    p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 500)))
    await p.goto(`http://127.0.0.1:${s.port}/`)
    await p.addScriptTag({ url: `/${bundle}` })
    const total = await p.evaluate(
      async ([a, c]) => {
        await film.load(document.querySelector('canvas'), a, c)
        return Math.round(film.length * 30)
      },
      [W, H],
    )
    queue ??= [...Array(Math.ceil((+to || total) / CHUNK)).keys()].filter(
      (c) => (c + 1) * CHUNK > +from && !fs.existsSync(name(c)),
    )
    while (queue.length) {
      const c = queue.shift(),
        a = Math.max(+from, c * CHUNK),
        z = Math.min(+to || total, (c + 1) * CHUNK),
        key = `c${c}`,
        tmp = name(c).replace('.mkv', '.part.mkv')
      const f = spawn(
        'ffmpeg',
        [
          '-y',
          '-loglevel',
          'error',
          '-f',
          'rawvideo',
          '-pix_fmt',
          'rgba',
          '-s',
          `${W}x${H}`,
          '-r',
          '30',
          '-i',
          '-',
          '-vf',
          'vflip',
          '-c:v',
          'libx264rgb',
          '-qp',
          '0',
          '-preset',
          'ultrafast',
          tmp,
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      )
      pipes.set(key, f)
      for (let i = a; i < z; i++) {
        await p.evaluate(
          async ([fr, k, q]) => {
            film.draw(fr, q === 1 ? undefined : Math.max(2, Math.round(film.samplesAt((fr + 0.5) / 30) * q)))
            await fetch(`/frame/${k}`, { method: 'POST', body: film.eng.pixels() })
          },
          [i, key, +quality],
        )
        frames++
      }
      f.stdin.end()
      await new Promise((ok) => f.on('close', ok))
      fs.renameSync(tmp, name(c))
      done++
      fs.writeFileSync(
        path.join(dir, 'progress.txt'),
        `${done} chunks, ${frames} frames, ${queue.length} chunks waiting, ${((Date.now() - t0) / frames / 1000).toFixed(2)} s per frame, about ${Math.round(((queue.length + +workers - 1) * CHUNK * (Date.now() - t0)) / frames / 60000)} min left\n`,
      )
    }
    await b.close()
  }),
)
s.close()
fs.unlinkSync(bundle)
console.log(
  fs.readFileSync(path.join(dir, 'progress.txt'), 'utf8').trim(),
  '| total',
  Math.round((Date.now() - t0) / 1000),
  's',
)
