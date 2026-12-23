import type { APIRoute } from 'astro';
// Vor dem Start bleibt das Crawlen erlaubt, damit Google das noindex auf den Seiten lesen kann.
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n${process.env.SITE_LIVE === 'true' ? `\nSitemap: ${new URL('sitemap-index.xml', site)}\n` : ''}`);
