import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.immowin-immobilien.de',
  trailingSlash: 'never',
  build: { format: 'file' },
  adapter: node({ mode: 'standalone' }),
  integrations: [sitemap({ filter: (p) => !/\/(danke|impressum|datenschutz)$/.test(p) })],
  // Die Herkunft wird in src/pages/api/anfrage.ts geprüft, passend zum Proxy von Render.
  security: { checkOrigin: false },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
