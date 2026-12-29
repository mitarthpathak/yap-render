// 30-36 s. The other direction: 21 points on each hand, and the letters they spell.
import * as THREE from 'three'
import { C, lin } from '../engine.js'
import { word, extrude } from '../type3d.js'
import { paint, roundRect, over, Caption } from '../kit.js'
import { Headline } from './phone.js'
import { clamp, mix, prog, spring, inOut, out, into, smooth, keys } from '../ease.js'

export const DIVE = 30.0,
  LOGO = 36.0
// Sign time for Y, A, P: each letter's pose is reached just before 32, 33.5 and 35 s and held.
const TIME = [
  [31.2, 0],
  [31.9, 0.7],
  [32.2, 0.87],
  [33.4, 2.27],
  [33.7, 2.44],
  [34.9, 3.83],
  [35.2, 4.0],
  [35.86, 4.87],
]
export const READ = [32.0, 33.5, 35.0]
const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'],
  JOINTS = ['Left', 'Right'].flatMap((s) => [
    `${s}Hand`,
    ...FINGERS.flatMap((f) => [1, 2, 3, 4].map((i) => `${s}Hand${f}${i}`)),
  ])
const LINKS = [0, 21].flatMap((o) =>
  [
    ...[0, 1, 2, 3, 4].flatMap((f) => [1, 2, 3].map((i) => [f * 4 + i, f * 4 + i + 1])),
    [0, 1],
    [0, 5],
    [5, 9],
    [9, 13],
    [13, 17],
    [0, 17],
  ].map(([a, b]) => [a + o, b + o]),
)

export class PointScene {
  constructor(film) {
    this.film = film
    const s = film.outer.scene
    this.group = new THREE.Group()
    s.add(this.group)
    const top = (hex) =>
      new THREE.MeshBasicMaterial({ color: lin(hex), depthTest: false, transparent: true, toneMapped: false })
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), top(C.lime), 42)
    this.rims = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), top(C.ink), 42)
    this.sticks = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), top(C.cream), LINKS.length)
    ;[this.sticks, this.rims, this.dots].forEach((m, i) => {
      m.renderOrder = 50 + i
      m.frustumCulled = false
      this.group.add(m)
    })
    // Tracking frame: four corners around both hands.
    const L = 0.17,
      T = 0.026,
      corner = new THREE.Shape()
    corner.moveTo(0, 0)
    corner.lineTo(L, 0)
    corner.lineTo(L, -T)
    corner.lineTo(T, -T)
    corner.lineTo(T, -L)
    corner.lineTo(0, -L)
    this.corners = [0, 1, 2, 3].map((i) => {
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(corner),
        new THREE.MeshBasicMaterial({ color: lin(C.cream), side: THREE.DoubleSide, toneMapped: false }),
      )
      m.scale.set(i % 2 ? -1 : 1, i > 1 ? -1 : 1, 1)
      this.group.add(m)
      return m
    })
    // Three keys that fill up as letters are read.
    this.text = new THREE.Group()
    s.add(this.text)
    this.text.position.set(-1.92, 1.43, 1.4)
    this.text.rotation.y = 0.05
    this.head = new Headline(
      this.text,
      [
        ['serif', 'Sign', 0.55, C.cream, 0.36],
        ['italic', 'back.', 0.55, C.lime, -0.085],
      ],
      { depth: 0.07 },
    )
    this.note = new Headline(this.text, [['semi', 'Your camera reads the letters.', 0.082, C.cream, -0.3]], {
      depth: 0.012,
    })
    this.keys = ['Y', 'A', 'P'].map((ch, i) => {
      const g = new THREE.Group(),
        base = new THREE.Mesh(extrude([roundRect(0.34, 0.375, 0.075)], { depth: 0.045, bevel: 0.008, curve: 10 }), [
          paint('#24302f', { rough: 0.6, coat: 0.1 }),
          paint('#1d2827', { rough: 0.7, coat: 0 }),
        ]),
        full = new THREE.Group()
      const face = new THREE.Mesh(extrude([roundRect(0.34, 0.375, 0.075)], { depth: 0.08, bevel: 0.01, curve: 10 }), [
          paint(C.wall, { rough: 0.4 }),
          paint(over('#000000', C.wall, 0.25), { rough: 0.6 }),
        ]),
        l = word('serif', ch, {
          size: 0.37,
          depth: 0.12,
          bevel: 0.009,
          materials: [paint(C.cream), paint('#cbbfa9', { rough: 0.6 })],
        })
      l.position.set(0, -0.122, 0.066)
      ;[base, face].forEach((m) => {
        m.castShadow = m.receiveShadow = true
      })
      full.add(face, l)
      g.add(base, full)
      g.full = full
      g.base = base
      g.letter = l
      g.position.set(0.18 + i * 0.395, -0.605, 0.03)
      g.rest = g.position.clone()
      this.text.add(g)
      return g
    })
  }
  hands(t) {
    return [
      'Y-A-P',
      keys(
        t,
        TIME.map(([a, b]) => [a, b, (k) => k]),
      ),
    ]
  }
  /** Middle and size of the box around both hands, averaged over a third of a second so it glides. */
  box(hero, at) {
    const N = 7,
      r = [0, 0, 0, 0]
    for (let k = -N; k <= N; k++) {
      const b = [9, -9, 9, -9]
      for (const j of JOINTS) {
        const p = hero.path('Y-A-P', j),
          i = clamp(Math.round(at * 60 + k * 1.6), 0, p.length / 3 - 1) * 3
        b[0] = Math.min(b[0], p[i])
        b[1] = Math.max(b[1], p[i])
        b[2] = Math.min(b[2], p[i + 1])
        b[3] = Math.max(b[3], p[i + 1])
      }
      b.forEach((v, i) => (r[i] += v / (2 * N + 1)))
    }
    return r
  }
  update(t, ta) {
    const f = this.film,
      hero = f.phone.hero,
      on = t > DIVE && t < LOGO + 0.6
    this.group.visible = on
    this.text.visible = on
    if (!on) return
    this.note.update(t, 31.0, LOGO - 0.42, 0.012)
    if (t > 30.3) {
      hero.sign(...this.hands(ta))
      hero.alive(t, 0.7)
    }
    hero.root.updateWorldMatrix(true, true)
    const m = new THREE.Matrix4(),
      v = JOINTS.map((j) => hero.bones.get(j).getWorldPosition(new THREE.Vector3())),
      beat = Math.max(...READ.map((r) => (t > r - 0.03 ? Math.exp(-(t - r) * 5) : 0))),
      gone = into(prog(t, LOGO - 0.12, LOGO + 0.08), 2)
    const show = (i) =>
      spring(
        t - 30.95 - (i % 21 ? (((i % 21) - 1) % 4) * 0.07 + 0.08 : 0) - Math.floor(((i % 21) - 1) / 4) * 0.03,
        260,
        18,
      ) *
      (1 - gone)
    ;[this.dots, this.rims, this.sticks].forEach((q) => {
      q.visible = gone < 1 && t > 30.9
    })
    v.forEach((p, i) => {
      const a = Math.max(0, show(i)),
        r = (i % 21 ? ((i % 21) % 4 ? 0.0062 : 0.0082) : 0.0115) * a * (1 + 0.4 * beat)
      this.dots.setMatrixAt(i, m.compose(p, new THREE.Quaternion(), new THREE.Vector3(r, r, r)))
      const R = r + 0.0028 * Math.min(1, a)
      this.rims.setMatrixAt(i, m.compose(p, new THREE.Quaternion(), new THREE.Vector3(R, R, R)))
    })
    const up = new THREE.Vector3(0, 1, 0)
    LINKS.forEach(([a, b], i) => {
      const d = v[b].clone().sub(v[a]),
        len = d.length() * clamp(show(b)),
        r = 0.0027
      this.sticks.setMatrixAt(
        i,
        m.compose(
          v[a].clone().addScaledVector(d.clone().normalize(), len / 2),
          new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()),
          new THREE.Vector3(r, Math.max(1e-4, len), r),
        ),
      )
    })
    for (const q of [this.dots, this.rims, this.sticks]) q.instanceMatrix.needsUpdate = true
    const b = this.box(hero, this.hands(t)[1]),
      o = hero.root.position,
      a = spring(t - 30.85, 200, 20) * (1 - gone),
      pad = 0.13 + (1 - a) * 0.6 - beat * 0.03
    this.corners.forEach((c, i) => {
      c.visible = a > 0.02
      c.position.set(o.x + (i % 2 ? b[1] + pad : b[0] - pad), o.y + (i > 1 ? b[2] - pad : b[3] + pad), o.z + 0.42)
      c.material.color.copy(lin(C.cream)).lerp(lin(C.lime), clamp(beat * 1.6))
    })
    this.head.update(t, 30.45, LOGO - 0.36)
    this.keys.forEach((k, i) => {
      const a2 = spring(t - 30.75 - i * 0.07, 240, 20) * (1 - into(prog(t, LOGO - 0.02, LOGO + 0.14), 2)),
        r = spring(t - READ[i], 300, 17)
      k.visible = a2 > 0.01 && t < LOGO + 0.05
      k.scale.setScalar(Math.max(0.001, a2))
      k.full.visible = t > READ[i]
      k.full.rotation.y = (1 - Math.min(1.2, r)) * -2.6
      k.full.scale.setScalar(Math.max(0.01, clamp(r * 1.4, 0, 1)))
      k.full.position.z = 0.03 + 0.2 * Math.sin(Math.PI * prog(t, READ[i], READ[i] + 0.3))
      k.base.visible = t < READ[i] + 0.12
    })
  }
}
