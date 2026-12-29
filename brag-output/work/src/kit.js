// Building blocks shared by the scenes.
import * as THREE from 'three'
import { lin, C } from './engine.js'
import { extrude, flat, toShapes } from './type3d.js'
import { clamp, spring, prog, out, mix, inOut } from './ease.js'

const paints = new Map()
export function paint(hex, { rough = 0.42, coat = 0.35, coatRough = 0.3, ...rest } = {}) {
  const key = [hex, rough, coat, coatRough, JSON.stringify(rest)].join('|')
  if (!paints.has(key))
    paints.set(
      key,
      new THREE.MeshPhysicalMaterial({
        color: lin(hex),
        roughness: rough,
        clearcoat: coat,
        clearcoatRoughness: coatRough,
        ...rest,
      }),
    )
  return paints.get(key)
}
export const blend = (a, b, k) => '#' + lin(a).lerp(lin(b), k).getHexString()
/** Mix in display space, the way CSS opacity does. */
export const over = (top, base, alpha) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const a = p(top),
    b = p(base)
  return (
    '#' +
    a
      .map((v, i) =>
        Math.round(v * alpha + b[i] * (1 - alpha))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

export function roundRect(w, h, r) {
  const s = new THREE.Shape(),
    x = w / 2,
    y = h / 2
  r = Math.min(r, x, y)
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y)
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0)
  s.lineTo(x, y - r)
  s.absarc(x - r, y - r, r, 0, Math.PI / 2)
  s.lineTo(-x + r, y)
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
  s.lineTo(-x, -y + r)
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
export function slab(w, h, r, depth, materials, bevel = 0.02) {
  const m = new THREE.Mesh(extrude([roundRect(w, h, r)], { depth, bevel, curve: 20 }), materials)
  m.castShadow = m.receiveShadow = true
  return m
}

/** A rounded box whose width, height, depth and corner radius can change every frame. */
export class Bar {
  constructor(material, m = 5) {
    const S = [],
      D = [],
      idx = [],
      rows = 2 * (m + 1),
      cols = 4 * (m + 1)
    for (let i = 0; i < rows; i++) {
      const top = i <= m,
        phi = top ? (i / m) * (Math.PI / 2) : Math.PI / 2 + ((i - m - 1) / m) * (Math.PI / 2)
      for (let q = 0; q < 4; q++)
        for (let j = 0; j <= m; j++) {
          const th = (q + j / m) * (Math.PI / 2)
          S.push(q === 0 || q === 3 ? 1 : -1, top ? 1 : -1, q < 2 ? 1 : -1)
          D.push(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th))
        }
    }
    for (let i = 0; i < rows - 1; i++)
      for (let j = 0; j < cols; j++) {
        const a = i * cols + j,
          b = i * cols + ((j + 1) % cols),
          c = a + cols,
          d = b + cols
        idx.push(a, b, c, b, d, c)
      }
    const p = m + 1
    idx.push(0, p * 2, p, 0, p * 3, p * 2)
    const l = (rows - 1) * cols
    idx.push(l, l + p, l + p * 2, l, l + p * 2, l + p * 3)
    this.S = S
    this.D = D
    const g = (this.geometry = new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(S.length), 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(D, 3))
    g.setIndex(idx)
    this.mesh = new THREE.Mesh(g, material)
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
  }
  /** Bottom sits at y = 0. shape(x) may override the half depth, to cut the bar out of a bigger outline. */
  set(w, h, d, r, half) {
    r = Math.min(r, w / 2, h / 2, d / 2)
    const { S, D } = this,
      P = this.geometry.attributes.position.array
    for (let i = 0; i < S.length; i += 3) {
      const x = S[i] * (w / 2 - r) + r * D[i]
      P[i] = x
      P[i + 1] = h / 2 + S[i + 1] * (h / 2 - r) + r * D[i + 1]
      const dd = half ? half(x + this.mesh.position.x) : d / 2
      P[i + 2] = S[i + 2] * (dd - r) + r * D[i + 2]
    }
    this.geometry.attributes.position.needsUpdate = true
    this.mesh.visible = h > 0.004
  }
}

const inkFlat = {}
export const flatPaint = (hex) =>
  (inkFlat[hex] ??= new THREE.MeshBasicMaterial({
    color: lin(hex),
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
  }))
/** A caption line whose words rise in one after another and drop out together. */
export class Caption {
  constructor(overlay, runs, { y = -430, size = 46, x = 0, align = 'center', gap = 0.27, order = 20 } = {}) {
    // runs: [[font, text, colour], ...] set on one line.
    this.group = new THREE.Group()
    this.group.position.set(x, y, 0)
    overlay.add(this.group)
    this.size = size
    this.words = []
    const parts = runs.map(([font, text, colour]) => ({
      g: flat(font, text, { size, material: flatPaint(colour), align: 'left' }),
    }))
    const total = parts.reduce((a, p) => a + p.g.width, 0) + gap * size * (parts.length - 1)
    let at = align === 'center' ? -total / 2 : align === 'right' ? -total : 0
    this.width = total
    let k = 0
    for (const p of parts) {
      p.g.position.x = at
      at += p.g.width + gap * size
      this.group.add(p.g)
      for (let w = 0; w < p.g.words; w++) this.words.push(p.g.letters.filter((l) => l.word === w))
      for (const l of p.g.letters) l.renderOrder = order
    }
    this.clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)]
  }
  update(t, from, to, stagger = 0.045) {
    this.group.visible = t > from && t < to + 0.35
    if (!this.group.visible) return
    this.words.forEach((w, i) => {
      const a = spring(t - from - i * stagger, 300, 27),
        b = clamp((t - to - i * 0.012) / 0.2) ** 2
      for (const l of w) {
        l.position.y = mix(-this.size * 0.9, 0, a) - this.size * 0.9 * b
        const k = clamp(a * 1.6 - 0.35) * (1 - b)
        l.scale.setScalar(this.size * Math.max(0.001, k))
        l.position.x = l.homeX + (1 - k) * 0
      }
    })
  }
}
/** The app's caption strip: an ink pill where the current sign sits on the stage colour. */
export class Strip {
  constructor(overlay, tokens, { y = -432, size = 34, order = 10 } = {}) {
    this.group = new THREE.Group()
    this.y = y
    overlay.add(this.group)
    const pad = size * 0.95,
      h = size * 2.05,
      m = size * 0.24
    this.items = tokens.map((t) => {
      const on = flat('sans', t, { size, material: flatPaint(C.ink) }),
        off = flat('sans', t, { size, material: flatPaint(C.cream) })
      return { on, off, w: on.width + pad * 2 }
    })
    const total = this.items.reduce((a, i) => a + i.w, 0) + m * 2
    let x = -total / 2 + m
    const mesh = (w, hh, colour, o) => {
      const q = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(w, hh, hh / 2), 16), flatPaint(colour))
      q.renderOrder = order + o
      q.frustumCulled = false
      return q
    }
    this.ring = mesh(total + 3, h + 3, over(C.cream, C.ink, 0.3), 0)
    this.group.add(this.ring, mesh(total, h, C.ink, 1))
    this.items.forEach((it) => {
      it.x = x + it.w / 2
      x += it.w
      it.pill = mesh(it.w, h - m * 2, C.lime, 2)
      it.pill.position.x = it.x
      for (const [g, o] of [
        [it.off, 3],
        [it.on, 4],
      ]) {
        g.position.set(it.x, -size * 0.35, 0)
        g.children.forEach((c) => {
          c.renderOrder = order + o
        })
        this.group.add(g)
      }
      this.group.add(it.pill)
    })
    this.size = size
    this.h = h
  }
  update(t, from, to, current, accent = C.lime) {
    const a = spring(t - from, 380, 30),
      b = prog(t, to, to + 0.22) ** 2
    this.group.visible = t > from && t < to + 0.25
    if (!this.group.visible) return
    this.group.position.y = mix(this.y - 130, this.y, a) - 130 * b
    this.group.scale.setScalar(mix(0.8, 1, a))
    this.items.forEach((it, i) => {
      const on = i === current(t)
      it.pill.visible = on
      it.pill.material = flatPaint(accent)
      it.on.visible = on
      it.off.visible = !on
      if (on) {
        const s = 1 + 0.06 * (1 - spring(t - (it.since ?? 0), 420, 22))
        it.pill.scale.set(s, s, 1)
      }
    })
  }
}
let icons
export const loadIcons = async (url) => {
  icons = await (await fetch(url)).json()
}
export const icon = (name, depth, material) => {
  const m = new THREE.Mesh(extrude(toShapes(icons[name]), { depth, bevel: 0.008, curve: 10 }), material)
  m.castShadow = m.receiveShadow = true
  return m
}
export { clamp, spring, prog, out, mix, inOut }
