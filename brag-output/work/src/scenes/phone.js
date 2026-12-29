// 17.7-25 s. The set turns out to be inside a phone; the interface lifts off, then the avatar steps out.
import * as THREE from 'three'
import { C, lin } from '../engine.js'
import { word } from '../type3d.js'
import { paint, roundRect, over } from '../kit.js'
import { extrude } from '../type3d.js'
import { tile, texture, UNIT } from '../ui.js'
import { Avatar, materials } from '../avatar.js'
import { Poster } from './signs.js'
import { clamp, mix, prog, spring, inOut, out, into, smooth, keys } from '../ease.js'

export const WINDOW = new THREE.Vector3(0, 1.5, 0.75),
  SW = 390 * UNIT,
  SH = 2.3
export const T0 = 17.72,
  TYPE = 18.95,
  SAY = 20.5,
  STEP = 22.0,
  SLOW = 23.0,
  PRESS2 = 23.6

/** Solid headline lines. Letters tip up from the floor one by one and tip away again. */
export class Headline {
  constructor(parent, lines, { depth = 0.09 } = {}) {
    this.group = new THREE.Group()
    parent.add(this.group)
    this.letters = []
    for (const [font, text, size, colour, y] of lines) {
      const g = word(font, text, {
        size,
        depth: depth / size,
        bevel: 0.009,
        align: 'left',
        tracking: -0.012,
        materials: [
          paint(colour, { rough: 0.4, coat: 0.4 }),
          paint(over('#000000', colour, 0.3), { rough: 0.6, coat: 0.1 }),
        ],
      })
      g.position.y = y
      this.group.add(g)
      g.letters.forEach((l) => {
        l.mesh.castShadow = false
      })
      this.letters.push(...g.letters)
    }
  }
  update(t, from, to, stagger = 0.022) {
    this.group.visible = t > from && t < to + 0.5
    if (!this.group.visible) return
    this.letters.forEach((l, i) => {
      const a = spring(t - from - i * stagger, 260, 21),
        b = into(prog(t, to + i * 0.008, to + 0.2 + i * 0.008), 2)
      l.visible = a > 0.001 && b < 1
      l.rotation.x = (1 - a) * -1.5 + b * 1.5
      l.position.y = l.home.y + (1 - a) * -0.12 - b * 0.1
      l.scale.setScalar(Math.max(0.001, mix(0.5, 1, clamp(a)) * (1 - b * 0.4)))
    })
  }
}

/** A tapering paper ribbon along the path a hand has just taken. */
export class Ribbon {
  constructor(parent, colour, { width = 0.02, steps = 70, sides = 8 } = {}) {
    this.n = steps
    this.sides = sides
    this.width = width
    const g = (this.geometry = new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(steps * sides * 3), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(steps * sides * 3), 3))
    const idx = []
    for (let i = 0; i < steps - 1; i++)
      for (let j = 0; j < sides; j++) {
        const a = i * sides + j,
          b = i * sides + ((j + 1) % sides)
        idx.push(a, b, a + sides, b, b + sides, a + sides)
      }
    g.setIndex(idx)
    this.mesh = new THREE.Mesh(g, paint(colour, { rough: 0.35, coat: 0.6 }))
    this.mesh.castShadow = true
    this.mesh.frustumCulled = false
    parent.add(this.mesh)
  }
  update(avatar, token, bone, at, length, show = 1) {
    this.mesh.visible = show > 0.01 && at > 0.03
    if (!this.mesh.visible) return
    const path = avatar.path(token, bone),
      P = this.geometry.attributes.position.array,
      N = this.geometry.attributes.normal.array,
      m = avatar.root.matrixWorld,
      pt = (s) => {
        const f = clamp(s * 60, 0, path.length / 3 - 1.001),
          i = Math.floor(f),
          k = f - i
        return new THREE.Vector3(
          mix(path[i * 3], path[i * 3 + 3], k),
          mix(path[i * 3 + 1], path[i * 3 + 4], k),
          mix(path[i * 3 + 2], path[i * 3 + 5], k),
        )
      }
    avatar.root.updateWorldMatrix(true, false)
    const start = Math.max(0, at - length)
    let side = new THREE.Vector3(0, 0, 1)
    for (let i = 0; i < this.n; i++) {
      const k = i / (this.n - 1),
        s = mix(start, at - 0.012, k),
        p = pt(s),
        d = pt(s + 0.02).sub(pt(s - 0.02))
      if (d.lengthSq() < 1e-9) d.set(0, 1, 0)
      d.normalize()
      const u = new THREE.Vector3().crossVectors(d, side)
      if (u.lengthSq() < 1e-4) u.set(1, 0, 0)
      u.normalize()
      const v = new THREE.Vector3().crossVectors(d, u),
        r = this.width * show * Math.sin(Math.PI * Math.min(1, 0.03 + k * 0.97) ** 1.6 * 0.94) ** 0.8
      for (let j = 0; j < this.sides; j++) {
        const a = (j / this.sides) * Math.PI * 2,
          nx = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)),
          q = p.clone().addScaledVector(nx, r).applyMatrix4(m),
          o = (i * this.sides + j) * 3
        q.toArray(P, o)
        nx.toArray(N, o)
      }
    }
    this.geometry.attributes.position.needsUpdate = this.geometry.attributes.normal.needsUpdate = true
  }
}
export class PhoneScene {
  constructor(film) {
    this.film = film
    const s = film.outer.scene
    this.group = new THREE.Group()
    s.add(this.group)
    // Body with a real opening; what is behind the opening is the first set, rendered through it.
    const phone = (this.phone = new THREE.Group())
    this.group.add(phone)
    const ring = roundRect(SW + 0.078, SH + 0.078, 0.165)
    ring.holes.push(roundRect(SW, SH, 0.13))
    const shell = [
      paint('#10171a', { rough: 0.22, coat: 1, coatRough: 0.1 }),
      paint('#39464a', { rough: 0.3, coat: 0.6, metalness: 0.55 }),
    ]
    const frame = new THREE.Mesh(extrude([ring], { depth: 0.12, bevel: 0.012, curve: 24 }), shell)
    frame.position.z = -0.045
    frame.castShadow = true
    phone.add(frame)
    const back = new THREE.Mesh(
      new THREE.ShapeGeometry(roundRect(SW, SH, 0.13)),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }),
    )
    back.position.z = -0.08
    back.castShadow = true
    phone.add(back)
    for (const [y, h] of [
      [0.42, 0.16],
      [0.68, 0.16],
    ]) {
      const b = new THREE.Mesh(extrude([roundRect(0.03, h, 0.012)], { depth: 0.045, bevel: 0.006 }), shell[1])
      b.position.set(SW / 2 + 0.043, y, -0.045)
      b.castShadow = true
      phone.add(b)
    }
    this.glass = new THREE.Mesh(
      new THREE.ShapeGeometry(roundRect(SW + 0.004, SH + 0.004, 0.13), 24),
      new THREE.ShaderMaterial({
        toneMapped: false,
        uniforms: { t: { value: film.eng.inner.texture }, r: { value: new THREE.Vector2(film.eng.w, film.eng.h) } },
        vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'uniform sampler2D t; uniform vec2 r; void main(){ gl_FragColor = vec4(texture2D(t, gl_FragCoord.xy / r).rgb, 1.0); }',
      }),
    )
    phone.add(this.glass)
    // Interface: [name, lift when the layers open, thickness].
    this.ui = {}
    for (const [n, lift, d] of [
      ['brand', 0.1],
      ['menu', 0.2, 0.035],
      ['stop', 0.24, 0.035],
      ['settings', 0.2, 0.035],
      ['q0', 0.2, 0.03],
      ['q1', 0.24, 0.03],
      ['q2', 0.2, 0.03],
      ['q3', 0.24, 0.03],
      ['q4', 0.2, 0.03],
      ['panel', 0.14, 0.04],
      ['input-thanks', 0.26, 0.025],
      ['play', 0.34, 0.03],
      ['lang', 0.26, 0.025],
      ['speak', 0.4, 0.05],
      ['live', 0.26, 0.025],
      ['nav', 0.12, 0.035],
      ['gloss-hello', 0.3, 0.045],
      ['gloss-thanks', 0.3, 0.045],
    ]) {
      const m = tile(n, d)
      m.lift = lift
      m.base =
        n === 'play'
          ? 0.075
          : ['input-thanks', 'lang', 'speak', 'live'].includes(n)
            ? 0.05
            : n === 'brand'
              ? 0.004
              : 0.008
      phone.add(m)
      this.ui[n] = m
    }
    // Typing: a cover in the field's own colour slides off the text.
    const field = over(C.cream, C.ink, 0.08)
    this.cover = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1), this.ui['input-thanks'].front.clone())
    this.cover.material.map = null
    this.cover.material.color = lin(field)
    this.ui['input-thanks'].add(this.cover)
    this.caret = new THREE.Mesh(
      new THREE.PlaneGeometry(0.006, 0.058),
      new THREE.MeshBasicMaterial({ color: lin(C.coral) }),
    )
    this.ui['input-thanks'].add(this.caret)
    // Posters inside the phone, laid out like the app's own.
    const a = film.world.scene
    this.hello = new Poster(a, 'HELLO', C.wall, C.cream, {
      size: 0.4,
      y: 2.375,
      gap: 0.315,
      rows: 5,
      z: -0.7,
      depth: 0.16,
    })
    this.thanks = ['THANK', 'YOU'].map(
      (w, i) =>
        new Poster(a, w, C.lime, C.ink, { size: 0.36, y: 2.385 - i * 0.29, gap: 0.58, rows: 4, z: -0.7, depth: 0.16 }),
    )
    const x = -3.22
    this.text = new THREE.Group()
    s.add(this.text)
    this.heads = [
      new Headline(this.text, [
        ['serif', 'Talk', 1.02, C.ink, 0.62],
        ['italic', 'or type.', 0.78, C.word, 0],
      ]),
      new Headline(this.text, [
        ['serif', 'Every sign,', 0.58, C.ink, 0.5],
        ['italic', 'captioned.', 0.6, C.word, 0],
      ]),
      new Headline(this.text, [
        ['serif', 'Too fast?', 0.62, C.ink, 0.52],
        ['italic', 'Slow it down.', 0.455, C.word, 0],
      ]),
    ]
    this.text.position.set(x, 1.24, -0.35)
    this.text.rotation.y = -0.1
    this.text.scale.setScalar(0.95)
    this.ribbons = [new Ribbon(s, C.coral), new Ribbon(s, C.lime)]
    this.speeds = [0, 1, 2, 3, 4].map((i) => {
      const g = new THREE.Group(),
        off = tile(i ? `speed${i}` : 'fast0', 0.05),
        on = tile(i === 1 ? 'fast1' : 'speed0', 0.05)
      for (const m of [off, on]) {
        m.position.set(0, 0, 0)
        g.add(m)
      }
      g.off = off
      g.on = on
      g.scale.setScalar(2.35)
      g.position.set(0.2 + i * 0.475, -0.42, 0.04)
      this.text.add(g)
      return g
    })
    // A second copy of the avatar that is only visible in front of the glass.
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -WINDOW.z - 0.02)
    const m = materials()
    for (const k of Object.values(m)) {
      k.clippingPlanes = [this.plane]
      k.clipShadows = true
    }
    this.hero = new Avatar('full', m)
    s.add(this.hero.root)
    const slab = (this.disc = new THREE.Mesh(
      extrude([roundRect(1.02, 1.02, 0.2)], { depth: 0.12, bevel: 0.015, curve: 12 }),
      [paint(C.coral, { rough: 0.4 }), paint(over('#000000', C.coral, 0.25), { rough: 0.6 })],
    ))
    slab.rotation.x = -Math.PI / 2
    slab.castShadow = slab.receiveShadow = true
    s.add(slab)
    this.disc2 = slab.clone()
    a.add(this.disc2)
    slab.material = slab.material.map((q) => {
      const c = q.clone()
      c.clippingPlanes = [this.plane]
      c.clipShadows = true
      return c
    })
  }
  /** How far the first set has moved up towards the glass. */
  gap(t) {
    return 0.36 * smooth(prog(t, T0 + 0.3, T0 + 1.3))
  }
  /** Where the avatar's tile is while it leaves the phone. */
  ride(t) {
    const up = smooth(prog(t, STEP + 0.02, STEP + 0.34)),
      go = inOut(prog(t, STEP + 0.24, STEP + 0.86), 2.3),
      down = inOut(prog(t, STEP + 0.72, STEP + 1.02), 2.2)
    return { x: 0, y: mix(0, 0.44, up) * (1 - down), z: mix(this.gap(t), 2.25, go), on: up }
  }
  hands(t) {
    const h = this.film.hero,
      d = h.track('THANK_YOU').duration
    return [
      'THANK_YOU',
      t < SLOW - 0.12
        ? clamp((t - SAY - 0.1) / 1.72) * d
        : keys(t, [
            [SLOW - 0.12, 0],
            [PRESS2, 0.69, (k) => k],
            [25.0, 1.34, (k) => k],
            [25.62, d, (k) => k],
          ]),
    ]
  }
  update(t, ta) {
    const f = this.film,
      p = this.phone
    // Flies from right in front of the lens to its place, then away again once the avatar is out.
    const k = inOut(prog(t, T0, T0 + 1.0), 2.5),
      eng = f.eng,
      cam = eng.camera
    const dir = new THREE.Vector3()
    cam.getWorldDirection(dir)
    const near = cam.position.clone().addScaledVector(dir, 0.9),
      leave = inOut(prog(t, SLOW - 0.1, SLOW + 0.6), 2)
    p.position.lerpVectors(near, WINDOW, k)
    const q0 = cam.quaternion.clone()
    p.quaternion.copy(q0).slerp(new THREE.Quaternion(), k)
    p.position.y -= leave * 3.2
    p.position.z -= leave * 1.2
    p.rotation.x -= leave * 0.5
    p.visible = leave < 1
    this.portalOn = p.visible
    const float = smooth(prog(t, T0 + 1, T0 + 1.6)) * (1 - smooth(prog(t, STEP - 0.3, STEP)))
    p.position.y += Math.sin((t - T0) * 1.7) * 0.012 * float
    // Interface layers.
    const open = spring(t - TYPE + 0.05, 150, 17) * (1 - inOut(prog(t, SAY - 0.15, SAY + 0.2), 2)),
      cap = spring(t - SAY - 0.12, 170, 17),
      burst = into(prog(t, STEP - 0.16, STEP + 0.2), 2)
    for (const [n, m] of Object.entries(this.ui)) {
      const g = n.startsWith('gloss')
      m.position.copy(m.home)
      m.position.z = m.base + m.lift * open
      m.scale.setScalar(1)
      m.visible = burst < 1
      if (n === 'gloss-hello') m.visible = t < TYPE + 0.3
      if (n === 'gloss-thanks') {
        m.visible = t > SAY + 0.02 && burst < 1
        m.position.z = 0.01 + cap * 0.62
        m.position.x -= cap * 0.1
        m.position.y += cap * 0.065
        m.scale.setScalar(mix(0.2, 1.5, clamp(cap, 0, 1.2)))
      }
      if (n === 'speak') {
        const pulse = t > TYPE + 0.05 && t < SAY ? 0.035 * Math.sin((t - TYPE) * 12.57) * open : 0
        m.scale.setScalar(1 + pulse + 0.1 * open)
      }
      if (n === 'play') {
        const hit = Math.exp(-(((t - SAY + 0.12) / 0.07) ** 2))
        m.scale.setScalar(1 + 0.16 * open - 0.22 * hit)
      }
      if (burst > 0) {
        m.position.x *= 1 + burst * 2.4
        m.position.y += (m.position.y > 0 ? 1 : -1) * burst * 1.1
        m.position.z += burst * 0.5
        m.scale.multiplyScalar(1 - burst)
      }
    }
    const typed = Math.round(prog(t, TYPE + 0.2, SAY - 0.45) * 9) / 9,
      x0 = (16 - 174) * UNIT,
      x1 = (100 - 174) * UNIT,
      xr = mix(x0, x1, typed),
      done = typed >= 1
    this.cover.visible = !done
    this.cover.scale.x = Math.max(0.0001, x1 - xr)
    this.cover.position.set((xr + x1) / 2, 0, 0.0262)
    this.caret.position.set(xr + 0.012, 0, 0.0268)
    this.caret.visible = t > TYPE && t < SAY && (typed > 0 && !done ? true : Math.floor(t * 2.5) % 2 === 0)
    // Inside the phone. The poster gives way a little to the camera so its word stays readable.
    const c = eng.camera.position,
      slide = (-(c.x - WINDOW.x) / Math.max(1, c.z - WINDOW.z)) * -1.09 * -0.82 * smooth(prog(t, T0 + 0.2, T0 + 1.2))
    this.hello.group.position.x = slide
    this.thanks.forEach((w) => {
      w.group.position.x = slide
    })
    this.hello.update(t, T0 - 0.02, SAY - 0.06)
    this.thanks.forEach((w, i) => w.update(t, SAY + 0.16 + i * 0.04, 24.5))
    const [token, at] = this.hands(ta),
      r = this.ride(t)
    f.hero.sign(...(t < SAY ? ['HELLO', f.hero.track('HELLO').duration] : [token, at]))
    f.hero.alive(t)
    f.hero.root.scale.set(1, 1, 1)
    const gap = this.gap(t)
    f.hero.root.position.set(r.x, r.y, r.z - gap)
    const inside = t <= STEP + 0.86
    f.hero.root.visible = this.portalOn && inside
    this.disc2.position.set(r.x, r.y - 0.06, r.z - gap)
    this.disc2.visible = r.on > 0 && inside // once it has stepped out, the phone is empty
    this.hero.root.visible = t > STEP + 0.2
    this.hero.sign(token, at)
    this.hero.alive(t)
    this.hero.root.position.set(
      r.x,
      r.y + (t > STEP + 0.72 ? 0.12 * inOut(prog(t, STEP + 0.72, STEP + 1.02), 2.2) : 0),
      r.z,
    )
    this.disc.position.set(r.x, this.hero.root.position.y - 0.06, r.z)
    this.disc.visible = this.hero.root.visible
    this.plane.constant = t > STEP + 0.86 ? 99 : -WINDOW.z - 0.02
    // Slow motion: ribbons draw the path of both hands.
    const at2 = this.hands(t)[1],
      show = t > PRESS2 ? 1 - into(prog(t, 25.05, 25.55), 1.5) : 0
    ;['RightHandMiddle3', 'LeftHandMiddle3'].forEach((b, i) =>
      this.ribbons[i].update(this.hero, 'THANK_YOU', b, at2, clamp(at2 - 0.78, 0, 0.6), show),
    )
    this.heads[0].update(t, TYPE, SAY - 0.16)
    this.heads[1].update(t, SAY + 0.06, STEP + 0.02)
    this.heads[2].update(t, SLOW - 0.35, 25.1)
    this.speeds.forEach((g, i) => {
      const a = spring(t - SLOW - 0.02 - i * 0.04, 260, 20),
        b = into(prog(t, 25.05 + i * 0.02, 25.3 + i * 0.02), 2),
        slow = t > PRESS2
      g.visible = a > 0.01 && b < 1
      g.scale.setScalar(2.35 * Math.max(0.001, a * (1 - b)))
      const on = i === (slow ? 0 : 1)
      g.on.visible = on && i < 2
      g.off.visible = !g.on.visible
      if (i === 1) {
        g.off.visible = slow
        g.on.visible = !slow
      }
      const hit = i === 0 ? Math.exp(-(((t - PRESS2) / 0.07) ** 2)) : 0
      g.position.z = 0.04 - hit * 0.08
    })
    // Where the window sits in the first set, so the view through it stays attached to the phone.
    p.updateMatrixWorld()
    const home = new THREE.Matrix4().makeTranslation(WINDOW.x, WINDOW.y, WINDOW.z),
      free = home.multiply(p.matrixWorld.clone().invert())
    this.matrix = new THREE.Matrix4().makeTranslation(0, 0, -this.gap(t))
    if (k >= 1) this.matrix.multiply(free)
  }
}
