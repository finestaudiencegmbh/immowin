import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { liesVerzeichnis, suche } from '../src/lib/adresse.ts';
const v = liesVerzeichnis(fs.readFileSync('public/strassen.txt', 'utf8'));
const erste = (e: string) => { const t = suche(v, e)[0]; return t && [t.strasse, t.nr, t.plz, t.ort].join('|'); };
test('Adresse in üblichen Schreibweisen', () => {
  assert.equal(erste('Taunustor 1'), 'Taunustor|1|60310|Frankfurt am Main');
  for (const e of ['Berger Str. 12 60316', 'berger strasse 12, 60316 Frankfurt', 'Bergerstr 12 60316', 'Berger Straße 12 Nordend']) assert.equal(erste(e), 'Berger Straße|12|60316|Frankfurt am Main', e);
  assert.equal(erste('Nürnberger Str 5a Hanau'), 'Nürnberger Straße|5a|63450|Hanau'); assert.equal(erste('Nuernberger Straße 5 a, Hanau'), 'Nürnberger Straße|5a|63450|Hanau');
});
test('schon wenige Buchstaben und nur Ort oder PLZ reichen', () => { assert.ok(suche(v, 'kaiserst').every((t) => t.strasse.startsWith('Kaiserst'))); assert.equal(erste('63450'), '||63450|Hanau'); assert.ok(suche(v, 'Maintal').some((t) => t.ort === 'Maintal' && !t.strasse)); });
test('ein Tippfehler wird verziehen', () => { for (const e of ['Taunusotr 1', 'Taunstor 1', 'Taunuustor 1']) assert.match(erste(e) ?? '', /^Taunustor\|1/, e); });
test('Unbekanntes liefert nichts', () => { assert.deepEqual(suche(v, 'xqzwk 5'), []); assert.deepEqual(suche(v, ''), []); assert.deepEqual(suche(v, 'a'), []); });
