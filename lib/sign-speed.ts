// The signing speed is a display preference remembered per browser, shared by
// the translator and the sign library. Storage can be blocked (private windows,
// site data off) and then throws from localStorage, so every access is guarded
// and a missing or invalid value falls back to the default. Kept free of React
// so the rules can be unit-tested under `node --test`.

export const SIGN_SPEED_KEY = 'yap-render-sign-speed'
export const DEFAULT_SIGN_SPEED = 1
export const MIN_SIGN_SPEED = 0.5
export const MAX_SIGN_SPEED = 3

/** True when `value` is a speed the SpeedControl slider can show (0.5 to 3). */
export function isSignSpeed(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= MIN_SIGN_SPEED && value <= MAX_SIGN_SPEED
}

/** The saved signing speed, or the default when storage is blocked or holds anything else. */
export function readSignSpeed(): number {
  try {
    const raw = window.localStorage.getItem(SIGN_SPEED_KEY)
    if (raw === null) return DEFAULT_SIGN_SPEED
    const parsed = Number(raw)
    return isSignSpeed(parsed) ? parsed : DEFAULT_SIGN_SPEED
  } catch {
    return DEFAULT_SIGN_SPEED
  }
}

/** Save the signing speed. Without storage the choice lasts for this visit only. */
export function writeSignSpeed(speed: number): void {
  try {
    window.localStorage.setItem(SIGN_SPEED_KEY, String(speed))
  } catch {
    /* Storage is optional. */
  }
}
