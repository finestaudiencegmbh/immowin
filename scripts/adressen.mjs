// Baut public/strassen.txt für die Adresssuche aus den Straßendaten von OpenPLZ (Quelle OpenStreetMap, Lizenz ODbL).
// Auffrischen: https://github.com/openpotato/openplzapi.data klonen, dann: node scripts/adressen.mjs <Ordner>/src/de/osm/streets.updated.csv
import fs from 'node:fs';
// Frankfurt, Offenbach, Wiesbaden, Darmstadt, Kreise im Rhein-Main-Gebiet, Mainz, Aschaffenburg
const kreise = new Set(['06411', '06412', '06413', '06414', '06432', '06433', '06434', '06435', '06436', '06438', '06439', '06440', '07315', '09661', '09671']);
const spalten = (z) => [...z.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"'));
const lage = new Map(), strassen = new Map();
for (const z of fs.readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).slice(1)) {
  if (!z) continue; const [roh, plz, ort, schluessel, bezirk, viertel] = spalten(z);
  if (!kreise.has(schluessel?.slice(0, 5)) || !/^[\p{L}\d]/u.test(roh) || !/\p{L}{2}/u.test(roh) || /["|\t]/.test(roh)) continue;
  const name = roh.replace(/(^|[\s-])Str\.(?=$|[\s-])/g, '$1Straße').replace(/str\.(?=$|[\s-])/g, 'straße').trim();
  const teil = viertel || (/^Innenstadt \d|\//.test(bezirk) ? '' : bezirk), stelle = `${plz}|${ort}|${teil === ort ? '' : teil}`;
  if (!lage.has(stelle)) lage.set(stelle, lage.size);
  if (!strassen.has(name)) strassen.set(name, new Set()); strassen.get(name).add(lage.get(stelle));
}
const zeilen = [...strassen].sort(([a], [b]) => a.localeCompare(b, 'de')).map(([n, s]) => `${n}|${[...s].map((i) => i.toString(36)).join(',')}`);
fs.writeFileSync('public/strassen.txt', [...lage.keys()].join('\n') + '\n\n' + zeilen.join('\n'));
console.log(lage.size, 'Orte und Ortsteile,', zeilen.length, 'Straßennamen');
