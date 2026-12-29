// The app's own sign tables and playback rules, baked into tracks that can be
// sampled at any time. Nothing here changes a sign.
import * as words from '@/components/avatar/animations/words'
import * as alphabets from '@/components/avatar/animations/alphabets'
import { NUMBER_ANIMATIONS } from '@/components/avatar/animations/numbers'
import { advanceFrame, appendSignFrames, canonicalBone, REST_POSE, stepForElapsed } from '@/components/avatar/signQueue'
import { SIGN_LIBRARY } from '@/lib/sign-library'

export const LIBRARY = typeof SIGN_LIBRARY !== 'undefined' ? SIGN_LIBRARY : []
export const TICK = 1 / 60
export const HOLD = 0.17 // the app holds each key pose this long

export function restDeltas() {
  const rest = new Map()
  for (const [key, value] of REST_POSE) {
    const [bone, axis] = key.split('|')
    if (!rest.has(bone)) rest.set(bone, { x: 0, y: 0, z: 0 })
    rest.get(bone)[axis] = value
  }
  return rest
}

/** Plays one token exactly as AvatarPlayer does at 60 Hz and records every joint angle. */
export function bakeSign(token, hasBone = () => true) {
  const runtime = { animations: [], characters: [], pending: true }
  const parts = []
  const word = token.includes('-') ? undefined : words[token]
  if (word) parts.push(appendSignFrames(runtime, word))
  else
    for (const character of token.replace(/-/g, '')) {
      const play = alphabets[character] ?? NUMBER_ANIMATIONS[character]
      if (play) parts.push(appendSignFrames(runtime, play))
    }
  const deltas = restDeltas()
  const deltaFor = (bone) => {
    const name = canonicalBone(bone)
    if (!hasBone(name)) return undefined
    if (!deltas.has(name)) deltas.set(name, { x: 0, y: 0, z: 0 })
    return deltas.get(name)
  }
  const queue = runtime.animations
  const used = new Set()
  for (const frame of queue)
    for (const [bone] of frame)
      if (hasBone(canonicalBone(bone))) {
        used.add(canonicalBone(bone))
        deltaFor(bone)
      }
  const bones = [...used]
  const samples = []
  const snap = () => samples.push(bones.flatMap((b) => [deltas.get(b).x, deltas.get(b).y, deltas.get(b).z]))
  const partStarts = [],
    keys = []
  let played = 0,
    now = 0,
    nextFrameAt = 0
  const bounds = parts.map((_, i) => parts.slice(0, i).reduce((a, b) => a + b, 0))
  snap()
  while (queue.length && now < 60000) {
    if (now >= nextFrameAt - 1e-6) {
      if (bounds.includes(played) && partStarts.length < bounds.filter((b) => b <= played).length)
        partStarts.push(now / 1000)
      if (advanceFrame(queue[0], deltaFor, stepForElapsed(1000 / 60, 1))) {
        queue.shift()
        played += 1
        keys.push(now / 1000 + TICK)
        nextFrameAt = now + 170
      }
    }
    now += 1000 / 60
    snap()
  }
  for (let i = 0; i < Math.round(HOLD * 60); i++) snap()
  return { token, bones, samples, duration: (samples.length - 1) * TICK, partStarts, keys }
}
