// Rewrites the contributor list in README.md from GitHub's contributors API:
// gh api "repos/<owner>/<repo>/contributors?per_page=100" | node scripts/update-contributors.cjs
const fs = require('node:fs')
const path = require('node:path')

const START = '<!-- contributors:start -->'
const END = '<!-- contributors:end -->'

function contributorList(contributors) {
  if (!Array.isArray(contributors) || !contributors.length) throw new Error('GitHub returned no contributors')
  return contributors.map(({ login, html_url: profile, avatar_url: avatar }) => {
    // These values end up in HTML, so accept only what GitHub accounts and apps look like.
    if (!/^[A-Za-z0-9-]+(\[bot\])?$/.test(login) || !/^https:\/\/github\.com\/[\w./-]+$/.test(profile) || !/^https:\/\/avatars\.githubusercontent\.com\/[\w./?=&-]+$/.test(avatar)) {
      throw new Error(`Unexpected contributor data for ${JSON.stringify(login)}`)
    }
    const image = new URL(avatar)
    image.searchParams.set('s', '112')
    return `<a href="${profile}" title="${login}"><img src="${image.href.replaceAll('&', '&amp;')}" width="56" height="56" alt="${login}" /></a>`
  }).join('\n')
}

function updateReadme(readme, contributors) {
  const start = readme.indexOf(START), end = readme.indexOf(END)
  if (start < 0 || end < start) throw new Error('README.md has no contributor markers')
  return `${readme.slice(0, start + START.length)}\n${contributorList(contributors)}\n${readme.slice(end)}`
}

module.exports = { updateReadme }

if (require.main === module) {
  const file = path.join(__dirname, '../README.md')
  fs.writeFileSync(file, updateReadme(fs.readFileSync(file, 'utf8'), JSON.parse(fs.readFileSync(0, 'utf8'))))
}
