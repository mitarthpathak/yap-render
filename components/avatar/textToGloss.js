/**
 * Offline English/Hindi text to Indian Sign Language (ISL) gloss.
 *
 * Each sentence is split into clauses, and each clause is put in ISL order:
 *   greeting, time, subject, object, verb, negation, question word.
 * Articles, copulas and auxiliaries are dropped, verbs are reduced to their
 * base form, and a word with no sign of its own is left for the caller to
 * fingerspell. This engine also signs live speech, so it runs on every chunk.
 */

import { ISL_GLOSS_DICTIONARY } from './glossDictionary.js'
import {
  COPULAS,
  DETERMINERS,
  IRREGULAR_VERBS,
  IS_CONTRACTION_HOSTS,
  KNOWN_VERBS,
  NEGATION_WORDS,
  NOUN_FORMS,
  NUMBER_SCALES,
  NUMBER_TENS,
  NUMBER_UNITS,
  PLURAL_NOUNS,
  PRONOUN_SIGNS,
  QUESTION_TOKENS,
  REPORTING_VERBS,
  STOPWORDS,
  SUBJECT_PRONOUNS,
  SYNONYMS,
  TIME_QUALIFIERS,
  TIME_UNITS,
  TIME_WORDS,
  UNPUNCTUATED_CONTRACTIONS,
  table,
} from './englishLexicon.js'
import { containsDevanagari, hindiSentenceToGloss, romanizedHindiToDevanagari } from './hindiToGloss.js'
import { SIGN_TEXT_ALIASES, SUPPORTED_TOKENS, SUPPORTED_TOKEN_SET } from '../../lib/islVocabulary'

// Whole sentences whose ISL form is not a word-by-word reordering.
const PHRASE_DICTIONARY = table({
  'how are you': ['YOU', 'HOW'],
  'how are you doing': ['YOU', 'HOW'],
  'how do you do': ['YOU', 'HOW'],
  'how old are you': ['YOUR', 'AGE', 'WHAT'],
  'what is your age': ['YOUR', 'AGE', 'WHAT'],
  'where are you from': ['YOU', 'FROM', 'WHERE'],
  'nice to meet you': ['YOU', 'MEET', 'GOOD'],
  'see you later': ['LATER', 'YOU', 'SEE'],
  'need help': ['NEED_HELP'],
  'come in': ['COME_IN'],
  'go out': ['GO_OUT'],
})

// Multi-word units recognized anywhere in a sentence. `end` limits a unit to
// the end of its clause: "come in" is a sign, "come in the morning" is not.
const INLINE_PHRASES = [
  ['thank you very much', ['THANK_YOU'], 'LEAD'],
  ['thank you so much', ['THANK_YOU'], 'LEAD'],
  ['thanks a lot', ['THANK_YOU'], 'LEAD'],
  ['thank you', ['THANK_YOU'], 'LEAD'],
  ['you are welcome', ['WELCOME'], 'LEAD'],
  ['i am sorry', ['SORRY'], 'LEAD'],
  ['good morning', ['GOOD', 'MORNING'], 'LEAD'],
  ['good afternoon', ['GOOD', 'AFTERNOON'], 'LEAD'],
  ['good evening', ['GOOD', 'EVENING'], 'LEAD'],
  ['good night', ['GOOD', 'NIGHT'], 'LEAD'],
  ['how much', ['HOW_MUCH'], 'QUESTION'],
  ['how many', ['HOW_MANY'], 'QUESTION'],
  ['wait a minute', ['WAIT_MINUTE'], 'VERB'],
  ['wait minute', ['WAIT_MINUTE'], 'VERB'],
  ['would like', ['WANT'], 'VERB'],
  ['come in', ['COME_IN'], 'VERB', 'end'],
  ['go out', ['GO_OUT'], 'VERB', 'end'],
  ['mobile phone', ['MOBILE'], 'OBJECT'],
  ['cell phone', ['MOBILE'], 'OBJECT'],
  ['police officer', ['POLICE'], 'OBJECT'],
].map(([text, tokens, role, at]) => ({ text, words: text.split(' '), tokens, role, atEnd: at === 'end' }))

const LEADING_SIGNS = new Set(['HELLO', 'THANK_YOU', 'SORRY', 'PLEASE', 'WELCOME', 'YES'])
// "I want to eat" -> I EAT WANT: these close the clause after the verb they govern.
const CLAUSE_FINAL_VERBS = new Set(['WANT', 'NEED', 'LIKE'])
// "going to work" is a trip; "going to sleep" is only future tense.
const DESTINATION_VERBS = new Set(['work', 'study'])
const FRAGMENT_FILLERS = new Set(['a', 'it', 'have', 'has', 'had', 'do', 'does', 'did'])

const SYNONYM_SIGNS = new Map()
for (const [token, words] of Object.entries(SYNONYMS))
  for (const word of words.split(' ')) SYNONYM_SIGNS.set(word, token)
for (const [token, aliases] of Object.entries(SIGN_TEXT_ALIASES))
  for (const alias of aliases) SYNONYM_SIGNS.set(alias, token)

// Every word the engine can already sign or classify. Suffix stripping only
// accepts a stem from this set, so names and unknown words are never cut down
// into a different word ("James" stays JAMES, not JAM).
const KNOWN_WORDS = new Set([
  ...SUPPORTED_TOKENS.map((token) => token.toLowerCase().replace(/_/g, ' ')),
  ...Object.keys(ISL_GLOSS_DICTIONARY),
  ...SYNONYM_SIGNS.keys(),
  ...KNOWN_VERBS,
  ...Object.values(IRREGULAR_VERBS),
  ...Object.values(PLURAL_NOUNS),
  ...TIME_WORDS,
  ...TIME_UNITS,
  ...Object.keys(QUESTION_TOKENS),
  ...NEGATION_WORDS,
  ...Object.keys(PRONOUN_SIGNS),
])

/** Reduces a single word to its base form when that base is a known word. */
export function lemmatizeWord(word) {
  const lower = word.toLowerCase()
  if (IRREGULAR_VERBS[lower]) return IRREGULAR_VERBS[lower]
  if (PLURAL_NOUNS[lower]) return PLURAL_NOUNS[lower]
  // Already a known word (CLOTHES, BUS, NEWS): keep it whole.
  if (KNOWN_WORDS.has(lower) || NOUN_FORMS.has(lower)) return lower
  // Unknown words, including names, are fingerspelled exactly as written.
  return suffixStems(lower).find((stem) => KNOWN_WORDS.has(stem)) ?? lower
}

// Candidate stems for common English endings, most specific first.
function suffixStems(lower) {
  const stems = []
  const undouble = (base) =>
    base.length >= 3 && base[base.length - 1] === base[base.length - 2] ? [base.slice(0, -1)] : []
  if (lower.endsWith('ing') && lower.length > 5) {
    const base = lower.slice(0, -3)
    stems.push(base, `${base}e`, ...undouble(base)) // eating, making, running
  }
  if (lower.endsWith('ed') && lower.length > 4) {
    const base = lower.slice(0, -2)
    stems.push(base, `${base}e`, ...undouble(base)) // walked, closed, stopped
    if (base.endsWith('i')) stems.push(`${base.slice(0, -1)}y`) // studied
  }
  if (lower.endsWith('ies') && lower.length > 4) stems.push(`${lower.slice(0, -3)}y`)
  if (lower.endsWith('es') && lower.length > 4) stems.push(lower.slice(0, -2))
  if (lower.endsWith('s') && !lower.endsWith('ss') && lower.length > 3) stems.push(lower.slice(0, -1))
  return stems
}

const isVerb = (word) => KNOWN_VERBS.has(lemmatizeWord(word))

/** Rewrites symbols that carry meaning so splitting on punctuation keeps them. */
function normalizeText(text) {
  return (
    text
      .replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'")
      .replace(/(\d),(?=\d{2,3}(?!\d))/g, '$1') // 1,000 and 1,00,000
      .replace(/(?:₹|\brs\.?)\s*(\d+(?:\.\d+)?)/gi, '$1 rupees')
      // People also write the currency after the amount: "500 rs", "500rs", "500 Rs."
      .replace(/(\d+(?:\.\d+)?)\s*(?:₹|rs\.?(?![a-z]))/gi, '$1 rupees')
      .replace(/(\d)\s*%/g, '$1 percent')
      .replace(/(\d)\.(?=\d)/g, '$1 point ')
      .replace(/\b(dr|mr|mrs|ms)\./gi, '$1')
  )
}

/** "don't" -> do not, "she's" -> she is, "Rahul's" -> rahul. */
function expandWord(lower) {
  if (Object.hasOwn(UNPUNCTUATED_CONTRACTIONS, lower)) return UNPUNCTUATED_CONTRACTIONS[lower].split(' ')
  if (!lower.includes("'")) return [lower]
  if (lower === "won't") return ['will', 'not']
  if (lower === "shan't") return ['shall', 'not']
  if (lower === "let's") return ['let', 'us']
  if (lower === "o'clock") return []
  if (lower.endsWith("n't")) return [lower === "can't" ? 'can' : lower.slice(0, -3), 'not']
  const [host, ending] = [lower.slice(0, lower.lastIndexOf("'")), lower.slice(lower.lastIndexOf("'") + 1)]
  const auxiliary = { re: 'are', ll: 'will', ve: 'have', d: 'would', m: 'am' }[ending]
  if (host && auxiliary) return [host, auxiliary]
  if (host && ending === 's') return IS_CONTRACTION_HOSTS.has(host) ? [host, 'is'] : [host]
  return [lower.replace(/'/g, '')].filter(Boolean)
}

/** Words of a sentence as { text (lowercase), raw, comma (followed by one) }. */
function tokenize(sentence) {
  const words = []
  for (const chunk of sentence
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[\s/]+/)) {
    const comma = /[,:\u2013\u2014]["')\]]*$/.test(chunk)
    const clock = chunk.match(/^\(?(\d{1,2}):(\d{2})/)
    // A-M-I-T is a spelled word; any other hyphenated word is read in parts.
    const cleaned = chunk.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '')
    const parts = clock
      ? [clock[1], clock[2]]
      : /^[A-Za-z0-9](-[A-Za-z0-9])+$/.test(cleaned)
        ? [cleaned]
        : cleaned.split(/[-\u2013\u2014]+/)
    for (const part of parts) {
      const raw = part.replace(/[^A-Za-z0-9'_-]/g, '')
      if (!raw) continue
      for (const text of expandWord(raw.toLowerCase())) words.push({ text, raw, comma: false, clock: !!clock })
    }
    if (comma && words.length) words[words.length - 1].comma = true
  }
  return mergeNumbers(words)
}

/**
 * Joins spoken numbers into digits: "twenty five" -> 25, "one hundred and
 * five" -> 105. Single digits read one by one (a phone number) stay in order.
 */
function mergeNumbers(words) {
  const out = []
  for (let index = 0; index < words.length;) {
    let total = 0,
      group = null,
      last = '',
      end = index,
      digits = ''
    for (let cursor = index; cursor < words.length; cursor += 1) {
      const { text } = words[cursor]
      if (text in NUMBER_SCALES && last) {
        const scale = NUMBER_SCALES[text]
        if (scale === 100) group = (group ?? 1) * 100
        else {
          total += (group ?? 1) * scale
          group = null
        }
        last = 'scale'
      } else if (text in NUMBER_TENS && (!last || last === 'scale')) {
        group = (group ?? 0) + NUMBER_TENS[text]
        last = 'tens'
      } else if (text in NUMBER_UNITS) {
        const value = NUMBER_UNITS[text]
        if (last === 'digit' && value < 10) digits += value
        else if (!last || last === 'scale' || (last === 'tens' && value > 0 && value < 10)) {
          if (!last && value < 10) digits = String(value)
          group = (group ?? 0) + value
          last = !last && value < 10 ? 'digit' : 'unit'
        } else break
      } else if (
        text === 'and' &&
        last === 'scale' &&
        (words[cursor + 1]?.text in NUMBER_UNITS || words[cursor + 1]?.text in NUMBER_TENS)
      ) {
        continue
      } else break
      end = cursor + 1
      if (words[cursor].comma) break
    }
    if (end === index) {
      out.push(words[index])
      index += 1
      continue
    }
    const text = digits.length > 1 ? digits : String(total + (group ?? 0))
    out.push({ text, raw: text, comma: words[end - 1].comma, clock: false })
    index = end
  }
  return out
}

/** Splits a sentence where a new clause starts, so each keeps its own subject and verb together. */
function splitClauses(words) {
  const clauses = []
  let current = []
  words.forEach((word, index) => {
    const next = words[index + 1]?.text
    const connector = ['and', 'but', 'or', 'so', 'then'].includes(word.text)
    const newSubject = connector && SUBJECT_PRONOUNS.has(next) && index + 2 < words.length
    const afterComma =
      words[index - 1]?.comma &&
      words.slice(index).some(({ text }) => isVerb(text)) &&
      (['if', 'when', 'because'].includes(current[0]?.text) || current.some(({ text }) => isVerb(text)))
    if (current.length && (word.text === 'because' || newSubject || afterComma)) {
      clauses.push(current)
      current = []
    }
    // "…, then sleep": the order of the clauses already says it.
    if (word.text === 'then' && !current.length && next) return
    current.push(word)
  })
  if (current.length) clauses.push(current)
  return clauses
}

/** Sign and grammatical role of one word, once function words are gone. */
function classifyWord(text) {
  if (/^[0-9]+$/.test(text)) return { role: 'OBJECT', token: text }
  if (Object.hasOwn(QUESTION_TOKENS, text)) return { role: 'QUESTION', token: QUESTION_TOKENS[text] }
  if (NEGATION_WORDS.has(text)) return { role: 'NEGATION', token: 'NO' }
  if (Object.hasOwn(PRONOUN_SIGNS, text)) return { role: 'PRONOUN', token: PRONOUN_SIGNS[text] }
  const lemma = TIME_WORDS.has(text) ? text : lemmatizeWord(text)
  if (TIME_WORDS.has(lemma)) return { role: 'TIME', token: lemma.toUpperCase() }
  const token = SYNONYM_SIGNS.get(lemma) ?? lemma.toUpperCase().replace(/ /g, '_')
  if (LEADING_SIGNS.has(token)) return { role: 'LEAD', token }
  return { role: KNOWN_VERBS.has(lemma) || KNOWN_VERBS.has(token.toLowerCase()) ? 'VERB' : 'OBJECT', token }
}

function matchPhrase(words, index) {
  return INLINE_PHRASES.find(
    (phrase) =>
      phrase.words.every((word, offset) => words[index + offset]?.text === word) &&
      (!phrase.atEnd || index + phrase.words.length === words.length),
  )
}

/** One clause as signs in ISL order. */
function glossClause(words, fragment, allCaps) {
  const items = []
  const add = (role, ...tokens) => items.push({ role, tokens })
  const firstVerb = words.findIndex(({ text }) => isVerb(text) && !['do', 'does', 'did'].includes(text))

  for (let index = 0; index < words.length; index += 1) {
    const { text, raw, clock, comma } = words[index]
    const previous = words[index - 1]?.text
    const next = words[index + 1]?.text

    const phrase = matchPhrase(words, index)
    if (phrase) {
      index += phrase.words.length - 1
      const governs =
        phrase.role === 'VERB' && CLAUSE_FINAL_VERBS.has(phrase.tokens[0]) && words[index + 1]?.text === 'to'
      add(governs ? 'FINAL_VERB' : phrase.role, ...phrase.tokens)
      continue
    }

    if (/^[0-9]+$/.test(text)) {
      const unit = next && lemmatizeWord(next)
      if (unit === 'year' && words[index + 2]?.text === 'old') {
        // "21 years old"
        add('OBJECT', 'AGE', text)
        index += 2
      } else if (TIME_UNITS.has(unit) && words[index + 2]?.text === 'ago') {
        add('TIME', text, unit.toUpperCase(), 'AGO')
        index += 2
      } else if (next === 'am' || next === 'pm') {
        // "9 am"
        add('TIME', text, next === 'am' ? 'A-M' : 'P-M')
        index += 1
      } else add(clock || (previous === 'at' && !next) ? 'TIME' : 'OBJECT', text)
      continue
    }
    // "next week", "every day"; "this morning" needs only MORNING.
    if (
      TIME_QUALIFIERS.has(text) &&
      next &&
      (TIME_UNITS.has(lemmatizeWord(next)) || (TIME_WORDS.has(next) && next !== 'time'))
    ) {
      const time = lemmatizeWord(next).toUpperCase()
      if (text === 'this' && TIME_WORDS.has(next)) add('TIME', time)
      else add('TIME', text.toUpperCase(), time)
      index += 1
      continue
    }

    // Auxiliaries and fillers, which depend on their neighbours.
    if (text === 'let' && next === 'us') {
      index += 1
      continue
    }
    if (['have', 'has', 'had', 'having'].includes(text)) {
      if (next === 'to')
        add('FINAL_VERB', 'NEED') // "have to go"
      else if (words.length === 1) add('VERB', 'HAVE')
      continue
    }
    if (text === 'must' || text === 'should') {
      if (next !== 'not') add('FINAL_VERB', 'NEED')
      continue
    }
    if (
      text === 'going' &&
      next === 'to' &&
      words[index + 2] &&
      KNOWN_VERBS.has(words[index + 2].text) &&
      !DESTINATION_VERBS.has(words[index + 2].text)
    ) {
      index += 1
      continue
    }
    if (
      ['do', 'does', 'did'].includes(text) &&
      (fragment || next === 'not' || words.slice(index + 1).some((word) => isVerb(word.text)))
    )
      continue
    if (text === 'there' && (COPULAS.has(previous) || COPULAS.has(next))) continue
    if (text === 'it' && words.length > 1 && (firstVerb < 0 || index < firstVerb)) continue
    if (text === 'that' && next && previous && REPORTING_VERBS.has(lemmatizeWord(previous))) continue
    if ((text === 'some' || text === 'any') && next) continue
    if (
      (text === 'down' && previous && lemmatizeWord(previous) === 'sit') ||
      (text === 'up' && previous && lemmatizeWord(previous) === 'stand')
    )
      continue
    // Beside a verb or a time word the place itself is enough; "BOOK ON TABLE" needs the relation.
    if (
      (text === 'in' || text === 'on') &&
      next &&
      previous &&
      lemmatizeWord(previous) !== 'turn' &&
      (firstVerb >= 0 || TIME_WORDS.has(next) || TIME_UNITS.has(next))
    )
      continue
    // "Vitamin A": a closing capital A is a letter, not an article.
    if (text === 'a' && raw === 'A' && previous && !next) {
      add('OBJECT', 'A')
      continue
    }
    if (STOPWORDS.has(text)) continue

    // "No, thank you" answers; "no water" negates.
    if (text === 'no' && index === 0 && (comma || SUBJECT_PRONOUNS.has(next))) {
      add('LEAD', 'NO')
      continue
    }
    if (text === 'because') {
      add('LEAD', 'BECAUSE')
      continue
    }
    // "The boy who is crying" describes the boy; it does not ask who.
    if ((text === 'who' || text === 'which') && next && DETERMINERS.has(words[index - 2]?.text)) continue
    // The country abbreviation in ordinary typed text: "I live in the US".
    // Lowercase "help us" and all-caps text such as "HELP US" keep the pronoun.
    if (text === 'us' && raw === 'US' && !allCaps) {
      add('OBJECT', 'U-S')
      continue
    }
    const { role, token } = classifyWord(text)
    const isPlace = DESTINATION_VERBS.has(text) && previous === 'to' && words[index - 2]?.text === 'going'
    if (role === 'VERB' && previous && (isPlace || DETERMINERS.has(previous))) add('OBJECT', token)
    else if (role === 'VERB' && CLAUSE_FINAL_VERBS.has(token) && next === 'to') add('FINAL_VERB', token)
    else add(role, token)
  }

  // Pronouns and nouns keep their spoken order, so who does what to whom is
  // preserved: "The doctor gave me medicine" -> DOCTOR I MEDICINE GIVE.
  const pick = (...roles) => items.filter((item) => roles.includes(item.role)).flatMap(collapsePronouns)
  return [
    ...pick('LEAD'),
    ...pick('TIME'),
    ...pick('PRONOUN', 'OBJECT'),
    ...pick('VERB'),
    ...pick('FINAL_VERB'),
    ...pick('NEGATION'),
    ...pick('QUESTION'),
  ]
}

// "he and she" is one PERSON sign, not two; explicit repeats of other words stay.
function collapsePronouns(item, index, list) {
  const before = list[index - 1]
  return item.role === 'PRONOUN' && before?.role === 'PRONOUN' && before.tokens[0] === item.tokens[0] ? [] : item.tokens
}

function convertSentenceToGloss(sentence, fragment = false) {
  // A lone filler in live speech ("a", "it", "have") waits for no context, so
  // it is skipped rather than fingerspelled between real signs.
  if (fragment && FRAGMENT_FILLERS.has(sentence.trim().toLowerCase())) return []

  // A canonical gloss (including compound names such as COME_IN) or its
  // readable label plays directly.
  const canonical = sentence.trim().toUpperCase().replace(/[.,!]/g, '').replace(/\s+/g, '_')
  if (SUPPORTED_TOKEN_SET.has(canonical)) return [canonical]

  const words = tokenize(sentence)
  if (!words.length) return []
  const exact = PHRASE_DICTIONARY[words.map(({ text }) => text).join(' ')]
  if (exact) return [...exact]

  // A run of individual letters or digits is fingerspelling, not an English
  // sentence. "a b c d" must retain A, and "b b" must keep both letters, so
  // the run becomes one hyphenated spelling token (A-B-C-D, B-B). That form
  // also keeps a spelled I from playing as the pronoun sign.
  if (words.every(({ raw, clock }) => /^[a-z0-9]$/i.test(raw) && !clock))
    return [words.map(({ raw }) => raw.toUpperCase()).join('-')]

  const allCaps = words.every(({ raw }) => raw === raw.toUpperCase())
  return splitClauses(words).flatMap((clause) => glossClause(clause, fragment, allCaps))
}

// Every proper prefix of a multi-word sign or idiom ("thank", "thank you very",
// "how", "wait a"...). Live speech holds such trailing words back so a phrase
// split across recognizer updates still reaches the phrase mapping whole.
const PHRASE_PREFIXES = (() => {
  const prefixes = new Set([...Object.keys(NUMBER_TENS), ...Object.keys(NUMBER_SCALES)])
  for (const phrase of [...Object.keys(PHRASE_DICTIONARY), ...INLINE_PHRASES.map(({ text }) => text)]) {
    const parts = phrase.split(' ')
    for (let length = 1; length < parts.length; length += 1) prefixes.add(parts.slice(0, length).join(' '))
  }
  // Verbs whose meaning is decided by the word after them.
  for (const start of ['have to', 'going to', 'want to', 'do not', 'does not', 'did not', 'can not'])
    prefixes.add(start.split(' ')[0]).add(start)
  return prefixes
})()

/** How many trailing words could still grow into a multi-word sign (0-3). */
export function trailingPhrasePrefixLength(words) {
  const clean = words.map((word) =>
    String(word)
      .toLowerCase()
      .replace(/[^a-z']/g, ''),
  )
  for (let length = Math.min(3, clean.length); length > 0; length -= 1) {
    if (PHRASE_PREFIXES.has(clean.slice(-length).join(' '))) return length
  }
  return 0
}

/**
 * Converts text of one or more sentences to ISL gloss.
 *
 * @param {string} text English, Hindi (Devanagari or romanized), or a mix.
 * @param {{ fragment?: boolean }} [options] `fragment`: a piece of live speech, not a full message.
 * @returns {{ glossText: string, tokens: string[], original: string, sentences: { tokens: string[], text: string }[] }}
 */
export function textToGloss(text, { fragment = false } = {}) {
  if (!text || typeof text !== 'string') return { glossText: '', tokens: [], original: text || '', sentences: [] }

  const sentences = []
  for (const part of normalizeText(text).split(/[.?!;\n।॥…]+/)) {
    if (!part.trim()) continue
    // Devanagari input (spoken or typed Hindi) uses the Hindi lexicon; any
    // English words inside it still go through the English engine.
    const hindi = containsDevanagari(part) ? part : romanizedHindiToDevanagari(part)
    const tokens = hindi
      ? hindiSentenceToGloss(hindi, (word) => convertSentenceToGloss(word))
      : convertSentenceToGloss(part, fragment)
    if (tokens.length) sentences.push({ tokens, text: tokens.join(' ') })
  }
  const tokens = sentences.flatMap((sentence) => sentence.tokens)
  return { glossText: tokens.join(' '), tokens, original: text, sentences }
}

export default textToGloss
