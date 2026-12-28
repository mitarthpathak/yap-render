# Avatar attribution

For bundled sign-recognition dataset sources, licenses, preparation and
evaluation results, see [SIGN-DATA.md](SIGN-DATA.md).

`ybot.glb` is the "Y Bot" rig from [Adobe Mixamo](https://www.mixamo.com/),
used under Adobe's Mixamo terms: free to use in commercial and non-commercial
projects, but not to redistribute as a raw file. Get your own copy from Mixamo.

Both avatars in the app ("Default" and "Human") load this single file. The
"Human" look is produced entirely at runtime: a procedural face built from
Three.js primitives (`components/avatar/humanLayer.ts`) parented to the head
bone, plus warm per-vertex armour colours applied in `AvatarPlayer.tsx`. The
model file is never modified.

The previous "brunette" Ready Player Me avatar (`brunette.glb`, CC BY-NC 4.0)
stopped being used on 2026-08-28, and the file itself was deleted from
`public/models` on 2026-10-20, so it is no longer served.
