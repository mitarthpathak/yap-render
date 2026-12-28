const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadModule } = require('./load-module.cjs')

function gemini({ env = {}, respond }) {
  const calls = []
  class GoogleGenAI {
    models = {
      generateContent: async (request) => {
        calls.push(request)
        return respond(request)
      },
    }
  }
  const module = loadModule(
    'lib/gemini.ts',
    { process: { env }, console: { warn() {} } },
    new Map([['@google/genai', { GoogleGenAI }]]),
  )
  return { module, calls }
}
const providerError = (status) => Object.assign(new Error('provider'), { status })

test('the default model runs without thinking and GEMINI_MODEL overrides it', async () => {
  const standard = gemini({ respond: () => ({ text: '[]' }) })
  assert.equal((await standard.module.generateContent('key', 'hi', { temperature: 0 })).model, 'gemini-2.5-flash')
  assert.equal(standard.calls[0].config.thinkingConfig.thinkingBudget, 0)
  const custom = gemini({ env: { GEMINI_MODEL: 'gemini-9-flash' }, respond: () => ({ text: '[]' }) })
  assert.equal((await custom.module.generateContent('key', 'hi', { temperature: 0 })).model, 'gemini-9-flash')
  assert.equal(custom.calls[0].config.thinkingConfig, undefined)
})

test('a retired model is replaced once and then skipped', async () => {
  const { module, calls } = gemini({
    respond: ({ model }) => {
      if (model === 'gemini-2.5-flash') throw providerError(404)
      return { text: 'ok' }
    },
  })
  const first = await module.generateContent('key', 'hi', {})
  assert.equal(first.response.text, 'ok')
  await module.generateContent('key', 'hi', {})
  assert.deepEqual(
    calls.map(({ model }) => model),
    ['gemini-2.5-flash', 'gemini-3.5-flash', 'gemini-3.5-flash'],
  )
})

test('other provider errors reach the route unchanged', async () => {
  const { module, calls } = gemini({
    respond: () => {
      throw providerError(429)
    },
  })
  await assert.rejects(module.generateContent('key', 'hi', {}), (error) => error.status === 429)
  assert.equal(calls.length, 1)
})
