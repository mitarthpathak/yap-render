# Third-party notices

The [MIT license](LICENSE) covers the source code of Yap & Render. It does not
cover the files below, which come from other people or are derived from their
work. Each keeps its own terms.

> **Commercial use:** the word recognition model and word references are for
> research and academic use only. Remove them, or retrain on recordings whose
> license allows it, before using this project commercially.

| Files | Source | Terms |
| --- | --- | --- |
| `public/models/isl-temporal-forest.bin`, `isl-temporal-model.json`, `isl-words.json` | [ISL500 / ISL-DATA](https://huggingface.co/datasets/ISL500/ISL-DATA). The first two also use the [ISLRTC dictionary](https://huggingface.co/datasets/Vignesh3816/Indian_Sign_Language_Data.gov_Rencoded) (released as MIT), [INCLUDE](https://huggingface.co/datasets/ai4bharat/INCLUDE) (CC BY 4.0) and [ISL canonical motion v1](https://www.kaggle.com/datasets/hariragavendramg/isl-canonical-motion-v1) (released as CC0) | **Research and academic use only**, inherited from ISL500 |
| `test/fixtures/temporal-yes.json`, `words-import.json` | Hand positions from [ISL500 / ISL-DATA](https://huggingface.co/datasets/ISL500/ISL-DATA) | **Research and academic use only** |
| `public/models/isl-samples.json` (A–Z, 1–9) | [Indian Sign Language (ISL), Prathum Arikeri](https://www.kaggle.com/datasets/prathumarikeri/indian-sign-language-isl) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/models/isl-samples.json` (digit 0) | [Hambir et al., Mendeley Data v1](https://data.mendeley.com/datasets/2tj6c7pzfk/1) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `public/models/ybot.glb` | "Y Bot" from [Adobe Mixamo](https://www.mixamo.com/) | [Adobe's Mixamo terms](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html): free to use in a project, but not to pass on as a raw file. Get your own copy from Mixamo instead of reusing this one |
| `public/models/human.glb` | Adapted from the MakeHuman Community base mesh, rig and system assets. [Sources and modifications](public/models/ATTRIBUTION.md#human) | Source assets released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `components/avatar/animations/defaultPose.js` | Identical to the file in [Sign-Kit](https://github.com/spectre900/Sign-Kit-An-Avatar-based-ISL-Toolkit) by Pratham Nayak and Aprameya Dash. The letter and word animations beside it use the same format and have not been compared | **No license stated by its authors.** Ask them before reusing it |
| `public/mediapipe/wasm/` | [Google MediaPipe](https://github.com/google-ai-edge/mediapipe) | [Apache License 2.0](public/mediapipe/wasm/LICENSE) |
| `public/mediapipe/*.task` | [Google MediaPipe models](https://developers.google.com/edge/mediapipe/solutions/guide) | Google's terms for each model, given in its model card |
| `test/fixtures/thumb-up-detection.json` | Hand positions detected in a [MediaPipe sample photo](https://storage.googleapis.com/mediapipe-assets/thumb_up.jpg) | Google's terms |
| `docs/demo/yap-render-film.mp4`, `yap-render-film.webp` | Rendered from this app's own signs and Y Bot avatar. The voice was made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M); the lettering uses DM Sans, DM Serif Display and [Rozha One](https://fonts.google.com/specimen/Rozha+One) | Voice model: Apache License 2.0. Fonts: SIL Open Font License 1.1. Avatar: see `ybot.glb` above |
| DM Sans and DM Serif Display, downloaded by the build and served with the site | [Google Fonts](https://fonts.google.com/specimen/DM+Sans) | [SIL Open Font License 1.1](https://openfontlicense.org/) |

How the data was prepared, changed and evaluated is in
[SIGN-DATA.md](public/models/SIGN-DATA.md), the avatar's history in
[ATTRIBUTION.md](public/models/ATTRIBUTION.md), and the exact model files in
[SIGNER-MODELS.md](public/mediapipe/SIGNER-MODELS.md).

## Packages from npm

Packages keep the licenses named in `package-lock.json`, and the Docker image
includes their license files. The ones the app runs on are MIT, Apache 2.0, BSD
or ISC licensed, except for these, which are used unmodified:

- `@vercel/analytics`: Mozilla Public License 2.0. Loaded only on Vercel.
- `sharp` prebuilt libraries (`@img/sharp-libvips-*`): LGPL 3.0 or later. Next.js
  installs them; this app does not resize images with them.
- `caniuse-lite` (browser support data): CC BY 4.0.
- `tslib`: 0BSD.
