import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2022',
    cssMinify: true,
    // Never inline assets: the CSP does not allow data: fonts.
    assetsInlineLimit: 0,
  },
});
