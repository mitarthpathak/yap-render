# Yap & Render: Speech and Text to Indian Sign Language (ISL)

**हिंदी में पढ़ें: [README.hi.md](README.hi.md)**

Say or type something in English or Hindi, and a 3D avatar signs it in your browser. Sign back to the camera, and it writes what it recognises. Built for SIH 2026.

[![CI](https://github.com/mitarthpathak/yap-render/actions/workflows/node.js.yml/badge.svg?branch=main)](https://github.com/mitarthpathak/yap-render/actions/workflows/node.js.yml)
[![Release](https://img.shields.io/github/v/release/mitarthpathak/yap-render)](https://github.com/mitarthpathak/yap-render/releases)
[![Code license: MIT](https://img.shields.io/badge/code_license-MIT-blue)](LICENSE)

**[Open the app](https://yap-render.vercel.app)** · [Releases](https://github.com/mitarthpathak/yap-render/releases) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Report a wrong sign](https://github.com/mitarthpathak/yap-render/issues/new?template=wrong_sign.yml)

[![Yap & Render film: the spoken question "Where is the hospital?" turns into 3D letters, the avatar signs HOSPITAL, and 200 avatars form the number 200](docs/demo/yap-render-film.webp)](docs/demo/yap-render-film.mp4)

▶ **[Watch the film (45 s, with sound)](docs/demo/yap-render-film.mp4)** · [See the app in use (2 min, recorded before the new Human signer)](docs/demo/yap-render-demo.mp4)

## What it does

**Speak → Sign**

- **Speak or type** in English or Hindi. **Live** keeps listening and signs as you talk.
- **ISL word order.** "Where is the hospital?" becomes `HOSPITAL WHERE`.
- **200 signs:** 164 words, 26 letters and 10 digits. Words without a sign are fingerspelled.
- **Easy to follow:** captions highlight the current sign, and you can change the speed or replay.
- **Two signers:** the default avatar, or the [Human signer](docs/demo/human-signer.png). [Try HELLO with Human](https://yap-render.vercel.app/?avatar=human&text=HELLO).
- **Share a sentence** as a link that opens the app and signs it. The text is part of the link, so anyone with the link can read it.
- **[Sign library](https://yap-render.vercel.app/signs):** search every sign in English or Hindi and play it.

**Sign → Text (experimental)**

- **The camera reads** letters, digits and 152 words, and builds a transcript you can edit.
- **Recognition runs in your browser.** The camera video is not uploaded.
- **Teach it your own signs** in the training studio. Your samples stay in your browser.

On phones the avatar fills the screen, with each sign in giant type behind it. Swipe to see a sign from another angle.

### Known limits

- No fluent ISL signer has reviewed the signs or the offline translator yet. Treat the output as an approximation, and do not rely on it for medical, legal or emergency use. [You can help review](docs/isl-review.md).
- Camera recognition makes mistakes and works better for some people than others. See [its status and measurements](docs/sign-status.md).
- Voice input needs a browser with the Web Speech API, which may send audio to the browser maker's speech service. Typing works everywhere.

## How it works

1. **Input:** typed text, or speech through the Web Speech API (`lib/use-speech-input.ts`).
2. **Translation:** `app/api/translate-isl` asks Gemini for an ISL gloss, a list of signs in order. Without a `GEMINI_API_KEY`, or when Gemini does not answer in time, a built-in rule-based translator does it in the browser (`lib/islTranslator.ts`, `components/avatar/textToGloss.js`, `hindiToGloss.js`).
3. **Signing:** `components/avatar/AvatarPlayer.tsx` plays each sign on the 3D avatar with three.js.
4. **Camera:** MediaPipe finds the hands, and models that run in the browser match letters, digits and words (`lib/sign/`). An optional button sends the recognised text, not the video, to Gemini to turn it into a sentence.

The [developer guide](docs/development.md) goes into more detail.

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

## Run it yourself

Requires Node.js 20.9 or later (the minimum for Next.js 16).

```bash
git clone https://github.com/mitarthpathak/yap-render.git
cd yap-render
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app works without any setup. To change the defaults, copy `.env.example` to `.env.local`:

| Variable | What it does |
| --- | --- |
| `GEMINI_API_KEY` | Turns on online translation. [Get a key](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | Picks the model (default `gemini-2.5-flash`). If Google no longer serves it, the app switches to `gemini-3.5-flash` |
| `SITE_URL` | Public address of your own deployment, used in link previews, `robots.txt` and the sitemap. Read when you build |

### Tests

```bash
npm run check
```

This checks the vocabulary coverage file, formatting, lint, types, unit tests and the production build. `npm run format` fixes the formatting. The browser checks need a running server (`npm run build && npm start`) and Playwright's Chromium (`npx playwright install chromium`):

```bash
npm run test:browser
```

Set `PLAYWRIGHT_CHROMIUM` to use a Chromium that is already installed.

### Docker

Every merge to `main` publishes an image to Docker Hub as `mitarthpathak/yap-render:latest` and `mitarthpathak/yap-render:<commit sha>`. Releases are also tagged with their version.

```bash
docker run --rm -p 3000:3000 -e GEMINI_API_KEY=your-key mitarthpathak/yap-render:latest
```

Leave out `-e GEMINI_API_KEY=…` to use only the offline translator. To build the image yourself: `docker build -t yap-render .`, adding `--build-arg SITE_URL=https://your-domain` so link previews, `robots.txt` and the sitemap use your address.

## Tech stack

Next.js 16 · React 19 · TypeScript · three.js · MediaPipe · Tailwind CSS · Motion · Google Gemini API

## Project structure

- `app/` — pages (`/`, `/signs`, `/sign/train`, `/sign/validate`) and API routes
- `components/avatar/` — 3D avatar, sign animations, gloss/text conversion
- `components/translator/`, `components/landing/`, `components/signs/` — translator controls and captions, landing page sections, sign library
- `components/sign/`, `lib/sign/` — camera recognition (Sign → Text)
- `lib/` — ISL translation logic, vocabulary, speech input and the Gemini client
- `public/models/`, `public/mediapipe/` — avatars, recognition models and hand tracking files
- `test/` — unit tests; `test/browser/` holds the browser checks
- `scripts/` — data preparation, model evaluation and release notes
- `docs/` — [guides, design notes and project history](docs/README.md)

## Team

Built by Mitarth Pathak, Navneet Singh, Gaurav Soni, Deep Panchal, and Nooren Qureshi.

## Contributing

- **You sign ISL:** [review some of our signs](docs/isl-review.md). No fluent signer has checked them yet, so this helps most. You need only a browser.
- **You write code:** pick a [good first issue](https://github.com/mitarthpathak/yap-render/labels/good%20first%20issue) and read [CONTRIBUTING.md](CONTRIBUTING.md). The [developer guide](docs/development.md) explains the code.
- **Something is wrong:** [open an issue](https://github.com/mitarthpathak/yap-render/issues/new/choose).

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md). Report security problems privately, as described in the [security policy](SECURITY.md).

## License

The code is released under the [MIT license](LICENSE). The bundled avatar, some animation code, the recognition models and the sign data keep their own terms, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). In particular, the camera's word recognition model is for research and academic use only.
