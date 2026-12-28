# Recognising Indian Sign Language words in the browser, without a server

*Draft for publication. Every number comes from the [stage 5 report](../camera-stage-5.md).*

Yap & Render has a camera mode that turns signs into text. Video never leaves the
device, so the whole recogniser has to run in a browser tab. We use Google's MediaPipe to
find the hands, and a small random forest to name the word. This is how it works, what it
gets wrong, and why it often chooses to say nothing.

## From video to numbers

For each frame, MediaPipe gives 21 points per hand. We turn them into 135 numbers:

- 126 for hand shape: 2 hands × 21 points × 3 coordinates, measured from the wrist and scaled
  by hand size, so distance from the camera matters less
- 2 for which hands are visible
- 4 for where each wrist is in the picture
- 3 for where the second wrist is relative to the first

Signs last different lengths of time, but a forest needs input of a fixed size. So we
summarise a window of frames as 16 rows of those 135 numbers: the mean, the standard
deviation, the minimum, the maximum, and 12 frames sampled evenly across the window. That
is 2,160 numbers for any sign, short or long.

## Why a forest

The model is 64 decision trees with 131,008 nodes, stored as one 5.24 MB file of 32-bit
floats. Each node is 10 numbers: which feature to test, the threshold, the two children,
and the three most likely words with their probabilities. Prediction is a loop over an
array. It needs no machine learning runtime, and in Node a query took 0.22 ms on average.
In the app it runs in a web worker, away from the camera and the page.

The format is easy to check, too. Before the first frame, the code confirms that every
branch points at a real node and every probability is valid.

## Split by person, not by clip

We trained on 10,756 real recordings, mostly from the 15 signers of the ISL500 dataset. If
clips from one person appear in both training and test data, the test mostly measures
whether the model remembers that person. So each signer belongs to one side only: 6,549
clips for training, 1,471 for choosing thresholds, and 2,736 from other signers for the test.

A unit test fails if a signer ever crosses from one side to another.

## Knowing when to say nothing

On the test signers, the top choice was right for 87.1% of clips. Adding every top choice
to the transcript would make about one word in eight wrong. For a tool that speaks on
someone's behalf, a wrong word is worse than a missing one.

So a word is added by itself only when all of these hold:

1. Its probability is at least 0.56, and at least 0.15 ahead of the second choice.
2. The word is one of 52 that proved reliable on the calibration signers.
3. A short window agrees with the window that covers the whole sign.

The third rule came from a bug. The end of one signer's YES looked like YOUR, and the
0.6-second window was confident about it while the longer windows said YES. Requiring
agreement cut wrong words on the test signers from 53 to 19, and the number of right words
barely moved.

With all three rules, the model added 1,146 words correctly and 19 wrongly. That is 98.4%
precision, but it covers only 41.9% of the clips. The rest are offered as suggestions to tap.

## What this does not show

- **It has not been tested with independent signers on a real webcam.** The test clips come
  from the same dataset as the training clips, with different people. We built a
  [validation protocol](../signer-validation.md) for real sessions, and none has been run.
- **It ignores the face.** Expressions and mouth shapes carry meaning in ISL.
- **It reads single words, not sentences.** Signs change when they follow one another.
- **Some pairs may not be separable by hand movement**, such as EAT and FOOD, or DRINK and
  WATER. They may share one sign, and only signers can tell us.
- **The model is for research and academic use only**, because ISL500 is.

## Help us

If you sign ISL, [review our signs](../isl-review.md). If you write code, start with the
[developer guide](../development.md).
