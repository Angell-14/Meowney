import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [preact()],
  build: { outDir: mode === 'preview' ? 'dist-preview' : 'dist' },
}));
