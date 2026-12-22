// full site url for og image, robots and sitemap. SITE_URL first then vercel url, its read on build
export const SITE_URL = new URL(process.env.SITE_URL || `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'yap-render.vercel.app'}`)
