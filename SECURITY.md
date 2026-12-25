# Security policy

## Supported versions

Fixes go to `main`, which is what [yap-render.vercel.app](https://yap-render.vercel.app)
and the `latest` Docker image run. Older releases are not patched; please update.

## Reporting a vulnerability

Please do not open a public issue. Use
**[Report a vulnerability](https://github.com/mitarthpathak/yap-render/security/advisories/new)**
instead: only you and the maintainers can see the report. If that page
is not available, send a private message to
[Mitarth Pathak on LinkedIn](https://www.linkedin.com/in/mitarth-pathak/).

Tell us what is affected, how to reproduce it, and what an attacker could do with
it. We are a small team, so allow a few days for a reply. We will tell you when a
fix is out and credit you in the advisory if you want.

## What matters most here

- Camera or microphone data leaving the device in a way the app does not say.
- Exposure of the server's `GEMINI_API_KEY`, or a way around the size and rate
  limits on `/api/translate-isl` and `/api/sign/sentence`.
- Script injection, for example through a shared `/?text=` link.

## Known limits

- Profiles are a convenience stored in your own browser. There is no account
  server, so signing in protects nothing on a shared device.
- Hand, body and face tracking runs on the device. Text goes to Google Gemini
  when the online translator is on, and the browser's own speech recognition may
  send audio to its vendor.
- Rate limits are counted in memory by each server instance. A public
  deployment needs its own limits in front of the app.
