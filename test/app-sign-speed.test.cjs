const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadModule: load } = require('./load-module.cjs')

const { SIGN_SPEED_KEY } = load('lib/sign-speed.ts')

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    data,
  }
}

function loadSpeed(localStorage) {
  return load('lib/sign-speed.ts', { window: { localStorage } })
}

test('the default speed is 1 when nothing was saved', () => {
  assert.equal(loadSpeed(memoryStorage()).readSignSpeed(), 1)
})

test('a saved speed from 0.5 to 3 is used again', () => {
  for (const value of [0.5, 0.75, 1.25, 2, 3]) {
    assert.equal(loadSpeed(memoryStorage({ [SIGN_SPEED_KEY]: String(value) })).readSignSpeed(), value)
  }
})

test('a saved value outside 0.5 to 3, or not a number, is ignored', () => {
  for (const raw of ['0.25', '3.25', '9', '0', '', 'fast', 'NaN', 'Infinity', '1e999']) {
    assert.equal(loadSpeed(memoryStorage({ [SIGN_SPEED_KEY]: raw })).readSignSpeed(), 1, `"${raw}" falls back to 1`)
  }
})

test('only speeds the slider can show are accepted', () => {
  const { isSignSpeed } = load('lib/sign-speed.ts')
  for (const value of [0.5, 1, 3]) assert.equal(isSignSpeed(value), true, `${value} is valid`)
  for (const value of [0.49, 3.01, NaN, Infinity, '1', null, undefined]) {
    assert.equal(isSignSpeed(value), false, `${String(value)} is not valid`)
  }
})

test('blocked storage reads the default and writing does not throw', () => {
  const blocked = {
    getItem() {
      throw new Error('storage is blocked')
    },
    setItem() {
      throw new Error('storage is blocked')
    },
  }
  const speed = loadSpeed(blocked)
  assert.equal(speed.readSignSpeed(), 1)
  assert.doesNotThrow(() => speed.writeSignSpeed(2))
})

test('a chosen speed is saved and read back', () => {
  const localStorage = memoryStorage()
  const speed = loadSpeed(localStorage)
  speed.writeSignSpeed(1.75)
  assert.equal(localStorage.getItem(SIGN_SPEED_KEY), '1.75')
  assert.equal(speed.readSignSpeed(), 1.75)
})
