import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icons/*.png'],
    manifest: {
      id: './', name: 'GTA VI Tuning Companion', short_name: 'VI Tuning',
      description: 'Configurateur indépendant de véhicules GTA VI',
      lang: 'fr', theme_color: '#0a0a0b', background_color: '#0a0a0b',
      display: 'standalone', orientation: 'any', start_url: './', scope: './',
      icons: [
        { src: 'icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icons/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      cleanupOutdatedCaches: true, clientsClaim: true, skipWaiting: true,
      globPatterns: ['**/*.{js,css,html,json,svg,png,jpg,jpeg,webp,woff2,ico,txt}'],
      navigateFallback: 'index.html', maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
    },
  })],
  server: { host: '0.0.0.0', port: 5173 },
  build: { target: 'es2022', sourcemap: false, rolldownOptions: {output: {codeSplitting: {groups: [{name:'vehicles-data',test:/src\/data\/vehicles\.json$/},{name:'market-data',test:/src\/data\/market_references\.json$/}]}}} },
});
