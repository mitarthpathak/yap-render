const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadModule } = require('./load-module.cjs')

const voice = (name, lang, localService = true) => ({ name, lang, localService })
const load = (voices) => {
  const speechSynthesis = { getVoices: () => voices }
  return loadModule('lib/sign/tts.ts', { window: { speechSynthesis }, speechSynthesis })
}

test('voices match the language whatever the tag spelling', () => {
  const { speechVoices } = load([
    voice('US', 'en-US'),
    voice('Android', 'en_IN'),
    voice('Lower', 'en-in'),
    voice('Hindi', 'hi-IN'),
    voice('Enga', 'eng-x-test'),
  ])
  assert.deepEqual(
    speechVoices('en-IN').map((v) => v.name),
    ['Android', 'Lower', 'US'],
  )
  assert.deepEqual(
    speechVoices('hi-IN').map((v) => v.name),
    ['Hindi'],
  )
})

test('local voices come first, then the exact region', () => {
  const { speechVoices } = load([
    voice('Remote IN', 'en-IN', false),
    voice('Local GB', 'en-GB'),
    voice('Local IN', 'en_IN'),
  ])
  assert.deepEqual(
    speechVoices('en-IN').map((v) => v.name),
    ['Local IN', 'Local GB', 'Remote IN'],
  )
})

test('no voices without speech synthesis', () => {
  assert.equal(loadModule('lib/sign/tts.ts', { window: {} }).speechVoices('en-IN').length, 0)
})
