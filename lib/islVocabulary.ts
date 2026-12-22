// all gloss words the avatar can play. gemini prompt, translator and avatar player all use this list,
// so keep it same as exports in components/avatar/animations/words.js
export const MAX_ONLINE_TEXT_LENGTH = 600

export const SUPPORTED_TOKENS: readonly string[] = [
  'YOU', 'HOME', 'TIME', 'PERSON', 'HELLO', 'HELP', 'PLEASE', 'SORRY', 'WELCOME', 'GOOD', 'BAD', 'STOP', 'WAIT',
  'COME', 'GO', 'WANT', 'NEED', 'LIKE', 'KNOW', 'UNDERSTAND', 'ASK', 'DRINK', 'EAT', 'WATER', 'GIVE', 'TAKE',
  'SHOW', 'LOOK', 'SEE', 'LISTEN', 'TALK', 'START', 'FINISH', 'AGAIN', 'SLEEP', 'TOILET', 'DOCTOR', 'HOSPITAL',
  'ANSWER', 'TELL', 'FOOD',
  'PAIN', 'SCHOOL', 'CLASS', 'TEACHER', 'STUDENT', 'BOOK', 'READ', 'WRITE', 'STUDY', 'LEARN', 'EXAM', 'QUESTION',
  'PROJECT', 'COMPUTER', 'COLLEGE', 'PHONE', 'MOBILE', 'EMERGENCY', 'DANGER', 'SAFE', 'POLICE', 'WHAT', 'WHY',
  'WHEN', 'WHERE', 'WHO', 'HOW', 'WHICH', 'HOW_MUCH', 'HOW_MANY', 'ROAD', 'CAR', 'BUS', 'TRAIN', 'MARKET', 'SHOP',
  'CITY', 'VILLAGE', 'PARK', 'OFFICE', 'MILK', 'TEA', 'COFFEE', 'FRUIT', 'VEGETABLE', 'RICE', 'BREAD', 'BREAKFAST',
  'LUNCH', 'DINNER', 'HOUSE', 'ROOM', 'DOOR', 'WINDOW', 'CHAIR', 'TABLE', 'BAG', 'CLOTHES', 'KEY', 'MONEY', 'MAN',
  'WOMAN', 'CHILD', 'BOY', 'GIRL', 'PARENT', 'FAMILY', 'FRIEND', 'NEIGHBOR', 'MOTHER', 'FATHER', 'BROTHER', 'SISTER',
  'NAME', 'AGE', 'LIVE', 'WORK', 'PLAY', 'WALK', 'RUN', 'SIT', 'STAND', 'COME_IN', 'GO_OUT', 'OPEN', 'CLOSE', 'BRING',
  'SEND', 'RECEIVE', 'KEEP', 'USE', 'MAKE', 'DO', 'TRY', 'NEED_HELP', 'BEGIN', 'CHANGE', 'WAIT_MINUTE', 'REMEMBER',
  'FORGET', 'THINK', 'FEEL', 'BELIEVE', 'BECAUSE', 'HAPPY', 'SAD', 'ANGRY', 'SCARED', 'CONFUSED', 'TIRED', 'READY',
  'LATE', 'EARLY', 'IMPORTANT', 'YES', 'NO', 'THANK_YOU',
  'I', 'MY', 'YOUR', 'LOVE', 'MEET', 'MORNING',
]

export const SUPPORTED_TOKEN_SET: ReadonlySet<string> = new Set(SUPPORTED_TOKENS)

// only text aliases, it dont mean regional signs are same
export const SIGN_TEXT_ALIASES: Readonly<Record<string, readonly string[]>> = {
  HELLO: ['hi', 'hey'], THANK_YOU: ['thanks', 'thankyou'], I: ['me', 'myself'],
  MY: ['mine'], YOUR: ['yours'], WAIT_MINUTE: ['wait a minute'],
}

export type VocabularySign = {
  id: string; token: string; label: string; kind: 'word' | 'letter' | 'number'
  aliases: { en: readonly string[]; hi: readonly string[] }
  animation: { module: string; exportName: string }
  variant: { reference: string; review: 'needs-ISL-review' }
  requiredModalities: readonly string[]
}

export const WORD_SIGNS: readonly VocabularySign[] = SUPPORTED_TOKENS.map(token => ({
  id: `word:${token}`, token, label: token.replaceAll('_', ' '), kind: 'word',
  aliases: { en: SIGN_TEXT_ALIASES[token] ?? [], hi: [] },
  animation: { module: 'components/avatar/animations/words.js', exportName: token },
  variant: { reference: `Authored avatar:${token}; compare with ISLRTC and Deaf signer`, review: 'needs-ISL-review' },
  requiredModalities: ['hands', 'movement', 'body-location-review-pending', 'non-manual-review-pending'],
}))

export const STATIC_SIGNS: readonly VocabularySign[] = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map(token => {
  const kind = /[0-9]/.test(token) ? 'number' : 'letter'
  return {
    id: `${kind}:${token}`, token, label: token, kind, aliases: { en: [], hi: [] },
    animation: { module: `components/avatar/animations/${kind === 'number' ? 'numbers' : 'alphabets'}.js`, exportName: kind === 'number' ? `NUMBER_ANIMATIONS.${token}` : token },
    variant: { reference: `Authored avatar:${kind}:${token}; compare with source sample`, review: 'needs-ISL-review' },
    requiredModalities: ['hands', 'movement-review-pending'],
  }
})

export const SIGN_VOCABULARY: readonly VocabularySign[] = [...WORD_SIGNS, ...STATIC_SIGNS]

export function readableSignLabel(token: string): string { return token.replaceAll('_', ' ') }

// one letter/digit or hyphen word like A-M-I-T. hyphen keep spelled I different from the sign I
export function isFingerspellToken(token: string): boolean {
  return /^[A-Z0-9](-[A-Z0-9])*$/.test(token)
}

export function isPlayableToken(token: string): boolean {
  return SUPPORTED_TOKEN_SET.has(token) || isFingerspellToken(token)
}

// Amit -> A-M-I-T, empty if nothing can be spelled
export function spellToken(text: string): string {
  return Array.from(text.toUpperCase().replace(/[^A-Z0-9]/g, '')).join('-')
}

// keep the playable tokens, spell the others and drop empty ones
export function sanitizeTokens(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const output: string[] = []
  for (const entry of input) {
    const raw = String(entry ?? '').toUpperCase().trim()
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

export function looksPreTranslated(text: string): boolean {
  const tokens = text.trim().toUpperCase().split(/\s+/).filter(Boolean)
  return tokens.length > 0 && tokens.every(isPlayableToken)
}
