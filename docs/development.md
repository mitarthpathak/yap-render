# Developer guide

How the code fits together, and how to work on it. For the pull request steps, see
[CONTRIBUTING.md](../CONTRIBUTING.md).

## How a sentence becomes signs

1. `app/page.tsx` takes typed text or speech (`lib/use-speech-input.ts`).
2. `lib/islTranslator.ts` asks `app/api/translate-isl` for a gloss. Without a Gemini key,
   without a connection or after 3 seconds, it uses the offline engine instead:
   `components/avatar/textToGloss.js` for English and `hindiToGloss.js` for Hindi.
3. The result is a list of tokens such as `HOSPITAL WHERE`. A token with a sign in
   `lib/islVocabulary.ts` plays that sign. Any other word is fingerspelled.
4. `components/avatar/AvatarPlayer.tsx` plays them. `signQueue.ts` holds the playback
   rules without any 3D code, so tests can run them.

## How the camera reads signs

`components/sign/sign-stage.tsx` is the camera screen. MediaPipe finds the hands
(`lib/sign/hand-tracker.ts`, `signer-tracker.ts`). Letters and digits are matched in
`knn-classifier.ts` and words in `temporal-forest.ts`; `unified-recognizer.ts` combines
them. Everything runs in the browser. The model is explained in
[this article](articles/sign-recognition-in-the-browser.md).

## Commands

| Command | Use |
| --- | --- |
| `npm run dev` | Start the app at <http://localhost:3000> |
| `npm run format` | Fix the formatting |
| `npm run lint` | Find likely mistakes |
| `npm test` | Run the unit tests |
| `node --test test/app-translation.test.cjs` | Run one test file |
| `npm run check` | Run everything CI runs |
| `npm run coverage:sign` | Refresh the vocabulary files after changing signs or synonyms |
| `npm run review:status` | See which signs ISL signers have reviewed |

Lint shows 14 known warnings about React hooks in the camera code. Do not add new ones.

## Try the offline translator

Run `npm run dev` without a Gemini key and type a sentence. The caption over the avatar
shows the gloss. A word shown letter by letter has no sign, or no synonym that leads to one.

- English synonyms: `SYNONYMS` in `components/avatar/englishLexicon.js`
- Hindi words: `LEXICON_SOURCE` in `components/avatar/hindiToGloss.js`
- Tests: `test/app-translation.test.cjs`

## Tests

Tests use Node's own test runner, with no framework. They load TypeScript files through
`test/load-module.cjs`, which also lets a test replace browser features. Look at
`test/app-library.test.cjs` for a short example.

The browser checks in `test/browser/` need a running production build:

```bash
npm run build && npm start
```

Then, in a second terminal:

```bash
npx playwright install chromium
npm run test:browser
```

To run one of them: `node test/browser/mobile.check.cjs http://localhost:3000`. Leave
`GEMINI_API_KEY` empty for these so they make no paid requests.

## Things that surprise people

- **Next.js 16** differs from older versions. Its guides are in `node_modules/next/dist/docs/`.
- **Animation files are locked.** A test compares them with `components/avatar/animation-source.json`.
  Update the hash there when you change one on purpose.
- **Changing an animation cancels its ISL reviews.** That is intended: see [isl-review.md](isl-review.md).
- **`next-env.d.ts`** changes between `npm run dev` and `npm run build`. Do not commit that change.
