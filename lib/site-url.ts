/**
 * The site's public origin, for URLs that must be absolute (link-preview
 * images, robots.txt, sitemap.xml). SITE_URL wins (self-hosted builds such as
 * the Docker image), then Vercel's production URL. Read at build time.
 */
export const SITE_URL = new URL(
  process.env.SITE_URL || `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'yap-render.vercel.app'}`,
)
