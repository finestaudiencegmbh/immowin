import type { APIRoute } from 'astro';
import { BILDNAME } from '../../../lib/inserate';
// Reicht Inseratsfotos durch, damit Besucher keine Verbindung zu ImmoScout aufbauen.
export const prerender = false;
export const GET: APIRoute = async ({ params }) => {
  if (!BILDNAME.test(params.datei ?? '')) return new Response(null, { status: 404 });
  try {
    const r = await fetch(`https://pictures.immobilienscout24.de/listings/${params.datei}/ORIG/resize/1106x830%3E/format/jpg/quality/80`, { signal: AbortSignal.timeout(10_000), redirect: 'error' });
    if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) return new Response(null, { status: 404 });
    return new Response(r.body, { headers: { 'Content-Type': r.headers.get('content-type')!, 'Cache-Control': 'public, max-age=2592000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new Response(null, { status: 502 }); }
};
