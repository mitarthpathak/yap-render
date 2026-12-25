# Yap & Render — Speech/Text to Indian Sign Language (ISL) Translator

Yap converts spoken or typed English/Hindi into Indian Sign Language, signed live by a 3D avatar in the browser. Built for SIH 2026.

[![CI](https://github.com/mitarthpathak/yap-render/actions/workflows/node.js.yml/badge.svg?branch=main)](https://github.com/mitarthpathak/yap-render/actions/workflows/node.js.yml)
[![Release](https://img.shields.io/github/v/release/mitarthpathak/yap-render)](https://github.com/mitarthpathak/yap-render/releases)
[![Code license: MIT](https://img.shields.io/badge/code_license-MIT-blue)](LICENSE)

**[Open the app](https://yap-render.vercel.app)** · [Releases](https://github.com/mitarthpathak/yap-render/releases) · [Contributing](CONTRIBUTING.md) · [Report a wrong sign](https://github.com/mitarthpathak/yap-render/issues/new?template=wrong_sign.yml)

## Demo

[![Yap & Render demo: typed English is translated to ISL gloss and signed by the 3D avatar](docs/demo/yap-render-demo.gif)](docs/demo/yap-render-demo.mp4)

▶ **[Watch the full demo video (MP4, 2 min)](docs/demo/yap-render-demo.mp4)** — typing sentences, quick signs, A–Z fingerspelling for unknown words, switching to the Human avatar, and the full-canvas view. Recorded with the built-in offline translator (no Gemini key).

## How it works

- **Input**: live speech (Web Speech API streaming) or typed text.
- **Translation**: `app/api/translate-isl` calls Gemini to convert text into ISL gloss. If no `GEMINI_API_KEY` is set (or the API is unreachable), the app falls back to an offline rule-based gloss engine (`lib/islTranslator.ts`, `components/avatar/textToGloss.js`).
- **Signing**: the gloss sequence drives a 3D avatar (`components/avatar/AvatarPlayer.tsx`) built with `three.js`, playing per-word/per-letter sign animations (including first-person signs and fingerspelling for unknown words).
- **Captions**: a strip over the avatar shows the gloss, highlighting the sign being played and, for a fingerspelled word, the current letter.
- **On phones**: the avatar fills the opening screen. Each sign appears in giant type behind it and changes the stage colour; swipe the avatar sideways to see a sign from another angle. The layout lives in `app/mobile.css`.
- **Replay and share**: replay the last sentence, or copy a link that opens the app and signs it (`/?text=Where%20is%20the%20hospital`). The text is part of the link, so anyone with the link can read it.
- **Sign library**: [`/signs`](app/signs/page.tsx) lists every sign the avatar knows. Search in English or Hindi and play any of them.

The offline translator is a set of hand-written rules, and its glosses have not been reviewed by a fluent ISL signer. Treat them as an approximation.

## Architecture

<a href="docs/architecture/yap-render-architecture-walkthrough.mp4">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/architecture/yap-render-architecture-trace-dark.gif" />
    <img src="docs/architecture/yap-render-architecture-trace-light.gif" alt="Yap & Render runtime architecture: browser input and translation, the Next.js API route, and the Gemini fallback path" width="900" />
  </picture>
</a>

Generated with [Archify](https://github.com/tt-a1i/archify) from this repository's source (commit `52fe61f`). Every component and arrow cites the file and line range it comes from, and the diagram passed Archify's validation and real-browser checks.

- ▶ **[Watch the walkthrough (MP4, 51 s)](docs/architecture/yap-render-architecture-walkthrough.mp4)**: source passports, downstream reach, the Translator UI → Gemini path, lenses and themes.
- **[Interactive diagram](docs/architecture/yap-render.html)**: download it and open it in a browser to click components, trace paths and export PNG/SVG.
- Static exports: [light PNG](docs/architecture/yap-render-architecture-light.png) · [dark PNG](docs/architecture/yap-render-architecture-dark.png) · typed source: [`yap-render.architecture.json`](docs/architecture/yap-render.architecture.json)

## Getting Started

Requires Node.js 20.9 or later (the minimum for Next.js 16).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional: copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` (get one at https://aistudio.google.com/apikey) to enable the online translator. Without it, the app still works via the offline fallback. `GEMINI_MODEL` picks the model (default `gemini-2.5-flash`); if Google no longer serves it, the app switches to `gemini-3.5-flash`.

### Tests

```bash
npm run check
```

This checks the vocabulary coverage file, types, unit tests and the production build. The browser checks need a running server (`npm run build && npm start`) and Playwright's Chromium (`npx playwright install chromium`):

```bash
npm run test:browser
```

Set `PLAYWRIGHT_CHROMIUM` to use a Chromium that is already installed.

### Docker

Every merge to `main` publishes an image to Docker Hub as `mitarthpathak/yap-render:latest` and `mitarthpathak/yap-render:<commit sha>`.

```bash
docker run --rm -p 3000:3000 -e GEMINI_API_KEY=your-key mitarthpathak/yap-render:latest
```

Leave out `-e GEMINI_API_KEY=…` to use only the offline translator. To build the image yourself: `docker build -t yap-render .`, adding `--build-arg SITE_URL=https://your-domain` so link previews, `robots.txt` and the sitemap use your address.

## Tech stack

Next.js 16 · React 19 · TypeScript · three.js · Tailwind CSS · Google Gemini API

## Project structure

- `app/` — Next.js app router pages and API routes
- `components/avatar/` — 3D avatar, sign animations, gloss/text conversion
- `components/translator/`, `components/landing/`, `components/signs/` — translator controls and captions, landing page sections, sign library
- `components/sign/`, `lib/sign/` — camera recognition (Sign → Text)
- `lib/` — ISL translation logic, vocabulary, speech input and the Gemini client
- `test/` — unit tests; `test/browser/` holds the browser checks

## Contributors

Everyone with commits in `main`, people and bots. [A workflow](.github/workflows/contributors.yml) keeps the list up to date.

<!-- contributors:start -->
<a href="https://github.com/mitarthpathak" title="mitarthpathak"><img src="https://avatars.githubusercontent.com/u/97668137?v=4&amp;s=112" width="56" height="56" alt="mitarthpathak" /></a>
<a href="https://github.com/claude" title="claude"><img src="https://avatars.githubusercontent.com/u/81847?v=4&amp;s=112" width="56" height="56" alt="claude" /></a>
<a href="https://github.com/gauravflagarmy-blip" title="gauravflagarmy-blip"><img src="https://avatars.githubusercontent.com/u/241834877?v=4&amp;s=112" width="56" height="56" alt="gauravflagarmy-blip" /></a>
<a href="https://github.com/navneetsinghchaudhary" title="navneetsinghchaudhary"><img src="https://avatars.githubusercontent.com/u/273742353?v=4&amp;s=112" width="56" height="56" alt="navneetsinghchaudhary" /></a>
<a href="https://github.com/deeppanchal13" title="deeppanchal13"><img src="https://avatars.githubusercontent.com/u/237704277?v=4&amp;s=112" width="56" height="56" alt="deeppanchal13" /></a>
<a href="https://github.com/apps/github-actions" title="github-actions[bot]"><img src="https://avatars.githubusercontent.com/in/15368?v=4&amp;s=112" width="56" height="56" alt="github-actions[bot]" /></a>
<a href="https://github.com/codex" title="codex"><img src="https://avatars.githubusercontent.com/u/267193182?v=4&amp;s=112" width="56" height="56" alt="codex" /></a>
<a href="https://github.com/apps/dependabot" title="dependabot[bot]"><img src="https://avatars.githubusercontent.com/in/29110?v=4&amp;s=112" width="56" height="56" alt="dependabot[bot]" /></a>
<a href="https://github.com/v0" title="v0"><img src="https://avatars.githubusercontent.com/u/286459218?v=4&amp;s=112" width="56" height="56" alt="v0" /></a>
<!-- contributors:end -->

## Team

Built by Mitarth Pathak, Navneet Singh, Gaurav Soni, Deep Panchal, and Nooren Qureshi.

## Contributing

Bug reports, code and especially corrections from ISL signers are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Report security problems privately, as described in the [security policy](SECURITY.md).

## License

The code is released under the [MIT license](LICENSE). The bundled avatar, recognition models and sign data keep their own terms, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). In particular, the camera's word recognition model is for research and academic use only.
