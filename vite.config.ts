import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// Rutas relativas: la misma compilación sirve para GitHub Pages, un dominio
// propio o un contenedor nativo (Capacitor).
export default defineConfig({
  base: './',
  define: { __BUILT_AT__: JSON.stringify(new Date().toISOString()) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // Lo registra src/app/update.ts
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      // Al registrar a mano hay que pedir que la versión nueva entre sin esperar.
      workbox: { importScripts: ['sw-al-dia.js'], globIgnores: ['sw-al-dia.js'], skipWaiting: true, clientsClaim: true, globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,bin}'] },
      manifest: {
        name: 'Zápiti',
        short_name: 'Zápiti',
        description: 'Aprende y juega al Zápiti, el juego de cartas de la Sierra de Gata',
        lang: 'es',
        display: 'standalone',
        start_url: './',
        scope: './',
        theme_color: '#1d3b2f',
        background_color: '#1d3b2f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
