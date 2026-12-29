// The app's own avatar (public/models/ybot.glb), driven by the app's own sign tables.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { bakeSign, restDeltas, TICK } from './signs.js'

const compact = (name) => name.replace(/^mixamorig:?/, '')
const E = new THREE.Euler(),
  Q = new THREE.Quaternion()
const REST = restDeltas()
const tracks = new Map()

/** A baked sign, eased a little: the key poses and their order stay exactly as authored. */
export function track(token, bones) {
  if (tracks.has(token)) return tracks.get(token)
  const raw = bakeSign(token, (b) => bones.has(b)),
    n = raw.samples.length,
    w = raw.bones.length * 3
  const flat = new Float32Array(n * w)
  raw.samples.forEach((s, i) => flat.set(s, i * w))
  const soft = new Float32Array(n * w),
    R = 7,
    sigma = 2.4,
    kern = [...Array(R * 2 + 1)].map((_, i) => Math.exp(-((i - R) ** 2) / (2 * sigma * sigma))),
    sum = kern.reduce((a, b) => a + b)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < w; j++) {
      let v = 0
      for (let k = -R; k <= R; k++) v += flat[Math.min(n - 1, Math.max(0, i + k)) * w + j] * kern[k + R]
      soft[i * w + j] = v / sum
    }
  const t = { ...raw, samples: undefined, data: soft, width: w, count: n }
  tracks.set(token, t)
  return t
}

export const materials = () => ({
  shell: new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.24, 0.63, 0.585),
    roughness: 0.4,
    clearcoat: 0.5,
    clearcoatRoughness: 0.24,
  }),
  joint: new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.05, 0.066, 0.07),
    roughness: 0.5,
    clearcoat: 0.2,
    clearcoatRoughness: 0.45,
  }),
})
const sources = {}
export async function loadAvatars(base, names = ['full', 'mid', 'low']) {
  const loader = new GLTFLoader()
  await Promise.all(
    names.map(async (n) => {
      sources[n] = (await loader.loadAsync(`${base}/avatar-${n}.glb`)).scene
    }),
  )
}

/** Shell and joints merged into one skinned mesh with vertex colours, so a crowd stays cheap to draw. */
const merged = new Map()
function mergedMesh(level) {
  if (merged.has(level)) return merged.get(level)
  const parts = []
  sources[level].traverse((o) => {
    if (o.isSkinnedMesh) parts.push(o)
  })
  const mats = materials()
  const geos = parts.map((o) => {
    const g = o.geometry.clone()
    for (const n of Object.keys(g.attributes))
      if (!['position', 'normal', 'skinIndex', 'skinWeight'].includes(n)) g.deleteAttribute(n)
    const c = (/Joint/i.test(o.name) || /Joint/i.test(o.material?.name ?? '') ? mats.joint : mats.shell).color,
      a = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
    g.setAttribute('color', new THREE.BufferAttribute(a, 3))
    return g
  })
  const entry = {
    geometry: mergeGeometries(geos),
    material: new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.42,
      clearcoat: 0.45,
      clearcoatRoughness: 0.26,
    }),
  }
  merged.set(level, entry)
  return entry
}
export class Avatar {
  constructor(level = 'full', mats = materials(), { crowd = false } = {}) {
    this.root = new THREE.Group()
    this.body = clone(sources[level])
    this.root.add(this.body)
    this.mats = mats
    this.bones = new Map()
    this.rest = new Map()
    this.body.traverse((o) => {
      if (o.isBone) {
        const n = compact(o.name)
        this.bones.set(n, o)
        this.rest.set(n, o.quaternion.clone())
      }
      if (o.isMesh) {
        o.material = /Joint/i.test(o.name) || /Joint/i.test(o.material?.name ?? '') ? mats.joint : mats.shell
        o.castShadow = o.receiveShadow = true
        o.frustumCulled = false
      }
    })
    if (crowd) {
      const parts = []
      this.body.traverse((o) => {
        if (o.isSkinnedMesh) parts.push(o)
      })
      const one = mergedMesh(level)
      parts[0].geometry = one.geometry
      parts[0].material = one.material
      parts.slice(1).forEach((o) => o.removeFromParent())
    }
    this.neutral()
  }
  set(name, x, y, z) {
    const b = this.bones.get(name)
    if (!b) return
    E.set(x, y, z)
    b.quaternion.copy(this.rest.get(name)).multiply(Q.setFromEuler(E))
  }
  /** Every pose starts from the same rest, so a frame never depends on the frames before it. */
  neutral() {
    for (const [n, b] of this.bones) b.quaternion.copy(this.rest.get(n))
    for (const [n, d] of REST) this.set(n, d.x, d.y, d.z)
  }
  track(token) {
    return track(token, this.bones)
  }
  /** Pose of a sign `time` seconds into it, at the app's normal speed. */
  sign(token, time) {
    this.neutral()
    const t = this.track(token),
      f = Math.min(t.count - 1, Math.max(0, time / TICK)),
      i = Math.floor(f),
      k = f - i,
      j = Math.min(t.count - 1, i + 1)
    for (let b = 0; b < t.bones.length; b++) {
      const a = i * t.width + b * 3,
        c = j * t.width + b * 3,
        D = t.data
      this.set(
        t.bones[b],
        D[a] + (D[c] - D[a]) * k,
        D[a + 1] + (D[c + 1] - D[a + 1]) * k,
        D[a + 2] + (D[c + 2] - D[a + 2]) * k,
      )
    }
  }
  /** Path of one joint through a sign, 60 points a second, in the avatar's own space. */
  path(token, bone) {
    this.paths ??= new Map()
    const key = token + bone
    if (this.paths.has(key)) return this.paths.get(key)
    const t = this.track(token),
      out = new Float32Array(t.count * 3),
      v = new THREE.Vector3(),
      inv = new THREE.Matrix4()
    const keep = [...this.bones.values()].map((b) => [b, b.quaternion.clone()])
    for (let i = 0; i < t.count; i++) {
      this.sign(token, i * TICK)
      this.root.updateWorldMatrix(true, true)
      inv.copy(this.root.matrixWorld).invert()
      this.bones
        .get(bone)
        .getWorldPosition(v)
        .applyMatrix4(inv)
        .toArray(out, i * 3)
    }
    for (const [b, q] of keep) b.quaternion.copy(q)
    this.paths.set(key, out)
    return out
  }
  /** Breathing and a slight weight shift, small enough not to touch the sign. */
  alive(time, amount = 1, phase = 0) {
    const s = Math.sin(time * 1.9 + phase) * 0.011 * amount,
      q = Math.sin(time * 0.93 + phase * 1.7) * 0.012 * amount
    for (const [n, x, z] of [
      ['Spine', s, q],
      ['Spine2', s * 0.8, -q * 0.5],
      ['Head', -s * 1.2, -q * 0.9],
    ]) {
      const b = this.bones.get(n)
      if (b) b.quaternion.multiply(Q.setFromEuler(E.set(x, 0, z)))
    }
  }
  point(name, target = new THREE.Vector3()) {
    this.root.updateWorldMatrix(true, true)
    return this.bones.get(name).getWorldPosition(target)
  }
}
