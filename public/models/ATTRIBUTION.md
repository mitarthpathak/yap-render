# Avatar attribution

For bundled sign-recognition dataset sources, licenses, preparation and
evaluation results, see [SIGN-DATA.md](SIGN-DATA.md).

## Default

`ybot.glb` is the "Y Bot" rig from [Adobe Mixamo](https://www.mixamo.com/),
used under Adobe's Mixamo terms: free to use in commercial and non-commercial
projects, but not to redistribute as a raw file. Get your own copy from Mixamo.

## Human

`human.glb` is a fictional adult signer built for Yap & Render. The MakeHuman
Community released the following source assets under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

- [MPFB data at 30c159e](https://github.com/makehumancommunity/mpfb2/tree/30c159e4632ce72a6c0c6ec9650987cf432608cc/src/mpfb/data) supplied the base mesh, shape and expression targets, and the Mixamo-compatible rig and skin weights. See the [MPFB asset licence](https://github.com/makehumancommunity/mpfb2/blob/30c159e4632ce72a6c0c6ec9650987cf432608cc/LICENSE.md#c-the-license-for-the-bundled-assets).
- The [MakeHuman system asset pack](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) supplied the skin (`young_caucasian_male2`), hair (`short01`), high-poly eyes with brown irises, `eyebrow001`, `eyelashes01`, `male_casualsuit01` and `shoes01`.

The character has custom facial proportions, stubble, eye highlights, clothing
colours, baked shading and a blink shape for the eyelids and lashes. The mesh
and skin weights were fitted to a 52-joint T-pose with the local rotation axes
used by the existing sign tables. Both hands have three joints per finger.
Textures are embedded in the GLB. The browser loads just the selected rig.

## Earlier versions

The previous Human option attached a procedural face to Y Bot and recoloured
its armour. Its source is preserved in [the restoration commit](https://github.com/mitarthpathak/yap-render/tree/bee74ac93b18afc1996d35d62d379dcfe5531335/components/avatar).

The previous "brunette" Ready Player Me avatar (`brunette.glb`, CC BY-NC 4.0)
stopped being used on 2026-08-28, and the file itself was deleted from
`public/models` on 2026-10-20, so it is no longer served.
