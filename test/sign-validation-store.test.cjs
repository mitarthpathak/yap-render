// Synthetic sessions only; none of this is validation evidence.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadModule } = require('./load-module.cjs')

const PREFIX = 'yap-render-validation-v1:'
const memoryStorage = (entries = {}) => {
  const data = new Map(Object.entries(entries))
  return {
    get length() {
      return data.size
    },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      data.set(key, String(value))
    },
    removeItem: (key) => {
      data.delete(key)
    },
    data,
  }
}
const load = (localStorage) => loadModule('lib/sign/validation-store.ts', { localStorage })
const session = (id, createdAt) => ({
  schema: 'isl-signer-validation-v1',
  id,
  createdAt,
  seed: 7,
  app: { wordModelSha256: null, tracking: 'signer', personalRecordings: 'excluded' },
  signer: { id: 'signer-1', type: 'deaf-isl-signer', region: '', dominantHand: 'right', inTrainingData: 'no' },
  consent: { recordId: 'consent-1', confirmed: true },
  conditions: { device: 'laptop-webcam', lighting: 'bright', background: '' },
  plan: [],
  trials: [],
})

test('saved sessions are listed newest first, ignoring other keys', () => {
  const storage = memoryStorage({ 'unrelated-key': '{}' })
  const store = load(storage)
  store.saveValidationSession(session('old', 1))
  store.saveValidationSession(session('new', 2))
  const { sessions, warning } = store.listValidationSessions()
  assert.deepEqual(
    Array.from(sessions, (s) => s.id),
    ['new', 'old'],
  )
  assert.equal(warning, '')
  assert.ok(storage.data.has(PREFIX + 'new'))
})

test('damaged entries are skipped and counted without hiding the rest', () => {
  const storage = memoryStorage({ [PREFIX + 'a']: 'not json', [PREFIX + 'b']: '{"schema":"other"}' })
  const store = load(storage)
  store.saveValidationSession(session('good', 1))
  const { sessions, warning } = store.listValidationSessions()
  assert.deepEqual(
    Array.from(sessions, (s) => s.id),
    ['good'],
  )
  assert.equal(warning, '2 stored sessions are unreadable and were skipped.')
  storage.data.delete(PREFIX + 'b')
  assert.equal(store.listValidationSessions().warning, '1 stored session is unreadable and was skipped.')
})

test('deleting removes only that session', () => {
  const storage = memoryStorage()
  const store = load(storage)
  store.saveValidationSession(session('keep', 1))
  store.saveValidationSession(session('drop', 2))
  store.deleteValidationSession('drop')
  store.deleteValidationSession('missing')
  assert.deepEqual(
    Array.from(store.listValidationSessions().sessions, (s) => s.id),
    ['keep'],
  )
})

test('blocked storage is reported, and invalid sessions are never saved', () => {
  const blocked = {
    get length() {
      throw new Error('SecurityError')
    },
  }
  const { sessions, warning } = load(blocked).listValidationSessions()
  assert.equal(sessions.length, 0)
  assert.match(warning, /storage is unavailable/)
  const storage = memoryStorage()
  assert.throws(() => load(storage).saveValidationSession({ ...session('bad', 1), schema: 'other' }))
  assert.equal(storage.data.size, 0)
})
