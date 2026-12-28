const { test } = require('node:test')
const assert = require('node:assert/strict')

async function loadHeaders() {
  const { default: nextConfig } = await import('../next.config.mjs')
  return nextConfig.headers()
}

function headersFor(rules, source) {
  const rule = rules.find((rule) => rule.source === source)
  assert.ok(rule, `missing header rule for ${source}`)
  return new Map(rule.headers.map(({ key, value }) => [key.toLowerCase(), value]))
}

test('every route sends the baseline security headers', async () => {
  const headers = headersFor(await loadHeaders(), '/:path*')

  assert.equal(headers.get('x-content-type-options'), 'nosniff')
  assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin')
  assert.equal(headers.get('x-frame-options'), 'SAMEORIGIN')
  assert.ok(headers.has('permissions-policy'))
  assert.equal(
    headers.get('content-security-policy'),
    "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'",
  )
})

test('camera and microphone are allowed for this site only', async () => {
  const headers = headersFor(await loadHeaders(), '/:path*')
  const directives = new Map(
    headers
      .get('permissions-policy')
      .split(',')
      .map((directive) => directive.trim().split('=')),
  )

  assert.equal(directives.get('camera'), '(self)')
  assert.equal(directives.get('microphone'), '(self)')
  assert.equal(directives.get('geolocation'), '()')
  assert.equal(directives.get('payment'), '()')
  assert.equal(directives.get('usb'), '()')
})

test('the avatar and MediaPipe models are cached for one day', async () => {
  const rules = await loadHeaders()

  for (const source of ['/models/ybot.glb', '/mediapipe/:model.task']) {
    const headers = headersFor(rules, source)
    assert.equal(headers.get('cache-control'), 'public, max-age=86400, stale-while-revalidate=604800', source)
  }
})
