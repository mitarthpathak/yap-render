/**
 * Word lists for the offline English engine (textToGloss.js): what counts as a
 * verb, a time word or a question, how inflected forms reduce to a base word,
 * and which everyday words share one of the avatar's signs.
 */

// Lookup tables without inherited keys, so the word "constructor" is just a word.
export const table = (entries) => Object.assign(Object.create(null), entries);

// Irregular and common inflections, reduced to the base verb.
export const IRREGULAR_VERBS = table({
  "went": "go", "gone": "go", "going": "go", "goes": "go",
  "ate": "eat", "eaten": "eat", "eating": "eat", "eats": "eat",
  "drank": "drink", "drunk": "drink", "drinking": "drink", "drinks": "drink",
  "saw": "see", "seen": "see", "seeing": "see", "sees": "see",
  "came": "come", "coming": "come", "comes": "come",
  "ran": "run", "running": "run", "runs": "run",
  "wrote": "write", "written": "write", "writing": "write", "writes": "write",
  "read": "read", "reading": "read", "reads": "read",
  "bought": "buy", "buying": "buy", "buys": "buy",
  "spoke": "speak", "spoken": "speak", "speaking": "speak", "speaks": "speak",
  "thought": "think", "thinking": "think", "thinks": "think",
  "took": "take", "taken": "take", "taking": "take", "takes": "take",
  "gave": "give", "given": "give", "giving": "give", "gives": "give",
  "knew": "know", "known": "know", "knowing": "know", "knows": "know",
  "slept": "sleep", "sleeping": "sleep", "sleeps": "sleep",
  "taught": "teach", "teaching": "teach", "teaches": "teach",
  "built": "build", "building": "build", "builds": "build",
  "said": "say", "saying": "say", "says": "say",
  "met": "meet", "meeting": "meet", "meets": "meet",
  "made": "make", "making": "make", "makes": "make",
  "felt": "feel", "feeling": "feel", "feels": "feel",
  "heard": "hear", "hearing": "hear", "hears": "hear",
  "found": "find", "finding": "find", "finds": "find",
  "told": "tell", "telling": "tell", "tells": "tell",
  "worked": "work", "working": "work", "works": "work",
  "played": "play", "playing": "play", "plays": "play",
  "learned": "learn", "learning": "learn", "learns": "learn",
  "studied": "study", "studying": "study", "studies": "study",
  "watched": "watch", "watching": "watch", "watches": "watch",
  "cried": "cry", "crying": "cry", "cries": "cry",
  "smiled": "smile", "smiling": "smile", "smiles": "smile",
  "laughed": "laugh", "laughing": "laugh", "laughs": "laugh",
  "helped": "help", "helping": "help", "helps": "help",
  "walked": "walk", "walking": "walk", "walks": "walk",
  "talked": "talk", "talking": "talk", "talks": "talk",
  "listened": "listen", "listening": "listen", "listens": "listen",
  "called": "call", "calling": "call", "calls": "call",
  "asked": "ask", "asking": "ask", "asks": "ask",
  "looked": "look", "looking": "look", "looks": "look",
  "opened": "open", "opening": "open", "opens": "open",
  "closed": "close", "closing": "close", "closes": "close",
  "started": "start", "starting": "start", "starts": "start",
  "stopped": "stop", "stopping": "stop", "stops": "stop",
  "liked": "like", "liking": "like", "likes": "like",
  "loved": "love", "loving": "love", "loves": "love",
  "wanted": "want", "wanting": "want", "wants": "want",
  "needed": "need", "needing": "need", "needs": "need",
  "brought": "bring", "bringing": "bring", "brings": "bring",
  "sent": "send", "sending": "send", "sends": "send",
  "received": "receive", "receiving": "receive", "receives": "receive",
  "kept": "keep", "keeping": "keep", "keeps": "keep",
  "used": "use", "using": "use", "uses": "use",
  "did": "do", "done": "do", "doing": "do", "does": "do",
  "tried": "try", "trying": "try", "tries": "try",
  "began": "begin", "begun": "begin", "beginning": "begin", "begins": "begin",
  "changed": "change", "changing": "change", "changes": "change",
  "remembered": "remember", "remembering": "remember", "remembers": "remember",
  "forgot": "forget", "forgotten": "forget", "forgetting": "forget", "forgets": "forget",
  "believed": "believe", "believing": "believe", "believes": "believe",
  "sat": "sit", "sitting": "sit", "sits": "sit",
  "stood": "stand", "standing": "stand", "stands": "stand"
});

// Plural nouns, including irregular ones.
export const PLURAL_NOUNS = table({
  "apples": "apple", "books": "book", "children": "child", "kids": "kid",
  "people": "person", "men": "man", "women": "woman", "cars": "car",
  "houses": "house", "days": "day", "friends": "friend", "students": "student",
  "teachers": "teacher", "dogs": "dog", "cats": "cat", "birds": "bird",
  "fruits": "fruit", "flowers": "flower", "trees": "tree", "hands": "hand",
  "eyes": "eye", "legs": "leg", "letters": "letter", "videos": "video",
  "pictures": "picture", "questions": "question", "answers": "answer",
  "markets": "market", "shops": "shop", "cities": "city", "villages": "village", "parks": "park", "offices": "office",
  "vegetables": "vegetable",
  "rooms": "room", "doors": "door", "windows": "window", "chairs": "chair", "tables": "table", "bags": "bag", "keys": "key",
  "boys": "boy", "girls": "girl", "parents": "parent", "families": "family", "neighbors": "neighbor", "mothers": "mother", "fathers": "father", "brothers": "brother", "sisters": "sister", "names": "name", "ages": "age"
});

// Written without an apostrophe, as speech recognizers and quick typing often
// produce. Forms with one ("don't", "she'll") are split by rule instead.
// "ill", "well", "were", "its" and "id" are left alone: they are words.
export const UNPUNCTUATED_CONTRACTIONS = table({
  whats: "what is", wheres: "where is", hows: "how is", whos: "who is", thats: "that is", theres: "there is",
  im: "i am", ive: "i have", youre: "you are", youve: "you have", theyre: "they are", weve: "we have", lets: "let us",
  dont: "do not", doesnt: "does not", didnt: "did not", cant: "can not", cannot: "can not", wont: "will not",
  isnt: "is not", arent: "are not", wasnt: "was not", werent: "were not", havent: "have not", hasnt: "has not",
  hadnt: "had not", wouldnt: "would not", couldnt: "could not", shouldnt: "should not",
  gonna: "going to", wanna: "want to", gotta: "have to",
});

// Words before "'s" where it means "is"; after any other word it is a possessive.
export const IS_CONTRACTION_HOSTS = new Set([
  "what", "where", "when", "why", "who", "how", "which", "it", "that", "there", "here", "he", "she",
]);

// Adverbs of time, placed first in ISL. Units ("week", "year") are handled
// separately: they are time only as part of "next week" or "two years ago".
export const TIME_WORDS = new Set([
  "yesterday", "today", "tomorrow", "now", "later", "before", "morning", "afternoon", "evening", "night", "daily",
  "always", "sometimes", "soon", "recently", "tonight", "time", "monday", "tuesday", "wednesday", "thursday",
  "friday", "saturday", "sunday", "past", "future", "already", "everyday",
]);
export const TIME_UNITS = new Set(["year", "month", "week", "day", "hour", "minute", "weekend"]);
export const TIME_QUALIFIERS = new Set(["next", "last", "every", "this"]);

// Question words, placed at the very end in ISL.
export const QUESTION_TOKENS = table({
  what: "WHAT", where: "WHERE", when: "WHEN", why: "WHY", who: "WHO", whom: "WHO", whose: "WHO", which: "WHICH",
  how: "HOW", how_much: "HOW_MUCH", how_many: "HOW_MANY",
});

// Every negation plays the NO sign after the verb, matching the online prompt.
export const NEGATION_WORDS = new Set(["not", "no", "never", "nothing", "nobody", "none", "neither", "nor", "nope"]);

// First and second person have dedicated signs. Third person collapses to the
// PERSON sign: ISL tells people apart by where you point, which this rig
// cannot do. "We" uses I and "our" uses MY as the closest available signs.
export const PRONOUN_SIGNS = table({
  i: "I", me: "I", myself: "I", we: "I", us: "I", ourselves: "I",
  my: "MY", mine: "MY", our: "MY", ours: "MY",
  you: "YOU", your: "YOUR", yours: "YOUR", yourself: "YOUR", yourselves: "YOUR",
  he: "PERSON", him: "PERSON", himself: "PERSON", she: "PERSON", herself: "PERSON", they: "PERSON", them: "PERSON",
  themselves: "PERSON", his: "PERSON", her: "PERSON", hers: "PERSON", their: "PERSON", theirs: "PERSON",
});
export const SUBJECT_PRONOUNS = new Set(["i", "you", "he", "she", "we", "they", "it"]);

export const KNOWN_VERBS = new Set([
  "go", "come", "eat", "drink", "see", "run", "write", "read", "buy", "speak", "think", "take", "give", "know", "sleep",
  "teach", "build", "say", "meet", "make", "feel", "hear", "find", "tell", "work", "play", "learn", "study", "watch",
  "cry", "smile", "laugh", "help", "walk", "talk", "listen", "call", "ask", "look", "show", "open", "close", "start",
  "stop", "finish", "like", "love", "want", "need", "live", "stay", "bring", "cook", "stand", "sit", "wait", "drive",
  "fly", "jump", "dance", "sing", "win", "lose", "cut", "clean", "wash", "pay", "send", "receive", "keep", "use", "do",
  "try", "begin", "change", "remember", "forget", "believe", "understand", "answer", "turn", "put", "get", "leave",
  "rain", "worry", "hope", "cost",
]);

export const COPULAS = new Set(["is", "am", "are", "was", "were", "be", "been", "being"]);

// Articles, copulas, auxiliaries and prepositions with no sign of their own.
export const STOPWORDS = new Set([
  ...COPULAS, "a", "an", "the", "to", "of", "for", "at", "by", "from", "with", "into", "onto", "upon", "about", "as",
  "and", "or", "so", "than", "but", "will", "shall", "would", "could", "may", "might", "can", "ok", "okay",
]);

// A verb-like word right after one of these is a noun ("your help", "the work").
export const DETERMINERS = new Set(["a", "an", "the", "my", "your", "his", "her", "our", "their", "this", "that", "some", "any", "no"]);

// "I think that…": the linking word adds nothing after these verbs.
export const REPORTING_VERBS = new Set(["think", "know", "say", "tell", "believe", "feel", "hope", "understand"]);

export const NUMBER_UNITS = table({
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11,
  twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
});
export const NUMBER_TENS = table({ twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 });
export const NUMBER_SCALES = table({ hundred: 100, thousand: 1000, lakh: 100000, crore: 10000000 });

/**
 * Everyday words that share an existing sign, in line with the online prompt's
 * "closest supported synonym" rule. Only near-equivalents belong here; a word
 * without one is fingerspelled so nothing is silently changed.
 */
export const SYNONYMS = {
  HELLO: "hi hey namaste", THANK_YOU: "thanks thankyou", YES: "yeah yep yup",
  GOOD: "nice great excellent fine well wonderful", BAD: "awful terrible horrible",
  HELP: "assist assistance", STOP: "halt", COME: "arrive", GO: "leave depart", WANT: "wish", NEED: "require",
  LIKE: "enjoy", ASK: "request", TAKE: "buy purchase", SEE: "watch", LISTEN: "hear", TALK: "speak say chat discuss",
  FINISH: "end complete", AGAIN: "repeat", TOILET: "restroom washroom bathroom", DOCTOR: "physician dr",
  PAIN: "sick ill hurt ache", TEACHER: "instructor professor tutor", STUDENT: "pupil", CLASS: "lesson",
  EXAM: "test", COMPUTER: "laptop pc", PHONE: "telephone call", MOBILE: "cellphone smartphone",
  EMERGENCY: "urgent", DANGER: "dangerous", CAR: "automobile vehicle", ROAD: "street", SHOP: "store", CITY: "town",
  FOOD: "meal", HOUSE: "apartment", CLOTHES: "clothing", MONEY: "cash rupee", MAN: "gentleman guy", WOMAN: "lady",
  CHILD: "kid baby", MOTHER: "mom mum mummy", FATHER: "dad daddy papa", NEIGHBOR: "neighbour", WORK: "job",
  MAKE: "build", HAPPY: "glad", SAD: "unhappy upset", ANGRY: "furious", SCARED: "afraid frightened",
  TIRED: "exhausted",
};
