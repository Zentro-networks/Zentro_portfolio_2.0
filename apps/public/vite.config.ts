import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icons/*.png', 'logos/*.webp'],
      manifest: {
        name: 'ZENTRO NETWORKS',
        short_name: 'ZENTRO',
        description: 'ZENTRO NETWORKS 2.0 — Connect. Create. Conquer.',
        theme_color: '#087F7B',
        background_color: '#040C0D',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/, /^\/admin/],
        runtimeCaching: [
          {
            urlPattern: /\/api\/public\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'zentro-public-api',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 50, maxAgeSeconds: 300 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@zentro/schemas': path.resolve(__dirname, '../../packages/schemas/src/index.ts'),
      '@zentro/utilities': path.resolve(__dirname, '../../packages/utilities/src/index.ts'),
      '@zentro/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
      '@zentro/templates': path.resolve(__dirname, '../../packages/templates/src/index.ts'),
      '@zentro/renderer': path.resolve(__dirname, '../../packages/renderer/src/index.tsx'),
      '@zentro/three-d': path.resolve(__dirname, '../../packages/three-d/src/index.tsx'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000',
    },
  },
});
