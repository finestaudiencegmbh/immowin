import type { APIRoute } from 'astro';
// Alte Wix URL dauerhaft weiterleiten.
export const prerender = false;
export const ALL: APIRoute = ({ redirect }) => redirect('/immobilie-verkaufen', 301);
