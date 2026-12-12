// @ts-check
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

// Static site for Cloudflare Pages / Vercel (no server runtime, no cookies).
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://toughlove.app',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: {
    // Never inline scripts: keeps the strict CSP in public/_headers (script-src 'self') working.
    build: { assetsInlineLimit: 0 },
    // Prices, plans and legal links come from the mobile app's config so the
    // site can never disagree with the app.
    server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  },
});
