# Reviewing signs

**No sign in Yap & Render has been checked by a fluent ISL signer yet.** If you sign
ISL, you can change that. You need a browser, not programming skills.

## Who can review

- **Deaf ISL signers.** Their judgement decides; no sign is approved without one.
- Fluent hearing signers, such as people with Deaf parents.
- Qualified ISL interpreters.

If you are learning ISL, please [report signs that look wrong](https://github.com/mitarthpathak/yap-render/issues/new?template=wrong_sign.yml)
instead of approving them.

## How to review

1. Open the [sign library](https://yap-render.vercel.app/signs) and pick a group you know well.
   Emergency, health and greeting signs matter most.
2. Play each sign. Slow it down with the speed control if you need to.
3. Compare it with how you sign it. Look at the handshape, palm direction, place,
   movement, and whether both hands do the right thing.
4. Send your answers with the [sign review form](https://github.com/mitarthpathak/yap-render/issues/new?template=sign_review.yml).
   Ten signs are as welcome as a hundred.

You can write in English or Hindi, or link a video of yourself signing. A public
issue is visible to everyone, so share only a video you are happy to make public.

**The avatar cannot move its face.** Signs that need a facial expression or mouth
shape will look incomplete. Say so in your answer: judge the hands and arms.

**Regional signs:** if the sign is right in some places but not where you live, call it
correct and name the region. A sign nobody uses is wrong.

## What happens with your review

A sign counts as reviewed when two people found it correct, at least one of them a
Deaf signer, and nobody says it is wrong. One "wrong" is enough to send a sign back
for a fix. If the animation changes later, its reviews no longer count and we ask again.

You choose the name we publish: your own, or a code such as `R-001`.

## For maintainers: recording a review

Record only what the reviewer said, one line per sign:

```bash
npm run review:add -- word:HELLO correct --reviewer R-001 --role deaf-signer --region Delhi --issue 90
```

The verdict is `correct` or `wrong`. The role is `deaf-signer`, `fluent-signer` or
`interpreter`. Sign ids look like `word:THANK_YOU`, `letter:A` and `number:5`.
Then run `npm run coverage:sign` and commit both changes. For a wrong sign, also open
an issue that describes the fix.

`npm run review:status` shows how far the review has come. Reviews are stored in
`components/avatar/sign-reviews.json`, each with a fingerprint of the animation it was about.
