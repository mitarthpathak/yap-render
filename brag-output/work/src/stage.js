// The studio floor and wall. Colour is exact brand colour; only shadows, floods and ripples touch it.
import * as THREE from 'three'
import { lin } from './engine.js'
const MAX_FLOODS = 3,
  MAX_RINGS = 4
export class Stage {
  constructor({ back = -6, height = 26, half = 40, front = 14 } = {}) {
    this.uniforms = THREE.UniformsUtils.merge([
      THREE.UniformsLib.lights,
      {
        base: { value: lin('#f5f1e9') },
        keyShadow: { value: 0.42 },
        domeShadow: { value: 0.62 },
        floodColour: { value: [...Array(MAX_FLOODS)].map(() => new THREE.Color()) },
        floodAt: { value: [...Array(MAX_FLOODS)].map(() => new THREE.Vector4(0, 0, 0, -1)) },
        floodBlur: { value: Array(MAX_FLOODS).fill(0) },
        rings: { value: [...Array(MAX_RINGS)].map(() => new THREE.Vector4(0, 0, -1, 0)) },
        ringPower: { value: Array(MAX_RINGS).fill(0) },
        phase: { value: 0 },
        softness: { value: new THREE.Vector2(9, 10) },
        nFloods: { value: 0 },
        nRings: { value: 0 },
      },
    ])
    this.material = new THREE.ShaderMaterial({
      lights: true,
      side: THREE.DoubleSide,
      uniforms: this.uniforms,
      vertexShader: `#include <common>\n#include <shadowmap_pars_vertex>\nvarying vec3 vW; void main(){\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n vW = (modelMatrix * vec4(position, 1.0)).xyz;\n#include <shadowmap_vertex>\n}`,
      fragmentShader: `#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>
        varying vec3 vW; uniform vec3 base; uniform float keyShadow, domeShadow; uniform vec3 floodColour[${MAX_FLOODS}]; uniform vec4 floodAt[${MAX_FLOODS}]; uniform float floodBlur[${MAX_FLOODS}]; uniform vec4 rings[${MAX_RINGS}]; uniform float ringPower[${MAX_RINGS}]; uniform float phase; uniform vec2 softness; uniform int nFloods, nRings;
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
        float soft(sampler2DShadow m, vec2 size, float bias, float radius, vec4 co){ co.xyz /= co.w; co.z += bias; if (co.x < 0.0 || co.x > 1.0 || co.y < 0.0 || co.y > 1.0 || co.z > 1.0) return 1.0;
          float phi = interleavedGradientNoise(gl_FragCoord.xy) * PI2 + phase, r = radius / size.x, a = 0.0; for (int i = 0; i < 5; i++) a += texture(m, vec3(co.xy + vogelDiskSample(i, 5, phi) * r, co.z)); 
          vec2 e = smoothstep(vec2(0.0), vec2(0.06), co.xy) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - co.xy); return mix(1.0, a * 0.2, e.x * e.y); }
        #endif
        void main(){
          vec3 c = base;
          for (int i = 0; i < ${MAX_FLOODS}; i++) { if (i >= nFloods) break; float d = length(vW - floodAt[i].xyz); float e = min(fwidth(d), 0.06) + floodBlur[i] + 1e-5; c = mix(c, floodColour[i], 1.0 - smoothstep(-e, e, d - floodAt[i].w)); }
          for (int i = 0; i < ${MAX_RINGS}; i++) { if (i >= nRings) break; float d = abs(length(vW.xz - rings[i].xy) - rings[i].z); c *= 1.0 + ringPower[i] * exp(-d * d / (rings[i].w * rings[i].w + 1e-6)) * step(vW.y, 0.02); }
          float s0 = 1.0, s1 = 1.0;
          #ifdef USE_SHADOWMAP
            #if NUM_DIR_LIGHT_SHADOWS > 1
            s0 = soft(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias, softness.x, vDirectionalShadowCoord[0]);
            s1 = soft(directionalShadowMap[1], directionalLightShadows[1].shadowMapSize, directionalLightShadows[1].shadowBias, softness.y, vDirectionalShadowCoord[1]);
            #endif
          #endif
          // Shadows keep the hue of the stage instead of going grey.
          vec3 hue = pow(c / max(max(c.r, c.g), max(c.b, 1e-3)), vec3(0.45));
          vec3 dark = c * hue * 0.22;
          float k = 1.0 - (1.0 - keyShadow * (1.0 - s0)) * (1.0 - domeShadow * (1.0 - s1));
          gl_FragColor = vec4(mix(c, dark, k), 1.0);
        }`,
    })
    // One continuous sweep: floor, curve, wall.
    const pts = []
    const R = 1.2
    pts.push([front, 0], [back + R, 0])
    for (let i = 1; i < 16; i++) {
      const a = ((i / 16) * Math.PI) / 2
      pts.push([back + R - Math.sin(a) * R, R - Math.cos(a) * R])
    }
    pts.push([back, R], [back, height])
    // Cut into pieces of at most 3 m: software rendering now and then flips a triangle that is 80 m long and 7 cm high.
    const rows = []
    for (let i = 0; i < pts.length - 1; i++) {
      const [z0, y0] = pts[i],
        [z1, y1] = pts[i + 1],
        n = Math.ceil(Math.hypot(z1 - z0, y1 - y0) / 3)
      for (let k = 0; k < n; k++) rows.push([z0 + ((z1 - z0) * k) / n, y0 + ((y1 - y0) * k) / n])
    }
    rows.push(pts[pts.length - 1])
    const N = Math.ceil((half * 2) / 3),
      pos = [],
      idx = []
    for (const [z, y] of rows) for (let j = 0; j <= N; j++) pos.push(-half + (2 * half * j) / N, y, z)
    for (let i = 0; i < rows.length - 1; i++)
      for (let j = 0; j < N; j++) {
        const p = i * (N + 1) + j,
          q = p + N + 1
        idx.push(p, p + 1, q, p + 1, q + 1, q)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    this.mesh = new THREE.Mesh(g, this.material)
    this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
  }
  set(base, floods = [], rings = []) {
    this.uniforms.base.value.copy(lin(base))
    let top = lin(base)
    this.uniforms.nFloods.value = floods.length
    this.uniforms.nRings.value = rings.length
    for (let i = 0; i < MAX_FLOODS; i++) {
      const f = floods[i]
      this.uniforms.floodAt.value[i].set(...(f ? [...f.at, f.r] : [0, 0, 0, -1]))
      this.uniforms.floodBlur.value[i] = f?.blur ?? 0
      if (f) {
        this.uniforms.floodColour.value[i].copy(lin(f.colour))
        if (f.r > 2.5) top = lin(f.colour)
      }
    }
    for (let i = 0; i < MAX_RINGS; i++) {
      const r = rings[i]
      this.uniforms.rings.value[i].set(...(r ? [r.at[0], r.at[1], r.r, r.w] : [0, 0, -1, 0]))
      this.uniforms.ringPower.value[i] = r ? r.power : 0
    }
    return top
  }
}
