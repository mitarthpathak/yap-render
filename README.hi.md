# Yap & Render: बोलकर और लिखकर भारतीय सांकेतिक भाषा (ISL)

**Read this in [English](README.md).**

अंग्रेज़ी या हिंदी में कुछ बोलिए या टाइप कीजिए, और एक 3D अवतार उसे आपके ब्राउज़र में साइन करके दिखाता है। कैमरे के सामने साइन कीजिए, और ऐप लिखता है कि उसने क्या पहचाना। SIH 2026 के लिए बनाया गया।

[![CI](https://github.com/mitarthpathak/yap-render/actions/workflows/node.js.yml/badge.svg?branch=main)](https://github.com/mitarthpathak/yap-render/actions/workflows/node.js.yml)
[![Release](https://img.shields.io/github/v/release/mitarthpathak/yap-render)](https://github.com/mitarthpathak/yap-render/releases)
[![Code license: MIT](https://img.shields.io/badge/code_license-MIT-blue)](LICENSE)

**[ऐप खोलिए](https://yap-render.vercel.app)** · [रिलीज़](https://github.com/mitarthpathak/yap-render/releases) · [चेंजलॉग](CHANGELOG.md) · [योगदान दीजिए](CONTRIBUTING.md) · [गलत साइन बताइए](https://github.com/mitarthpathak/yap-render/issues/new?template=wrong_sign.yml)

[![Yap & Render फ़िल्म: "Where is the hospital?" सवाल 3D अक्षरों में बदलता है, अवतार HOSPITAL साइन करता है, और 200 अवतार मिलकर 200 बनाते हैं](docs/demo/yap-render-film.webp)](docs/demo/yap-render-film.mp4)

▶ **[फ़िल्म देखिए (45 सेकंड, आवाज़ के साथ)](docs/demo/yap-render-film.mp4)** · [ऐप काम करते हुए देखिए (2 मिनट, नए Human साइनर से पहले रिकॉर्ड किया गया)](docs/demo/yap-render-demo.mp4)

## ऐप क्या करता है

**बोलिए → साइन**

- **अंग्रेज़ी या हिंदी में बोलिए या टाइप कीजिए।** **Live** चालू रहने पर ऐप सुनता रहता है और आपके बोलते ही साइन करता है।
- **ISL शब्द क्रम।** "Where is the hospital?" बन जाता है `HOSPITAL WHERE`।
- **200 साइन:** 164 शब्द, 26 अक्षर और 10 अंक। जिन शब्दों का साइन नहीं है, उन्हें उँगलियों से अक्षर-दर-अक्षर (fingerspell) दिखाया जाता है।
- **समझने में आसान:** कैप्शन पर मौजूदा साइन हाइलाइट होता है, और आप रफ़्तार बदल सकते हैं या दोबारा चला सकते हैं।
- **दो साइनर:** डिफ़ॉल्ट अवतार, या [Human साइनर](docs/demo/human-signer.png)। [HELLO को Human के साथ आज़माइए](https://yap-render.vercel.app/?avatar=human&text=HELLO)।
- **वाक्य को लिंक के रूप में शेयर कीजिए** — लिंक खोलते ही ऐप वही वाक्य साइन करता है। टेक्स्ट लिंक का हिस्सा होता है, इसलिए लिंक पाने वाला कोई भी उसे पढ़ सकता है।
- **[साइन लाइब्रेरी](https://yap-render.vercel.app/signs):** हर साइन को अंग्रेज़ी या हिंदी में खोजिए और चलाकर देखिए।

**साइन → टेक्स्ट (प्रयोगात्मक)**

- **कैमरा पढ़ता है** अक्षर, अंक और 152 शब्द, और एक ट्रांसक्रिप्ट बनाता है जिसे आप बदल सकते हैं।
- **पहचान आपके ब्राउज़र में ही चलती है।** कैमरे का वीडियो कहीं अपलोड नहीं होता।
- **अपने साइन सिखाइए** training studio में। आपके सैंपल आपके ब्राउज़र में ही रहते हैं।

फ़ोन पर अवतार पूरी स्क्रीन भर देता है, और हर साइन उसके पीछे बड़े अक्षरों में दिखता है। दूसरे कोण से साइन देखने के लिए स्वाइप कीजिए।

### जानी-पहचानी सीमाएँ

- किसी बधिर ISL साइनर ने अभी साइन या ऑफ़लाइन ट्रांसलेटर की समीक्षा नहीं की है। नतीजे को अनुमान मानिए, और इसे इलाज, कानूनी या आपातकालीन काम के लिए भरोसे पर मत लीजिए। [आप समीक्षा में मदद कर सकते हैं](docs/isl-review.md)।
- कैमरा की पहचान से गलतियाँ होती हैं और यह कुछ लोगों के लिए दूसरों से बेहतर काम करती है। [इसकी स्थिति और नापजोख](docs/sign-status.md) देखिए।
- आवाज़ से इनपुट के लिए ऐसा ब्राउज़र चाहिए जो Web Speech API चलाता हो, और वह आपकी आवाज़ ब्राउज़र बनाने वाली कंपनी की स्पीच सेवा को भेज सकता है। टाइप करके हर जगह काम हो जाता है।

## यह काम कैसे करता है

1. **इनपुट:** टाइप किया हुआ टेक्स्ट, या Web Speech API से आवाज़ (`lib/use-speech-input.ts`)।
2. **अनुवाद:** `app/api/translate-isl` जेमिनी से ISL ग्लॉस माँगता है — क्रम में साइनों की सूची। अगर `GEMINI_API_KEY` नहीं है, या जेमिनी समय पर जवाब नहीं देता, तो ब्राउज़र में बना नियम-आधारित ट्रांसलेटर यह काम करता है (`lib/islTranslator.ts`, `components/avatar/textToGloss.js`, `hindiToGloss.js`)।
3. **साइनिंग:** `components/avatar/AvatarPlayer.tsx` हर साइन को three.js के 3D अवतार पर चलाता है।
4. **कैमरा:** MediaPipe हाथ पहचानता है, और ब्राउज़र में चलने वाले मॉडल अक्षर, अंक और शब्द मिलाते हैं (`lib/sign/`)। एक वैकल्पिक बटन पहचाना गया टेक्स्ट (वीडियो नहीं) जेमिनी को भेजता है, ताकि उसे वाक्य में बदला जा सके।

ज्यादा जानकारी के लिए [डेवलपर गाइड](docs/development.md) देखिए।

## आर्किटेक्चर

<a href="docs/architecture/yap-render-architecture-walkthrough.mp4">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/architecture/yap-render-architecture-trace-dark.gif" />
    <img src="docs/architecture/yap-render-architecture-trace-light.gif" alt="Yap & Render runtime architecture: browser input and translation, the Next.js API route, and the Gemini fallback path" width="900" />
  </picture>
</a>

[Archify](https://github.com/tt-a1i/archify) से इसी रिपॉज़िटरी के सोर्स (कमिट `52fe61f`) से बनाया गया। हर कॉम्पोनेंट और तीर अपनी फ़ाइल और लाइन-रेंज बताता है, और डायग्राम Archify की वैलिडेशन और असली ब्राउज़र जाँचों में पास हुआ है।

- ▶ **[वॉकथ्रू देखिए (MP4, 51 सेकंड)](docs/architecture/yap-render-architecture-walkthrough.mp4)**: सोर्स पासपोर्ट, आगे का रास्ता, Translator UI → Gemini का रास्ता, लेंस और थीम।
- **[इंटरैक्टिव डायग्राम](docs/architecture/yap-render.html)**: डाउनलोड करके ब्राउज़र में खोलिए, कॉम्पोनेंट पर क्लिक कीजिए, रास्ते ट्रेस कीजिए और PNG/SVG एक्सपोर्ट कीजिए।
- स्टैटिक एक्सपोर्ट: [light PNG](docs/architecture/yap-render-architecture-light.png) · [dark PNG](docs/architecture/yap-render-architecture-dark.png) · टाइप्ड सोर्स: [`yap-render.architecture.json`](docs/architecture/yap-render.architecture.json)

## इसे खुद चलाइए

Node.js 20.9 या उससे नया चाहिए (Next.js 16 के लिए कम से कम)।

```bash
git clone https://github.com/mitarthpathak/yap-render.git
cd yap-render
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) खोलिए।

ऐप बिना किसी सेटअप के चल जाता है। डिफ़ॉल्ट बदलने हों तो `.env.example` की कॉपी `.env.local` बनाइए:

| वेरिएबल | यह क्या करता है |
| --- | --- |
| `GEMINI_API_KEY` | ऑनलाइन अनुवाद चालू करता है। [कुंजी लीजिए](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | मॉडल चुनता है (डिफ़ॉल्ट `gemini-2.5-flash`)। अगर Google उसे देना बंद कर दे, तो ऐप `gemini-3.5-flash` पर चला जाता है |
| `SITE_URL` | आपकी अपनी डिप्लॉयमेंट का सार्वजनिक पता — लिंक प्रीव्यू, `robots.txt` और साइटमैप में इस्तेमाल होता है। बिल्ड के समय पढ़ा जाता है |

### टेस्ट

```bash
npm run check
```

यह शब्दावली की coverage फ़ाइल, फ़ॉर्मैटिंग, lint, टाइप, यूनिट टेस्ट और प्रोडक्शन बिल्ड जाँचता है। फ़ॉर्मैटिंग ठीक करने के लिए `npm run format`। ब्राउज़र जाँचों के लिए चलता हुआ सर्वर (`npm run build && npm start`) और Playwright का Chromium (`npx playwright install chromium`) चाहिए:

```bash
npm run test:browser
```

पहले से लगा Chromium इस्तेमाल करने के लिए `PLAYWRIGHT_CHROMIUM` सेट कीजिए।

### Docker

`main` पर हर मर्ज के साथ Docker Hub पर `mitarthpathak/yap-render:latest` और `mitarthpathak/yap-render:<commit sha>` इमेज पब्लिश होती है। रिलीज़ अपने वर्ज़न के टैग के साथ भी आती हैं।

```bash
docker run --rm -p 3000:3000 -e GEMINI_API_KEY=your-key mitarthpathak/yap-render:latest
```

`-e GEMINI_API_KEY=…` छोड़ दीजिए तो सिर्फ़ ऑफ़लाइन ट्रांसलेटर चलेगा। खुद इमेज बनानी हो तो: `docker build -t yap-render .`, साथ में `--build-arg SITE_URL=https://your-domain` दीजिए ताकि लिंक प्रीव्यू, `robots.txt` और साइटमैप आपका पता इस्तेमाल करें।

## टेक स्टैक

Next.js 16 · React 19 · TypeScript · three.js · MediaPipe · Tailwind CSS · Motion · Google Gemini API

## प्रोजेक्ट का ढाँचा

- `app/` — पेज (`/`, `/signs`, `/sign/train`, `/sign/validate`) और API रूट
- `components/avatar/` — 3D अवतार, साइन एनिमेशन, gloss/टेक्स्ट रूपांतरण
- `components/translator/`, `components/landing/`, `components/signs/` — ट्रांसलेटर कंट्रोल और कैप्शन, लैंडिंग पेज के सेक्शन, साइन लाइब्रेरी
- `components/sign/`, `lib/sign/` — कैमरे से पहचान (Sign → Text)
- `lib/` — ISL अनुवाद लॉजिक, शब्दावली, आवाज़ से इनपुट और जेमिनी क्लाइंट
- `public/models/`, `public/mediapipe/` — अवतार, पहचान मॉडल और hand tracking फ़ाइलें
- `test/` — यूनिट टेस्ट; `test/browser/` में ब्राउज़र जाँचें
- `scripts/` — डेटा तैयारी, मॉडल मूल्यांकन और रिलीज़ नोट्स
- `docs/` — [गाइड, डिज़ाइन नोट्स और प्रोजेक्ट का इतिहास](docs/README.md)

## टीम

Mitarth Pathak, Navneet Singh, Gaurav Soni, Deep Panchal और Nooren Qureshi द्वारा बनाया गया।

## योगदान

- **आप ISL साइन करते हैं:** [हमारे कुछ साइन देखिए](docs/isl-review.md)। किसी बधिर ISL साइनर ने अभी उन्हें जाँचा नहीं है, इसलिए इससे सबसे ज़्यादा मदद मिलती है। आपको सिर्फ़ एक ब्राउज़र चाहिए।
- **आप कोड लिखते हैं:** कोई [good first issue](https://github.com/mitarthpathak/yap-render/labels/good%20first%20issue) चुनिए और [CONTRIBUTING.md](CONTRIBUTING.md) पढ़िए। कोड कैसे चलता है, यह [डेवलपर गाइड](docs/development.md) में समझाया है।
- **कुछ गड़बड़ है:** [issue खोलिए](https://github.com/mitarthpathak/yap-render/issues/new/choose)।

हर हिस्सा लेने वाला [आचार संहिता](CODE_OF_CONDUCT.md) मानता है। सुरक्षा की समस्याएँ [security policy](SECURITY.md) में बताए तरीके से निजी तौर पर भेजिए।

## लाइसेंस

कोड [MIT लाइसेंस](LICENSE) के तहत है। साथ दिए गए अवतार, कुछ एनिमेशन कोड, पहचान मॉडल और साइन डेटा की अपनी शर्तें हैं, जो [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) में दर्ज हैं। ख़ासकर, कैमरे का शब्द-पहचान मॉडल सिर्फ़ शोध और अकादमिक उपयोग के लिए है।
