// 25-30 s. Two hundred avatars, two hundred different signs. From above, their tiles spell 200.
import * as THREE from 'three'
import { C, lin } from '../engine.js'
import { extrude } from '../type3d.js'
import { paint, roundRect, over, Caption } from '../kit.js'
import { Avatar } from '../avatar.js'
import { LIBRARY } from '../signs.js'
import { clamp, mix, prog, spring, inOut, out, into, smooth, noise } from '../ease.js'

const PITCH = 1.32,
  FRONT = 2.25,
  SIZE = 1.02
const TWO = [
  '.#######.',
  '#########',
  '.......##',
  '.......##',
  '.......##',
  '.########',
  '########.',
  '##.......',
  '##.......',
  '##.......',
  '##.......',
  '#########',
  '#########',
]
const ZERO = ['.#######.', '#########', ...Array(9).fill('##.....##'), '#########', '.#######.']
export const CROWD = 25.0,
  GONE = 30.0

export class CrowdScene {
  constructor(film) {
    this.film = film
    const s = film.outer.scene
    this.group = new THREE.Group()
    s.add(this.group)
    const signs = LIBRARY.flatMap((g) => g.signs),
      rest = signs.filter((x) => x.token !== 'THANK_YOU')
    this.count = signs.length
    const cells = []
    ;[TWO, ZERO, ZERO].forEach((d, q) =>
      d.forEach((row, r) =>
        [...row].forEach((ch, c) => {
          if (ch === '#')
            cells.push({
              x: (q - 1) * 11 * PITCH + (c - 4) * PITCH,
              z: FRONT - (12 - r) * PITCH,
              hero: q === 1 && r === 12 && c === 4,
            })
        }),
      ),
    )
    if (cells.length !== signs.length) throw new Error(`tiles ${cells.length} but signs ${signs.length}`)
    let k = 0
    this.people = cells
      .filter((c) => !c.hero)
      .map((c, i) => {
        const a = new Avatar('low', undefined, { crowd: true })
        this.group.add(a.root)
        const sign = rest[k++]
        const d = Math.hypot(c.x, c.z - FRONT)
        return { ...c, a, sign, d, start: CROWD + 0.05 + d * 0.045 + noise(i, 3) * 0.1, phase: noise(i, 9) * 6 }
      })
    this.heroSign = signs.find((x) => x.token === 'THANK_YOU')
    const geo = extrude([roundRect(SIZE, SIZE, 0.2)], { depth: 0.12, bevel: 0.015, curve: 8 })
    geo.rotateX(-Math.PI / 2)
    this.tiles = new THREE.InstancedMesh(
      geo,
      [paint(C.ink, { rough: 0.45, coat: 0.3 }), paint('#0e1414', { rough: 0.6, coat: 0 })],
      this.people.length,
    )
    this.tiles.castShadow = this.tiles.receiveShadow = true
    this.tiles.frustumCulled = false
    this.group.add(this.tiles)
    this.labels()
    this.m = new THREE.Matrix4()
    this.word = new Caption(film.eng.overlay, [['italic', 'signs', C.ink]], { y: -372, size: 150 })
    this.parts = new Caption(
      film.eng.overlay,
      [
        ['semi', '164 words', C.ink],
        ['semi', '26 letters', C.ink],
        ['semi', '10 digits', C.ink],
      ],
      { y: -462, size: 44, gap: 1.1 },
    )
  }
  /** Every tile carries the name of its sign. */
  labels() {
    const all = [...this.people.map((p) => p.sign), this.heroSign],
      W = 512,
      H = 96,
      cols = 8,
      rows = Math.ceil(all.length / cols),
      c = document.createElement('canvas')
    c.width = W * cols
    c.height = H * rows
    const g = c.getContext('2d')
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    all.forEach((s, i) => {
      let size = 64
      g.font = `700 ${size}px "DM Sans"`
      const w = g.measureText(s.label).width
      if (w > W - 24) {
        size *= (W - 24) / w
        g.font = `700 ${size}px "DM Sans"`
      }
      g.fillText(s.label, (i % cols) * W + W / 2, Math.floor(i / cols) * H + H / 2 + 4)
    })
    const t = new THREE.CanvasTexture(c)
    t.anisotropy = 8
    t.colorSpace = THREE.NoColorSpace
    const n = all.length,
      geo = (this.labelGeo = new THREE.BufferGeometry()),
      pos = new Float32Array(n * 12),
      uv = new Float32Array(n * 8),
      nor = new Float32Array(n * 12),
      col = new Float32Array(n * 12),
      idx = [],
      cream = lin(C.cream),
      ink = lin(C.ink)
    for (let i = 0; i < n; i++) {
      const u = (i % cols) / cols,
        v = 1 - (Math.floor(i / cols) + 1) / rows
      uv.set([u, v, u + 1 / cols, v, u + 1 / cols, v + 1 / rows, u, v + 1 / rows], i * 8)
      for (let q = 0; q < 4; q++) {
        nor.set([0, 1, 0], i * 12 + q * 3)
        ;(i === n - 1 ? ink : cream).toArray(col, i * 12 + q * 3)
      }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    geo.setIndex(idx)
    this.labelMesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        alphaMap: t,
        transparent: true,
        vertexColors: true,
        roughness: 0.6,
        depthWrite: false,
      }),
    )
    this.labelMesh.receiveShadow = true
    this.labelMesh.frustumCulled = false
    this.group.add(this.labelMesh)
  }
  place(i, x, y, z, s = 1) {
    const P = this.labelGeo.attributes.position.array,
      w = 0.43 * s,
      h = w * (96 / 512),
      zz = z + 0.375
    P.set([x - w, y, zz + h, x + w, y, zz + h, x + w, y, zz - h, x - w, y, zz - h], i * 12)
  }
  update(t, ta) {
    const on = t > CROWD - 0.05 && t < GONE + 1.2
    this.group.visible = on
    if (!on) {
      this.word.group.visible = this.parts.group.visible = false
      return
    }
    this.people.forEach((p, i) => {
      const up = spring(t - p.start, 130, 14),
        down = into(prog(t, GONE - 0.35 + (noise(i, 5) * 0.12 + p.d * 0.004), GONE + 0.12 + p.d * 0.006), 2),
        y = mix(-2.4, 0.12, up) - down * 2.6
      p.a.root.visible = up > 0.005 && down < 1
      p.a.root.position.set(p.x, y, p.z - 0.1)
      this.m.makeTranslation(p.x, y - 0.06, p.z)
      this.tiles.setMatrixAt(i, this.m)
      this.place(i, p.x, y + 0.004, p.z)
      if (!p.a.root.visible) return
      const d = p.a.track(p.sign.token).duration,
        at = Math.max(0, ta - p.start - 0.2) % (d + 0.4)
      p.a.sign(p.sign.token, Math.min(at, d))
      p.a.alive(t, 1, p.phase)
    })
    this.tiles.instanceMatrix.needsUpdate = true
    const h = this.film.phone.disc.position
    this.place(this.people.length, h.x, t > CROWD ? h.y + 0.064 : -5, h.z, prog(t, CROWD, CROWD + 0.2))
    this.labelGeo.attributes.position.needsUpdate = true
    this.word.update(t, 27.62, GONE - 0.24)
    this.parts.update(t, 27.85, GONE - 0.24, 0.07)
  }
}
