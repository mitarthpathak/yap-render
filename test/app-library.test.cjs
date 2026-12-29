const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadModule } = require('./load-module.cjs')

const library = loadModule('lib/sign-library.ts')
const vocabulary = loadModule('lib/islVocabulary.ts')
const share = loadModule('lib/share-link.ts', { URL, URLSearchParams })
// Copied out of the module context so deepEqual compares plain arrays.
const found = (query) => [...library.searchSigns(query).flatMap(({ signs }) => signs.map(({ id }) => id))]

test('the library lists every avatar sign exactly once', () => {
  assert.deepEqual([...found('')].sort(), [...vocabulary.SIGN_VOCABULARY].map(({ id }) => id).sort())
})

test('signs are found by label, synonym, Hindi word and group', () => {
  assert.deepEqual(found('thank you'), ['word:THANK_YOU'])
  assert.deepEqual(found('vehicle'), ['word:CAR'])
  assert.deepEqual(found('पानी'), ['word:WATER'])
  assert.equal(found('alphabet').length, 26)
  assert.deepEqual(found('zzz'), [])
})

test('a shared link round-trips its message', () => {
  const link = share.shareUrl('क्या हाल है? 50% & more', 'https://example.com/signs?mode=sign#top')
  assert.ok(link.startsWith('https://example.com/?text='))
  assert.ok(!link.includes('mode=sign'))
  assert.equal(share.readSharedText(new URL(link).search), 'क्या हाल है? 50% & more')
  assert.equal(share.readSharedText('?mode=sign'), '')
})

test('a shared link keeps the Human signer and defaults safely on other avatar values', () => {
  const page = 'https://example.com/'
  const link = new URL(share.shareUrl('hello', page, 'human'))
  assert.equal(share.readSharedAvatar(link.search), 'human')
  assert.equal(share.readSharedText(link.search), 'hello')
  assert.equal(share.shareUrl('hello', link.href, 'default'), page + '?text=hello')
  assert.equal(share.readSharedAvatar('?avatar=unknown'), 'default')
  assert.equal(share.readSharedAvatar(''), 'default')
})

test('an over-long shared message is cut at a word within the online limit', () => {
  const text = share.readSharedText(`?text=${'hello+'.repeat(200)}`)
  assert.ok(text.length <= vocabulary.MAX_ONLINE_TEXT_LENGTH)
  assert.ok(text.endsWith('hello'))
  assert.equal(share.readSharedText(`?text=${'a'.repeat(900)}`).length, vocabulary.MAX_ONLINE_TEXT_LENGTH)
})
