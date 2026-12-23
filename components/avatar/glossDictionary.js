/**
 * Base vocabulary the offline engine recognizes even where the avatar has no
 * dedicated sign (AEROPLANE, DOG…): it lets "dogs" reduce to DOG before the
 * word is fingerspelled. Signs themselves are listed in lib/islVocabulary.ts;
 * synonyms are in englishLexicon.js.
 */

const makeGlossEntries = (words) => Object.fromEntries(
  words.map((word) => [word, [word.toUpperCase()]])
);

export const NOUN_DICTIONARY = Object.freeze({
  ...makeGlossEntries([
    "aeroplane", "dog", "city", "car", "bottle", "book", "house", "school", "hospital", "doctor",
    "water", "food", "apple", "banana", "milk", "tea", "coffee", "bread", "rice", "bus",
    "train", "road", "market", "shop", "park", "office", "room", "door", "window", "chair",
    "table", "bag", "key", "phone", "computer", "money", "man", "woman", "child", "boy",
    "girl", "family", "friend", "mother", "father", "brother", "sister", "teacher", "student", "police",
  ]),
});

export const COMMON_TERM_DICTIONARY = Object.freeze({
  ...makeGlossEntries([
    "yes", "no", "please", "sorry", "welcome", "good", "bad", "help", "stop", "wait",
    "come", "go", "give", "take", "want", "need", "like", "know", "understand", "ask",
    "answer", "tell", "show", "look", "see", "listen", "talk", "start", "finish", "again",
    "live", "work", "play", "walk", "run", "sit", "stand", "open", "close", "bring",
    "send", "receive", "use", "make", "do", "try", "change", "think", "feel", "eat",
  ]),
});

export const WH_QUESTION_DICTIONARY = Object.freeze({
  what: ["WHAT"],
  where: ["WHERE"],
  when: ["WHEN"],
  why: ["WHY"],
  who: ["WHO"],
  whom: ["WHO"],
  whose: ["WHO"],
  which: ["WHICH"],
  how: ["HOW"],
  "how much": ["HOW_MUCH"],
  "how many": ["HOW_MANY"],
});

export const ISL_GLOSS_DICTIONARY = Object.freeze({
  ...NOUN_DICTIONARY,
  ...COMMON_TERM_DICTIONARY,
  ...WH_QUESTION_DICTIONARY,
});
