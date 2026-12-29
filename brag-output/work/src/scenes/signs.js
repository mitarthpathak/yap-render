// 7.5-18 s. The avatar lands and signs, with its words standing behind it.
import * as THREE from 'three'
import { C, lin } from '../engine.js'
import { word, extrude, toShapes, glyphData } from '../type3d.js'
import { paint, Caption, Strip, over, slab } from '../kit.js'
import { clamp, mix, prog, spring, inOut, out, into, smooth, keys, noise, expo } from '../ease.js'

export const LAND = 8.0,
  WHERE = 11.0,
  HINDI = 14.0
// Same poster as the app: one strong row, then fainter echoes of it going down.
const FADE = [1, 0.26, 0.17, 0.12, 0.1]
export class Poster {
  constructor(
    parent,
    text,
    stage,
    type,
    { size = 0.94, y = 1.98, gap = 0.7, z = -1.25, rows = 3, depth = 0.22, side } = {},
  ) {
    this.group = new THREE.Group()
    parent.add(this.group)
    this.y = y
    this.gap = gap
    this.size = size
    this.z = z
    this.rows = [...Array(rows)].map((_, r) => {
      const face = over(type, stage, FADE[r]),
        edge = r ? over(type, stage, FADE[r] * 1.55) : (side ?? over('#000000', type, 0.35))
      const g = word('serif', text, {
        size,
        depth: r ? depth * 0.5 : depth,
        bevel: 0.009,
        tracking: -0.02,
        materials: [
          paint(face, { rough: r ? 0.6 : 0.4, coat: r ? 0.1 : 0.45 }),
          paint(edge, { rough: 0.55, coat: 0.1 }),
        ],
      })
      this.group.add(g)
      g.letters.forEach((l) => {
        l.mesh.castShadow = false
      })
      return g
    })
  }
  /** Same entrance as the app: each row springs open from 40 % height, 25 ms apart. */
  update(t, from, to, { firstRowAt = from } = {}) {
    this.group.visible = t > from && t < to + 0.4
    if (!this.group.visible) return
    this.rows.forEach((g, r) => {
      const start = r ? from + r * 0.07 : firstRowAt,
        a = spring(t - start, 420, 30),
        gone = into(prog(t, to + r * 0.02, to + 0.2 + r * 0.02), 2)
      g.visible = t >= start && gone < 1
      g.position.set(
        0,
        this.y - r * this.gap + (1 - a) * this.gap * -0.55 * (r || firstRowAt === from ? 1 : 0),
        this.z - r * 0.16,
      )
      const s = r || firstRowAt === from ? mix(0.4, 1, a) : 1
      g.scale.set(1, Math.max(0.001, s * (1 - gone)), 1)
      g.position.y += gone * this.gap * 0.5
    })
  }
}

/** The Hindi word: letters hang from their own headline and swing like shop signs. */
class Hanging {
  constructor(parent, { size = 1.5, y = 2.67, z = -0.95 } = {}) {
    this.group = new THREE.Group()
    parent.add(this.group)
    this.y = y
    this.z = z
    const line = glyphData().deva.lines['नमस्ते'],
      RAIL = 0.54,
      top = 0.602
    const mats = [paint(C.cream, { rough: 0.42, coat: 0.35 }), paint('#cbbfa9', { rough: 0.6, coat: 0.1 })],
      depth = 0.15
    this.hang = []
    for (const part of glyphData().deva.parts['नमस्ते']) {
      const shapes = toShapes(part.d)
      const geo = extrude(shapes, { depth, bevel: 0.009 })
      geo.computeBoundingBox()
      const b = geo.boundingBox
      const mesh = new THREE.Mesh(geo, mats)
      mesh.castShadow = mesh.receiveShadow = true
      const cx = part.kind === 'hang' ? (b.min.x + b.max.x) / 2 : 0
      const node = new THREE.Group()
      node.position.set(cx, part.kind === 'hang' ? RAIL : 0, 0)
      mesh.position.set(-cx, part.kind === 'hang' ? -RAIL : 0, 0)
      node.add(mesh)
      this.group.add(node)
      if (part.kind === 'hang') this.hang.push({ node, cx, len: RAIL - b.min.y })
    }
    this.group.children.forEach((c) => (c.position.x -= line.advance / 2))
    this.group.scale.setScalar(size)
    this.size = size
    const cord = paint(C.ink, { rough: 0.6, coat: 0 })
    this.cords = [-0.86, 0.86].map((x) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 6, 10), cord)
      m.position.set(x, top + 3, 0)
      m.castShadow = true
      this.group.add(m)
      return m
    })
  }
  update(t, from, to) {
    this.group.visible = t > from - 0.02 && t < to + 0.5
    if (!this.group.visible) return
    const a = spring(t - from, 190, 13),
      up = into(prog(t, to, to + 0.4), 2)
    this.group.position.set(0, mix(this.y + 3.2, this.y, a) + up * 4 - 0.54 * this.size, this.z)
    const s = t - from
    this.group.rotation.z = 0.05 * Math.sin(s * 5.2) * Math.exp(-s * 1.1)
    this.group.rotation.x = 0.1 * Math.sin(s * 6) * Math.exp(-s * 1.3)
    this.hang.forEach((h, i) => {
      const w = 7.6 / Math.sqrt(h.len * 1.9),
        k = s - 0.13 - i * 0.05
      h.node.rotation.z = k > 0 ? 0.42 * Math.sin(k * w) * Math.exp(-k * 1.25) * (i % 2 ? -1 : 1) : 0
      h.node.rotation.x = k > 0 ? 0.55 * Math.sin(k * w * 0.93 + 0.4) * Math.exp(-k * 1.2) : 0
    })
  }
}

export class SignScene {
  constructor(film) {
    this.film = film
    const s = film.world.scene
    this.hospital = new Poster(s, 'HOSPITAL', C.lime, C.ink, { y: 1.93 })
    this.where = new Poster(s, 'WHERE', C.ink, C.lime, { size: 1.2, gap: 0.88, y: 1.8 })
    film.poster = {
      size: this.hospital.size,
      y: this.hospital.y,
      z: this.hospital.z,
      x: this.hospital.rows[0].letters.map((l) => l.home.x),
    }
    this.hindi = new Hanging(s)
    this.strip = new Strip(film.eng.overlay, ['HOSPITAL', 'WHERE'])
    this.strip2 = new Strip(film.eng.overlay, ['HELLO'], { y: -432 })
    this.caption = new Caption(film.eng.overlay, [['serif', 'Speak Hindi.', C.ink]], {
      x: 290,
      y: -322,
      size: 86,
      align: 'left',
    })
    this.caption2 = new Caption(film.eng.overlay, [['italic', 'It signs that too.', C.ink]], {
      x: 290,
      y: -418,
      size: 86,
      align: 'left',
    })
  }
  /** Which sign is on the hands, and how far into it. */
  hands(t) {
    const fit = (token, from, to) => [token, clamp((t - from) / (to - from)) * this.film.hero.track(token).duration]
    if (t < 11.02) return fit('HOSPITAL', 8.3, 11.02)
    if (t < 13.98) return fit('WHERE', 11.1, 13.98)
    return fit('HELLO', 14.72, 17.72)
  }
  update(t, ta) {
    const hero = this.film.hero
    this.hospital.update(t, 7.96, WHERE - 0.08, { firstRowAt: 7.94 })
    this.where.update(t, WHERE + 0.19, HINDI - 0.16)
    this.hindi.update(t, HINDI - 0.13, 17.6)
    hero.root.visible = t > 7.4
    const fall = prog(t, 7.62, LAND)
    hero.root.position.set(0, 3.6 * (1 - into(fall, 2)), 0)
    const [token, at] = this.hands(ta)
    hero.sign(token, at)
    hero.alive(t, 1)
    const sq = t > LAND ? 0.055 * Math.exp(-(t - LAND) * 9) * Math.cos((t - LAND) * 22) : -0.03 * fall
    hero.root.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5)
    this.strip.items[1].since = WHERE + 0.1
    this.strip.items[0].since = 8.4
    this.strip.update(t, 8.4, HINDI - 0.12, (x) => (x < WHERE + 0.08 ? 0 : 1))
    this.strip2.items[0].since = 14.8
    this.strip2.update(t, 14.8, 17.42, () => 0)
    this.caption.update(t, 14.9, 17.36, 0.08)
    this.caption2.update(t, 15.35, 17.4, 0.06)
  }
}
