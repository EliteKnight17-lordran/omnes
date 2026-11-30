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
        name: 'Omnes',
        short_name: 'Omnes',
        description: 'Omnes: the Bible for all. Kids, adults, accessibility, and tech teams.',
        theme_color: '#8a4520',
        background_color: '#f3eadb',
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
        // The grown-ups' app is its own page. Without this, /kasama.html?tab=… (with query
        // params) missed the precache and fell back to index.html, so the gate looped home.
        navigateFallbackDenylist: [/^\/kasama\.html/],
        cleanupOutdatedCaches: true,
        // Take over right away so fixes like the one above reach phones on the next load.
        clientsClaim: true,
        skipWaiting: true,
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
