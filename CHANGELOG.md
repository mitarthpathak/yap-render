# Changelog

What changed in each [release](https://github.com/mitarthpathak/yap-render/releases).
Versions follow [semantic versioning](https://semver.org/). Add new changes under
an `## Unreleased` heading; [releasing.md](docs/releasing.md) explains the rest.

## Unreleased

- Avoid signing a word twice when the final Hindi transcript adds a full stop.

- Amounts written as "500 rs", "500rs" or "500 Rs." now show MONEY, like "Rs 500" and "₹500".
- "कितने बजे हैं" and "kitne baje hain" in Hindi now play TIME WHAT instead of spelling B-A-J-E and HOW_MANY; other कितने sentences still mean HOW_MANY.
- The signing speed you pick is remembered in this browser, in both the translator and the sign library.
- Hindi number phrases such as "दो हजार", "दो सौ रुपये" and "तीन सौ पचास" now play the combined number instead of separate number signs; "पानी दो" still means WATER GIVE.
- Respectful words written as one word — "माताजी", "पिताजी" and "गुरुजी" — now play MOTHER, FATHER and TEACHER.
- "US" in ordinary typed text now spells U-S as the country; lowercase "us" and all-capitals text such as "HELP US" keep the pronoun sign.
- Romanized Hindi everyday words such as "kamra", "kursi", "darwaza", "khidki", "chabi", "kapde" and "sadak" are now read as Hindi (ROOM, CHAIR, DOOR, WINDOW, KEY, CLOTHES, ROAD).
- Choose **Human** on the translation canvas for a clothed 3D signer with articulated hands. Shared links remember which signer you chose.
- Everyday words such as "cop", "classroom", "quiz", "shut", "supper", "infant", "buddy", "pal" and "currency" now play the sign they mean instead of being fingerspelled.
- More everyday verbs such as "reply", "modify", "attempt", "recall", "reside" and "utilise" (and "utilize") now play the matching sign.
- "Shan't" is now signed as a negation, like "won't" and "can't".
- Hindi greetings "शुभ प्रभात" and "सुप्रभात" now play GOOD MORNING instead of being spelled.
- A rupee amount such as "₹500" no longer shows the "Could not sign" warning while it plays correctly.

## 1.0.0

The first formal release.

### Speech and text to sign

- Type or speak English or Hindi and a 3D avatar signs it, with two avatar looks, adjustable speed and a full-canvas view.
- Online translation through Google Gemini, and an offline rule-based translator that needs no key.
- Fingerspelling for words without a sign, and signs for the digits 0–9.
- Captions that follow the sign being played, replay, and links that open the app and sign a sentence.
- A searchable library of every sign at `/signs`.
- A phone layout built around a full-screen avatar.

### Sign to text (experimental)

- Camera recognition of letters, digits and 152 words, running entirely in the browser.
- An editable transcript with undo, and an optional step that turns signs into a sentence.
- Training studios for recording your own signs, stored only in your browser.

### Running it

- A Docker image with a health check that runs as an unprivileged user.
- ESLint and Prettier, run in CI with the type check, tests and build.
- A review log for ISL signers, and guides for reviewers and developers.

### Known limits

- No sign or offline translation has been reviewed by a fluent ISL signer.
- Camera recognition has not been tested with independent signers.
- The bundled word recognition model is for research and academic use only. The code is MIT licensed, but some bundled files keep other terms: see [THIRD_PARTY_NOTICES.md](https://github.com/mitarthpathak/yap-render/blob/main/THIRD_PARTY_NOTICES.md).
