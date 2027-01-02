import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

/** Lo que pesa de cada personaje, de sus atuendos y de sus peinados. No se descarga al instalar: se guarda al usarlo o cuando se acerca su liga (`src/app/cast.ts`). */
const GESTURES = 'beso|cejas|guino|indice|lengua|menique|ojos|pulgar'
const CAST = new RegExp(`/assets/((?:jugador|atuendo|prenda|pelo|flequillo|barba)-[^/]+\\.bin|[a-z]+-(${GESTURES})-[^/]+\\.webp)$`)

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
      workbox: {
        importScripts: ['sw-al-dia.js'], globIgnores: ['sw-al-dia.js', 'assets/{jugador,atuendo,prenda,pelo,flequillo,barba}-*.bin', `assets/*-{${GESTURES.replaceAll('|', ',')}}-*.webp`], skipWaiting: true, clientsClaim: true, globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,bin}'],
        // Sus nombres llevan la huella del contenido: una vez guardados no cambian.
        runtimeCaching: [{ urlPattern: CAST, handler: 'CacheFirst', options: { cacheName: 'personajes', expiration: { maxEntries: 600, purgeOnQuotaError: true }, cacheableResponse: { statuses: [200] } } }],
      },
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
