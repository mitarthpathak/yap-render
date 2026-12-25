// Adds new contributors to the list in README.md. Reads a JSON array of GitHub
// accounts on stdin (see .github/workflows/contributors.yml). Nobody is ever removed:
// GitHub's own lists sometimes leave people out, for example co-authors or anyone
// whose only linked commits are merges.
const fs = require('node:fs')
const path = require('node:path')

const START = '<!-- contributors:start -->'
const END = '<!-- contributors:end -->'
// Automatic version bumps, left out so the list is about the people and tools that built the app.
const NOT_LISTED = ['dependabot[bot]']

function contributorLink({ login, html_url: profile, avatar_url: avatar }) {
  // These values end up in HTML, so accept only what GitHub accounts and apps look like.
  if (!/^[A-Za-z0-9-]+(\[bot\])?$/.test(login) || !/^https:\/\/github\.com\/[\w./-]+$/.test(profile) || !/^https:\/\/avatars\.githubusercontent\.com\/[\w./?=&-]+$/.test(avatar)) {
    throw new Error(`Unexpected contributor data for ${JSON.stringify(login)}`)
  }
  const image = new URL(avatar)
  image.searchParams.set('s', '112')
  return `<a href="${profile}" title="${login}"><img src="${image.href.replaceAll('&', '&amp;')}" width="56" height="56" alt="${login}" /></a>`
}

function updateReadme(readme, accounts) {
  if (!Array.isArray(accounts) || !accounts.length) throw new Error('GitHub returned no contributors')
  const start = readme.indexOf(START), end = readme.indexOf(END)
  if (start < 0 || end < start) throw new Error('README.md has no contributor markers')
  const links = readme.slice(start + START.length, end).split('\n').filter(Boolean)
  for (const account of accounts.filter(({ login }) => !NOT_LISTED.includes(login))) {
    if (!links.some((link) => link.includes(`title="${account.login}"`))) links.push(contributorLink(account))
  }
  return `${readme.slice(0, start + START.length)}\n${links.join('\n')}\n${readme.slice(end)}`
}

module.exports = { updateReadme }

if (require.main === module) {
  const file = path.join(__dirname, '../README.md')
  fs.writeFileSync(file, updateReadme(fs.readFileSync(file, 'utf8'), JSON.parse(fs.readFileSync(0, 'utf8'))))
}
