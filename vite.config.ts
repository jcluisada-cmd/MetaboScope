import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.svg', 'favicon.svg'],
      manifest: {
        name: 'MétaboScope',
        short_name: 'MétaboScope',
        description: 'Aide à la décision — métabolisme & interactions médicamenteuses (USCA/ELSA, AP-HP).',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        theme_color: '#1e3a5f',
        background_color: '#0f1e33',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,webmanifest}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /\/molecules\/.+\.json$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'molecules-data',
              expiration: { maxEntries: 64, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
  server: {
    host: true,
  },
})
