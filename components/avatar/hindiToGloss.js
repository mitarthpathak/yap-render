/**
 * Offline Hindi (Devanagari) to ISL gloss.
 *
 * Hindi is already subject-object-verb, so word order is kept except that
 * question words move to the end and negation moves after the verb, matching
 * the English engine. Known words map to the avatar's supported signs; any
 * other Devanagari word is transliterated to Latin letters and fingerspelled
 * rather than dropped. The lexicon is deliberately small and literal: it
 * covers the avatar vocabulary, not general Hindi.
 */

const NUKTA = /़/g
const CHANDRABINDU = /ँ/g

// Lookup form: NFC, nukta removed, chandrabindu folded into anusvara, so
// "ज़रूरी"/"जरूरी" and "हाँ"/"हां" share an entry.
export function normalizeHindi(word) {
  return String(word).normalize('NFC').replace(NUKTA, '').replace(CHANDRABINDU, 'ं')
}

/** Hindi words for each sign, space separated. */
export const LEXICON_SOURCE = {
  YOU: 'तुम आप तू तुझे तुम्हें आपको तुमको',
  YOUR: 'तुम्हारा तुम्हारी तुम्हारे आपका आपकी आपके तेरा तेरी तेरे',
  I: 'मैं मुझे मुझको मैंने हम हमें हमको हमने',
  MY: 'मेरा मेरी मेरे हमारा हमारी हमारे',
  PERSON: 'उसे उसको उन्हें उनको व्यक्ति इंसान लोग',
  HELLO: 'नमस्ते नमस्कार हेलो हैलो',
  THANK_YOU: 'धन्यवाद शुक्रिया थैंक्यू',
  YES: 'हाँ हां',
  NO: 'नहीं नही ना मत',
  PLEASE: 'कृपया प्लीज़',
  SORRY: 'माफ़ माफ़ी क्षमा सॉरी',
  WELCOME: 'स्वागत',
  GOOD: 'अच्छा अच्छी अच्छे बढ़िया ठीक शुभ',
  BAD: 'बुरा बुरी बुरे ख़राब',
  STOP: 'रुको रोको',
  WAIT: 'इंतज़ार ठहरो रुकिए',
  COME: 'आओ आइए आना आ आया आई आए आता आती आते',
  GO: 'जाओ जाइए जाना जा गया गई गए जाता जाती जाते',
  WANT: 'चाहता चाहती चाहते',
  NEED: 'चाहिए ज़रूरत',
  LIKE: 'पसंद',
  KNOW: 'जानता जानती जानते जानना पता',
  UNDERSTAND: 'समझ समझा समझी समझे समझता समझती समझते समझना',
  ASK: 'पूछो पूछना पूछा पूछ',
  DRINK: 'पीना पियो पीओ पी पिया पीता पीती पीते',
  EAT: 'खाओ खा खाया खाता खाती खाते खाइए',
  FOOD: 'खाना भोजन',
  WATER: 'पानी जल',
  GIVE: 'दो दीजिए देना दे दिया देता देती देते',
  TAKE: 'लो लीजिए लेना ले लिया',
  SHOW: 'दिखाओ दिखाना दिखा दिखाइए',
  LOOK: 'देखो देखिए',
  SEE: 'देखना देखा देख देखता देखती',
  LISTEN: 'सुनो सुनिए सुनना सुन सुना',
  TALK: 'बात बोलो बोलना बोल',
  START: 'शुरू',
  FINISH: 'ख़त्म समाप्त',
  AGAIN: 'फिर दोबारा दुबारा',
  SLEEP: 'सोओ सोना सो सोया नींद',
  TOILET: 'शौचालय टॉयलेट बाथरूम',
  DOCTOR: 'डॉक्टर डाक्टर चिकित्सक',
  HOSPITAL: 'अस्पताल',
  PAIN: 'दर्द पीड़ा',
  SCHOOL: 'स्कूल विद्यालय',
  CLASS: 'कक्षा क्लास',
  TEACHER: 'शिक्षक अध्यापक टीचर गुरु गुरुजी',
  STUDENT: 'छात्र छात्रा विद्यार्थी',
  BOOK: 'किताब पुस्तक',
  READ: 'पढ़ो पढ़ना पढ़ पढ़ा',
  WRITE: 'लिखो लिखना लिख लिखा',
  STUDY: 'पढ़ाई',
  LEARN: 'सीखो सीखना सीख सीखा',
  EXAM: 'परीक्षा इम्तिहान एग्ज़ाम',
  QUESTION: 'सवाल प्रश्न',
  ANSWER: 'जवाब उत्तर',
  COMPUTER: 'कंप्यूटर कम्प्यूटर',
  COLLEGE: 'कॉलेज',
  PHONE: 'फ़ोन',
  MOBILE: 'मोबाइल',
  EMERGENCY: 'आपातकाल इमरजेंसी',
  DANGER: 'ख़तरा',
  SAFE: 'सुरक्षित',
  POLICE: 'पुलिस',
  WHAT: 'क्या',
  WHY: 'क्यों',
  WHEN: 'कब',
  WHERE: 'कहाँ कहां',
  WHO: 'कौन',
  HOW: 'कैसे कैसा कैसी',
  WHICH: 'कौनसा कौनसी',
  HOW_MUCH: 'कितना कितनी',
  HOW_MANY: 'कितने',
  ROAD: 'सड़क रास्ता',
  CAR: 'गाड़ी कार',
  TRAIN: 'ट्रेन रेलगाड़ी',
  MARKET: 'बाज़ार',
  SHOP: 'दुकान',
  CITY: 'शहर',
  VILLAGE: 'गाँव गांव',
  PARK: 'पार्क बगीचा',
  OFFICE: 'दफ़्तर ऑफिस कार्यालय',
  MILK: 'दूध',
  TEA: 'चाय',
  COFFEE: 'कॉफ़ी',
  FRUIT: 'फल',
  VEGETABLE: 'सब्ज़ी',
  RICE: 'चावल',
  BREAD: 'रोटी ब्रेड',
  BREAKFAST: 'नाश्ता',
  HOUSE: 'मकान',
  HOME: 'घर',
  ROOM: 'कमरा कमरे',
  DOOR: 'दरवाज़ा',
  WINDOW: 'खिड़की',
  CHAIR: 'कुर्सी',
  TABLE: 'मेज़',
  BAG: 'बैग थैला',
  CLOTHES: 'कपड़े कपड़ा',
  KEY: 'चाबी',
  MONEY: 'पैसा पैसे रुपये रुपए',
  MAN: 'आदमी पुरुष',
  WOMAN: 'औरत महिला',
  CHILD: 'बच्चा बच्चे बच्ची',
  BOY: 'लड़का लड़के',
  GIRL: 'लड़की',
  FAMILY: 'परिवार',
  FRIEND: 'दोस्त मित्र',
  NEIGHBOR: 'पड़ोसी',
  MOTHER: 'माँ मां माता मम्मी माताजी',
  FATHER: 'पिता पापा पिताजी',
  BROTHER: 'भाई भैया',
  SISTER: 'बहन दीदी',
  NAME: 'नाम',
  AGE: 'उम्र आयु',
  LIVE: 'रहता रहती रहते रहना',
  WORK: 'काम',
  PLAY: 'खेलो खेलना खेल',
  WALK: 'चलो चलना चल',
  RUN: 'दौड़ो दौड़',
  SIT: 'बैठो बैठिए बैठना बैठ',
  STAND: 'खड़े खड़ा',
  OPEN: 'खोलो खोलना खोल',
  CLOSE: 'बंद',
  BRING: 'लाओ लाना ला',
  SEND: 'भेजो भेजना भेज',
  KEEP: 'रखो रखना रख',
  USE: 'इस्तेमाल उपयोग',
  MAKE: 'बनाओ बनाना बना',
  DO: 'करो करना कर किया करता करती करते करिए कीजिए',
  TRY: 'कोशिश',
  CHANGE: 'बदलो बदलना बदल',
  REMEMBER: 'याद',
  FORGET: 'भूल भूलना भूला',
  THINK: 'सोचो सोचना सोच',
  FEEL: 'महसूस',
  BELIEVE: 'विश्वास भरोसा',
  BECAUSE: 'क्योंकि',
  HAPPY: 'ख़ुश',
  SAD: 'दुखी उदास',
  ANGRY: 'गुस्सा नाराज़',
  SCARED: 'डर डरा',
  TIRED: 'थका थकी थके',
  READY: 'तैयार',
  LATE: 'देर',
  EARLY: 'जल्दी',
  IMPORTANT: 'ज़रूरी महत्वपूर्ण',
  LOVE: 'प्यार प्रेम',
  MEET: 'मिलो मिलना मिल मिले',
  MORNING: 'सुबह प्रभात',
  TIME: 'समय वक़्त टाइम',
  HELP: 'मदद सहायता',
  TELL: 'बताओ बताना बता बताइए',
}

const LEXICON = new Map()
for (const [token, words] of Object.entries(LEXICON_SOURCE)) {
  for (const word of words.split(' ')) LEXICON.set(normalizeHindi(word), token)
}

// Copulas, postpositions and particles with no sign of their own.
const STOPWORDS = new Set(
  'है हैं हूँ हूं हो था थी थे का की के को से में पर और भी तो ही ने यह ये वह वो वे रहा रही रहे जी कि लिए एक'
    .split(' ')
    .map(normalizeHindi),
)

// Inflection endings tried only when the remaining stem is a known word.
const SUFFIXES = ['ियों', 'ाओं', 'ाएं', 'ों', 'ें', 'ीं', 'ने', 'ना', 'ता', 'ती', 'ते', 'ो', 'े', 'ी', 'ा']

// Counting words. "दो" (two) is also "give", so hindiSentenceToGloss decides by position.
// Hindi has its own word for every number up to 99, so the list carries them all,
// with the common spellings. Tests check 11-99 are covered and no word repeats.
export const NUMBER_WORDS = {
  दो: '2',
  तीन: '3',
  चार: '4',
  पांच: '5',
  छह: '6',
  छः: '6',
  सात: '7',
  आठ: '8',
  नौ: '9',
  दस: '10',
  ग्यारह: '11',
  बारह: '12',
  तेरह: '13',
  चौदह: '14',
  पंद्रह: '15',
  पन्द्रह: '15',
  सोलह: '16',
  सत्रह: '17',
  अठारह: '18',
  उन्नीस: '19',
  बीस: '20',
  इक्कीस: '21',
  बाईस: '22',
  बाइस: '22',
  तेईस: '23',
  तेइस: '23',
  चौबीस: '24',
  पच्चीस: '25',
  छब्बीस: '26',
  सत्ताईस: '27',
  सत्ताइस: '27',
  अट्ठाईस: '28',
  अट्ठाइस: '28',
  अठाईस: '28',
  अठाइस: '28',
  उनतीस: '29',
  तीस: '30',
  इकतीस: '31',
  इकत्तीस: '31',
  बत्तीस: '32',
  तैंतीस: '33',
  चौंतीस: '34',
  पैंतीस: '35',
  छत्तीस: '36',
  सैंतीस: '37',
  अड़तीस: '38',
  उनतालीस: '39',
  चालीस: '40',
  इकतालीस: '41',
  बयालीस: '42',
  तैंतालीस: '43',
  चवालीस: '44',
  पैंतालीस: '45',
  पैतालीस: '45',
  छियालीस: '46',
  सैंतालीस: '47',
  अड़तालीस: '48',
  उनचास: '49',
  पचास: '50',
  इक्यावन: '51',
  बावन: '52',
  तिरेपन: '53',
  तिरपन: '53',
  चौवन: '54',
  पचपन: '55',
  छप्पन: '56',
  सत्तावन: '57',
  अट्ठावन: '58',
  अठावन: '58',
  उनसठ: '59',
  साठ: '60',
  इकसठ: '61',
  बासठ: '62',
  तिरेसठ: '63',
  चौंसठ: '64',
  पैंसठ: '65',
  छियासठ: '66',
  सड़सठ: '67',
  अड़सठ: '68',
  उनहत्तर: '69',
  सत्तर: '70',
  इकहत्तर: '71',
  बहत्तर: '72',
  तिहत्तर: '73',
  चौहत्तर: '74',
  पचहत्तर: '75',
  छिहत्तर: '76',
  सतहत्तर: '77',
  अठहत्तर: '78',
  उनासी: '79',
  उन्यासी: '79',
  अस्सी: '80',
  इक्यासी: '81',
  बयासी: '82',
  तिरासी: '83',
  चौरासी: '84',
  पचासी: '85',
  छियासी: '86',
  सत्तासी: '87',
  अट्ठासी: '88',
  नवासी: '89',
  नब्बे: '90',
  इक्यानवे: '91',
  इक्यानबे: '91',
  बानवे: '92',
  तिरानवे: '93',
  चौरानवे: '94',
  पंचानवे: '95',
  छियानवे: '96',
  सत्तानवे: '97',
  अट्ठानवे: '98',
  निन्यानवे: '99',
  सौ: '100',
  हज़ार: '1000',
}
const NUMBERS = new Map(Object.entries(NUMBER_WORDS).map(([word, digits]) => [normalizeHindi(word), digits]))

/** Reads a run of number words, composing scales like "दो सौ" into 200. */
function readHindiNumber(words, start) {
  const first = Number(NUMBERS.get(normalizeHindi(words[start])))
  let total = 0
  let group = 0
  let hasScale = false
  let length = 0
  for (let cursor = start; cursor < words.length; cursor += 1) {
    const value = Number(NUMBERS.get(normalizeHindi(words[cursor])))
    if (!Number.isFinite(value)) break
    if (value === 100) {
      group = (group || 1) * 100
      hasScale = true
    } else if (value === 1000) {
      total += (group || 1) * 1000
      group = 0
      hasScale = true
    } else {
      group += value
    }
    length += 1
  }
  // Without a scale these are separate numbers ("दो तीन"), not 5.
  if (!hasScale) return { value: first, length: 1 }
  return { value: total + group, length }
}

const THIRD_PERSON = new Set(['वह', 'वो', 'वे'])
const PEOPLE_AND_PRONOUNS = new Set([
  'I',
  'MY',
  'YOU',
  'YOUR',
  'PERSON',
  'MOTHER',
  'FATHER',
  'BROTHER',
  'SISTER',
  'FRIEND',
  'DOCTOR',
  'TEACHER',
  'STUDENT',
  'MAN',
  'WOMAN',
  'CHILD',
  'BOY',
  'GIRL',
  'FAMILY',
  'NEIGHBOR',
  'POLICE',
])
const VERB_TOKENS = new Set([
  'GO',
  'COME',
  'WANT',
  'NEED',
  'LIKE',
  'KNOW',
  'UNDERSTAND',
  'ASK',
  'DRINK',
  'EAT',
  'GIVE',
  'TAKE',
  'SHOW',
  'LOOK',
  'SEE',
  'LISTEN',
  'TALK',
  'START',
  'FINISH',
  'SLEEP',
  'READ',
  'WRITE',
  'LEARN',
  'LIVE',
  'PLAY',
  'WALK',
  'RUN',
  'SIT',
  'STAND',
  'OPEN',
  'CLOSE',
  'BRING',
  'SEND',
  'KEEP',
  'USE',
  'MAKE',
  'DO',
  'TRY',
  'CHANGE',
  'REMEMBER',
  'FORGET',
  'THINK',
  'FEEL',
  'BELIEVE',
  'LOVE',
  'MEET',
  'TELL',
  'STOP',
  'WAIT',
])

const QUESTION_TOKENS = new Set(['WHAT', 'WHY', 'WHEN', 'WHERE', 'WHO', 'HOW', 'WHICH', 'HOW_MUCH', 'HOW_MANY'])

function lookup(word) {
  if (STOPWORDS.has(word)) return ''
  if (LEXICON.has(word)) return LEXICON.get(word)
  for (const suffix of SUFFIXES) {
    if (word.length > suffix.length + 1 && word.endsWith(suffix)) {
      const stem = word.slice(0, -suffix.length)
      if (LEXICON.has(stem)) return LEXICON.get(stem)
    }
  }
  return null
}

const VOWELS = {
  अ: 'A',
  आ: 'A',
  इ: 'I',
  ई: 'I',
  उ: 'U',
  ऊ: 'U',
  ऋ: 'RI',
  ए: 'E',
  ऐ: 'AI',
  ओ: 'O',
  औ: 'AU',
  ऑ: 'O',
  ऍ: 'E',
}
const MATRAS = {
  'ा': 'A',
  'ि': 'I',
  'ी': 'I',
  'ु': 'U',
  'ू': 'U',
  'ृ': 'RI',
  'े': 'E',
  'ै': 'AI',
  'ो': 'O',
  'ौ': 'AU',
  'ॉ': 'O',
  'ॅ': 'E',
}
const CONSONANTS = {
  क: 'K',
  ख: 'KH',
  ग: 'G',
  घ: 'GH',
  ङ: 'N',
  च: 'CH',
  छ: 'CHH',
  ज: 'J',
  झ: 'JH',
  ञ: 'N',
  ट: 'T',
  ठ: 'TH',
  ड: 'D',
  ढ: 'DH',
  ण: 'N',
  त: 'T',
  थ: 'TH',
  द: 'D',
  ध: 'DH',
  न: 'N',
  प: 'P',
  फ: 'PH',
  ब: 'B',
  भ: 'BH',
  म: 'M',
  य: 'Y',
  र: 'R',
  ल: 'L',
  व: 'V',
  श: 'SH',
  ष: 'SH',
  स: 'S',
  ह: 'H',
}
const NUKTA_CONSONANTS = { क: 'Q', ख: 'KH', ग: 'G', ज: 'Z', ड: 'R', ढ: 'RH', फ: 'F', य: 'Y' }
const VIRAMA = '्'

/** Romanize one Devanagari word for fingerspelling, e.g. "अमित" -> "AMIT". */
export function transliterateHindi(word) {
  const chars = Array.from(String(word).normalize('NFC'))
  let out = ''
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index]
    if (CONSONANTS[char]) {
      const hasNukta = chars[index + 1] === '़'
      if (hasNukta) index += 1
      out += hasNukta ? (NUKTA_CONSONANTS[char] ?? CONSONANTS[char]) : CONSONANTS[char]
      const next = chars[index + 1]
      // Inherent "a" unless a vowel sign or virama follows; dropped at word end.
      if (!MATRAS[next] && next !== VIRAMA && index + 1 < chars.length) out += 'A'
    } else if (MATRAS[char]) out += MATRAS[char]
    else if (VOWELS[char]) out += VOWELS[char]
    else if (char === 'ं' || char === 'ँ') out += 'N'
    else if (char === 'ः') out += 'H'
    else if (char >= '०' && char <= '९') out += String(char.charCodeAt(0) - 0x0966)
    else if (/[A-Za-z0-9]/.test(char)) out += char.toUpperCase()
  }
  return out
}

const DEVANAGARI = /[ऀ-ॿ]/
const DEVANAGARI_DIGITS = /[०-९]/g

/**
 * Converts one Hindi (optionally mixed with English) sentence to gloss tokens.
 * `englishWord` resolves a Latin-script word with the English engine.
 */
export function hindiSentenceToGloss(sentence, englishWord) {
  const words = sentence
    .replace(DEVANAGARI_DIGITS, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .split(/[\s,;:"'()\-–—]+/)
    .map((word) => word.replace(/[?!.।॥]/g, ''))
    .filter(Boolean)
  const lead = []
  const body = []
  const negation = []
  const questions = []
  const signOf = (index) =>
    words[index] && DEVANAGARI.test(words[index]) ? lookup(normalizeHindi(words[index])) : null
  for (let index = 0; index < words.length; index += 1) {
    const raw = words[index]
    if (!DEVANAGARI.test(raw)) {
      body.push(...englishWord(raw))
      continue
    }
    const word = normalizeHindi(raw)
    const next = signOf(index + 1)
    const nextNumber = index + 1 < words.length && NUMBERS.has(normalizeHindi(words[index + 1]))
    // "कितने बजे हैं" asks the time, not how many: TIME WHAT, like the English engine.
    if (word === 'कितने' && normalizeHindi(words[index + 1] ?? '') === 'बजे') {
      body.push('TIME')
      questions.push('WHAT')
      index += 1
      continue
    }
    // "सुप्रभात" is one word for two signs: GOOD MORNING.
    if (word === 'सुप्रभात') {
      body.push('GOOD', 'MORNING')
      continue
    }
    // "दो किताब" is two books; "किताब दो" is give the book.
    if (NUMBERS.has(word) && (word !== 'दो' || nextNumber || (next && !VERB_TOKENS.has(next)))) {
      const number = readHindiNumber(words, index)
      body.push(String(number.value))
      index += number.length - 1
      continue
    }
    // An opening "क्या" before a person or thing only marks a yes/no question:
    // "क्या आप ठीक हैं?" asks "are you fine", not "what".
    if (word === 'क्या' && index === 0 && PEOPLE_AND_PRONOUNS.has(next)) continue
    // "वह मेरी बहन है", "वह जा रहा है": she/he. Before a thing it means "that".
    if (THIRD_PERSON.has(word) && (PEOPLE_AND_PRONOUNS.has(next) || VERB_TOKENS.has(next))) {
      body.push('PERSON')
      continue
    }
    const token = lookup(word)
    if (token === '') continue
    if (token === null) {
      // Hyphenated so a romanization such as "GO" is spelled, never signed.
      const spelled = transliterateHindi(raw)
      if (spelled) body.push(Array.from(spelled).join('-'))
      continue
    }
    if (QUESTION_TOKENS.has(token)) questions.push(token)
    else if (token === 'NO' && body.length) negation.push(token)
    else if (!body.length && ['HELLO', 'THANK_YOU', 'SORRY', 'PLEASE', 'YES', 'NO'].includes(token)) lead.push(token)
    else body.push(token)
  }
  return [...lead, ...body, ...negation, ...questions]
}

export function containsDevanagari(text) {
  return DEVANAGARI.test(String(text))
}

// Hindi as it is often typed or returned by English speech recognition. Words
// that are also common English ("to", "main", "the", "do", "hum") only count
// once another word has shown the sentence is Hindi.
const ROMANIZED_SOURCE = {
  मैं: 'mai mein',
  मुझे: 'mujhe mujhko',
  मैंने: 'maine',
  हमें: 'hamein humein',
  मेरा: 'mera',
  मेरी: 'meri',
  मेरे: 'mere',
  आप: 'aap',
  आपका: 'aapka',
  आपकी: 'aapki',
  आपके: 'aapke',
  तुम: 'tum',
  तुम्हारा: 'tumhara',
  तुम्हारी: 'tumhari',
  आपको: 'aapko',
  तुम्हें: 'tumhe',
  वह: 'woh',
  उसे: 'usse usko',
  है: 'hai',
  हैं: 'hain',
  हूं: 'hoon hun',
  हो: 'ho',
  था: 'tha',
  थी: 'thi',
  रहा: 'raha',
  रही: 'rahi',
  रहे: 'rahe',
  का: 'ka',
  की: 'ki',
  के: 'ke',
  को: 'ko',
  में: 'mein',
  और: 'aur',
  लिए: 'liye',
  नमस्ते: 'namaste namaskar',
  धन्यवाद: 'dhanyavad dhanyawad dhanyavaad',
  शुक्रिया: 'shukriya',
  हां: 'haan',
  नहीं: 'nahi nahin nai',
  मत: 'mat',
  कृपया: 'kripya kripaya',
  माफ: 'maaf',
  अच्छा: 'accha acha achha',
  अच्छी: 'acchi achi',
  ठीक: 'theek thik',
  बुरा: 'bura',
  क्या: 'kya',
  क्यों: 'kyon kyun kyu',
  कब: 'kab',
  कहां: 'kahan kahaan kaha',
  कौन: 'kaun',
  कैसे: 'kaise',
  कैसा: 'kaisa',
  कैसी: 'kaisi',
  कितना: 'kitna',
  कितने: 'kitne',
  पानी: 'pani paani',
  खाना: 'khana khaana',
  चाय: 'chai',
  दूध: 'doodh',
  रोटी: 'roti',
  चावल: 'chawal',
  घर: 'ghar',
  स्कूल: 'iskool',
  अस्पताल: 'aspatal',
  बाजार: 'bazaar bazar',
  दुकान: 'dukaan dukan',
  शहर: 'shehar',
  गांव: 'gaon',
  मां: 'maa',
  पिता: 'pita',
  भाई: 'bhai',
  बहन: 'behan bahan',
  दोस्त: 'dost',
  बच्चा: 'baccha bachcha',
  परिवार: 'parivar',
  नाम: 'naam',
  मदद: 'madad',
  दर्द: 'dard',
  समय: 'samay',
  बजे: 'baje',
  काम: 'kaam',
  किताब: 'kitab kitaab',
  पैसा: 'paisa',
  पैसे: 'paise',
  चाहिए: 'chahiye chahie',
  चाहता: 'chahta',
  चाहती: 'chahti',
  पसंद: 'pasand',
  प्यार: 'pyar pyaar',
  समझ: 'samajh',
  पता: 'pata',
  जाना: 'jana jaana',
  जाओ: 'jao',
  जा: 'ja',
  आओ: 'aao',
  आना: 'aana',
  आ: 'aa',
  करो: 'karo',
  करना: 'karna',
  कर: 'kar',
  दो: 'do',
  दीजिए: 'dijiye',
  लो: 'lo',
  खाओ: 'khao',
  पियो: 'piyo',
  देखो: 'dekho',
  सुनो: 'suno',
  बोलो: 'bolo',
  बताओ: 'batao',
  रुको: 'ruko',
  बैठो: 'baitho',
  चलो: 'chalo',
  सोना: 'sona',
  सुबह: 'subah',
  फिर: 'phir',
  जल्दी: 'jaldi',
  बहुत: 'bahut',
}
const ROMANIZED = new Map()
for (const [word, spellings] of Object.entries(ROMANIZED_SOURCE))
  for (const spelling of spellings.split(' ')) ROMANIZED.set(spelling, word)
// Also English words or common names: never enough on their own to mean Hindi.
const AMBIGUOUS_ROMANIZED = new Set([
  'ho',
  'do',
  'lo',
  'ka',
  'ki',
  'ke',
  'ko',
  'mat',
  'ja',
  'aa',
  'hun',
  'main',
  'mere',
  'sona',
  'pita',
  'kar',
  'roti',
  'chai',
  'bazaar',
  'jana',
  'maa',
  'nai',
  'mai',
  'tum',
])

/**
 * Rewrites romanized Hindi ("mujhe pani chahiye") in Devanagari, or returns
 * null when the sentence does not read as Hindi. Words outside the list stay
 * in Latin letters, so names and English words are handled as before.
 */
export function romanizedHindiToDevanagari(sentence) {
  const words = sentence.trim().split(/\s+/)
  const keys = words.map((word) => word.toLowerCase().replace(/[^a-z]/g, ''))
  const certain = keys.filter((key) => ROMANIZED.has(key) && !AMBIGUOUS_ROMANIZED.has(key)).length
  const known = keys.filter((key) => ROMANIZED.has(key) || key === 'main').length
  if (!certain || known * 2 < keys.length) return null
  return words.map((word, index) => (keys[index] === 'main' ? 'मैं' : (ROMANIZED.get(keys[index]) ?? word))).join(' ')
}
