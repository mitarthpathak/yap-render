const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadModule } = require('./load-module.cjs')

const vocabulary = loadModule('lib/islVocabulary.ts')
const { translateOffline } = loadModule('lib/islTranslator.ts', { navigator: { onLine: true } })
const { NUMBER_ANIMATIONS } = loadModule('components/avatar/animations/numbers.js')
const { transliterateHindi, normalizeHindi, NUMBER_WORDS } = loadModule('components/avatar/hindiToGloss.js')

// Arrays from the module context are compared as plain copies.
const gloss = (text) => [...translateOffline(text).tokens]

test('numbers are kept as playable digit tokens', () => {
  assert.deepEqual(gloss('123'), ['1-2-3'])
  assert.ok(gloss('call 112').includes('1-1-2'))
  assert.ok(gloss('I have 2 books').includes('2'))
  assert.ok(gloss('I have two books').includes('2'))
  for (const digit of '0123456789') {
    const runtime = { animations: [] }
    NUMBER_ANIMATIONS[digit](runtime)
    assert.ok(runtime.animations.length >= 2, `digit ${digit} has frames`)
  }
})

test('offline Hindi maps known words and spells unknown ones', () => {
  assert.deepEqual(gloss('मुझे पानी चाहिए'), ['I', 'WATER', 'NEED'])
  assert.deepEqual(gloss('नमस्ते अमित'), ['HELLO', 'A-M-I-T'])
  assert.deepEqual(gloss('आप कहाँ जा रहे हो?'), ['YOU', 'GO', 'WHERE'])
  assert.deepEqual(gloss('मैं खाना नहीं खाता'), ['I', 'FOOD', 'EAT', 'NO'])
  assert.equal(transliterateHindi('राम'), 'RAM')
  assert.equal(transliterateHindi('१२'), '12')
})

test('respectful Hindi words written as one word play their sign', () => {
  assert.deepEqual(gloss('माताजी'), ['MOTHER'])
  assert.deepEqual(gloss('पिताजी'), ['FATHER'])
  assert.deepEqual(gloss('गुरुजी'), ['TEACHER'])
  assert.deepEqual(gloss('शिवाजी'), ['S-H-I-V-A-J-I'])
})

test('names and supported words are not cut down by suffix stripping', () => {
  assert.deepEqual(gloss('James'), ['J-A-M-E-S'])
  assert.ok(gloss('my clothes').includes('CLOTHES'))
  assert.ok(gloss('I am eating').includes('EAT'))
  assert.ok(gloss('she walked').includes('WALK'))
})

test('explicit spelling keeps repeated letters and the letter I', () => {
  assert.deepEqual(gloss('B B'), ['B-B'])
  assert.deepEqual(gloss('A M I T'), ['A-M-I-T'])
  assert.deepEqual(gloss('I'), ['I'])
  assert.deepEqual([...vocabulary.sanitizeTokens(['AMIT', 'I', 'THANK YOU'])], ['A-M-I-T', 'I', 'THANK_YOU'])
})

test('fully covered sentences still get ISL order', () => {
  assert.deepEqual(gloss('I eat water'), ['I', 'WATER', 'EAT'])
  assert.deepEqual(gloss('Hello, I need help'), ['HELLO', 'I', 'NEED', 'HELP'])
})

test('greeting aliases retain HELLO inside mixed phrases', () => {
  assert.deepEqual(gloss('hi'), ['HELLO'])
  assert.deepEqual(gloss('hey'), ['HELLO'])
  assert.deepEqual(gloss('hi I want water'), ['HELLO', 'I', 'WATER', 'WANT'])
  assert.deepEqual(gloss('hey I need help'), ['HELLO', 'I', 'NEED', 'HELP'])
  assert.deepEqual(gloss('thanks'), ['THANK_YOU'])
})

test('shared vocabulary keeps word I distinct from fingerspelled I', () => {
  assert.equal(vocabulary.SIGN_VOCABULARY.length, 200)
  const pronoun = vocabulary.SIGN_VOCABULARY.find((sign) => sign.id === 'word:I')
  const letter = vocabulary.SIGN_VOCABULARY.find((sign) => sign.id === 'letter:I')
  assert.equal(pronoun.kind, 'word')
  assert.equal(letter.kind, 'letter')
  assert.notEqual(pronoun.animation.module, letter.animation.module)
})

test('every restored vocabulary sign is reachable by its canonical name and readable label', () => {
  for (const token of vocabulary.SUPPORTED_TOKENS) {
    assert.deepEqual(gloss(token), [token], `${token} plays its own animation`)
    assert.deepEqual(gloss(token.replaceAll('_', ' ')), [token], `${token} accepts its readable label`)
  }
  assert.deepEqual(gloss('please wait a minute'), ['PLEASE', 'WAIT_MINUTE'])
  assert.deepEqual(gloss('please wait minute'), ['PLEASE', 'WAIT_MINUTE'])
})

test('pronouns are kept as participants', () => {
  assert.ok(gloss('We need help').includes('I'))
  assert.ok(gloss('I help her').includes('PERSON'))
  assert.deepEqual(gloss('he and she'), ['PERSON'])
})

test('US is spelled as a country unless the whole text is capitals', () => {
  assert.deepEqual(gloss('I live in the US'), ['I', 'U-S', 'LIVE'])
  assert.deepEqual(gloss('the US army'), ['U-S', 'A-R-M-Y'])
  assert.deepEqual(gloss('help us'), ['I', 'HELP'])
  assert.deepEqual(gloss('call us'), ['I', 'PHONE'])
  assert.deepEqual(gloss('HELP US'), ['I', 'HELP'])
})

test('negation uses the NO sign', () => {
  assert.deepEqual(gloss('I do not know'), ['I', 'KNOW', 'NO'])
  assert.ok(gloss("I can't go").includes('NO'))
  assert.deepEqual(gloss("I shan't come"), ['I', 'COME', 'NO'])
  assert.ok(!gloss('I cannot go').some((token) => token.includes('-')))
})

test('the sanitizer only returns playable tokens', () => {
  assert.deepEqual([...vocabulary.sanitizeTokens(['_', '', '!!', null])], [])
  assert.equal(vocabulary.isPlayableToken('_'), false)
  for (const token of vocabulary.sanitizeTokens(['hello', 'x_y', '42', 'नमस्ते', 'A-B'])) {
    assert.ok(vocabulary.isPlayableToken(token), token)
  }
})

test('every Hindi number word from 11 to 99 plays its digits', () => {
  const values = new Set(Object.values(NUMBER_WORDS))
  for (let number = 11; number <= 99; number += 1) assert.ok(values.has(String(number)), `${number} has no word`)
  for (const word of ['बाइस', 'तेइस', 'सत्ताइस', 'अट्ठाइस', 'तिरपन', 'पैतालीस', 'इक्यानबे']) {
    assert.ok(NUMBER_WORDS[word], `${word} is missing`)
  }
  const seen = new Set()
  for (const [word, digits] of Object.entries(NUMBER_WORDS)) {
    const key = normalizeHindi(word)
    assert.ok(!seen.has(key), `${word} is listed twice`)
    seen.add(key)
    if (Number(digits) >= 11) assert.deepEqual(gloss(word), [[...digits].join('-')], word)
  }
  assert.deepEqual(gloss('मुझे पच्चीस रुपये चाहिए'), ['I', '2-5', 'MONEY', 'NEED'])
})

test('unsupported scripts are reported instead of silently vanishing', () => {
  const result = translateOffline('hello வணக்கம்')
  assert.deepEqual([...result.tokens], ['HELLO'])
  assert.deepEqual([...result.skipped], ['வணக்கம்'])
})

test('a rupee amount that plays is not reported as skipped', () => {
  const plain = translateOffline('₹500')
  assert.deepEqual([...plain.tokens], ['5-0-0', 'MONEY'])
  assert.deepEqual([...plain.skipped], [])

  const sentence = translateOffline('I need ₹1,500')
  assert.deepEqual([...sentence.tokens], ['I', '1-5-0-0', 'MONEY', 'NEED'])
  assert.deepEqual([...sentence.skipped], [])

  const mixed = translateOffline('₹500 👋')
  assert.deepEqual([...mixed.tokens], ['5-0-0', 'MONEY'])
  assert.deepEqual([...mixed.skipped], ['👋'])
})

// [input, gloss]. Each group names the behaviour that regressed or was missing.
const sentences = {
  'polite phrases are recognized inside longer sentences': [
    ['Thank you so much', 'THANK_YOU'],
    ['Good morning everyone', 'GOOD MORNING E-V-E-R-Y-O-N-E'],
    ['Thank you for your help', 'THANK_YOU YOUR HELP'],
    ['Please come in', 'PLEASE COME_IN'],
    ['Come in the morning', 'MORNING COME'],
  ],
  'contractions are expanded with any apostrophe, or none': [
    ['I’ll call you later', 'L-A-T-E-R I YOU PHONE'],
    ["You've been good", 'YOU GOOD'],
    ['don’t go', 'GO NO'],
    ['dont go', 'GO NO'],
    ["I'd like some tea", 'I TEA WANT'],
    ["Let's go home", 'HOME GO'],
    ["Rahul's book", 'R-A-H-U-L BOOK'],
  ],
  'who does what to whom keeps its spoken order': [
    ['The doctor gave me water', 'DOCTOR I WATER GIVE'],
    ['I love my mother', 'I MY MOTHER LOVE'],
    ['The boy who is crying', 'BOY C-R-Y'],
  ],
  'auxiliaries and dummy words are dropped, real verbs are not': [
    ['I have two brothers', 'I 2 BROTHER'],
    ['What are you doing?', 'YOU DO WHAT'],
    ['Is there a doctor here?', 'DOCTOR H-E-R-E'],
    ['What time is it?', 'TIME WHAT'],
    ["I'm going to sleep", 'I SLEEP'],
    ["I'm going to work", 'I WORK GO'],
  ],
  'wanting and needing close the clause': [
    ['I want to eat rice', 'I RICE EAT WANT'],
    ['I have to go', 'I GO NEED'],
    ['You must not eat', 'YOU EAT NO'],
  ],
  'clauses are ordered one at a time': [
    ['I am late because the bus was late', 'I LATE BECAUSE BUS LATE'],
    ['I want to eat, then sleep', 'I EAT WANT SLEEP'],
    ["No, I don't want tea", 'NO I TEA WANT NO'],
    ['No water', 'WATER NO'],
  ],
  'numbers, money, ages and clock times': [
    ['twenty five people', '2-5 PERSON'],
    ['one hundred and five', '1-0-5'],
    ['two thousand five hundred', '2-5-0-0'],
    ['nine eight seven six five', '9-8-7-6-5'],
    ['₹1,00,000', '1-0-0-0-0-0 MONEY'],
    ['500 rs', '5-0-0 MONEY'],
    ['500rs', '5-0-0 MONEY'],
    ['500 Rs.', '5-0-0 MONEY'],
    ['3.5', '3 P-O-I-N-T 5'],
    ['I am 21 years old', 'I AGE 2-1'],
    ['Call me at 9:30', '9 3-0 I PHONE'],
  ],
  'romanized Hindi is read as Hindi, English is not': [
    ['mujhe pani chahiye', 'I WATER NEED'],
    ['mera naam Rahul hai', 'MY NAME R-A-H-U-L'],
    ['main ghar ja raha hoon', 'I HOME GO'],
    ['main road', 'M-A-I-N ROAD'],
    ['do you like chai', 'YOU C-H-A-I LIKE'],
    ['kitne baje hain', 'TIME WHAT'],
  ],
  'Hindi yes/no questions, numbers and third person': [
    ['क्या आप ठीक हैं?', 'YOU GOOD'],
    ['क्या चाहिए', 'NEED WHAT'],
    ['दो किताब', '2 BOOK'],
    ['किताब दो', 'BOOK GIVE'],
    ['दो हजार', '2-0-0-0'],
    ['दो सौ रुपये', '2-0-0 MONEY'],
    ['तीन सौ पचास', '3-5-0'],
    ['पानी दो', 'WATER GIVE'],
    ['वह मेरी बहन है', 'PERSON MY SISTER'],
    ['कितने बजे हैं?', 'TIME WHAT'],
    ['कितने बच्चे हैं', 'CHILD HOW_MANY'],
  ],
  'Hindi greetings are signed': [
    ['शुभ प्रभात', 'GOOD MORNING'],
    ['सुप्रभात', 'GOOD MORNING'],
    ['सुबह', 'MORNING'],
  ],
}
for (const [name, cases] of Object.entries(sentences)) {
  test(name, () => {
    for (const [text, expected] of cases) assert.equal(translateOffline(text).glossText, expected, text)
  })
}

test('synonyms only point at signs the avatar has', () => {
  const { SYNONYMS } = loadModule('components/avatar/englishLexicon.js')
  const seen = new Map()
  for (const [token, words] of Object.entries(SYNONYMS)) {
    assert.ok(vocabulary.SUPPORTED_TOKEN_SET.has(token), token)
    for (const word of words.split(' ')) {
      assert.ok(!seen.has(word), `${word} is listed for both ${seen.get(word)} and ${token}`)
      assert.ok(!vocabulary.SUPPORTED_TOKEN_SET.has(word.toUpperCase()), `${word} has its own sign`)
      seen.set(word, token)
    }
  }
})

test('everyday synonyms play the sign they mean', () => {
  const cases = {
    cop: 'POLICE',
    policeman: 'POLICE',
    policewoman: 'POLICE',
    classroom: 'CLASS',
    quiz: 'EXAM',
    shut: 'CLOSE',
    supper: 'DINNER',
    infant: 'CHILD',
    buddy: 'FRIEND',
    pal: 'FRIEND',
    currency: 'MONEY',
  }
  for (const [word, token] of Object.entries(cases)) assert.deepEqual(gloss(word), [token], word)
  assert.deepEqual(gloss('my buddy is a cop'), ['MY', 'FRIEND', 'POLICE'])
  assert.deepEqual(gloss('we eat supper'), ['I', 'DINNER', 'EAT'])
})

test('everyday verbs play the sign they mean, including inflected forms', () => {
  const cases = {
    ANSWER: 'reply respond response replied replies replying responded responds responding responses',
    CHANGE: 'modify alter modified modifies modifying altered alters altering',
    TRY: 'attempt attempted attempts attempting',
    SEND: 'dispatch dispatched dispatches dispatching',
    UNDERSTAND: 'comprehend comprehended comprehends comprehending',
    REMEMBER: 'recall recalled recalls recalling',
    BEGIN: 'commence commenced commences commencing',
    LIVE: 'reside dwell resided resides residing dwelled dwelt dwells',
    USE: 'utilise utilize utilised utilises utilising utilized utilizes utilizing',
  }
  for (const [token, words] of Object.entries(cases))
    for (const word of words.split(' ')) assert.deepEqual(gloss(word), [token], word)
  assert.deepEqual(gloss('I will reply to your question'), ['I', 'YOUR', 'QUESTION', 'ANSWER'])
  assert.deepEqual(gloss('We reside in the city'), ['I', 'CITY', 'LIVE'])
  assert.deepEqual(gloss('she attempted the exam'), ['PERSON', 'EXAM', 'TRY'])
  assert.deepEqual(gloss('I cannot recall your name'), ['I', 'YOUR', 'NAME', 'REMEMBER', 'NO'])
})

test('everyday verb synonyms are read as verbs inside sentences', () => {
  assert.deepEqual(gloss('Did you reply?'), ['YOU', 'ANSWER'])
  assert.deepEqual(gloss('I am going to attempt the exam'), ['I', 'EXAM', 'TRY'])
  assert.deepEqual(gloss('I comprehend that you are good'), ['I', 'YOU', 'GOOD', 'UNDERSTAND'])
  assert.deepEqual(gloss('He dwelt in the city'), ['PERSON', 'CITY', 'LIVE'])
  const pairs = {
    reply: 'answer',
    respond: 'answer',
    modify: 'change',
    alter: 'change',
    attempt: 'try',
    dispatch: 'send',
    comprehend: 'understand',
    recall: 'remember',
    commence: 'begin',
    reside: 'live',
    dwell: 'live',
    utilise: 'use',
    utilize: 'use',
  }
  const frames = [
    'Did you VERB?',
    'I am going to VERB the exam',
    'we VERB in the city',
    'I want to VERB',
    'the doctor did not VERB',
    'Please VERB, then sleep',
    'I VERB that you are good',
    'When I VERB, you go',
  ]
  for (const [synonym, verb] of Object.entries(pairs))
    for (const frame of frames) {
      const text = frame.replace('VERB', synonym)
      assert.deepEqual(gloss(text), gloss(frame.replace('VERB', verb)), text)
    }
})

test('the noun "dwelling" is spelled rather than signed as LIVE', () => {
  assert.deepEqual(gloss('a dwelling'), ['D-W-E-L-L-I-N-G'])
  assert.deepEqual(gloss('the old dwelling'), ['O-L-D', 'D-W-E-L-L-I-N-G'])
  assert.deepEqual(gloss('dwellings'), ['D-W-E-L-L-I-N-G-S'])
})

test('filler words arriving alone in live speech sign nothing', () => {
  for (const word of ['the', 'is', 'a', 'it', 'have', 'do'])
    assert.deepEqual([...translateOffline(word, { fragment: true }).tokens], [], word)
  assert.deepEqual([...translateOffline('water', { fragment: true }).tokens], ['WATER'])
  assert.deepEqual([...translateOffline('I', { fragment: true }).tokens], ['I'])
})

test('accents do not cut letters out of spelled names', () => {
  assert.deepEqual(gloss('José'), ['J-O-S-E'])
  assert.equal(vocabulary.spellToken('José'), 'J-O-S-E')
})

test('any text gives playable tokens, including JavaScript property names', () => {
  assert.deepEqual(gloss('constructor'), [Array.from('CONSTRUCTOR').join('-')])
  assert.deepEqual(gloss('I need __proto__'), ['I', 'P-R-O-T-O', 'NEED'])
  const parts = [
    'I',
    'the',
    'hundred',
    'and',
    'five',
    'twenty',
    ',',
    '.',
    "'",
    "'s",
    'not',
    'to',
    'have',
    'going',
    'last',
    'week',
    'in',
    'on',
    'who',
    '9:30',
    '₹5',
    '-',
    'क्या',
    'दो',
    'pani',
    'मैं',
    'a',
    'A',
    'toString',
    '👍',
  ]
  let seed = 7
  const next = () => (seed = (seed * 48271) % 2147483647)
  for (let run = 0; run < 3000; run += 1) {
    const text = Array.from({ length: 1 + (next() % 7) }, () => parts[next() % parts.length]).join(' ')
    for (const token of translateOffline(text).tokens)
      assert.ok(vocabulary.isPlayableToken(token), `${text} -> ${token}`)
  }
})
