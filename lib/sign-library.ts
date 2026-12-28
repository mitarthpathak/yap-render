// The avatar's signs grouped for browsing, with every word that finds each one.
import { SYNONYMS } from '@/components/avatar/englishLexicon'
import { LEXICON_SOURCE } from '@/components/avatar/hindiToGloss'
import { SIGN_TEXT_ALIASES, STATIC_SIGNS, WORD_SIGNS, readableSignLabel } from './islVocabulary'

const WORD_CATEGORIES: readonly (readonly [title: string, tokens: string])[] = [
  [
    'Greetings & everyday',
    'HELLO THANK_YOU PLEASE SORRY WELCOME YES NO GOOD BAD HELP NEED_HELP AGAIN WAIT WAIT_MINUTE STOP',
  ],
  [
    'People & family',
    'I YOU MY YOUR PERSON MAN WOMAN CHILD BOY GIRL PARENT MOTHER FATHER BROTHER SISTER FAMILY FRIEND NEIGHBOR NAME AGE',
  ],
  ['Questions', 'WHAT WHERE WHEN WHY WHO WHICH HOW HOW_MUCH HOW_MANY QUESTION ANSWER BECAUSE'],
  [
    'Actions',
    'GO COME COME_IN GO_OUT WALK RUN SIT STAND OPEN CLOSE GIVE TAKE BRING SEND RECEIVE KEEP USE MAKE DO TRY START BEGIN FINISH CHANGE SHOW LOOK SEE LISTEN TALK TELL ASK MEET LIVE WORK PLAY SLEEP EAT DRINK',
  ],
  [
    'Thoughts & feelings',
    'WANT NEED LIKE LOVE KNOW UNDERSTAND THINK FEEL BELIEVE REMEMBER FORGET HAPPY SAD ANGRY SCARED CONFUSED TIRED READY IMPORTANT',
  ],
  ['Food & drink', 'FOOD WATER MILK TEA COFFEE FRUIT VEGETABLE RICE BREAD BREAKFAST LUNCH DINNER'],
  ['Learning', 'SCHOOL COLLEGE CLASS TEACHER STUDENT BOOK READ WRITE STUDY LEARN EXAM PROJECT COMPUTER'],
  ['Places & travel', 'HOME HOUSE ROOM ROAD CAR BUS TRAIN MARKET SHOP CITY VILLAGE PARK OFFICE'],
  ['Things', 'DOOR WINDOW CHAIR TABLE BAG CLOTHES KEY MONEY PHONE MOBILE'],
  ['Health & safety', 'DOCTOR HOSPITAL PAIN TOILET EMERGENCY DANGER SAFE POLICE'],
  ['Time', 'TIME MORNING EARLY LATE'],
]

/** `spelled` signs are single letters and digits: the letter I, not the pronoun I. */
export type LibrarySign = {
  id: string
  token: string
  label: string
  english: string[]
  hindi: string[]
  spelled: boolean
}
export type LibraryCategory = { title: string; signs: LibrarySign[] }

const splitWords = (words: string | undefined) => (words ? words.split(' ') : [])
const hindiWords = LEXICON_SOURCE as Record<string, string>
const englishWords = SYNONYMS as Record<string, string>

function wordSign(token: string): LibrarySign {
  const english = new Set([...splitWords(englishWords[token]), ...(SIGN_TEXT_ALIASES[token] ?? [])])
  return {
    id: `word:${token}`,
    token,
    label: readableSignLabel(token),
    english: [...english],
    hindi: splitWords(hindiWords[token]),
    spelled: false,
  }
}

const fixed = (kind: 'letter' | 'number') =>
  STATIC_SIGNS.filter((sign) => sign.kind === kind).map(({ id, token }) => ({
    id,
    token,
    label: token,
    english: [],
    hindi: [],
    spelled: true,
  }))

export const SIGN_LIBRARY: readonly LibraryCategory[] = [
  ...WORD_CATEGORIES.map(([title, tokens]) => ({ title, signs: tokens.split(' ').map(wordSign) })),
  { title: 'Alphabet', signs: fixed('letter') },
  { title: 'Numbers', signs: fixed('number') },
]

export const WORD_SIGN_COUNT = WORD_SIGNS.length

/** Categories holding only the signs that match an English or Hindi word, a label or part of one. */
export function searchSigns(query: string): LibraryCategory[] {
  const needle = query.trim().toLowerCase().replaceAll('_', ' ')
  if (!needle) return [...SIGN_LIBRARY]
  const matches = (sign: LibrarySign) =>
    [sign.label.toLowerCase(), ...sign.english, ...sign.hindi].some((word) => word.includes(needle))
  return SIGN_LIBRARY.map(({ title, signs }) => ({
    title,
    signs: title.toLowerCase().includes(needle) ? signs : signs.filter(matches),
  })).filter(({ signs }) => signs.length > 0)
}
