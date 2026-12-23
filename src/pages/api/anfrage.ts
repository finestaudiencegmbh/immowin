import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';
import { pruefe } from '../../lib/anfrage';
export const prerender = false;

const proIp = new Map<string, number[]>();
/** Höchstens fünf Anfragen je zehn Minuten und Absender. */
function zuViele(ip: string) {
  const jetzt = Date.now(), frisch = (proIp.get(ip) ?? []).filter((t) => jetzt - t < 600_000);
  if (proIp.size > 5000) proIp.clear();
  frisch.push(jetzt); proIp.set(ip, frisch);
  return frisch.length > 5;
}

export const POST: APIRoute = async ({ request, redirect }) => {
  const json = (request.headers.get('content-type') ?? '').includes('application/json');
  const nein = (status: number, fehler: string) => json ? Response.json({ fehler }, { status }) : new Response(fehler, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const tel = 'Bitte rufen Sie uns an: 069 150 295 59.';
  const origin = request.headers.get('origin');
  let herkunft = ''; try { if (origin) herkunft = new URL(origin).host; } catch { /* ungültig */ }
  if (origin && herkunft !== request.headers.get('host')) return nein(403, `Die Anfrage konnte nicht zugeordnet werden. ${tel}`);
  if (Number(request.headers.get('content-length') ?? 0) > 20_000) return nein(413, 'Die Anfrage ist zu groß.');
  let daten: Record<string, unknown>;
  try { daten = json ? await request.json() : Object.fromEntries(await request.formData()); if (!daten || typeof daten !== 'object') throw 0; } catch { return nein(400, `Die Anfrage war unvollständig. ${tel}`); }
  const e = pruefe(daten);
  if (!e.ok) return nein(400, e.fehler);
  const fertig = () => (json ? Response.json({ ok: true }) : redirect('/danke', 303));
  if (e.spam) return fertig();
  // Render hängt die echte Absenderadresse vorne an X-Forwarded-For.
  if (zuViele((request.headers.get('x-forwarded-for') ?? 'direkt').split(',')[0].trim())) return nein(429, `Zu viele Anfragen in kurzer Zeit. ${tel}`);
  const { SMTP_HOST, SMTP_PORT = '587', SMTP_USER, SMTP_PASS, LEAD_AN = 'info@immowin-immobilien.de', LEAD_VON = SMTP_USER } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) { console.error('Anfrage nicht zugestellt: SMTP Zugangsdaten fehlen.'); return nein(503, `Das Formular ist gerade nicht erreichbar. ${tel}`); }
  try {
    const post = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_PORT === '465', requireTLS: SMTP_PORT !== '465' && process.env.SMTP_TLS !== 'aus', auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 10_000, socketTimeout: 15_000 });
    await post.sendMail({ from: { name: 'Immowin Website', address: LEAD_VON! }, to: LEAD_AN, replyTo: e.email, subject: e.betreff, text: e.text });
  } catch (err) { console.error('Anfrage nicht zugestellt:', err instanceof Error ? (err as { code?: string }).code ?? err.name : 'unbekannt'); return nein(502, `Ihre Anfrage konnte nicht zugestellt werden. ${tel}`); }
  return fertig();
};
