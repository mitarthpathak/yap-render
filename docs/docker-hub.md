# Yap & Render

Speech and text to Indian Sign Language (ISL), signed live by a 3D avatar in the browser. Built for Smart India Hackathon (SIH) 2026.

**[Live app](https://yap-render.vercel.app)** · **[Source on GitHub](https://github.com/mitarthpathak/yap-render)** · **[Report a problem](https://github.com/mitarthpathak/yap-render/issues)**

## Run it

```bash
docker run --rm -p 3000:3000 mitarthpathak/yap-render:latest
```

Then open <http://localhost:3000>. No key is needed: the app uses its built-in offline translator.

To translate with Google Gemini instead, pass a key from [Google AI Studio](https://aistudio.google.com/apikey):

```bash
docker run --rm -p 3000:3000 -e GEMINI_API_KEY=your-key mitarthpathak/yap-render:latest
```

Browsers allow the microphone and camera only on `localhost` or over HTTPS, so put the container behind an HTTPS proxy when you serve it from another machine.

## Settings

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | not set | Turns on the online translator |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model to use |
| `PORT` | `3000` | Port the server listens on inside the container |

The public address used in link previews, `robots.txt` and the sitemap is fixed when the image is built. To use your own, [build the image](https://github.com/mitarthpathak/yap-render#docker) with `--build-arg SITE_URL=https://your-domain`.

## Tags

| Tag | What it is |
| --- | --- |
| `latest` | The newest merge to `main` |
| `<version>`, such as `1.0.0` | A [release](https://github.com/mitarthpathak/yap-render/releases), once published |
| `<commit sha>` | The build of one commit on `main`, for pinning or rolling back |

Images are built for `linux/amd64`. They run as an unprivileged user on Node.js 22 (Alpine) and include a health check.

## What is inside

Next.js 16, React 19, TypeScript and three.js. Camera recognition (Sign → Text) uses MediaPipe and runs in the browser, so camera frames never reach the server.

The offline translator and the signs have not been reviewed by a fluent ISL signer. Treat them as an approximation.

## License

The project's own code is under the [MIT license](https://github.com/mitarthpathak/yap-render/blob/main/LICENSE). The image also contains work with other terms, listed in the [third-party notices](https://github.com/mitarthpathak/yap-render/blob/main/THIRD_PARTY_NOTICES.md). **The word recognition model is for research and academic use only**, so do not use this image commercially as it is.
