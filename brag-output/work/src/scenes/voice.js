// 0-8 s. A button becomes sound, sound becomes letters, letters change order.
import * as THREE from 'three'
import { C, lin } from '../engine.js'
import { word, flat } from '../type3d.js'
import { paint, Bar, slab, icon, Caption, blend } from '../kit.js'
import { clamp, mix, prog, spring, inOut, out, into, smooth, keys, noise, expo } from '../ease.js'

export const PRESS = 0.34,
  SLICE = 0.5
const N = 19,
  W = 4.6,
  D = 1.26,
  H = 0.34,
  R = 0.5
const depthAt = (x) => {
  const e = Math.max(0, Math.abs(x) - (W / 2 - R))
  return D / 2 - R + Math.sqrt(Math.max(0, R * R - e * e))
}

export class VoiceScene {
  constructor(film) {
    this.film = film
    const g = (this.group = new THREE.Group())
    film.world.scene.add(g)
    const coral = paint(C.coral, { rough: 0.36, coat: 0.5 }),
      ink = [paint(C.ink, { rough: 0.38, coat: 0.5 }), paint('#0f1616', { rough: 0.5 })]
    // The button, lying on the floor.
    this.button = new THREE.Group()
    g.add(this.button)
    const body = slab(W, D, R, H, [coral, coral], 0.07)
    body.rotation.x = -Math.PI / 2
    body.position.y = H / 2
    this.button.add(body)
    this.label = new THREE.Group()
    this.label.rotation.x = -Math.PI / 2
    this.button.add(this.label)
    const text = word('sans', 'Tap to speak', { size: 0.46, depth: 0.12, bevel: 0.006, materials: ink })
    text.position.set(0.42, -0.155, 0)
    const mic = icon('mic', 0.12, ink)
    mic.scale.setScalar(0.62)
    mic.position.set(-1.38, 0.0, 0)
    this.label.add(text, mic)
    this.bits = [mic, ...text.letters.map((l) => l)]
    this.bits.forEach((b, i) => {
      b.home = b.position.clone()
      b.seed = i
    })
    this.bars = [...Array(N)].map(() => {
      const b = new Bar(coral)
      g.add(b.mesh)
      return b
    })
    // The sentence, then its Indian Sign Language order.
    const size = 0.8,
      line = word('serif', 'Where is the hospital?', { size, depth: 0.2, bevel: 0.009, materials: ink })
    const caps = word('serif', 'HOSPITAL WHERE', { size: 0.92, depth: 0.2, bevel: 0.009, materials: ink })
    const wordOf = [0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3]
    this.letters = line.letters.map((l, i) => {
      const w = wordOf[i],
        p = new THREE.Group()
      p.add(l.mesh)
      g.add(p)
      const at = {
        i,
        w,
        node: p,
        low: l.mesh,
        x0: l.home.x,
        hw: ((l.box.max.x - l.box.min.x) / 2) * size,
        k: w === 0 ? i : w === 1 ? i - 5 : w === 2 ? i - 7 : i - 10,
        char: l.char,
      }
      const target = w === 0 ? 8 + at.k : w === 3 && l.char !== '?' ? at.k : -1
      if (target >= 0) {
        const c = caps.letters[target]
        c.mesh.visible = false
        p.add(c.mesh)
        at.high = c.mesh
        at.x1 = c.home.x
        at.slot = target
      }
      return at
    })
    this.line1 = new Caption(film.eng.overlay, [['semi', 'In Indian Sign Language,', C.ink]], { y: 352, size: 50 })
    this.line2 = new Caption(
      film.eng.overlay,
      [
        ['serif', 'the question', C.ink],
        ['italic', 'comes last.', C.word],
      ],
      { y: 222, size: 132, gap: 0.24 },
    )
    const V = film.voice.q,
      at = [V.words[0], V.words[1], V.words[2], V.words[3]]
    this.letters.forEach((l) => {
      l.launch = at[l.w] + l.k * (l.w === 3 ? 0.062 : 0.05) - 0.03
    })
  }
  /** Resting height of the bar under a letter: a slow wave while the sentence stands, then level. */
  foot(t, x) {
    const wave = smooth(prog(t, 1.9, 2.5)) * (1 - smooth(prog(t, 3.5, 4.0))),
      beat = Math.exp(-((t % 0.5) * 9)) * 0.05 * prog(t, 2, 2.4)
    return 0.27 + wave * 0.2 * (1 + Math.sin(x * 1.25 - t * 5.2)) + beat
  }
  update(t) {
    const { film } = this,
      V = film.voice.q,
      sliced = t >= SLICE
    // Press: down, squash, then the slices spring apart.
    const press = t < PRESS ? into(prog(t, PRESS - 0.09, PRESS), 2) : 1,
      squash = mix(1, 0.42, press) + (t > PRESS ? 0.1 * Math.sin((t - PRESS) * 60) * Math.exp(-(t - PRESS) * 18) : 0)
    this.button.visible = t < 1.1
    this.button.scale.set(...(sliced ? [1, 1, 1] : [1 + 0.02 * press, squash, 1 + 0.03 * press]))
    this.label.position.y = H + 0.035
    this.button.children[0].visible = !sliced
    // The button's label is thrown off the top and shrinks away.
    this.bits.forEach((b, i) => {
      const s = Math.max(0, t - SLICE),
        r = (k) => noise(i + 1, k) - 0.5,
        small = 1 - into(prog(s, 0.12, 0.5), 1.5)
      b.position.set(
        b.home.x * (1 + s * 1.5) + r(1) * s * 2,
        b.home.y - s * (2.4 + r(2) * 2),
        s * (5.2 + r(3) * 1.5) - 5.2 * s * s,
      )
      b.rotation.set(-s * (5 + r(4) * 6), s * r(5) * 9, s * r(6) * 8)
      b.scale.setScalar((b === this.bits[0] ? 0.62 : 1) * Math.max(0.001, small))
    })
    const open = spring(t - SLICE, 210, 19)
    this.letters.forEach((l, i) => {
      const bar = this.bars[i],
        s = this.letter(l, t),
        xPacked = ((i + 0.5) / N - 0.5) * W
      if (!sliced) {
        bar.mesh.visible = false
        return
      }
      const early = l.landed - 0.05,
        x = t < early ? mix(xPacked, l.x0, open) : s.bx
      bar.mesh.position.set(x, 0, t < early ? 0 : (s.bz ?? 0))
      let h
      if (t < early) {
        const band = V.at(t, Math.abs(i - (N - 1) / 2) / ((N - 1) / 2)),
          idle = 0.1 + 0.05 * Math.sin(t * 9 + i * 0.9),
          d = Math.abs(i - 9) * 0.016
        const kick = 0.75 * Math.exp(-Math.max(0, t - SLICE - d) * 9) * smooth(prog(t, SLICE, SLICE + 0.07 + d)),
          toss = t > l.launch - 0.12 ? Math.sin(Math.PI * clamp((t - l.launch + 0.12) / 0.3)) * 1.05 : 0
        h = mix(
          mix(H * 0.42, idle + band * 1.25 + kick, clamp(open)) + toss,
          this.foot(t, l.x0),
          smooth(prog(t, l.launch + 0.12, l.launch + 0.4)),
        )
      } else h = s.bar
      const deep = mix(1, 0, clamp(open * 1.1))
      bar.set(
        mix(W / N, 0.17, clamp(open)),
        Math.max(0, h),
        0.2,
        mix(0.012, 0.085, clamp(open)),
        deep > 0.001 ? (xx) => mix(0.1, depthAt(clamp(xx - x + xPacked, -W / 2, W / 2)), deep) : undefined,
      )
    })
    this.line1.update(t, 4.42, 7.66)
    this.line2.update(t, 5.42, 7.66, 0.07) // first where we are, then what happens there
  }
  /** Places one letter and says how tall its bar is. */
  letter(l, t) {
    const G = 15,
      n = l.node,
      s = t - l.launch,
      y0 = 1.1,
      v = 2.5,
      foot = this.foot(t, l.x0),
      land = (v + Math.sqrt(v * v + 2 * G * (y0 - 0.3))) / G
    l.landed = l.launch + land
    n.visible = s > 0 && t < 8.7
    const k = clamp(s / land),
      grow = spring(s, 520, 30),
      kickUp = (at) => {
        const q = t - at
        return q > 0 ? Math.sin(Math.PI * clamp(q / 0.26)) * 0.5 : 0
      }
    let x = l.x0,
      y =
        s < land
          ? y0 + v * s - (G / 2) * s * s
          : foot + 0.09 * Math.abs(Math.sin((s - land) * 15)) * Math.exp(-(s - land) * 9),
      z = 0,
      rx = -Math.PI * 2 * (1 - out(k, 2)),
      ry = 0,
      rz = 0,
      scale = grow,
      high = false,
      bar = foot,
      bx = l.x0
    const squashY = s > land ? 1 - 0.16 * Math.exp(-(s - land) * 14) * Math.cos((s - land) * 34) : 1
    // 4 s: the small words are kicked out by their own bars, towards the camera.
    const hit = l.w === 1 ? 3.96 + l.k * 0.05 : l.w === 2 ? 4.2 + l.k * 0.05 : l.char === '?' ? 4.46 : 1e9,
      f = t - hit
    if (f > 0) {
      const r = (q) => noise(l.i + 3, q) - 0.5
      x += f * (l.w === 1 ? -1.1 : l.w === 2 ? 0.7 : 2.6) + r(1) * f * 1.4
      y = 0.3 + 4.5 * f - 6.2 * f * f
      z = f * (4.6 + r(2) * 1.4)
      rx = f * (7 + r(3) * 5)
      ry = r(4) * 9 * f
      rz = r(5) * 11 * f
      if (y < -1.4) n.visible = false
      bar = foot * (1 - inOut(prog(f, 0.08, 0.34))) + kickUp(hit)
    }
    // 4.75 s: "Where" leaps over; every letter flips to a capital as the leap passes.
    if (l.x1 !== undefined && t > 4.6) {
      const jump = l.w === 0,
        a = jump ? 4.72 + (4 - l.k) * 0.07 : 4.86 + l.k * 0.085,
        d = jump ? 0.86 : 0.42,
        q = prog(t, a, a + d),
        e = jump ? inOut(q, 1.9) : inOut(q, 2.4)
      x = mix(l.x0, l.x1, jump ? e : inOut(prog(t, 4.75, 5.75), 3))
      y = foot + (jump ? 4 * 1.5 * e * (1 - e) : 4 * 0.2 * q * (1 - q))
      if (jump && q > 0) {
        z = Math.sin(Math.PI * e) * 0.9
        rz = -Math.sin(Math.PI * 2 * e) * 0.24
      }
      const turn = prog(q, jump ? 0.3 : 0.05, jump ? 0.72 : 0.95)
      ry = turn < 0.5 ? turn * Math.PI : (turn - 1) * Math.PI
      high = turn >= 0.5
      const after = t - a - d
      if (after > 0) y += 0.09 * Math.abs(Math.sin(after * 14)) * Math.exp(-after * 9)
      bx = jump ? (q < 0.45 ? l.x0 : l.x1) : x
      if (jump && q > 0)
        bar =
          q < 0.45
            ? foot * (1 - inOut(prog(q, 0.12, 0.42))) + kickUp(a - 0.05)
            : foot * clamp(spring((q - 0.55) * d, 420, 26), 0, 1.3)
      // 7.5 s: crouch, then HOSPITAL springs up to the poster and WHERE is kicked aside.
      const dip = 0.09 * smooth(prog(t, 7.34, 7.47)) * (1 - prog(t, 7.47, 7.55))
      y -= dip
      bar -= dip
      if (t > 7.44) {
        const c = l.slot,
          a2 = 7.5 + c * 0.022
        if (l.w === 3) {
          const u = prog(t, a2, a2 + 0.44),
            e2 = inOut(u, 2.2),
            P = this.film.poster
          x = mix(x, P.x[c], e2)
          y = mix(foot, P.y, e2) + 0.55 * Math.sin(Math.PI * u) * (1 - u * 0.4)
          z = mix(0, P.z, e2)
          scale = mix(1, P.size / 0.92, e2)
          if (u >= 1) n.visible = false
          bx = l.x1
          bar = Math.max(0, foot * (1 - inOut(prog(t, a2 + 0.05, a2 + 0.3)))) + kickUp(a2 - 0.04)
        } else {
          const a3 = 7.56 + (c - 8) * 0.03,
            u = t - a3
          bar = foot
          if (u > 0) {
            x += u * 2.4
            y = foot + 3.4 * u - 9 * u * u
            rz = -u * 7
            if (y < -1.2) n.visible = false
            bx = l.x1
            bar = foot * (1 - inOut(prog(u, 0.05, 0.3))) + kickUp(a3)
          }
        }
      }
    }
    n.position.set(x, y, z)
    n.rotation.set(rx, ry, rz)
    n.scale.set(scale, scale * squashY, scale)
    l.low.visible = !high
    if (l.high) l.high.visible = high
    return { bar, bx }
  }
}
