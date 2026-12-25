const test = require('node:test')
const assert = require('node:assert/strict')
const { updateReadme } = require('../scripts/update-contributors.cjs')

const README = 'before\n<!-- contributors:start -->\n<!-- contributors:end -->\nafter\n'
const person = { login: 'octo-cat', html_url: 'https://github.com/octo-cat', avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4' }
const bot = { login: 'github-actions[bot]', html_url: 'https://github.com/apps/github-actions', avatar_url: 'https://avatars.githubusercontent.com/in/15368?v=4' }

test('the contributor list shows people and bots and leaves the rest of the README alone', () => {
  const updated = updateReadme(README, [person, bot])
  assert.match(updated, /^before\n<!-- contributors:start -->\n<a href="https:\/\/github\.com\/octo-cat"/)
  assert.match(updated, /href="https:\/\/github\.com\/apps\/github-actions" title="github-actions\[bot\]"/)
  assert.ok(updated.endsWith('</a>\n<!-- contributors:end -->\nafter\n'))
  assert.equal(updateReadme(updated, [person, bot]), updated)
  assert.equal(updateReadme(updated, [{ ...bot, login: 'dependabot[bot]' }]), updated)
})

test('nobody drops off the list when GitHub leaves them out', () => {
  const both = updateReadme(README, [person, bot])
  assert.equal(updateReadme(both, [bot]), both)
  assert.equal(updateReadme(updateReadme(README, [person]), [bot, person]), both)
})

test('an API error, unsafe data or missing markers never reach the README', () => {
  assert.throws(() => updateReadme(README, { message: 'Not Found' }), /no contributors/)
  assert.throws(() => updateReadme(README, []), /no contributors/)
  assert.throws(() => updateReadme(README, [{ ...person, login: '"><script>' }]), /Unexpected/)
  assert.throws(() => updateReadme(README, [{ ...person, html_url: 'https://github.com/"onclick="x' }]), /Unexpected/)
  assert.throws(() => updateReadme('no markers', [person]), /markers/)
})
