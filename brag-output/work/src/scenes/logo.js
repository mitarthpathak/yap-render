// 36-45 s. The letters become the name; the voice wave pours into the hand.
import * as THREE from 'three'
import { C, lin } from '../engine.js'
import { word, extrude, flat } from '../type3d.js'
import { paint, roundRect, over, Caption, flatPaint } from '../kit.js'
import { LOGO } from './points.js'
import { Avatar } from '../avatar.js'
import { clamp, mix, prog, spring, inOut, out, into, smooth, keys, noise } from '../ease.js'

const NAVY = '#062338',
  GLOW = '#1fc8ff'
export const AND = LOGO + 0.75,
  NAME = LOGO + 1.0,
  BARS = LOGO + 2.0,
  POUR = LOGO + 2.5,
  CATCH = LOGO + 3.5,
  TAG = LOGO + 4.0,
  LINK = LOGO + 4.5,
  HOP = LOGO + 5.5,
  END = LOGO + 9.0
// Middle line of the ribbon in the artwork, from the voice bars down to the palm.
const PATH = [
  [-0.154, 0.31],
  [-0.154, 0.207],
  [-0.137, 0.16],
  [-0.093, 0.12],
  [-0.037, 0.103],
  [0.007, 0.123],
  [0.028, 0.173],
  [0.03, 0.213],
  [0.053, 0.259],
  [0.123, 0.288],
  [0.193, 0.267],
  [0.247, 0.207],
  [0.265, 0.14],
  [0.25, 0.08],
  [0.207, 0.02],
  [0.14, -0.033],
  [0.093, -0.087],
  [0.068, -0.147],
  [0.052, -0.224],
]
const RUN = PATH.map((p, i) =>
    PATH.slice(1, i + 1).reduce((a, q, j) => a + Math.hypot(q[0] - PATH[j][0], q[1] - PATH[j][1]), 0),
  ),
  LENGTH = RUN[RUN.length - 1]
const along = (s) => {
  const i = clamp(
      RUN.findIndex((r) => r >= s),
      1,
      RUN.length - 1,
    ),
    k = clamp((s - RUN[i - 1]) / (RUN[i] - RUN[i - 1]))
  return [mix(PATH[i - 1][0], PATH[i][0], k), mix(PATH[i - 1][1], PATH[i][1], k)]
}
/** Shows a material only as far as the ribbon has run, with a bright rim at its front. */
function poured(m, front, glow = true) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uFront = front
    s.uniforms.uPath = { value: PATH.map((p, i) => new THREE.Vector3(p[0], p[1], RUN[i])) }
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRun;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRun = position.xy;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec2 vRun; uniform float uFront; uniform vec3 uPath[${PATH.length}];\nfloat runAt(vec2 p){ float best = 9.0, at = 0.0; for (int i = 1; i < ${PATH.length}; i++) { vec3 a = uPath[i - 1], b = uPath[i]; vec2 d = b.xy - a.xy; float k = clamp(dot(p - a.xy, d) / dot(d, d), 0.0, 1.0), l = length(p - a.xy - d * k); if (l < best) { best = l; at = mix(a.z, b.z, k); } } return at + max(0.0, best - 0.062); }`,
      )
      .replace('void main() {', 'void main() { float run = runAt(vRun); if (run > uFront) discard;')
    if (glow)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.05, 0.62, 1.0) * 1.5 * smoothstep(uFront - 0.14, uFront, run) * step(run, uFront);',
      )
  }
  m.customProgramCacheKey = () => `poured${glow}`
  return m
}
export class LogoScene {
  constructor(film, logo) {
    this.film = film
    const s = film.outer.scene
    this.group = new THREE.Group()
    this.group.position.set(0, 0, 2.25)
    s.add(this.group)
    // The mark, solid, from the project's own artwork.
    const mark = (this.mark = new THREE.Group())
    this.S = 1.11
    mark.scale.setScalar(this.S)
    mark.position.set(0, 1.835, 0)
    this.group.add(mark)
    this.front = { value: -1 }
    const shape = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
      navy = [paint(NAVY, { rough: 0.34, coat: 0.6 }), paint('#04192a', { rough: 0.5, coat: 0.2 })],
      run = navy.map((m) => poured(m.clone(), this.front)),
      shade = poured(new THREE.MeshDepthMaterial(), this.front, false),
      RIBBON = [0, 1, 4, 5]
    this.pieces = logo.parts.map((p, i) => {
      const geo = extrude([shape(p.outer)], { depth: RIBBON.includes(i) ? 0.095 : 0.075, bevel: 0.007 })
      geo.computeBoundingBox()
      const b = geo.boundingBox,
        cx = (b.min.x + b.max.x) / 2,
        cy = (b.min.y + b.max.y) / 2
      const r = RIBBON.includes(i)
      if (!r) geo.translate(-cx, -cy, 0)
      const m = new THREE.Mesh(geo, r ? run : navy)
      m.castShadow = m.receiveShadow = true
      if (r) m.customDepthMaterial = shade
      else m.position.set(cx, cy, 0)
      m.ribbon = r
      m.cx = cx
      m.cy = cy
      m.h = b.max.y - b.min.y
      mark.add(m)
      return m
    })
    this.glow = new THREE.Vector3(logo.glow[0], logo.glow[1], 0)
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 24, 18),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.98, 1).multiplyScalar(1.05), toneMapped: false }),
    )
    mark.add(this.ball)
    this.halo = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: { a: { value: 1 }, c: { value: lin(GLOW) } },
        vertexShader:
          'varying vec2 q; void main(){ q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'varying vec2 q; uniform float a; uniform vec3 c; void main(){ float d = length(q); float g = pow(max(0.0, 1.0 - d), 2.6); gl_FragColor = vec4(mix(c, vec3(1.0), g * g * 0.8), g * a); }',
      }),
    )
    this.halo.renderOrder = 60
    mark.add(this.halo)
    this.light = new THREE.PointLight(GLOW, 0, 1.6, 2)
    mark.add(this.light)
    // The name.
    const size = 0.56,
      tr = -0.05,
      ink = [paint(C.ink, { rough: 0.38, coat: 0.5 }), paint('#0f1616', { rough: 0.5 })],
      coral = [paint(C.coral, { rough: 0.38, coat: 0.5 }), paint(over('#000000', C.coral, 0.25), { rough: 0.6 })]
    this.fly = ink.map((m) => m.clone())
    const yap = word('sans', 'yap', {
        size,
        depth: 0.2,
        bevel: 0.01,
        materials: this.fly,
        align: 'left',
        tracking: tr,
      }),
      and = word('serif', '&', { size: size * 1.02, depth: 0.2, bevel: 0.009, materials: coral, align: 'left' }),
      ren = word('sans', 'render', { size, depth: 0.2, bevel: 0.01, materials: ink, align: 'left', tracking: tr })
    const gap = size * 0.22,
      total = yap.width + and.width + ren.width + gap * 2
    yap.position.x = -total / 2
    and.position.x = yap.position.x + yap.width + gap
    ren.position.x = and.position.x + and.width + gap
    this.name = new THREE.Group()
    this.name.add(yap, and, ren)
    this.name.position.y = 0.715
    this.group.add(this.name)
    Object.assign(this, { yap, and, ren })
    this.tag = new Caption(film.eng.overlay, [['semi', 'Speech to Indian Sign Language', C.ink]], { y: -346, size: 54 })
    this.pill = new THREE.Group()
    film.eng.overlay.add(this.pill)
    const t = flat('sans', 'yap-render.vercel.app', { size: 38, material: flatPaint(C.cream) }),
      w = t.width + 76
    const bg = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(w, 78, 39), 20), flatPaint(C.ink))
    bg.renderOrder = 10
    t.position.y = -13
    t.children.forEach((c) => (c.renderOrder = 11))
    this.pill.add(bg, t)
    this.pillW = w
    this.free = new Caption(film.eng.overlay, [['semi', 'Free and open source', C.ink]], {
      y: -450,
      size: 38,
      align: 'left',
      x: 0,
    })
    const row = w + 34 + this.free.width
    this.pill.position.set(-row / 2 + w / 2, -438, 0)
    this.free.group.position.x = -row / 2 + w + 34
    // The avatar comes back to stand on the finished name.
    const g = (this.guest = new Avatar('full'))
    this.group.add(g.root)
    this.G = 0.6
    const e = ren.letters[4],
      r = ren.letters[5]
    this.spot = new THREE.Vector3(ren.position.x + mix(e.home.x, r.home.x, 0.22), 0.715 + ren.xHeight - 0.004, 0)
    const tag = (this.badge = new THREE.Group()),
      txt = word('sans', 'WELCOME', {
        size: 0.088,
        depth: 0.12,
        bevel: 0.006,
        materials: [paint(C.ink, { rough: 0.5, coat: 0.2 }), paint(C.ink, { rough: 0.6, coat: 0 })],
      }),
      W = txt.width + 0.13,
      pill = (w, h, d, hex) => {
        const m = new THREE.Mesh(extrude([roundRect(w, h, h / 2)], { depth: d, bevel: 0.008, curve: 20 }), [
          paint(hex, { rough: 0.4 }),
          paint(over('#000000', hex, 0.25), { rough: 0.6 }),
        ])
        m.castShadow = m.receiveShadow = true
        return m
      }
    const outer = pill(W + 0.044, 0.2, 0.06, C.ink),
      inner = pill(W, 0.156, 0.06, C.lime)
    inner.position.z = 0.02
    txt.position.set(0, -0.031, 0.052)
    tag.add(outer, inner, txt)
    this.group.add(tag)
  }
  update(t, ta = t) {
    const on = t > LOGO - 0.02
    this.group.visible = on
    this.pill.visible = false
    this.tag.update(t, TAG, 99)
    this.free.update(t, LINK + 0.3, 99)
    if (!on) return
    const G = 13,
      drop = (l, at, h = 1.5, spin = 0) => {
        const s = t - at,
          fall = Math.sqrt((2 * h) / G)
        l.visible = s > 0
        const k = clamp(s / fall),
          y = s < fall ? h - (G / 2) * s * s : 0.13 * Math.abs(Math.sin((s - fall) * 12)) * Math.exp(-(s - fall) * 7),
          sq = s > fall ? 0.15 * Math.exp(-(s - fall) * 13) * Math.cos((s - fall) * 30) : 0
        l.position.y = l.home.y + y
        l.rotation.z = (1 - k) * spin
        l.scale.set(1 + sq * 0.5, 1 - sq, 1)
      }
    // y, a, p arrive from the keys on the left, turning from cream to ink on the way.
    if (!this.from) {
      this.group.updateWorldMatrix(true, true)
      this.film.points.text.updateWorldMatrix(true, true)
      this.from = this.film.points.keys.map((k) =>
        this.name.worldToLocal(
          this.film.points.text.localToWorld(k.rest.clone().add(new THREE.Vector3(0, -0.12, 0.1))),
        ),
      )
    }
    const turn = smooth(prog(t, LOGO + 0.1, LOGO + 0.42))
    this.fly.forEach((m, i) => m.color.copy(lin(i ? '#cbbfa9' : C.cream)).lerp(lin(i ? '#0f1616' : C.ink), turn))
    this.yap.letters.forEach((l, i) => {
      const a = LOGO + 0.02 + (i - 1) * 0.05,
        k = prog(t, a, a + 0.48),
        e = inOut(k, 2.2),
        from = this.from[i]
      const s = t - a - 0.48
      l.visible = t > a - 0.05
      l.position.set(
        mix(from.x - this.yap.position.x, l.home.x, e),
        mix(from.y, 0, e) +
          0.75 * Math.sin(Math.PI * k) +
          (s > 0 ? 0.1 * Math.abs(Math.sin(s * 13)) * Math.exp(-s * 8) : 0),
        (1 - e) * from.z,
      )
      l.rotation.y = (1 - e) * -Math.PI * 2
      const g = mix(0.62, 1, e)
      l.scale.setScalar(g)
    })
    const land0 = (at, h) => at - Math.sqrt((2 * h) / G)
    this.and.letters.forEach((l) => drop(l, land0(AND, 1.9), 1.9, 0.9))
    this.ren.letters.forEach((l, i) => drop(l, land0(NAME + i * 0.125, 1.2), 1.2, (i % 2 ? 1 : -1) * 0.5))
    // Sound bars first, then the wave pours down into the hand.
    const V = this.film.voice.q
    this.pieces.forEach((m, i) => {
      if (m.ribbon) {
        m.visible = t > POUR - 0.02
        return
      }
      const at = BARS + Math.abs(m.cx) * 0.55,
        a = spring(t - at, 230, 14),
        beat = Math.max(0, 1 - ((t - LOGO) % 0.5) * 3.2) * (t > CATCH && t < HOP + 2.4 ? 1 : 0),
        w = t < CATCH + 0.3 ? 0.42 * (1 - smooth(prog(t, POUR + 0.2, CATCH + 0.2))) * Math.sin(t * 13 + m.cx * 14) : 0
      m.visible = a > 0.01
      m.scale.set(clamp(a, 0, 1.2), Math.max(0.01, a * (1 + w + beat * 0.14 * (0.6 + noise(i, 2)))), clamp(a, 0, 1))
    })
    const hit = t - CATCH,
      run = inOut(prog(t, POUR, CATCH), 1.45)
    this.front.value = hit < 0 ? run * LENGTH : LENGTH + 0.75 * out(prog(t, CATCH, CATCH + 0.55), 2)
    const path = along(Math.min(this.front.value, LENGTH - 1e-4))
    this.ball.visible = this.halo.visible = t > POUR
    this.ball.position.set(path[0], path[1], 0.075)
    this.halo.position.set(path[0], path[1], 0.12)
    const pulse = hit > 0 ? 1.3 * Math.exp(-hit * 4) : 0,
      breath = 0.08 * Math.sin(t * 3.2)
    this.halo.scale.setScalar(0.34 + pulse * 0.5 + breath * 0.2)
    this.halo.material.uniforms.a.value = 0.8 + pulse * 0.2
    this.ball.scale.setScalar(0.85 + pulse * 0.5)
    this.light.position.copy(this.ball.position).setZ(0.3)
    this.light.intensity = t > POUR ? 0.35 + pulse * 1.2 : 0
    // One last sign, standing on the name.
    const fall = prog(t, HOP - 0.42, HOP),
      land = t - HOP,
      wob = land > 0 ? Math.exp(-land * 9) * Math.cos(land * 24) : 0,
      press = land > 0 ? Math.exp(-land * 8) * Math.cos(land * 20) : 0,
      G2 = this.guest
    G2.root.visible = fall > 0
    if (G2.root.visible) {
      G2.sign('WELCOME', clamp(ta - HOP - 0.35, 0, 9))
      G2.alive(t)
      const k = this.G
      G2.root.scale.set(k * (1 + 0.03 * wob), k * (1 - 0.06 * wob), k * (1 + 0.03 * wob))
      G2.root.position.set(this.spot.x, this.spot.y + 1.9 * (1 - into(fall, 2)) - 0.05 * press, 0)
      G2.root.rotation.y = -0.1
    }
    if (land > -0.1)
      this.ren.letters.forEach((l, i) => {
        const n = Math.abs(i - 4.2)
        if (n < 1.3) {
          l.position.y -= 0.05 * press
          l.scale.y *= 1 - 0.1 * press
        } else {
          const j = land - 0.03 * n
          if (j > 0) l.position.y += 0.06 * Math.abs(Math.sin(j * 13)) * Math.exp(-j * 7)
        }
      })
    if (land > 0) {
      ;[...this.and.letters, ...this.yap.letters].forEach((l, i) => {
        const j = land - 0.12 - (i ? 3 - i : 0) * 0.03
        if (j > 0) l.position.y += 0.035 * Math.abs(Math.sin(j * 13)) * Math.exp(-j * 7)
      })
    }
    const b = spring(t - HOP - 0.6, 300, 18)
    this.badge.visible = b > 0.01
    this.badge.scale.setScalar(Math.max(0.001, b))
    this.badge.position.set(this.spot.x, this.spot.y + 1.85 * this.G + 0.17, 0.06)
    this.badge.rotation.set(0, -0.06, (1 - clamp(b, 0, 1.3)) * 0.5)
    this.mark.rotation.y = 0.12 * Math.sin((t - POUR) * 0.7) - 0.05
    const a = spring(t - LINK, 330, 22)
    this.pill.visible = a > 0.01
    this.pill.scale.setScalar(Math.max(0.001, a))
  }
}
