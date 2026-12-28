import type { Bone, PerspectiveCamera } from 'three'

export const CAMERA_FOV = 31
/** World height visible per unit of camera distance. */
const VIEW_HEIGHT = 2 * Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180)
// The resting avatar in world units: top of the head, hips, and the width that
// keeps both hands on screen while signing.
const HEAD_TOP = 0.95,
  HIPS = 0,
  SIGNING_WIDTH = 1.16,
  HUMAN_SIGNING_WIDTH = 1.32

/**
 * Places the camera. A container can set --avatar-head and --avatar-hips (px
 * from the canvas's top and bottom, unitless) to fit the avatar between
 * overlays; otherwise it gets the standard head-to-hips framing.
 */
export function frameAvatar(
  camera: PerspectiveCamera,
  mount: HTMLElement,
  width: number,
  height: number,
  human: boolean,
) {
  const style = getComputedStyle(mount)
  let head = parseFloat(style.getPropertyValue('--avatar-head')),
    hips = parseFloat(style.getPropertyValue('--avatar-hips'))
  if (!Number.isFinite(head) || !Number.isFinite(hips)) {
    if (!human) {
      camera.position.set(0, 0.62, 3)
      return
    }
    // Leave the badge and the raised hand in HELLO above the hairline.
    head = Math.max(68, height * 0.15)
    hips = 0
  }
  const pixelsPerUnit = Math.max(
    120,
    Math.min(width / (human ? HUMAN_SIGNING_WIDTH : SIGNING_WIDTH), (height - head - hips) / (HEAD_TOP - HIPS)),
  )
  // Tall screens leave room to spare; most of it goes below the avatar.
  const top = head + 0.3 * Math.max(0, height - head - hips - pixelsPerUnit * (HEAD_TOP - HIPS))
  camera.position.set(0, HEAD_TOP + (top - height / 2) / pixelsPerUnit, height / pixelsPerUnit / VIEW_HEIGHT)
}

// The final knuckle ends just before the fingertip. Include that length plus
// a small margin, even when a hand is closer to the lens than the torso.
const FINGER_MARGIN = 0.055

/** Closest camera distance that keeps the signing hands inside all four edges. */
export function handDistance(hands: readonly Bone[], camera: PerspectiveCamera, restDistance: number) {
  let distance = restDistance
  for (const bone of hands) {
    // Read the translation from the updated world matrix without allocating per frame.
    const world = bone.matrixWorld.elements
    const halfWidth = Math.abs(world[12]) + FINGER_MARGIN
    const halfHeight = Math.abs(world[13] - camera.position.y) + FINGER_MARGIN
    const viewHeight = 2 * Math.max(halfWidth / camera.aspect, halfHeight)
    distance = Math.max(distance, world[14] + viewHeight / VIEW_HEIGHT)
  }
  return distance
}
