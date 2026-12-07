import type { MetadataRoute } from 'next'

// Lets "Add to Home screen" use the app's name, colours and logo.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Yap & Render',
    short_name: 'Yap & Render',
    description: 'Speech to Indian Sign Language, and signs back to text.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f1e9',
    theme_color: '#f5f1e9',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
