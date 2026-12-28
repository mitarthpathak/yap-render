/**
 * The exact set of canonical ISL gloss tokens the 3D avatar knows how to play.
 *
 * This is the single source of truth shared by:
 *  - the Gemini system prompt in `app/api/translate-isl/route.ts`
 *  - the client-side hybrid bridge in `lib/islTranslator.ts`
 *  - the direct-playback fast path in `components/avatar/AvatarPlayer.tsx`
 *
 * Keep it aligned with the exported animation names in
 * `components/avatar/animations/words.js`. Multi-word signs use an underscore
 * (THANK_YOU, HOW_MUCH, COME_IN, …) exactly as the animation module exports them.
 */
/** Longest text the online (Gemini) route accepts; longer text uses the offline engine whole. */
export const MAX_ONLINE_TEXT_LENGTH = 600

export const SUPPORTED_TOKENS: readonly string[] = [
  'YOU',
  'HOME',
  'TIME',
  'PERSON',
  'HELLO',
  'HELP',
  'PLEASE',
  'SORRY',
  'WELCOME',
  'GOOD',
  'BAD',
  'STOP',
  'WAIT',
  'COME',
  'GO',
  'WANT',
  'NEED',
  'LIKE',
  'KNOW',
  'UNDERSTAND',
  'ASK',
  'DRINK',
  'EAT',
  'WATER',
  'GIVE',
  'TAKE',
  'SHOW',
  'LOOK',
  'SEE',
  'LISTEN',
  'TALK',
  'START',
  'FINISH',
  'AGAIN',
  'SLEEP',
  'TOILET',
  'DOCTOR',
  'HOSPITAL',
  'ANSWER',
  'TELL',
  'FOOD',
  'PAIN',
  'SCHOOL',
  'CLASS',
  'TEACHER',
  'STUDENT',
  'BOOK',
  'READ',
  'WRITE',
  'STUDY',
  'LEARN',
  'EXAM',
  'QUESTION',
  'PROJECT',
  'COMPUTER',
  'COLLEGE',
  'PHONE',
  'MOBILE',
  'EMERGENCY',
  'DANGER',
  'SAFE',
  'POLICE',
  'WHAT',
  'WHY',
  'WHEN',
  'WHERE',
  'WHO',
  'HOW',
  'WHICH',
  'HOW_MUCH',
  'HOW_MANY',
  'ROAD',
  'CAR',
  'BUS',
  'TRAIN',
  'MARKET',
  'SHOP',
  'CITY',
  'VILLAGE',
  'PARK',
  'OFFICE',
  'MILK',
  'TEA',
  'COFFEE',
  'FRUIT',
  'VEGETABLE',
  'RICE',
  'BREAD',
  'BREAKFAST',
  'LUNCH',
  'DINNER',
  'HOUSE',
  'ROOM',
  'DOOR',
  'WINDOW',
  'CHAIR',
  'TABLE',
  'BAG',
  'CLOTHES',
  'KEY',
  'MONEY',
  'MAN',
  'WOMAN',
  'CHILD',
  'BOY',
  'GIRL',
  'PARENT',
  'FAMILY',
  'FRIEND',
  'NEIGHBOR',
  'MOTHER',
  'FATHER',
  'BROTHER',
  'SISTER',
  'NAME',
  'AGE',
  'LIVE',
  'WORK',
  'PLAY',
  'WALK',
  'RUN',
  'SIT',
  'STAND',
  'COME_IN',
  'GO_OUT',
  'OPEN',
  'CLOSE',
  'BRING',
  'SEND',
  'RECEIVE',
  'KEEP',
  'USE',
  'MAKE',
  'DO',
  'TRY',
  'NEED_HELP',
  'BEGIN',
  'CHANGE',
  'WAIT_MINUTE',
  'REMEMBER',
  'FORGET',
  'THINK',
  'FEEL',
  'BELIEVE',
  'BECAUSE',
  'HAPPY',
  'SAD',
  'ANGRY',
  'SCARED',
  'CONFUSED',
  'TIRED',
  'READY',
  'LATE',
  'EARLY',
  'IMPORTANT',
  'YES',
  'NO',
  'THANK_YOU',
  'I',
  'MY',
  'YOUR',
  'LOVE',
  'MEET',
  'MORNING',
]

export const SUPPORTED_TOKEN_SET: ReadonlySet<string> = new Set(SUPPORTED_TOKENS)

/** Text aliases only: these do not assert equivalence of regional sign variants. */
export const SIGN_TEXT_ALIASES: Readonly<Record<string, readonly string[]>> = {
  HELLO: ['hi', 'hey'],
  THANK_YOU: ['thanks', 'thankyou'],
  I: ['me', 'myself'],
  MY: ['mine'],
  YOUR: ['yours'],
  WAIT_MINUTE: ['wait a minute'],
}

export type VocabularySign = {
  id: string
  token: string
  label: string
  kind: 'word' | 'letter' | 'number'
  aliases: { en: readonly string[]; hi: readonly string[] }
  animation: { module: string; exportName: string }
  variant: { reference: string; review: 'needs-ISL-review' }
  requiredModalities: readonly string[]
}

export const WORD_SIGNS: readonly VocabularySign[] = SUPPORTED_TOKENS.map((token) => ({
  id: `word:${token}`,
  token,
  label: token.replaceAll('_', ' '),
  kind: 'word',
  aliases: { en: SIGN_TEXT_ALIASES[token] ?? [], hi: [] },
  animation: { module: 'components/avatar/animations/words.js', exportName: token },
  variant: { reference: `Authored avatar:${token}; compare with ISLRTC and Deaf signer`, review: 'needs-ISL-review' },
  // Full linguistic requirements cannot be established from an English label.
  requiredModalities: ['hands', 'movement', 'body-location-review-pending', 'non-manual-review-pending'],
}))

export const STATIC_SIGNS: readonly VocabularySign[] = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map((token) => {
  const kind = /[0-9]/.test(token) ? 'number' : 'letter'
  return {
    id: `${kind}:${token}`,
    token,
    label: token,
    kind,
    aliases: { en: [], hi: [] },
    animation: {
      module: `components/avatar/animations/${kind === 'number' ? 'numbers' : 'alphabets'}.js`,
      exportName: kind === 'number' ? `NUMBER_ANIMATIONS.${token}` : token,
    },
    variant: { reference: `Authored avatar:${kind}:${token}; compare with source sample`, review: 'needs-ISL-review' },
    requiredModalities: ['hands', 'movement-review-pending'],
  }
})

export const SIGN_VOCABULARY: readonly VocabularySign[] = [...WORD_SIGNS, ...STATIC_SIGNS]

export function readableSignLabel(token: string): string {
  return token.replaceAll('_', ' ')
}

/**
 * A fingerspelling/number instruction: one letter or digit ("B", "7"), or a
 * hyphenated run spelled character by character ("A-M-I-T", "1-1-2"). The
 * hyphen form keeps a spelled I distinct from the pronoun sign I, and keeps a
 * spelled word such as G-O distinct from the GO sign.
 */
export function isFingerspellToken(token: string): boolean {
  return /^[A-Z0-9](-[A-Z0-9])*$/.test(token)
}

/** True when `AvatarPlayer` can play this token directly without translating. */
export function isPlayableToken(token: string): boolean {
  return SUPPORTED_TOKEN_SET.has(token) || isFingerspellToken(token)
}

/** Spell a word or number character by character, e.g. "Amit" -> "A-M-I-T". Empty when nothing is spellable. */
export function spellToken(text: string): string {
  // Accents are removed first, so José is spelled J-O-S-E rather than J-O-S.
  return Array.from(
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, ''),
  ).join('-')
}

/**
 * Coerce an arbitrary token list (from Gemini or the offline engine) into tokens
 * the avatar can always play: supported signs and spelling tokens are kept
 * as-is; anything else is spelled with its letters and digits. Tokens with
 * nothing playable (punctuation, "_") are dropped. Never throws.
 */
export function sanitizeTokens(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const output: string[] = []
  for (const entry of input) {
    const raw = String(entry ?? '')
      .toUpperCase()
      .trim()
    const compact = raw.replace(/\s+/g, '_')
    if (isPlayableToken(compact)) {
      output.push(compact)
      continue
    }
    const spelled = spellToken(raw)
    if (spelled) output.push(spelled)
  }
  return output
}

/** True when every whitespace-separated token is already avatar-playable. */
export function looksPreTranslated(text: string): boolean {
  const tokens = text.trim().toUpperCase().split(/\s+/).filter(Boolean)
  return tokens.length > 0 && tokens.every(isPlayableToken)
}
