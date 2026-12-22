# Yap & Render

Speech and text to Indian Sign Language, signed by a 3D avatar in the browser. It also works the other way: sign in front of your camera and it turns into text.

We made this for SIH 2026.

[![demo](docs/demo/yap-render-demo.gif)](docs/demo/yap-render-demo.mp4)

[Full demo video (2 min)](docs/demo/yap-render-demo.mp4)

## How it works

**Speak to sign**

1. You type or speak in English or Hindi. Voice uses the browser's Web Speech API.
2. The text is converted to ISL gloss. `app/api/translate-isl` uses Gemini for this. If there is no API key, or Gemini is slow or down, the offline rule based translator is used instead (`components/avatar/textToGloss.js`).
3. The avatar plays the sign for each word. Words without a sign are spelled letter by letter.

**Sign to text**

Open the camera from the dock. MediaPipe tracks your hands and our models match them to letters, numbers and words. Video stays in your browser. This part is still in beta, so expect some wrong or missed signs.

You can also record your own signs at `/sign/train`.

![architecture](docs/architecture/yap-render-architecture-light.png)

## Run it locally

You need Node 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000

If you want the Gemini translator, copy `.env.example` to `.env.local` and add your `GEMINI_API_KEY` ([get one here](https://aistudio.google.com/apikey)). The app works without it too.

### Docker

```bash
docker run --rm -p 3000:3000 -e GEMINI_API_KEY=your-key mitarthpathak/yap-render:latest
```

To build it yourself:

```bash
docker build -t yap-render --build-arg SITE_URL=https://your-domain .
```

`SITE_URL` is optional, it is used for link previews and the sitemap.

## Tests

```bash
npm test
npm run typecheck
```

Browser tests need the app running in another terminal:

```bash
npm run test:browser -- http://localhost:3000
```

## Folders

- `app/` pages and API routes
- `components/avatar/` avatar, sign animations and text to gloss
- `components/sign/` camera mode and training pages
- `lib/` translator, vocabulary and sign recognition
- `scripts/` data preparation and model training (Python)

Built with Next.js, React, TypeScript, three.js, MediaPipe, Tailwind and Gemini.

## Credits

The sign data comes from public ISL datasets and some of them are only for research/academic use. Sources and licenses are in [SIGN-DATA.md](public/models/SIGN-DATA.md). Avatar credits are in [ATTRIBUTION.md](public/models/ATTRIBUTION.md).

## Team

Mitarth Pathak, Navneet Singh, Gaurav Soni, Deep Panchal and Nooren Qureshi
