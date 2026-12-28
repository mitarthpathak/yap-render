# Contributing to Yap & Render

Thank you for helping. You do not need to write code: if you know Indian Sign
Language, telling us which signs are wrong is the most useful thing you can do.

Everyone taking part is expected to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Report a problem

- **A sign or sentence is wrong:** [open a sign report](https://github.com/mitarthpathak/yap-render/issues/new?template=wrong_sign.yml).
  No sign in the app has been reviewed by a fluent ISL signer yet.
- **Something is broken:** [open a bug report](https://github.com/mitarthpathak/yap-render/issues/new?template=bug_report.yml).
- **A security problem:** follow the [security policy](SECURITY.md), not a public issue.

## Set up

You need Node.js 20.9 or later.

```bash
git clone https://github.com/mitarthpathak/yap-render.git
cd yap-render
npm install
npm run dev
```

The app works without any keys. To use the online translator, copy `.env.example`
to `.env.local` and add a Gemini key. Never commit that file.

This project uses Next.js 16, which differs from older versions. Its guides are in
`node_modules/next/dist/docs/` after installing.

## Make a change

1. Branch from `main`.
2. Keep each pull request to one topic.
3. Add or update a test when behaviour changes.
4. Run `npm run format`, then `npm run check`. The check covers the vocabulary file,
   formatting, lint, types, unit tests and build. Fix lint errors; do not add new warnings.
5. If you touched the interface, also run the [browser checks](README.md#tests) and
   look at it at phone width. The phone layout is in `app/mobile.css`.
6. Add a line under `## Unreleased` in [CHANGELOG.md](CHANGELOG.md) if users would notice the change.
7. Open a pull request that says what changed and why. Add screenshots for visual changes.

Every merge to `main` goes live on the site and publishes a Docker image.
Maintainers publish versions as described in [releasing.md](docs/releasing.md).

One commit reformatted the whole codebase. To keep it out of `git blame`, run
`git config blame.ignoreRevsFile .git-blame-ignore-revs` once. If your branch is
older than that commit, run `npm run format` on it before merging `main`.

## Add or correct a sign

1. Write or edit the animation in `components/avatar/animations/Words/` and export
   it from `components/avatar/animations/words.js`.
2. For a new sign, add its token to `SUPPORTED_TOKENS` in `lib/islVocabulary.ts`
   and to a group in `lib/sign-library.ts`. Add English synonyms in
   `components/avatar/englishLexicon.js` and Hindi words in
   `components/avatar/hindiToGloss.js`.
3. Run `npm run coverage:sign` to refresh the vocabulary files.
4. The tests pin the original animation files by SHA-256, including `words.js`. If you
   changed one on purpose, update its hash in `components/avatar/animation-source.json`.
5. In the pull request, link the reference you followed, such as an ISLRTC dictionary
   entry, and say whether a fluent signer has checked it.

## Add recognition data

Read the [collection rules](docs/sign-data-collection.md) first. Recordings need the
signer's written consent and a license that allows sharing. Never commit video of a person.

## License of contributions

By contributing, you agree that your work is released under the [MIT license](LICENSE).
If you add something made by others, make sure its license allows it and list it in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
