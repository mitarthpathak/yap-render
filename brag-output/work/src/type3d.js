// Solid letters from shaped font outlines.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
let data
export const loadGlyphs = async (url) => {
  data = await (await fetch(url)).json()
}
const inside = (p, poly) => {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j]
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c
  }
  return c
}
export function toShapes(cmds) {
  const paths = []
  let path
  for (const [op, ...v] of cmds) {
    if (op === 'M') {
      path = new THREE.Path()
      path.moveTo(...v)
      paths.push(path)
    } else if (op === 'L') path.lineTo(...v)
    else if (op === 'Q') path.quadraticCurveTo(...v)
    else if (op === 'C') path.bezierCurveTo(...v)
    else if (op === 'Z') path.closePath()
  }
  const items = paths.map((p) => ({ p, pts: p.getPoints(12) })).filter((i) => i.pts.length > 3)
  for (const it of items) {
    it.depth = items.filter((o) => o !== it && inside(it.pts[0], o.pts)).length
    it.area = Math.abs(THREE.ShapeUtils.area(it.pts))
  }
  const shapes = []
  for (const it of items.filter((i) => i.depth % 2 === 0)) {
    const s = new THREE.Shape()
    s.curves = it.p.curves
    s.currentPoint = it.p.currentPoint
    it.shape = s
    shapes.push(s)
  }
  for (const it of items.filter((i) => i.depth % 2 === 1)) {
    const host = items.filter((o) => o.shape && inside(it.pts[0], o.pts)).sort((a, b) => a.area - b.area)[0]
    host?.shape.holes.push(it.p)
  }
  return shapes
}
export function extrude(shapes, { depth = 0.16, bevel = 0.009, curve = 12 } = {}) {
  const raw = new THREE.ExtrudeGeometry(shapes, {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel * 0.55,
    bevelSegments: 3,
    curveSegments: curve,
  })
  raw.translate(0, 0, bevel - depth / 2)
  raw.clearGroups()
  const g = toCreasedNormals(raw, 0.62),
    P = g.attributes.position.array,
    N = g.attributes.normal.array,
    z = depth / 2 - 1e-5
  // Flat faces get one exact normal, so light never bends across them. Face and rounded edge share a colour; the sides have their own.
  const face = [],
    side = [],
    a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3()
  for (let i = 0; i < P.length / 9; i++) {
    const o = i * 9
    a.fromArray(P, o)
    b.fromArray(P, o + 3).sub(a)
    c.fromArray(P, o + 6).sub(a)
    b.cross(c).normalize()
    for (let v = 0; v < 3; v++) {
      const q = o + v * 3
      if (Math.abs(P[q + 2]) > z) {
        N[q] = N[q + 1] = 0
        N[q + 2] = Math.sign(P[q + 2])
      }
    }
    ;(Math.abs(b.z) > 0.2 ? face : side).push(i)
  }
  const pos = new Float32Array(P.length),
    nor = new Float32Array(P.length)
  let k = 0
  for (const i of [...face, ...side]) {
    pos.set(P.subarray(i * 9, i * 9 + 9), k)
    nor.set(N.subarray(i * 9, i * 9 + 9), k)
    k += 9
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  out.addGroup(0, face.length * 3, 0)
  out.addGroup(face.length * 3, side.length * 3, 1)
  return out
}
/** Flat type for captions, in pixels of a 1920x1080 frame. */
export function flat(font, text, { size = 48, material, align = 'center', tracking = 0 } = {}) {
  const f = data[font],
    line = f.lines[text]
  if (!line) throw new Error(`no glyphs for ${font} "${text}"`)
  const group = new THREE.Group()
  group.letters = []
  const width = (line.advance + tracking * (line.glyphs.length - 1)) * size,
    shift = align === 'center' ? -width / 2 : align === 'right' ? -width : 0
  line.glyphs.forEach((gl, i) => {
    const key = `flat|${font}|${text}|${i}`
    if (!cache.has(key)) cache.set(key, new THREE.ShapeGeometry(toShapes(gl.d), 8))
    const m = new THREE.Mesh(cache.get(key), material)
    m.scale.setScalar(size)
    m.position.x = shift + tracking * i * size
    m.homeX = m.position.x
    m.word = line.words?.[i] ?? 0
    m.frustumCulled = false
    group.add(m)
    group.letters.push(m)
  })
  group.width = width
  group.size = size
  group.words = Math.max(...group.letters.map((l) => l.word)) + 1
  return group
}
const cache = new Map()
/**
 * A word as a group of letters. Each letter is a pivot on the baseline at its own
 * centre, so it can hop, flip and tumble alone. size = font size in world units.
 */
export function word(
  font,
  text,
  { size = 1, depth = 0.16, bevel = 0.009, materials, align = 'center', tracking = 0 } = {},
) {
  const f = data[font],
    line = f.lines[text]
  if (!line) throw new Error(`no glyphs for ${font} "${text}"`)
  const group = new THREE.Group()
  group.letters = []
  const width = (line.advance + tracking * (line.glyphs.length - 1)) * size
  const shift = align === 'center' ? -width / 2 : align === 'right' ? -width : 0
  line.glyphs.forEach((gl, i) => {
    const key = [font, gl.c, JSON.stringify(gl.d).length, gl.x, text, depth, bevel].join('|')
    if (!cache.has(key)) {
      const geo = extrude(toShapes(gl.d), { depth, bevel })
      geo.computeBoundingBox()
      const cx = (geo.boundingBox.min.x + geo.boundingBox.max.x) / 2
      geo.translate(-cx, 0, 0)
      cache.set(key, { geo, cx })
    }
    const { geo, cx } = cache.get(key)
    const mesh = new THREE.Mesh(geo, materials)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.scale.setScalar(size)
    const pivot = new THREE.Group()
    pivot.add(mesh)
    pivot.position.x = shift + (cx + tracking * i) * size
    pivot.home = pivot.position.clone()
    pivot.mesh = mesh
    pivot.char = gl.c
    pivot.box = geo.boundingBox
    group.add(pivot)
    group.letters.push(pivot)
  })
  group.width = width
  group.capHeight = f.capHeight * size
  group.xHeight = f.xHeight * size
  return group
}
export const glyphData = () => data
