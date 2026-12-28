// Prints one version's section of CHANGELOG.md, for the Release workflow:
//   node scripts/release-notes.cjs 1.0.0
const fs = require('node:fs')
const path = require('node:path')

function releaseNotes(changelog, version) {
  const lines = changelog.replaceAll('\r\n', '\n').split('\n')
  const start = lines.indexOf(`## ${version}`)
  if (start === -1) throw new Error(`CHANGELOG.md has no "## ${version}" section`)
  const next = lines.findIndex((line, index) => index > start && line.startsWith('## '))
  const notes = lines
    .slice(start + 1, next === -1 ? undefined : next)
    .join('\n')
    .trim()
  if (!notes) throw new Error(`The "## ${version}" section of CHANGELOG.md is empty`)
  return notes
}

module.exports = { releaseNotes }

if (require.main === module) {
  try {
    console.log(releaseNotes(fs.readFileSync(path.join(__dirname, '../CHANGELOG.md'), 'utf8'), process.argv[2]))
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
