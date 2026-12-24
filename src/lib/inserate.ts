// Liest die ImmoScout Liste von Immowin (bisher als iframe auf der alten Seite) und liefert reine Daten für eigene Karten.
import gespeichert from '../data/inserate.json' with { type: 'json' };

export interface Inserat { id: string; titel: string; plz: string; ort: string; art: string; preis: string; werte: { name: string; wert: string }[]; bild: string; neu: boolean }
export const PORTAL = 'https://portal.immobilienscout24.de';
export const LISTE = `${PORTAL}/ergebnisliste/79198971`;
export const exposeUrl = (id: string) => `${PORTAL}/expose/79198971/${id}/1/1`;
export const BILDNAME = /^[0-9a-f-]{36}-\d{1,14}\.(?:jpe?g|png)$/;

const zeichen: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', sup2: '²', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', ndash: '–', eacute: 'é', bdquo: '„', ldquo: '“' };
const text = (h = '') => h.replace(/<[^>]+>/g, ' ')
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&(\w+);/g, (g, n) => zeichen[n] ?? g)
  .replace(/[\u200b\u00ad]/g, '').replace(/\s+/g, ' ').trim();

export function lies(html: string): Inserat[] {
  if (!html.includes('is24--frame')) throw new Error('ImmoScout Liste hat ein unbekanntes Format');
  const alle = html.split('<li class="result__list--element">').slice(1).flatMap((h): Inserat[] => {
    const id = h.match(/\/expose\/\d+\/(\d+)/)?.[1], titel = text(h.match(/<h3[\s\S]*?<a [^>]*>([\s\S]*?)<\/a>/)?.[1]);
    if (!id || !titel) return [];
    const lage = text(h.match(/infos--location">([\s\S]*?)<\/div>/)?.[1]), [, plz = '', ort = lage] = lage.match(/^(\d{5}) (.+)$/) ?? [];
    const werte = [...h.matchAll(/list--title">([\s\S]*?)<\/h4>\s*<span[^>]*>([\s\S]*?)<\/span>/g)].map(([, n, w]) => ({ name: text(n), wert: text(w) }));
    const geld = werte.find((w) => /preis|miete/i.test(w.name)), bild = h.match(/\/listings\/([^/"]+)\/ORIG/)?.[1] ?? '';
    return [{ id, titel, plz, ort: ort.replace(', ', '-').replace(/^Frankfurt am Main-/, 'Frankfurt-').replace(/^Offenbach am Main-/, 'Offenbach-'), art: text(h.match(/<\/div>\s*<p>([\s\S]*?)<\/p>/)?.[1]), preis: geld ? geld.wert.replace(/^€ (.+)$/, '$1 €') : 'Preis auf Anfrage', werte: werte.filter((w) => w !== geld), bild: BILDNAME.test(bild) ? bild : '', neu: /title="Neu"/.test(h) }];
  });
  if (!alle.length && html.includes('/expose/')) throw new Error('ImmoScout Liste ließ sich nicht lesen');
  // Dasselbe Objekt steht dort teils doppelt, etwa als Haus und als Anlage. Wir zeigen es einmal.
  return alle.filter((a, i) => alle.findIndex((b) => b.titel === a.titel && b.preis === a.preis && b.plz === a.plz) === i);
}

let stand: Inserat[] = gespeichert, bis = 0, laeuft: Promise<Inserat[]> | undefined;
// Höchstens alle 15 Minuten eine Anfrage. Ist ImmoScout nicht erreichbar, bleibt der letzte Stand stehen.
export async function inserate(): Promise<Inserat[]> {
  if (Date.now() < bis) return stand;
  laeuft ??= (async () => {
    try {
      const r = await fetch(LISTE, { signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error(`Status ${r.status}`);
      stand = lies(await r.text()); bis = Date.now() + 15 * 60_000;
    } catch (e) { console.error('Inserate:', e instanceof Error ? e.message : e); bis = Date.now() + 2 * 60_000; }
    laeuft = undefined; return stand;
  })();
  return laeuft;
}
