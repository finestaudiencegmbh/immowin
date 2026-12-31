export interface Treffer { strasse: string; nr: string; plz: string; ort: string; teil: string }
interface Lage { plz: string; ort: string; teil: string; schluessel: string }
export interface Verzeichnis { lagen: Lage[]; strassen: { name: string; schluessel: string; lagen: number[] }[] }
/** Gleiche Schreibweise für Eingabe und Verzeichnis: Str., Strasse und Straße, ä und ae, Bindestriche. */
const glatt = (s: string) => s.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/str(\.|(?=$|[\s,]))/g, 'strasse').normalize('NFD').replace(/[^a-z0-9 ]/g, (z) => (/[-,./]/.test(z) ? ' ' : '')).replace(/\s+/g, ' ').trim();
const eng = (s: string) => glatt(s).replace(/ /g, '');
export function liesVerzeichnis(text: string): Verzeichnis {
  const [oben, unten] = text.split('\n\n');
  return {
    lagen: oben.split('\n').map((z) => { const [plz, ort, teil] = z.split('|'); return { plz, ort, teil, schluessel: ` ${glatt(`${ort} ${teil}`)}` }; }),
    strassen: unten.split('\n').map((z) => { const [name, l] = z.split('|'); return { name, schluessel: eng(name), lagen: l.split(',').map((i) => parseInt(i, 36)) }; }),
  };
}
/** Unser Kerngebiet steht bei gleichen Straßennamen oben. */
const naehe = (l: Lage) => (l.ort === 'Frankfurt am Main' ? 0 : ['Offenbach am Main', 'Hanau', 'Wiesbaden', 'Maintal'].includes(l.ort) ? 2 : /^63[0145]/.test(l.plz) ? 4 : /^6[0135]/.test(l.plz) ? 6 : 9);
/** Höchstens ein Tippfehler gegenüber dem Anfang des Namens. */
function fast(eingabe: string, name: string) {
  let i = 0; while (i < eingabe.length && eingabe[i] === name[i]) i++;
  if (i < 2) return false; const rest = eingabe.slice(i + 1);
  return name.startsWith(rest, i + 1) || name.startsWith(rest, i) || name.startsWith(eingabe.slice(i), i + 1) || (eingabe[i] === name[i + 1] && eingabe[i + 1] === name[i] && name.startsWith(eingabe.slice(i + 2), i + 2));
}
export function suche(v: Verzeichnis, eingabe: string, max = 6): Treffer[] {
  let text = eingabe; const plz = text.match(/(?:^|[\s,])(\d{5})(?=$|[\s,])/)?.[1] ?? ''; if (plz) text = text.replace(plz, ' ');
  // Die Hausnummer steht nach dem Straßennamen, "Straße des 17. Juni" bleibt heil.
  const nr = text.match(/\p{L}[.\s,]+(\d{1,4}(?:\s?[a-zA-Z](?![\p{L}.]))?(?:\s?[-/]\s?\d{1,4}[a-z]?)?)(?=\s*(?:,|$)|\s+\p{L})/u)?.[1] ?? ''; if (nr) text = text.replace(nr, ' ');
  const worte = glatt(text).split(' ').filter(Boolean), nummer = nr.replace(/\s/g, ''), gefunden: { t: Treffer; p: number }[] = [], gesehen = new Set<string>();
  const nimm = (strasse: string, l: Lage, p: number) => { const k = `${strasse}|${l.plz}|${l.ort}`; if (gesehen.has(k)) return; gesehen.add(k); gefunden.push({ t: { strasse, nr: strasse ? nummer : '', plz: l.plz, ort: l.ort, teil: l.teil }, p }); };
  const passt = (l: Lage, rest: string[]) => (!plz || l.plz === plz) && rest.every((w) => l.schluessel.includes(` ${w}`));
  if (worte.join('').length < 2 && !plz) return [];
  const lauf = (tippfehler: boolean) => {
    for (let k = worte.length; k > 0; k--) {
      const s = worte.slice(0, k).join(''), rest = worte.slice(k); if (s.length < 2) continue;
      for (const x of v.strassen) {
        if (!(tippfehler ? fast(s, x.schluessel) : x.schluessel.startsWith(s))) continue;
        for (const i of x.lagen) { const l = v.lagen[i]; if (passt(l, rest)) nimm(x.name, l, (x.schluessel === s ? 0 : 20 + x.schluessel.length - s.length) + (worte.length - k) + naehe(l)); }
      }
    }
  };
  if (worte.length) lauf(false); else for (const l of v.lagen) if (l.plz === plz) nimm('', { ...l, teil: '' }, 0);
  if (!nr) for (const l of v.lagen) if (worte.join('').length > 2 && passt(l, []) && glatt(l.ort).startsWith(worte.join(' '))) nimm('', { ...l, teil: '' }, (worte.join(' ') === glatt(l.ort).split(' ')[0] || worte.join(' ') === glatt(l.ort) ? 8 : 34) + naehe(l));
  if (!gefunden.length && worte.join('').length > 4) lauf(true);
  return gefunden.sort((a, b) => a.p - b.p || a.t.strasse.localeCompare(b.t.strasse, 'de') || a.t.plz.localeCompare(b.t.plz)).slice(0, max).map((g) => g.t);
}
