// Baut aus dist/client eine kommentierbare Vorschau mit allen Seiten in einem Dokument.
// Aufruf nach "npm run build": node scripts/vorschau.mjs <Zielordner>
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import path from 'node:path';
const von = path.resolve('dist/client'), nach = path.resolve(process.argv[2] ?? 'vorschau');
fs.rmSync(path.join(nach, 'd'), { recursive: true, force: true }); fs.mkdirSync(path.join(nach, 'd'), { recursive: true });
const seiten = { start: 'index', verkaufen: 'immobilie-verkaufen', kaufen: 'immobilie-kaufen', angebote: 'immobilienangebote', bewertung: 'immobilienbewertung', nebenkosten: 'kaufnebenkosten-rechner', referenzen: 'referenzen', kundenbewertungen: 'kundenbewertungen', 'ueber-uns': 'ueber-uns', kontakt: 'kontakt', ...Object.fromEntries(['frankfurt', 'hanau', 'offenbach', 'wiesbaden', 'main-kinzig-kreis', 'kreis-offenbach'].map((o) => ['makler-' + o, 'immobilienmakler/' + o])), impressum: 'impressum', datenschutz: 'datenschutz', danke: 'danke' };
const lies = (n) => fs.readFileSync(path.join(von, n + '.html'), 'utf8');
const ziel = Object.fromEntries(Object.entries(seiten).map(([k, v]) => ['/' + (v === 'index' ? '' : v), k]));
const kopie = (datei) => { const kurz = path.basename(datei).replace(/\.[^.]+(\.\w+)$/, '$1'); fs.copyFileSync(path.join(von, datei), path.join(nach, 'd', kurz)); return 'd/' + kurz; };
// Inseratsfotos liefert sonst der Server, hier liegen sie als Kopie daneben.
const foto = (n) => { const kurz = 'inserat-' + n.replace(/\W\w+$/, '.jpg'), z = path.join(nach, 'd', kurz); if (!fs.existsSync(z)) execFileSync('curl', ['-fsS', '-m', '20', '-o', z, `https://pictures.immobilienscout24.de/listings/${n}/ORIG/resize/1106x830%3E/format/jpg/quality/80`]); return 'd/' + kurz; };
const skripte = new Set();
// In der Vorschau kommt das Straßenverzeichnis als Skript.
fs.writeFileSync(path.join(nach, 'd/strassen.js'), 'window.strassen=' + JSON.stringify(fs.readFileSync(path.join(von, 'strassen.txt'), 'utf8')));
const um = (h) => h
  .replace(/<script type="module" src="[^"]*"><\/script>/g, '').replace(/<script type="module">[\s\S]*?<\/script>/g, '')
  .replace(/ (srcset|sizes)="[^"]*"/g, '').replace(/src="(\/_astro\/[^"]+)"/g, (_, d) => `src="${kopie(d)}"`)
  .replace(/src="\/api\/objektbild\/([\w.-]+)"/g, (_, n) => `src="${foto(n)}"`).replace(/href="(\/[^"#?]*)(?:\?art=(\w+))?"/g, (g, p, art) => (ziel[p] ? `href="#${ziel[p]}"${art ? ` data-art-start="${art}"` : ''}` : g));
let ansichten = '';
for (const [k, v] of Object.entries(seiten)) {
  const h = lies(v); let m = um(h.match(/<main[^>]*>([\s\S]*)<\/main>/)[1]);
  for (const [, s] of h.matchAll(/<script type="module" src="([^"]+)"/g)) { const c = fs.readFileSync(path.join(von, s), 'utf8'); if (!/page\./.test(s) && !/^import"\.\/senden/.test(c)) skripte.add(c); }
  for (const [, c] of h.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)) skripte.add(c);
  if (k === 'danke') m = m.replace('</h1>', '</h1><p class="fehler">Vorschau: Es wurde nichts verschickt.</p>');
  ansichten += `<div class="ansicht" data-seite="${k}"${k === 'start' ? '' : ' hidden'}>${m}</div>\n`;
}
const start = lies('index'), css = path.basename(start.match(/href="(\/_astro\/[^"]+\.css)"/)[1]);
fs.writeFileSync(path.join(nach, 'd/stil.css'), fs.readFileSync(path.join(von, '_astro', css), 'utf8').replace(/url\((\/_astro\/[^)]+)\)/g, (_, d) => (/-latin-(wght|opsz)/.test(d) ? `url(${path.basename(kopie(d))})` : 'url(data:,)')) + '\n.ansicht[hidden]{display:none}');
const kopf = um(start.match(/<header[\s\S]*?<\/header>/)[0]), fuss = um(start.match(/<footer class="fuss">[\s\S]*?<\/footer>/)[0]);
const weg = `const alle=[...document.querySelectorAll('.ansicht')];
const zeige=()=>{const h=decodeURIComponent(location.hash.slice(1));let a=alle.find(x=>x.dataset.seite===h),e;if(!a&&h&&(e=document.getElementById(h)))a=e.closest('.ansicht');if(!a){if(h==='inhalt')return;a=alle[0]}
alle.forEach(x=>x.hidden=x!==a);document.querySelectorAll('.nav a:not(.btn)').forEach(l=>l.hash==='#'+a.dataset.seite?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current'));
dispatchEvent(new Event('scroll'));if(e)e.scrollIntoView();else scrollTo({top:0,behavior:'instant'})};
addEventListener('hashchange',zeige);zeige();
document.addEventListener('click',e=>{const l=e.target.closest('[data-art-start]');if(!l)return;const f=document.querySelector('[data-seite=bewertung] form'),r=f.querySelector('[data-art="'+l.dataset.artStart+'"]');setTimeout(()=>{while(!f.querySelector('.zurueck').hidden)f.querySelector('.zurueck').click();r.click();f.querySelector('.weiter').click()},60)});
document.addEventListener('submit',e=>{if(e.defaultPrevented)return;e.preventDefault();location.hash='danke'});`;
for (const s of skripte) if (/^\s*import/.test(s) || /from"/.test(s)) throw new Error('Skript mit Import: ' + s.slice(0, 120));
fs.writeFileSync(path.join(nach, 'd/seite.js'), [...skripte].filter((s) => !/form\.anfrage/.test(s)).map((s) => `(() => {${s}\n})();`).join('\n') + `\n{${weg}}`);
fs.writeFileSync(path.join(nach, 'index.html'), `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Immowin Website Vorschau</title>
<meta name="claude:search" content="Klickbare Vorschau der neuen Immowin Website mit allen Unterseiten, Bewertungsformular und Kaufnebenkostenrechner. Zum Durchklicken und Kommentieren von Layout und Texten. Weißes Design mit dunkelblauen Akzenten und einem 3D Hausmodell, das sich beim Scrollen öffnet.">
<link rel="stylesheet" href="d/stil.css"><script>document.documentElement.classList.add('js')</script></head><body>
${kopf}<main id="inhalt">
${ansichten}</main>${fuss}
<script defer src="d/strassen.js"></script><script type="module" src="d/seite.js"></script></body></html>`);
