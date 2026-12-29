// Sent with every response. The camera and microphone are used only by this
// site's own pages; nothing here is meant to be framed by other sites.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=()' },
  // Only directives that need no per-request nonce, so pages stay static.
  {
    key: 'Content-Security-Policy',
    value: "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'",
  },
]

// The avatar rigs and MediaPipe task files stand alone, so browsers may reuse them
// for a day without asking. Not the .wasm runtime (it must match the installed
// package) or the word model (its weights must match its JSON).
const modelCache = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/models/ybot.glb', headers: modelCache },
      { source: '/models/human.glb', headers: modelCache },
      { source: '/mediapipe/:model.task', headers: modelCache },
    ]
  },
}

export default nextConfig
