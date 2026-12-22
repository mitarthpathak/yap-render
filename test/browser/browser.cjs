// run npx playwright install chromium first
// PLAYWRIGHT_MODULE / PLAYWRIGHT_CHROMIUM can be set to use other install
const os = require('node:os')

function loadPlaywright() {
  try {
    return require(process.env.PLAYWRIGHT_MODULE || 'playwright')
  } catch {
    console.error('Playwright is not installed. Install it or set PLAYWRIGHT_MODULE to its package directory.')
    process.exit(2)
  }
}

module.exports = {
  chromium: loadPlaywright().chromium,
  launchOptions: (extra = {}) => ({ ...(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {}), ...extra }),
  BASE: process.argv[2] || process.env.BASE_URL || 'http://localhost:3000',
  OUT: process.argv[3] || os.tmpdir(),
}
