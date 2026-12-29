// The app's real phone interface as solid tiles.
import * as THREE from 'three'
import { lin } from './engine.js'
import { extrude } from './type3d.js'
import { roundRect, over } from './kit.js'
import { C } from './engine.js'
export const UNIT = 2.3 / 844 // screen height in world units per css pixel
let rects
const tex = {}
const hex = (rgb) => {
  const m = rgb.match(/[\d.]+/g).map(Number),
    h =
      '#' +
      m
        .slice(0, 3)
        .map((v) => Math.round(v).toString(16).padStart(2, '0'))
        .join('')
  return m[3] === undefined || m[3] === 1 ? h : over(h, C.ink, m[3])
}
export async function loadUi(base) {
  rects = await (await fetch(`${base}/ui.json`)).json()
  await Promise.all(
    Object.keys(rects).map(async (n) => {
      const img = new Image()
      img.src = `${base}/${n}.png`
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      const g = c.getContext('2d')
      if (n !== 'brand') {
        g.fillStyle = /,\s*0\.\d+\)$/.test(rects[n].bg) ? C.ink : hex(rects[n].bg)
        g.fillRect(0, 0, c.width, c.height)
      }
      g.drawImage(img, 0, 0)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      t.generateMipmaps = true
      t.minFilter = THREE.LinearMipmapLinearFilter
      tex[n] = t
    }),
  )
}
/** One interface element: position is its place on the screen, relative to the screen's centre. */
export function tile(name, depth = 0.03) {
  const r = rects[name],
    w = r.w * UNIT,
    h = r.h * UNIT,
    node = new THREE.Group()
  node.home = new THREE.Vector3((r.x + r.w / 2 - 195) * UNIT, (422 - r.y - r.h / 2) * UNIT, 0)
  node.w = w
  node.h = h
  if (name === 'brand') {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex[name], transparent: true, roughness: 0.7, alphaTest: 0.02 }),
    )
    node.add(m)
    node.position.copy(node.home)
    return node
  }
  const bg = hex(r.bg),
    geo = extrude([roundRect(w, h, Math.max(0.004, r.radius * UNIT))], {
      depth,
      bevel: Math.min(0.006, depth / 3),
      curve: 16,
    }),
    P = geo.attributes.position,
    uv = new Float32Array(P.count * 2)
  for (let i = 0; i < P.count; i++) {
    uv[i * 2] = P.getX(i) / w + 0.5
    uv[i * 2 + 1] = P.getY(i) / h + 0.5
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geo.translate(0, 0, depth / 2)
  const front = new THREE.MeshPhysicalMaterial(
    name === 'panel'
      ? { color: lin(bg), roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35 }
      : { map: tex[name], roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.35 },
  )
  const m = new THREE.Mesh(geo, [
    front,
    new THREE.MeshPhysicalMaterial({ color: lin(bg).multiplyScalar(0.82), roughness: 0.55 }),
  ])
  m.castShadow = m.receiveShadow = true
  node.add(m)
  node.front = front
  node.position.copy(node.home)
  return node
}
export const texture = (name) => tex[name]
