// rate limits for the ai routes. its all in memory so every server instance has its own count

export class BodyTooLargeError extends Error {
  constructor() {
    super('Request body is too large.')
    this.name = 'BodyTooLargeError'
  }
}

// stop reading when body is bigger then maxBytes
export async function readBodyText(request: Request, maxBytes: number): Promise<string> {
  const declared = Number(request.headers.get('content-length'))
  if (Number.isFinite(declared) && declared > maxBytes) throw new BodyTooLargeError()
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel().catch(() => {})
      throw new BodyTooLargeError()
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
  return new TextDecoder().decode(bytes)
}

export type RateDecision = { allowed: true } | { allowed: false; retryAfterSeconds: number }

export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const windows = new Map<string, { count: number; resetAt: number }>()
  return (key: string, now = Date.now()): RateDecision => {
    let entry = windows.get(key)
    if (!entry || now >= entry.resetAt) {
      if (!entry && windows.size >= maxKeys) {
        for (const [tracked, value] of windows) if (now >= value.resetAt) windows.delete(tracked)
        // too many clients, refuse insted of growing forever
        if (windows.size >= maxKeys) return { allowed: false, retryAfterSeconds: Math.ceil(windowMs / 1000) }
      }
      entry = { count: 0, resetAt: now + windowMs }
      windows.set(key, entry)
    }
    if (entry.count >= limit) return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) }
    entry.count += 1
    return { allowed: true }
  }
}

export function createConcurrencyLimit(max: number) {
  let active = 0
  return {
    acquire(): (() => void) | null {
      if (active >= max) return null
      active += 1
      let released = false
      return () => { if (!released) { released = true; active -= 1 } }
    },
    get active() { return active },
  }
}

// ip from the proxy header, if its missing everyone share one bucket
export function clientKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown-client'
}

// only log the error type, never user text
export function describeError(error: unknown) {
  const { name, status } = (error && typeof error === 'object' ? error : {}) as { name?: unknown; status?: unknown }
  if (typeof name !== 'string') return 'non-error rejection'
  return `${name}${typeof status === 'number' ? ` (status ${status})` : ''}`
}

export function isRateLimitError(error: unknown) {
  const { message, status } = (error && typeof error === 'object' ? error : {}) as { message?: unknown; status?: unknown }
  return status === 429 || (typeof message === 'string' && /quota|rate.?limit|resource.?exhausted|\b429\b/i.test(message))
}
