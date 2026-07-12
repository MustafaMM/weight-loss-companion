import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'prompt',
    includeAssets: ['app-icon.svg'],
    manifest: {
      name: 'Kindly — Weight Loss Companion', short_name: 'Kindly',
      description: 'A gentle, private companion for sustainable food habits.',
      theme_color: '#315f4d', background_color: '#f8f5ed', display: 'standalone', start_url: '/',
      icons: [{ src: '/app-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
    },
    workbox: { navigateFallback: '/index.html', cleanupOutdatedCaches: true },
    devOptions: { enabled: true }
  })],
  test: { environment: 'jsdom', setupFiles: './src/test-setup.ts' }
})
