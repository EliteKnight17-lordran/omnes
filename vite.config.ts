/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // New service worker downloads in the background and takes over on the next load.
      registerType: 'prompt',
      injectRegister: 'auto',
      manifest: {
        name: 'Bible Story Quest',
        short_name: 'Story Quest',
        description: 'Interactive Bible stories with games for children.',
        theme_color: '#f59e0b',
        background_color: '#fffbeb',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache app shell, fonts, icons/illustrations, and every story file (JSON).
        // Each file's revision is hashed, so a redeploy with changed story JSON installs a
        // new service worker in the background; it activates on the next load.
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,ico,json}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: false,
        skipWaiting: false,
      },
      includeAssets: ['icons/apple-touch-icon.png'],
    }),
  ],
  build: { outDir: 'dist' },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
