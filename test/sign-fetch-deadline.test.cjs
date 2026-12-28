const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadModule } = require('./load-module.cjs')

const load = (fetch) =>
  loadModule('lib/sign/fetch-deadline.ts', { fetch, AbortController, setTimeout, clearTimeout }).fetchWithDeadline
// A fetch whose body never arrives, rejecting only when the request is aborted.
const stalled = (url, { signal }) =>
  new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))
  })

test('a response read inside the deadline is returned, uncached', async () => {
  let init
  const fetchWithDeadline = load(async (url, options) => {
    init = options
    return { json: async () => ({ url }) }
  })
  assert.deepEqual(await fetchWithDeadline('/models/a.json', (response) => response.json(), 'too slow', 1000), {
    url: '/models/a.json',
  })
  assert.equal(init.cache, 'no-store')
})

test('a stalled download fails with the timeout message', async () => {
  const fetchWithDeadline = load(stalled)
  await assert.rejects(
    fetchWithDeadline('/models/a.json', (r) => r.json(), 'Model download timed out.', 20),
    { message: 'Model download timed out.' },
  )
})

test('a stalled body read is covered by the same deadline', async () => {
  const fetchWithDeadline = load(async (url, { signal }) => ({ json: () => stalled(url, { signal }) }))
  await assert.rejects(
    fetchWithDeadline('/models/a.json', (r) => r.json(), 'Model download timed out.', 20),
    { message: 'Model download timed out.' },
  )
})

test('other failures keep their own error', async () => {
  const fetchWithDeadline = load(async () => {
    throw new TypeError('Failed to fetch')
  })
  await assert.rejects(
    fetchWithDeadline('/models/a.json', (r) => r.json(), 'too slow', 1000),
    { name: 'TypeError', message: 'Failed to fetch' },
  )
})
