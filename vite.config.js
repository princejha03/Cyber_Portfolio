import { defineConfig } from 'vite';
import { publicAddress } from './scripts/public-address.mjs';

// Set by Vercel during its builds. SITE_URL overrides it on any other host.
const siteUrl = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

export default defineConfig({
  plugins: [publicAddress(siteUrl)],
  define: { 'import.meta.env.SITE_LIVE': JSON.stringify(Boolean(siteUrl)) },
  build: {
    target: 'es2022',
    cssMinify: true,
    // Never inline assets: the CSP does not allow data: fonts.
    assetsInlineLimit: 0,
  },
});
