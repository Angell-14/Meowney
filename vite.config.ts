import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

const PREVIEW_DESCRIPTION = 'Meowney is a cosy money app for an iPhone where Patchy the cat shows how much you can spend today as a ball of yarn. You log expenses on a keypad, see your week as a knitted scarf and budgets as yarn balls in a basket, and plan your salary until the next payday. Also called a budget tracker or daily allowance app.';

// default: installable PWA for GitHub Pages · `--mode preview`: one self-contained HTML file for the private test link
export default defineConfig(({ mode }) => {
  const preview = mode === 'preview';
  return {
    base: './',
    resolve: preview ? { alias: { 'virtual:pwa-register': fileURLToPath(new URL('./src/pwa-stub.ts', import.meta.url)) } } : {},
    plugins: [
      preact(),
      // Only the single-file preview inlines its script; the real app keeps a strict script policy.
      {
        name: 'strict-csp',
        transformIndexHtml: (html: string) => (preview
          // the private test link: inline script, plus a short description for search
          ? html.replace('</head>', `    <meta name="claude:search" content="${PREVIEW_DESCRIPTION}" />\n  </head>`)
          : html.replace("script-src 'self' 'unsafe-inline'", "script-src 'self'")),
      },
      ...(preview
        ? [viteSingleFile()]
        : [VitePWA({
            registerType: 'prompt',
            injectRegister: null,
            includeAssets: ['icons/apple-touch-icon.png'],
            manifest: {
              name: 'Meowney', short_name: 'Meowney', description: 'A cosy money app with Patchy the cat.',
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
