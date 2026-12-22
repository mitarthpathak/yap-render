import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-url'

// /sign/validate is only for signer sessions so its not listed here
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { path: '/', priority: 1 },
    { path: '/sign/train', priority: 0.5 },
    { path: '/sign/train/words', priority: 0.5 },
  ].map(({ path, priority }) => ({ url: new URL(path, SITE_URL).href, changeFrequency: 'monthly', priority }))
}
