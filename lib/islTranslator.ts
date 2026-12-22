import { textToGloss } from '@/components/avatar/textToGloss'
import { MAX_ONLINE_TEXT_LENGTH, sanitizeTokens } from './islVocabulary'

export type TranslationMode = 'online' | 'offline'

export type TranslationResult = {
  tokens: string[]
  glossText: string
  mode: TranslationMode
  // words which offline engine cant sign (other scripts, emoji)
  skipped?: string[]
}

const UNSUPPORTED_CHARACTER = /[^\u0000-ɏऀ-ॿ -⁯\s]/

export function unsupportedWords(text: string): string[] {
  return text.split(/\s+/).filter((word) => UNSUPPORTED_CHARACTER.test(word))
}

const API_ENDPOINT = '/api/translate-isl'
const API_TIMEOUT_MS = 3000

// thrown when a newer request replace this one
export class TranslationAbortedError extends Error {
  constructor() {
    super('translation aborted')
    this.name = 'TranslationAbortedError'
  }
}

// rule based, works without internet
export function translateOffline(text: string): TranslationResult {
  const skipped = unsupportedWords(text)
  try {
    const result = textToGloss(text) as { tokens?: string[]; glossText?: string }
    const tokens = sanitizeTokens(result?.tokens ?? [])
    if (tokens.length > 0) {
      return { tokens, glossText: tokens.join(' '), mode: 'offline', skipped }
    }
  } catch (error) {
    console.warn('[ISL] offline engine threw, falling back to raw text:', error)
  }
  const fallback = sanitizeTokens(text.toUpperCase().split(/\s+/))
  return { tokens: fallback, glossText: fallback.join(' '), mode: 'offline', skipped }
}

function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

// try gemini first with 3s timeout, on any error use the offline engine so avatar never get stuck.
// only throws TranslationAbortedError when caller cancel it
export async function translateToGloss(
  text: string,
  externalSignal?: AbortSignal,
): Promise<TranslationResult> {
  const trimmed = text.trim()
  if (!trimmed) return { tokens: [], glossText: '', mode: 'offline' }

  if (externalSignal?.aborted) throw new TranslationAbortedError()
  if (isOffline()) return translateOffline(trimmed)
  // api dont take longer text so sign all of it offline
  if (trimmed.length > MAX_ONLINE_TEXT_LENGTH) return translateOffline(trimmed)

  const controller = new AbortController()
  const abortForExternal = () => controller.abort()
  externalSignal?.addEventListener('abort', abortForExternal)
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS)

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed }),
      signal: controller.signal,
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`translate-isl responded ${response.status}`)
    }

    const data = (await response.json()) as { tokens?: unknown; error?: string }
    const tokens = sanitizeTokens(data?.tokens)
    if (tokens.length === 0) {
      throw new Error(data?.error || 'translate-isl returned no tokens')
    }

    return { tokens, glossText: tokens.join(' '), mode: 'online' }
  } catch (error) {
    if (externalSignal?.aborted) throw new TranslationAbortedError()

    const reason = error instanceof Error ? error.message : String(error)
    const timedOut = controller.signal.aborted
    console.warn(
      `[ISL] AI translation ${timedOut ? 'timed out' : 'failed'} (${reason}); using offline engine.`,
    )
    return translateOffline(trimmed)
  } finally {
    clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', abortForExternal)
  }
}
