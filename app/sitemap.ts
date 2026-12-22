import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-url'

// Public pages only. /sign/validate is for facilitated sessions with consented
// signers, so it is not advertised to search engines.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { path: '/', priority: 1 },
    { path: '/signs', priority: 0.8 },
    { path: '/sign/train', priority: 0.5 },
    { path: '/sign/train/words', priority: 0.5 },
  ].map(({ path, priority }) => ({ url: new URL(path, SITE_URL).href, changeFrequency: 'monthly', priority }))
}
