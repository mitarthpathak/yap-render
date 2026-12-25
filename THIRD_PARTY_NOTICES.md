# Third-party notices

The [MIT license](LICENSE) covers the source code of Yap & Render. It does not
cover the files below, which come from other people or are derived from their
work. Each keeps its own terms.

> **Commercial use:** the word recognition model and word references are for
> research and academic use only. Remove them, or retrain on recordings whose
> license allows it, before using this project commercially.

| Files | Source | Terms |
| --- | --- | --- |
| `public/models/isl-temporal-forest.bin`, `isl-temporal-model.json`, `isl-words.json` | [ISL500 / ISL-DATA](https://huggingface.co/datasets/ISL500/ISL-DATA). The first two also use the ISLRTC dictionary, [INCLUDE](https://huggingface.co/datasets/ai4bharat/INCLUDE) (CC BY 4.0) and ISL canonical motion v1 | **Research and academic use only**, inherited from ISL500 |
| `public/models/isl-samples.json` (A–Z, 1–9) | [Indian Sign Language (ISL), Prathum Arikeri](https://www.kaggle.com/datasets/prathumarikeri/indian-sign-language-isl) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/models/isl-samples.json` (digit 0) | [Hambir et al., Mendeley Data v1](https://data.mendeley.com/datasets/2tj6c7pzfk/1) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `public/models/ybot.glb` | "Y Bot" from [Adobe Mixamo](https://www.mixamo.com/) | [Adobe's Mixamo terms](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html). Get your own copy from Mixamo instead of reusing this file |
| `public/mediapipe/wasm/` | [Google MediaPipe](https://github.com/google-ai-edge/mediapipe) | [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) |
| `public/mediapipe/*.task` | [Google MediaPipe models](https://developers.google.com/edge/mediapipe/solutions/guide) | Google's terms for each model |

How the data was prepared, changed and evaluated is in
[SIGN-DATA.md](public/models/SIGN-DATA.md), the avatar's history in
[ATTRIBUTION.md](public/models/ATTRIBUTION.md), and the exact model files in
[SIGNER-MODELS.md](public/mediapipe/SIGNER-MODELS.md).

Packages installed from npm keep the licenses named in `package-lock.json`.
