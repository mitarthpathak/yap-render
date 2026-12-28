# What a validated stable version needs

Version 1.0.0 is the first formal release. It is **not** a validated one: the signs have
not been reviewed and the camera has not been tested with independent signers.
A release may be called validated only when everything below is true.

| Requirement | How it is checked | Today |
| --- | --- | --- |
| All 200 signs are reviewed | `npm run review:status` shows 200 reviewed ([rules](isl-review.md)) | 0 of 200 |
| Offline translations are reviewed | A Deaf signer has gone through a published list of everyday sentences, and the wrong ones are fixed or listed as known limits | Not started |
| Camera recognition is tested with at least 3 Deaf signers the model has never seen | [Validation sessions](signer-validation.md), with the report published | 0 signers |
| The camera meets its targets, or stays labelled experimental | At least 95% precision and 80% coverage for words, at most 1 false word in 10 minutes | Not measured |
| Every bundled file may be redistributed | No open questions in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) | Open: animation source, avatar file |
| The code checks pass | CI, and the browser checks on the release commit | Passing |

If only part of the signs are reviewed, a release can still say so: "42 of 200 signs
reviewed" is useful and true.

When everything is met, follow [releasing.md](releasing.md), and name the reviewers who
agreed to be named in the release notes.
