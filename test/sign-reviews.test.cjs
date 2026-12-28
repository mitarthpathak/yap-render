const { test } = require('node:test')
const assert = require('node:assert/strict')
const { animationHashes, checkReview, readReviewStatuses, reviewStatus } = require('../scripts/sign-reviews.cjs')

const HASH = '0123456789abcdef'
const review = (reviewer, role, verdict = 'correct', animation = HASH) => ({
  sign: 'word:HELLO',
  verdict,
  reviewer,
  role,
  date: '2026-12-28',
  animation,
})
const status = (...reviews) => reviewStatus('word:HELLO', HASH, reviews)

test('a sign counts as reviewed only with two people, one of them a Deaf signer', () => {
  assert.equal(status(), 'pending-Deaf-ISL-review')
  assert.equal(status(review('A', 'deaf-signer')), 'partly-reviewed')
  assert.equal(status(review('A', 'deaf-signer'), review(' a ', 'deaf-signer')), 'partly-reviewed')
  assert.equal(status(review('A', 'interpreter'), review('B', 'fluent-signer')), 'partly-reviewed')
  assert.equal(status(review('A', 'deaf-signer'), review('B', 'interpreter')), 'reviewed')
})

test('one "wrong" blocks a sign until that reviewer accepts it', () => {
  const approved = [review('A', 'deaf-signer'), review('B', 'interpreter')]
  assert.equal(status(...approved, review('C', 'deaf-signer', 'wrong')), 'needs-change')
  assert.equal(status(...approved, review('C', 'deaf-signer', 'wrong'), review('C', 'deaf-signer')), 'reviewed')
})

test('changing an animation cancels its earlier reviews', () => {
  const old = 'fedcba9876543210'
  assert.equal(
    status(review('A', 'deaf-signer', 'correct', old), review('B', 'interpreter', 'correct', old)),
    'pending-Deaf-ISL-review',
  )
})

test('malformed reviews are refused', () => {
  const hashes = new Map([['word:HELLO', HASH]])
  checkReview(review('A', 'deaf-signer'), hashes)
  for (const change of [
    { sign: 'HELLO' },
    { verdict: 'ok' },
    { role: 'expert' },
    { reviewer: ' ' },
    { date: 'today' },
    { animation: '' },
  ])
    assert.throws(() => checkReview({ ...review('A', 'deaf-signer'), ...change }, hashes), /Sign review/)
})

test('every avatar sign can be reviewed and the stored reviews are valid', () => {
  const hashes = animationHashes()
  assert.equal(hashes.size, 200)
  assert.equal(readReviewStatuses(hashes).size, 200)
})
