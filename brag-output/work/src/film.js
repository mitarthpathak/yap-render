import * as THREE from 'three'
import { Engine, World, studioEnvironment, C, lin, FPS } from './engine.js'
import { Stage } from './stage.js'
import { loadGlyphs } from './type3d.js'
import { loadIcons } from './kit.js'
import { loadAvatars, Avatar } from './avatar.js'
import { clamp, mix, prog, spring, inOut, out, into, smooth, keys, noise } from './ease.js'
import { VoiceScene } from './scenes/voice.js'
import { SignScene, LAND, WHERE, HINDI } from './scenes/signs.js'
import { PhoneScene, T0, TYPE, SAY, STEP, SLOW, WINDOW } from './scenes/phone.js'
import { loadUi } from './ui.js'
import { CrowdScene, CROWD, GONE } from './scenes/crowd.js'
import { PointScene, DIVE, LOGO } from './scenes/points.js'
import { bakeSign } from './signs.js'
import { LogoScene, CATCH, END } from './scenes/logo.js'

const RAD = Math.PI / 180
/** Orbit camera: yaw and pitch in degrees around a target. */
export const orbit = (eng, { yaw, pitch, dist, at, fov = 30, roll = 0 }) => {
  const y = yaw * RAD,
    p = pitch * RAD
  eng.view(
    [at[0] + Math.sin(y) * Math.cos(p) * dist, at[1] + Math.sin(p) * dist, at[2] + Math.cos(y) * Math.cos(p) * dist],
    at,
    fov,
    roll * RAD,
  )
}
const sampling = { n: 10 }
export const flood = (t, from, colour, at = [0, 0, 0], speed = 0.8) => {
  const r = (s) => 15 * out(prog(s, from, from + speed), 1.7)
  return t > from ? [{ colour, at, r: r(t), blur: (r(t + 0.001) - r(t)) * 1000 * (0.5 / FPS / sampling.n) * 0.75 }] : []
}
const grow = (k) => (f) => ({ ...f, r: f.r * k, blur: f.blur * k })
export const shake = (t, at, amount = 0.05) => {
  const s = t - at
  return s > 0 && s < 1
    ? [Math.sin(s * 61) * Math.exp(-s * 8) * amount, Math.cos(s * 53) * Math.exp(-s * 8) * amount]
    : [0, 0]
}

export class Film {
  async load(canvas, w, h) {
    const face = (n, w2, f) =>
      new FontFace(n, `url(/node_modules/@expo-google-fonts/dm-sans/${f})`, { weight: w2 })
        .load()
        .then((x) => document.fonts.add(x))
    await face('DM Sans', '700', '700Bold/DMSans_700Bold.ttf')
    this.eng = new Engine(canvas, w, h)
    const json = async (u) => (await fetch(u)).json()
    const [voice, logo] = await Promise.all([
      json('/build/voice.json'),
      json('/build/logo.json'),
      loadGlyphs('/build/glyphs.json'),
      loadIcons('/build/icons.json'),
      loadAvatars('/assets'),
      loadUi('/assets/ui'),
    ])
    for (const v of Object.values(voice))
      v.at = (t, band) => {
        const f = clamp(t * v.rate, 0, v.bands.length - 1.001),
          i = Math.floor(f),
          b = clamp(band, 0, 1) * 8.99,
          j = Math.floor(b),
          g = (r) => mix(r[j], r[j + 1], b - j)
        return t < 0 || t > v.length ? 0 : mix(g(v.bands[i]), g(v.bands[i + 1]), f - i)
      }
    this.voice = voice
    this.env = studioEnvironment(this.eng.renderer)
    this.world = new World()
    this.world.scene.environment = this.env
    this.world.stage = this.stage = new Stage()
    this.world.scene.add(this.stage.mesh)
    this.outer = new World()
    this.outer.scene.environment = this.env
    this.outer.stage = this.stage2 = new Stage({ back: -40, height: 60, half: 90, front: 40 })
    this.outer.scene.add(this.stage2.mesh)
    this.hero = new Avatar('full')
    this.world.scene.add(this.hero.root)
    this.signs = new SignScene(this)
    this.voiceScene = new VoiceScene(this)
    this.phone = new PhoneScene(this)
    this.crowd = new CrowdScene(this)
    this.points = new PointScene(this)
    this.logo = new LogoScene(this, logo)
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const film = this
    this.shots = [
      { from: 0, to: T0, samples: 10, world: this.world, update: (t, ta) => this.first(t, ta) },
      {
        from: T0,
        to: END,
        samples: 10,
        world: this.outer,
        update: (t, ta) => this.second(t, ta),
        portal: {
          world: this.world,
          get on() {
            return film.phone.portalOn
          },
          get matrix() {
            return film.phone.matrix
          },
        },
      },
    ]
    this.length = END
  }
  /** 17.7-25 s: the phone in a cream room, with the first set inside it. */
  second(t, ta) {
    const drift = (k) => mix(k, smooth(k), 0.5),
      snap = (p) => (k) => inOut(k, p)
    const [yaw, pitch, dist, x, y, z, fov] = keys(t, [
      [T0, this.camAt(T0)],
      [T0 + 1.05, [-7, 3, 5.6, -0.5, 1.45, 0.75, 29], snap(2.3)],
      [TYPE + 0.6, [-23, 5, 5.2, -1.19, 1.45, 0.7, 29], snap(2)],
      [SAY - 0.1, [-27, 6, 5.12, -1.24, 1.45, 0.7, 29], drift],
      [SAY + 0.7, [-15, 2, 5.05, -1.1, 1.48, 0.75, 29], snap(2.2)],
      [STEP, [-10, 1, 4.97, -1.08, 1.5, 0.75, 29], drift],
      [SLOW, [5, 4, 5.2, -0.95, 1.3, 1.4, 29], snap(2.2)],
      [25, [-9, 3, 4.7, -0.95, 1.28, 1.6, 29], drift],
      [26.5, [-34, 13, 11.5, -3.6, 0.9, -1.5, 30], snap(2.1)],
      [28.0, [-2, 63, 50, 0, 0, -2.9, 30], snap(2.1)],
      [29.75, [2, 65, 48.5, 0, 0, -2.9, 30], drift],
      [30.75, [-11, 3, 3.0, -0.66, 1.42, 2.1, 29], snap(2.3)],
      [LOGO - 0.2, [10, 1, 2.62, -0.5, 1.42, 2.1, 29], drift],
      [LOGO + 0.6, [6, 2, 5.4, 0, 1.24, 2.25, 29], snap(2.2)],
      [END, [-7, 2, 5.15, 0, 1.24, 2.25, 29], drift],
    ])
    this.yaw = yaw
    orbit(this.eng, { yaw, pitch, dist, at: [x, y, z], fov })
    this.eng.lens.aperture = 0.018
    for (const o of this.eng.overlay.children) o.visible = false
    this.world.ground(
      this.stage.set(t < SAY + 0.8 ? C.wall : C.lime, t < SAY + 0.8 ? flood(t, SAY + 0.02, C.lime, [0, 1.2, 0]) : []),
    )
    this.world.look.centre = [0, 1.35, 0]
    this.world.look.radius = 3.3
    this.world.look.rimInt = 1.2
    this.stage2.uniforms.softness.value.set(20, 12)
    const wide = smooth(prog(t, CROWD, CROWD + 1.4)),
      wider = smooth(prog(t, 26.5, 27.8))
    this.outer.ground(
      this.stage2.set(
        t < CROWD + 1.3 ? C.cream : t < LOGO - 0.6 && t < DIVE + 1 ? C.lime : t < LOGO + 0.9 ? C.ink : C.cream,
        t < CROWD + 1.3
          ? flood(t, CROWD, C.lime, [0, 0, 2.25], 1.2).map(grow(12))
          : t < DIVE + 0.05
            ? []
            : t < LOGO
              ? flood(t, DIVE + 0.05, C.ink, [0, 0, 2.25], 0.8).map(grow(5))
              : flood(t, LOGO, C.cream, [0, 0, 2.25], 0.8).map(grow(5)),
      ),
    )
    this.outer.look.centre = [mix(-0.9, mix(-4, 0, wider), wide), 1, mix(0.9, mix(-3, -5.5, wider), wide)]
    this.outer.look.radius = mix(3.4, mix(12, 25, wider), wide)
    if (t > DIVE + 0.35) {
      this.outer.look.centre = t < LOGO ? [-0.8, 1.2, 2] : [0, 1.2, 2]
      this.outer.look.radius = 3.1
    }
    this.outer.look.rimInt = mix(1.3, 2.6, clamp(prog(t, DIVE, DIVE + 0.5) - prog(t, LOGO, LOGO + 0.4)))
    this.voiceScene.group.visible = false
    this.signs.update(t, ta)
    this.phone.update(t, ta)
    this.crowd.update(t, ta)
    if (t > LOGO - 0.1) {
      const h = this.phone.hero.root,
        d = into(prog(t, LOGO - 0.05, LOGO + 0.3), 2) * 2.8
      h.position.y -= d
      this.phone.disc.position.y -= d
      h.visible = this.phone.disc.visible = d < 2.7
    } // before the points, so that they fall with the hands
    this.points.update(t, ta)
    this.logo.update(t, ta)
  }
  /** 0-18 s happen on one set, in one camera move. */
  camAt(t) {
    const drift = (k) => mix(k, smooth(k), 0.5),
      snap = (p) => (k) => inOut(k, p)
    return keys(t, [
      [0.0, [-15, 50, 6.3, 0, 0.1, 0, 30]],
      [0.5, [-13, 47, 6.1, 0, 0.12, 0, 30], (k) => k],
      [1.45, [-27, 8, 8.0, -0.82, 0.95, 0, 30], snap(2.6)],
      [2.75, [8, 5, 9.6, 0.05, 0.98, 0, 30], snap(2.4)],
      [4.1, [11, 5, 9.4, 0.12, 0.98, 0, 30], (k) => k * (2 - k)],
      [5.7, [-10, 6, 9.3, -0.06, 1.2, 0, 30], snap(2)],
      [7.45, [-6, 5, 9.0, -0.04, 1.2, 0, 30], (k) => out(k, 1.6)],
      [8.0, [-21, 4, 4.15, -0.34, 1.54, -0.1, 29], snap(2.6)],
      [11.0, [9, 1, 3.85, 0.14, 1.5, -0.1, 29], drift],
      [11.45, [20, 3, 4.15, 0.44, 1.53, -0.1, 29], snap(2.2)],
      [14.0, [-7, 0, 3.85, -0.08, 1.5, -0.1, 29], drift],
      [14.5, [-17, -3, 4.75, -0.22, 1.85, -0.2, 29], snap(2.2)],
      [17.72, [13, 1, 4.65, 0.16, 1.82, -0.2, 29], (k) => mix(k, smooth(k), 0.4)],
    ])
  }
  first(t, ta) {
    const L = this.world.look,
      cam = this.camAt(t)
    for (const o of this.eng.overlay.children) o.visible = false
    for (const o of [this.phone.hello, ...this.phone.thanks]) o.group.visible = false
    this.phone.disc2.visible = false
    const [yaw, pitch, dist, x, y, z, fov] = cam,
      s1 = shake(t, LAND, 0.055),
      s2 = shake(t, HINDI + 0.2, 0.03)
    orbit(this.eng, { yaw, pitch, dist, at: [x + s1[0] + s2[0], y + s1[1] + s2[1], z], fov })
    this.eng.lens.aperture = t < 3 ? 0.035 : 0.02
    const floods =
      t < LAND
        ? []
        : t < WHERE
          ? flood(t, LAND, C.lime)
          : t < HINDI
            ? flood(t, WHERE, C.ink)
            : flood(t, HINDI + 0.06, C.wall, [0, 2.6, -1])
    const base =
      t < LAND ? C.cream : t < LAND + 0.8 ? C.cream : t < WHERE + 0.8 ? C.lime : t < HINDI + 0.86 ? C.ink : C.wall
    const ring = (at, power = -0.1, speed = 7) => {
      const s = t - at
      return s > 0 && s < 1.6
        ? [{ at: [0, 0], r: s * speed, w: 0.05 + s * 0.12, power: power * Math.exp(-s * 1.9) }]
        : []
    }
    const top = this.stage.set(base, floods, [
      ...ring(LAND, -0.28, 6),
      ...ring(LAND + 0.16, -0.16, 6),
      ...ring(WHERE, 0.5),
      ...ring(0.36, -0.1, 5),
    ])
    this.world.ground(top)
    const dark = clamp(prog(t, WHERE, WHERE + 0.4) - prog(t, HINDI, HINDI + 0.4))
    L.centre = t < 7.7 ? [0, 0.7, 0] : [0, 1.35, -0.5]
    L.radius = t < 7.7 ? 5.2 : t < HINDI ? 3.1 : 3.3
    L.rimInt = mix(1.2, 2.6, dark)
    this.signs.update(t, ta)
    this.voiceScene.group.visible = t < 8.7
    this.voiceScene.update(t)
  }
  /** Used by scripts/check-text.mjs only: how close settled type comes to the edge of the frame, in 1080p pixels. */
  checkText() {
    const out = {},
      V = new THREE.Vector3(),
      B = new THREE.Box3(),
      cam = this.eng.camera
    const measure = (name, t, nodes) => {
      const shot = this.shots.find((q) => t >= q.from && t < q.to)
      shot.update(t, t)
      cam.updateMatrixWorld()
      cam.updateProjectionMatrix()
      let x0 = 9,
        x1 = -9,
        y0 = 9,
        y1 = -9
      for (const n of nodes()) {
        n.updateWorldMatrix(true, true)
        n.traverse((o) => {
          if (!o.isMesh || !o.visible) return
          for (let q = o; q; q = q.parent) if (!q.visible) return
          o.geometry.boundingBox ?? o.geometry.computeBoundingBox()
          B.copy(o.geometry.boundingBox)
          for (let i = 0; i < 8; i++) {
            V.set(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z)
              .applyMatrix4(o.matrixWorld)
              .project(cam)
            x0 = Math.min(x0, V.x)
            x1 = Math.max(x1, V.x)
            y0 = Math.min(y0, V.y)
            y1 = Math.max(y1, V.y)
          }
        })
      }
      const e = { left: (x0 + 1) * 960, right: (1 - x1) * 960, bottom: (y0 + 1) * 540, top: (1 - y1) * 540 }
      out[`${t.toFixed(1)} ${name}`] =
        Object.entries(e)
          .map(([k, v]) => `${k} ${Math.round(v)}`)
          .join('  ') + (Math.min(...Object.values(e)) < 24 ? '   <-- tight' : '')
    }
    const v = this.voiceScene,
      letters = () => v.letters.map((l) => l.node).filter((n) => n.visible)
    for (const t of [2.4, 3.0, 3.5, 3.9]) measure('Where is the hospital?', t, letters)
    for (const t of [5.9, 6.6, 7.3]) measure('HOSPITAL WHERE', t, letters)
    for (const t of [8.4, 9.5, 10.8]) measure('HOSPITAL poster', t, () => [this.signs.hospital.rows[0]])
    for (const t of [11.6, 12.5, 13.7]) measure('WHERE poster', t, () => [this.signs.where.rows[0]])
    for (const t of [14.6, 15.4, 16.4, 17.4])
      measure('namaste', t, () => this.signs.hindi.hang.map((h) => h.node).concat(this.signs.hindi.group.children[0]))
    const p = this.phone
    for (const t of [19.5, 20.2]) measure('Talk or type', t, () => [p.heads[0].group])
    for (const t of [21.2, 21.9]) measure('Every sign, captioned', t, () => [p.heads[1].group])
    for (const t of [23.3, 24.2, 24.9]) measure('Too fast', t, () => [p.heads[2].group, ...p.speeds])
    for (const t of [19, 20.2, 21.2, 21.8]) measure('phone', t, () => [p.phone.children[0]])
    for (const t of [28.0, 28.8, 29.5]) measure('200 tiles', t, () => this.crowd.people.map((q) => q.a.root))
    for (const t of [31.5, 33, 34.5, 35.5]) measure('Sign back', t, () => [this.points.text])
    for (const t of [32.2, 33.8, 35.2]) measure('brackets', t, () => this.points.corners)
    for (const t of [37.8, 40, 42.5, 44.9])
      measure('logo and name', t, () => [this.logo.name, ...this.logo.pieces, ...(t > 42 ? [this.logo.badge] : [])])
    return out
  }
  /** Used by scripts/check-signs.mjs only. */
  checkSigns() {
    const report = {},
      deg = 180 / Math.PI,
      hero = this.hero,
      V = new THREE.Vector3()
    // 1. The eased track against the raw key poses.
    for (const token of ['HOSPITAL', 'WHERE', 'HELLO', 'THANK_YOU', 'Y-A-P', 'WELCOME']) {
      const raw = bakeSign(token, (x) => hero.bones.has(x)),
        tr = hero.track(token)
      let worst = 0,
        sum = 0,
        n = 0,
        hand = 0
      const raws = (i) => raw.samples[Math.min(raw.samples.length - 1, i)],
        w = tr.width
      for (const k of raw.keys) {
        const i = Math.round(k * 60),
          hold = Math.min(tr.count - 1, i + 5)
        const a = raws(hold)
        for (let j = 0; j < w; j++) {
          const d = Math.abs(a[j] - tr.data[hold * w + j]) * deg
          worst = Math.max(worst, d)
          sum += d
          n++
        }
      }
      report[token] = {
        keyPoses: raw.keys.length,
        joints: tr.bones.length,
        worstDegreesOff: +worst.toFixed(2),
        meanDegreesOff: +(sum / n).toFixed(3),
      }
    }
    // 2. What the film plays, second by second: time only runs forward, and the whole sign is shown.
    const seen = {},
      cut = []
    const joints = [
      'LeftHand',
      'RightHand',
      'LeftHandIndex4',
      'RightHandIndex4',
      'LeftHandMiddle4',
      'RightHandMiddle4',
      'LeftHandPinky4',
      'RightHandPinky4',
      'LeftHandThumb4',
      'RightHandThumb4',
    ]
    const plays = [
      [8.3, 17.72, (t) => this.signs.hands(t), () => this.hero],
      [20.6, 22.88, (t) => this.phone.hands(t), (t) => (t > 22.86 ? this.phone.hero : this.hero)],
      [22.9, 25.6, (t) => this.phone.hands(t), () => this.phone.hero],
      [31.2, 35.86, (t) => this.points.hands(t), () => this.phone.hero],
    ]
    let last = [null, 0],
      back = 0
    for (const [from, to, hands, who] of plays)
      for (let f = Math.ceil(from * FPS); f / FPS < to; f++) {
        const t = (f + 0.5) / FPS,
          [token, at] = hands(t)
        if (token === last[0] && at < last[1] - 1e-6 && !(token === 'THANK_YOU' && at < 0.1)) back++
        last = [token, at]
        const S = (seen[token] ??= { from: 9, to: 0, length: hero.track(token).duration, fastest: 0 })
        S.from = Math.min(S.from, at)
        S.to = Math.max(S.to, at)
        const n = hands(t + 0.01)
        if (n[0] === token) S.fastest = Math.max(S.fastest, (n[1] - at) / 0.01)
        const shot = this.shots.find((q) => t >= q.from && t < q.to)
        shot.update(t, t)
        this.eng.camera.updateMatrixWorld()
        this.eng.camera.updateProjectionMatrix()
        const a = who(t)
        const m = shot.portal?.on && a === this.hero ? shot.portal.matrix.clone().invert() : null
        if (a.root.visible)
          for (const j of joints) {
            a.point(j, V)
            if (m) V.applyMatrix4(m)
            V.project(this.eng.camera)
            if (Math.abs(V.x) > 0.985 || Math.abs(V.y) > 0.985)
              cut.push(`${t.toFixed(2)} ${token} ${j} ${V.x.toFixed(2)},${V.y.toFixed(2)}`)
          }
      }
    for (const S of Object.values(seen)) for (const k of Object.keys(S)) S[k] = +S[k].toFixed(2)
    return { report, seen, framesThatRunBackwards: back, handsOutsideFrame: cut.length, examples: cut.slice(0, 12) }
  }
  samplesAt(t) {
    const fast = [
      [0.3, 0.95],
      [3.9, 5.75],
      [7.4, 8.35],
      [11, 11.5],
      [13.9, 14.75],
      [17.6, 18.8],
      [20.3, 20.9],
      [21.8, 23.2],
      [25, 25.8],
      [26.4, 28.1],
      [29.6, 30.95],
      [LOGO - 0.4, LOGO + 1.7],
      [LOGO + 5, LOGO + 5.9],
    ]
    return fast.some(([a, b]) => t >= a && t <= b) ? 20 : 12
  }
  draw(frame, n) {
    const t = (frame + 0.5) / FPS,
      shot = this.shots.find((s) => t >= s.from && t < s.to) ?? this.shots[this.shots.length - 1]
    sampling.n = n ?? this.samplesAt(t)
    this.eng.frame(t, sampling.n, shot)
    return shot
  }
}
window.film = new Film()
