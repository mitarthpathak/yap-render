# Translating English and Hindi into ISL gloss with rules

*Draft for publication. The examples are real output of the offline engine.*

Yap & Render signs sentences with a 3D avatar. Before anything moves, the text has to
become *gloss*: a list of signs in the order they are signed. Online, a language model does
this. But the app should also work with no key, no connection and no waiting, so there is a
second translator made only of rules. It is a few JavaScript files, and it always gives the
same answer.

## A list of signs, not a sentence

The avatar knows 164 words, 26 letters and 10 digits. That makes the job smaller than
translation. For each word there are three outcomes: play a sign, drop it, or spell it.

| Input | Gloss |
| --- | --- |
| Where is the hospital? | HOSPITAL WHERE |
| I have not eaten | I EAT NO |
| Do you want tea or coffee? | YOU TEA COFFEE WANT |
| Amit is my brother | A-M-I-T MY BROTHER |

Small words such as *is* and *the* are dropped. Unknown words are never dropped; they are
fingerspelled. A missing word can change the meaning of a sentence, and a spelled one is
only slower.

## Order by role

Each word gets a role, and each clause is put together in a fixed order: greetings, time,
people and things, verbs, *want* and *need*, negation, and questions last. "I have not
eaten" becomes subject, verb, NO.

People and things keep the order they were spoken in. The engine does not try to work out
grammar it cannot see, and keeping the order preserves who did what to whom.

Hindi already puts the verb at the end, so its word order needs fewer changes:

| Input | Gloss |
| --- | --- |
| मुझे पानी चाहिए | I WATER NEED |
| अस्पताल कहाँ है? | HOSPITAL WHERE |
| मैं स्कूल नहीं जाता | I SCHOOL GO NO |

## The James problem

To match *walked* with WALK, the engine removes endings. A careless version turns *James*
into JAM. So an ending comes off only if what remains is a word the engine already knows.
Names stay whole and are spelled exactly as written.

JavaScript sets a similar trap. Looking up a word in a plain object also finds the object's
built-in properties, so the word "constructor" would match something. Our tables have no
inherited keys, and a test runs JavaScript's own property names through the engine.

## Where rules fail

- **Meaning.** "I am hearing" gives `I LISTEN`. In a Deaf context, *hearing* is an identity,
  not an action. The rule sees only the word.
- **Vocabulary.** *Tomorrow* has no sign yet, so it takes eight letters.
- **Grammar.** ISL uses space, facial expression and repetition. A list of words has none of them.
- **Authority.** No fluent signer has reviewed the rules or their results. They are an
  approximation, and we say so in the README.

That last point matters most. If you sign ISL, [your review](../isl-review.md) is worth more
to this project than any code. To improve the word lists, see the
[developer guide](../development.md).
