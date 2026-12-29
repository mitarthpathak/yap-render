export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a, b, k) => a + (b - a) * k
export const prog = (t, a, b) => clamp((t - a) / (b - a))
export const smooth = (k) => k * k * (3 - 2 * k)
export const inOut = (k, p = 3) => (k < 0.5 ? 0.5 * (2 * k) ** p : 1 - 0.5 * (2 - 2 * k) ** p)
export const out = (k, p = 3) => 1 - (1 - k) ** p
export const expo = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k))
export const into = (k, p = 3) => k ** p
/** Damped spring from 0 to 1. The app's own stage type uses stiffness 420, damping 30. */
export function spring(t, k = 420, c = 30, m = 1) {
  if (t <= 0) return 0
  const w = Math.sqrt(k / m),
    z = c / (2 * Math.sqrt(k * m))
  if (z < 1) {
    const d = w * Math.sqrt(1 - z * z)
    return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t))
  }
  return 1 - Math.exp(-w * t) * (1 + w * t)
}
/** Falls from 1 to 0 and bounces, in `d` seconds. */
export function bounce(k) {
  k = clamp(k)
  const n = 7.5625,
    d = 2.75
  let x = k
  if (x < 1 / d) return n * x * x
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375
  return n * (x -= 2.625 / d) * x + 0.984375
}
/** Keyframes: [[time, value, ease?], ...]. Values are numbers or arrays. */
export function keys(t, list) {
  if (t <= list[0][0]) return list[0][1]
  for (let i = 1; i < list.length; i++)
    if (t < list[i][0]) {
      const [a, va] = list[i - 1],
        [b, vb, e = inOut] = list[i],
        k = e(clamp((t - a) / (b - a)))
      return Array.isArray(va) ? va.map((v, j) => mix(v, vb[j], k)) : mix(va, vb, k)
    }
  return list[list.length - 1][1]
}
export const noise = (x, seed = 0) => {
  const s = Math.sin(x * 127.1 + seed * 311.7) * 43758.5453
  return s - Math.floor(s)
}
