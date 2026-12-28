const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { releaseNotes } = require('../scripts/release-notes.cjs')

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')

test('release notes are the one section for that version', () => {
  const changelog = '# Changelog\n\n## Unreleased\n\n- next\n\n## 1.1.0\n\n### Added\n\n- b\n\n## 1.0.0\n\n- a\n'
  assert.equal(releaseNotes(changelog, '1.1.0'), '### Added\n\n- b')
  assert.equal(releaseNotes(changelog, '1.0.0'), '- a')
  assert.throws(() => releaseNotes(changelog, '1.1'), /no "## 1.1" section/)
  assert.throws(() => releaseNotes('## 2.0.0\n\n## 1.0.0\n\n- a', '2.0.0'), /empty/)
})

test('the version in package.json has release notes', () => {
  assert.ok(releaseNotes(read('CHANGELOG.md'), JSON.parse(read('package.json')).version))
})

test('the Docker Hub texts fit its limits', () => {
  const workflow = read('.github/workflows/docker-description.yml')
  assert.ok(workflow.match(/short-description: (.+)/)[1].length <= 100)
  assert.ok(Buffer.byteLength(read('docs/docker-hub.md')) <= 25000)
})
