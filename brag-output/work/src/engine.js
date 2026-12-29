// A small offline renderer: each frame averages several renders with a jittered
// lens, light and time. That gives soft shadows, depth of field and motion blur.
import * as THREE from 'three'

// Each sub-render turns the shadow noise by another angle, so it averages out instead of showing as dots.
for (const k of ['shadowmap_pars_fragment'])
  THREE.ShaderChunk[k] = THREE.ShaderChunk[k]
    .replace(
      'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;',
      'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2 + ( shadowIntensity - 1.0 ) * 1000.0;',
    )
    .replaceAll('return mix( 1.0, shadow, shadowIntensity );', 'return shadow;')
if (
  !THREE.ShaderChunk.shadowmap_pars_fragment.includes('* 1000.0') ||
  !THREE.ShaderChunk.shadowmap_pars_fragment.includes('return shadow;')
)
  throw new Error('shadow patch did not apply')

export const FPS = 30
export const C = {
  cream: '#f5f1e9',
  ink: '#172020',
  coral: '#ef714f',
  lime: '#d9ed61',
  word: '#d9522d',
  wall: '#de5732',
} // word, wall: the coral, deep enough to read as letters on cream (3.6 : 1) or behind cream letters (3.1 : 1 as lit)
export const lin = (hex) => new THREE.Color(hex)

const halton = (i, b) => {
  let f = 1,
    r = 0
  while (i > 0) {
    f /= b
    r += f * (i % b)
    i = Math.floor(i / b)
  }
  return r
}
export function samplePattern(n) {
  // Time order is shuffled against lens and light so blur never lines up with a shadow step.
  const order = [...Array(n).keys()]
    .map((i) => ({ i, k: halton(i + 1, 7) }))
    .sort((a, b) => a.k - b.k)
    .map((o) => o.i)
  const disk = (u, v) => {
    const r = Math.sqrt(u),
      a = 2 * Math.PI * v
    return [r * Math.cos(a), r * Math.sin(a)]
  }
  return [...Array(n).keys()].map((i) => {
    const j = order[i]
    return {
      i,
      time: (i + 0.5) / n - 0.5,
      px: ((j + 0.5) / n - 0.5) * 1.15,
      py: (halton(j + 1, 2) - 0.5) * 1.15,
      lens: disk((j + 0.5) / n, halton(j + 1, 3)),
      key: disk(halton(j + 1, 2), halton(j + 1, 5)),
      dome: [(j + 0.5) / n, halton(j + 1, 3)],
    }
  })
}

/** One lit set: a scene, its lights and how they are aimed. */
export class World {
  constructor({ keyMap = 2048, domeMap = 1024 } = {}) {
    this.scene = new THREE.Scene()
    const mk = (size) => {
      const l = new THREE.DirectionalLight('#ffffff', 1)
      l.castShadow = true
      l.shadow.mapSize.set(size, size)
      l.shadow.bias = -0.0006
      l.shadow.normalBias = 0.018
      this.scene.add(l, l.target)
      return l
    }
    this.key = mk(keyMap)
    this.dome = mk(domeMap)
    this.rim = new THREE.DirectionalLight('#ffffff', 1)
    this.hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 0.5)
    this.scene.add(this.rim, this.rim.target, this.hemi)
    this.look = {
      keyDir: [0.45, 0.85, 1.0],
      keySize: 0.12,
      keyInt: 2.2,
      domeInt: 0.95,
      domeCone: 0.5,
      rimDir: [-0.8, 0.5, -0.9],
      rimInt: 1.3,
      hemiInt: 0.4,
      env: 0.34,
      centre: [0, 1, 0],
      radius: 3.5,
      keySoft: 2.5,
      domeSoft: 4,
    }
  }
  aim(s) {
    const L = this.look,
      c = new THREE.Vector3(...L.centre)
    const place = (light, dir, soft) => {
      light.position.copy(c).addScaledVector(dir, L.radius * 2.6 + 4)
      light.target.position.copy(c)
      const cam = light.shadow.camera
      cam.left = cam.bottom = -L.radius
      cam.right = cam.top = L.radius
      cam.near = 0.2
      cam.far = L.radius * 6 + 9
      cam.updateProjectionMatrix()
      light.shadow.radius = soft
      light.updateMatrixWorld()
      light.target.updateMatrixWorld()
    }
    const key = new THREE.Vector3(...L.keyDir).normalize(),
      u = new THREE.Vector3(0, 1, 0).cross(key).normalize(),
      v = key.clone().cross(u)
    place(
      this.key,
      key
        .clone()
        .addScaledVector(u, s.key[0] * L.keySize)
        .addScaledVector(v, s.key[1] * L.keySize)
        .normalize(),
      L.keySoft,
    )
    const r = Math.sqrt(s.dome[0] * L.domeCone),
      a = 2 * Math.PI * s.dome[1]
    place(
      this.dome,
      new THREE.Vector3(r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a) + 0.1).normalize(),
      L.domeSoft,
    )
    this.key.intensity = L.keyInt
    this.dome.intensity = L.domeInt
    this.hemi.intensity = L.hemiInt
    this.rim.intensity = L.rimInt
    this.rim.position.copy(c).add(new THREE.Vector3(...L.rimDir).multiplyScalar(8))
    this.rim.target.position.copy(c)
    this.scene.environmentIntensity = L.env
    this.key.shadow.intensity = this.dome.shadow.intensity = 1 + ((s.i * 2.399963) % 6.2831853) / 1000
    if (this.stage) this.stage.uniforms.phase.value = s.i * 2.399963
  }
  ground(colour) {
    this.hemi.groundColor.copy(colour).lerp(new THREE.Color(0.5, 0.5, 0.5), 0.35)
  }
}

export class Engine {
  constructor(canvas, w, h) {
    this.w = w
    this.h = h
    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: true,
    }))
    r.setPixelRatio(1)
    r.setSize(w, h, false)
    r.autoClear = false
    r.localClippingEnabled = true
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFShadowMap
    r.info.autoReset = false
    this.overlay = new THREE.Scene()
    this.overlayCam = new THREE.OrthographicCamera(-960, 960, 540, -540, -1000, 1000)
    this.camera = new THREE.PerspectiveCamera(30, w / h, 0.05, 200)
    this.innerCam = new THREE.PerspectiveCamera(30, w / h, 0.05, 200)
    this.innerCam.matrixAutoUpdate = this.innerCam.matrixWorldAutoUpdate = false
    const target = (type, depthBuffer) =>
      new THREE.WebGLRenderTarget(w, h, {
        type,
        depthBuffer,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
      })
    this.rt = target(THREE.HalfFloatType, true)
    this.inner = target(THREE.HalfFloatType, true)
    this.acc = target(THREE.FloatType, false)
    this.lens = { focus: 4, aperture: 0 }
    this.shutter = 0.5
    this.handShutter = 0.2
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
    this.quad.frustumCulled = false
    this.quadScene = new THREE.Scene()
    this.quadScene.add(this.quad)
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
    this.addMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
      uniforms: { t: { value: this.rt.texture }, k: { value: 1 } },
      vertexShader: vs,
      // Brand colours pass through untouched; only highlights above 0.92 roll off.
      fragmentShader:
        'varying vec2 vUv; uniform sampler2D t; uniform float k; void main(){ vec3 c = max(texture2D(t, vUv).rgb, 0.0); vec3 o = max(c - 0.92, 0.0); c = min(c, 0.92) + o * 0.08 / (o + 0.08); gl_FragColor = vec4(c * k, k); }',
    })
    this.outMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: { t: { value: this.acc.texture } },
      vertexShader: vs,
      fragmentShader:
        'varying vec2 vUv; uniform sampler2D t; float h(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); } void main(){ vec3 c = texture2D(t, vUv).rgb; vec3 s = mix(12.92 * c, 1.055 * pow(max(c, vec3(1e-6)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); s += (h(gl_FragCoord.xy) - 0.5) / 255.0; gl_FragColor = vec4(s, 1.0); }',
    })
    this.patterns = new Map()
  }
  view(position, target, fov = 30, roll = 0) {
    const c = this.camera
    c.fov = fov
    c.position.set(...position)
    c.up.set(0, 1, 0)
    c.lookAt(...target)
    if (roll) c.rotateZ(roll)
    this.lens.focus = c.position.distanceTo(new THREE.Vector3(...target))
  }
  applyLens(s) {
    const cam = this.camera
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    const p = cam.projectionMatrix.elements,
      lx = s.lens[0] * this.lens.aperture,
      ly = s.lens[1] * this.lens.aperture
    p[8] += (2 * s.px) / this.w - (p[0] * lx) / this.lens.focus
    p[9] += (2 * s.py) / this.h - (p[5] * ly) / this.lens.focus
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    cam.matrixWorld.multiply(new THREE.Matrix4().makeTranslation(lx, ly, 0))
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    cam.matrixWorldAutoUpdate = false
  }
  /** shot = { update(t, hands), world, portal?: { on, world, matrix } } where the portal is a second world seen through a window. */
  frame(time, n, shot) {
    const r = this.renderer
    if (!this.patterns.has(n)) this.patterns.set(n, samplePattern(n))
    r.setRenderTarget(this.acc)
    r.setClearColor('#000000', 0)
    r.clear()
    for (const s of this.patterns.get(n)) {
      this.camera.matrixWorldAutoUpdate = true
      shot.update(time + (s.time * this.shutter) / FPS, time + (s.time * this.handShutter) / FPS)
      this.applyLens(s)
      r.setClearColor('#000000', 1)
      if (shot.portal?.on) {
        const p = shot.portal,
          c = this.innerCam
        c.projectionMatrix.copy(this.camera.projectionMatrix)
        c.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse)
        c.matrixWorld.multiplyMatrices(p.matrix, this.camera.matrixWorld)
        c.matrixWorldInverse.copy(c.matrixWorld).invert()
        p.world.aim(s)
        r.setRenderTarget(this.inner)
        r.clear()
        r.render(p.world.scene, c)
      }
      shot.world.aim(s)
      r.setRenderTarget(this.rt)
      r.clear()
      r.render(shot.world.scene, this.camera)
      if (this.overlay.children.some((o) => o.visible)) {
        const o = this.overlayCam
        o.left = -960 + (s.px * 1920) / this.w
        o.right = 960 + (s.px * 1920) / this.w
        o.top = 540 + (s.py * 1080) / this.h
        o.bottom = -540 + (s.py * 1080) / this.h
        o.updateProjectionMatrix()
        r.clearDepth()
        r.render(this.overlay, o)
      }
      this.quad.material = this.addMat
      this.addMat.uniforms.k.value = 1 / n
      r.setRenderTarget(this.acc)
      r.render(this.quadScene, this.quadCam)
    }
    this.quad.material = this.outMat
    r.setRenderTarget(null)
    r.render(this.quadScene, this.quadCam)
  }
  pixels() {
    const gl = this.renderer.getContext(),
      out = new Uint8Array(this.w * this.h * 4)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.readPixels(0, 0, this.w, this.h, gl.RGBA, gl.UNSIGNED_BYTE, out)
    return out
  }
}

/** A photo studio to reflect: big softbox above, strips at the sides, mid-grey surroundings. */
export function studioEnvironment(renderer) {
  const s = new THREE.Scene()
  s.background = new THREE.Color(0.3, 0.3, 0.31)
  const panel = (w, h, pos, power) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(7, 5, [3, 7, 4], 7)
  panel(1.6, 8, [-8, 2, 1.5], 8)
  panel(1.2, 8, [8, 1.5, -2], 5)
  panel(9, 1.2, [0, 3.2, -8], 3.2)
  panel(5, 2.4, [-2, 1.2, 9], 1.3)
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(14, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.42, 0.42) }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -3
  s.add(floor)
  const pm = new THREE.PMREMGenerator(renderer),
    tex = pm.fromScene(s, 0.02).texture
  pm.dispose()
  return tex
}
