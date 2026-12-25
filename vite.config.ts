import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // src/offline.ts registers the service worker and checks for new versions.
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'licenses.txt'],
      manifest: {
        id: '/',
        name: 'ColorStudio',
        short_name: 'ColorStudio',
        description: 'Enter a color, or pick one from an image, and get its name, tints, shades, tones, contrast checks and code.',
        lang: 'en',
        start_url: '/',
        display: 'standalone',
        background_color: '#FFFFFF',
        theme_color: '#FFFFFF',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { navigateFallback: '/index.html', skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
