// queue rules for signs, no three.js here so tests can run it without browser
import { defaultPose } from './animations/defaultPose'

export type Axis = 'x' | 'y' | 'z'
// [bone, rotation, axis, target, direction], direction is only for info
export type SignInstruction = [string, 'rotation', Axis, number, '+' | '-']
export type SignFrame = SignInstruction[]
export type BoneDelta = Record<Axis, number>
export type SignRuntimeLike = { animations: SignFrame[]; characters: string[]; pending: boolean }

export type AvatarRequest = { id: number; phrase: string; append: boolean }

export const canonicalBone = (bone: string) => bone.replace(/^mixamorig:?/, '')
const axisKey = (bone: string, axis: Axis) => `${canonicalBone(bone)}|${axis}`

// every sign start and end on this pose
export const REST_POSE: ReadonlyMap<string, number> = (() => {
  const runtime: SignRuntimeLike = { animations: [], characters: [], pending: true }
  defaultPose(runtime)
  const rest = new Map<string, number>()
  for (const frame of runtime.animations) for (const [bone, , axis, target] of frame) rest.set(axisKey(bone, axis), target)
  return rest
})()

export function restValue(bone: string, axis: Axis) {
  return REST_POSE.get(axisKey(bone, axis)) ?? 0
}

// one target per bone axis in a frame, last one wins. CONFUSED had two and the queue was getting freeze
export function normalizeFrame(frame: SignFrame): SignFrame {
  const byAxis = new Map<string, SignInstruction>()
  for (const instruction of frame) {
    const key = axisKey(instruction[0], instruction[2])
    byAxis.delete(key)
    byAxis.set(key, instruction)
  }
  return [...byAxis.values()]
}

// queue one sign, if some joint is not back at rest then add a closing frame. returns frame count
export function appendSignFrames(runtime: SignRuntimeLike, play: (runtime: SignRuntimeLike) => void): number {
  const before = runtime.animations.length
  play(runtime)
  const frames = runtime.animations.splice(before).map(normalizeFrame).filter((frame) => frame.length > 0)
  if (!frames.length) return 0
  const finalTargets = new Map<string, SignInstruction>()
  for (const frame of frames) for (const instruction of frame) finalTargets.set(axisKey(instruction[0], instruction[2]), instruction)
  const closing: SignFrame = []
  for (const [bone, , axis, target] of finalTargets.values()) {
    const rest = restValue(bone, axis)
    if (Math.abs(target - rest) > 1e-9) closing.push([bone, 'rotation', axis, rest, rest > target ? '+' : '-'])
  }
  if (closing.length) frames.push(closing)
  runtime.animations.push(...frames)
  return frames.length
}

// move each bone max `step` radians to its target. +/- flags in tables were wrong in many places so we ignore them.
// bones not in rig are dropped, returns true when frame is done
export function advanceFrame(frame: SignFrame, deltaFor: (bone: string) => BoneDelta | undefined, step: number, moved?: Set<string>): boolean {
  for (let index = 0; index < frame.length;) {
    const [bone, , axis, target] = frame[index]
    const delta = deltaFor(bone)
    if (!delta) {
      frame.splice(index, 1)
      continue
    }
    const value = delta[axis]
    const next = value < target ? Math.min(value + step, target) : Math.max(value - step, target)
    if (next !== value) {
      delta[axis] = next
      moved?.add(bone)
    }
    if (next === target) frame.splice(index, 1)
    else index += 1
  }
  return frame.length === 0
}

// same signing speed on any refresh rate
export function stepForElapsed(elapsedMs: number, speed: number) {
  const nominalFrame = 1000 / 60
  return 0.05 * speed * (Math.min(Math.max(elapsedMs, 0), 100) / nominalFrame)
}
