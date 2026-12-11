import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Haneef Institute',
    short_name: 'Haneef',
    description: 'Official Online Portal for Haneef Institute',
    start_url: '/',
    display: 'standalone',
    background_color: '#661275',
    theme_color: '#661275',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}