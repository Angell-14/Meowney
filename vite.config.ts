import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

// default: installable PWA for GitHub Pages · `--mode preview`: one self-contained HTML file for the private test link
export default defineConfig(({ mode }) => {
  const preview = mode === 'preview';
  return {
    base: './',
    resolve: preview ? { alias: { 'virtual:pwa-register': fileURLToPath(new URL('./src/pwa-stub.ts', import.meta.url)) } } : {},
    plugins: [
      preact(),
      // Only the single-file preview inlines its script; the real app keeps a strict script policy.
      { name: 'strict-csp', transformIndexHtml: (html: string) => (preview ? html : html.replace("script-src 'self' 'unsafe-inline'", "script-src 'self'")) },
      ...(preview
        ? [viteSingleFile()]
        : [VitePWA({
            registerType: 'prompt',
            injectRegister: null,
            includeAssets: ['icons/apple-touch-icon.png'],
            manifest: {
              name: 'Tally', short_name: 'Tally', description: 'A cosy money app with Patchy the cat.',
              display: 'standalone', background_color: '#ffffff', theme_color: '#ffffff', start_url: './', scope: './',
              icons: [
                { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
              ],
            },
            workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: 'index.html' },
          })]),
    ],
    build: { outDir: preview ? 'dist-preview' : 'dist' },
  };
});
