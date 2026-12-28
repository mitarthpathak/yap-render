// The record of ISL signers checking the avatar's signs: docs/isl-review.md.
//   npm run review:status
//   npm run review:add -- word:HELLO correct --reviewer "Name or R-001" --role deaf-signer --region Delhi --issue 90
const { createHash } = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const { loadModule } = require('../test/load-module.cjs')

const FILE = path.join(__dirname, '../components/avatar/sign-reviews.json')
const VERDICTS = ['correct', 'wrong']
const ROLES = ['deaf-signer', 'fluent-signer', 'interpreter']
const REVIEWERS_NEEDED = 2

/** Every sign as `id -> hash of its movement`, so a review stops counting once the animation changes. */
function animationHashes() {
  const cache = new Map()
  const load = (file) => loadModule(file, {}, cache)
  const { SIGN_VOCABULARY } = load('lib/islVocabulary.ts')
  const { appendSignFrames } = load('components/avatar/signQueue.ts')
  const tables = {
    word: load('components/avatar/animations/words.js'),
    letter: load('components/avatar/animations/alphabets.js'),
    number: load('components/avatar/animations/numbers.js').NUMBER_ANIMATIONS,
  }
  return new Map(
    [...SIGN_VOCABULARY].map(({ id, kind, token }) => {
      const runtime = { animations: [], characters: [], pending: true }
      appendSignFrames(runtime, tables[kind][token])
      return [id, createHash('sha256').update(JSON.stringify(runtime.animations)).digest('hex').slice(0, 16)]
    }),
  )
}

function checkReview(review, hashes) {
  const problem = !hashes.has(review.sign)
    ? `unknown sign "${review.sign}" (use an id such as word:HELLO, letter:A or number:5)`
    : !VERDICTS.includes(review.verdict)
      ? `verdict must be one of: ${VERDICTS.join(', ')}`
      : !ROLES.includes(review.role)
        ? `role must be one of: ${ROLES.join(', ')}`
        : !review.reviewer?.trim()
          ? 'reviewer is required (a name they agreed to publish, or a code)'
          : !/^\d{4}-\d{2}-\d{2}$/.test(review.date)
            ? 'date must look like 2026-12-31'
            : !/^[0-9a-f]{16}$/.test(review.animation)
              ? 'animation must be the hash that review:add writes'
              : ''
  if (problem) throw new Error(`Sign review: ${problem}`)
}

/**
 * `reviewed`: at least two people found the current animation correct, one of
 * them a Deaf signer, and nobody's latest review of it says it is wrong.
 */
function reviewStatus(id, hash, reviews) {
  const latest = new Map()
  for (const review of reviews) {
    if (review.sign === id && review.animation === hash) latest.set(review.reviewer.trim().toLowerCase(), review)
  }
  const current = [...latest.values()]
  if (current.some(({ verdict }) => verdict === 'wrong')) return 'needs-change'
  if (current.length >= REVIEWERS_NEEDED && current.some(({ role }) => role === 'deaf-signer')) return 'reviewed'
  return current.length ? 'partly-reviewed' : 'pending-Deaf-ISL-review'
}

/** `id -> status` for every sign. Throws when a stored review is malformed. */
function readReviewStatuses(hashes = animationHashes()) {
  const { reviews } = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  for (const review of reviews) checkReview(review, hashes)
  return new Map([...hashes].map(([id, hash]) => [id, reviewStatus(id, hash, reviews)]))
}

function add([sign, verdict, ...rest]) {
  const options = {}
  for (let index = 0; index < rest.length; index += 2) options[rest[index].replace(/^--/, '')] = rest[index + 1]
  const hashes = animationHashes()
  const review = {
    sign,
    verdict,
    reviewer: options.reviewer,
    role: options.role,
    ...(options.region ? { region: options.region } : {}),
    date: options.date ?? new Date().toISOString().slice(0, 10),
    animation: hashes.get(sign) ?? '',
    ...(options.issue ? { issue: Number(options.issue) } : {}),
  }
  checkReview(review, hashes)
  const stored = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  stored.reviews.push(review)
  fs.writeFileSync(FILE, JSON.stringify(stored, null, 2) + '\n')
  console.log(`Recorded ${sign} as ${verdict}. Now run npm run coverage:sign.`)
}

function printStatus() {
  const statuses = [...readReviewStatuses()]
  for (const status of ['reviewed', 'partly-reviewed', 'needs-change', 'pending-Deaf-ISL-review']) {
    const ids = statuses.filter(([, value]) => value === status).map(([id]) => id)
    const list = ids.length && ids.length <= 40 ? `: ${ids.join(', ')}` : ''
    console.log(`${String(ids.length).padStart(3)} ${status}${list}`)
  }
}

module.exports = { animationHashes, checkReview, readReviewStatuses, reviewStatus }

if (require.main === module) {
  try {
    const [command, ...args] = process.argv.slice(2)
    if (command === 'add') add(args)
    else printStatus()
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
