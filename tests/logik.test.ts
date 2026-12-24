import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefe } from '../src/lib/anfrage.ts';
import { nebenkosten } from '../src/lib/nebenkosten.ts';
const gut = { formular: 'Immobilienbewertung', name: 'Test Person', email: 'test@example.com', telefon: '069 123456', objektart: 'Haus', plz: '63450', ort: 'Hanau' };
test('gültige Bewertung enthält alle Angaben', () => { const r = pruefe(gut); assert.ok(r.ok); assert.match(r.text, /PLZ: 63450/); assert.equal(r.betreff, 'Immobilienbewertung: Test Person (Haus in Hanau)'); });
test('fehlende Pflichtfelder werden abgelehnt', () => { for (const k of ['formular', 'name', 'email', 'telefon', 'objektart', 'plz', 'ort']) assert.equal(pruefe({ ...gut, [k]: '' }).ok, false, k); });
test('Zeilenumbrüche gelangen nicht in den Betreff', () => { const r = pruefe({ ...gut, name: 'A\r\nBcc: x@example.com' }); assert.ok(r.ok); assert.doesNotMatch(r.betreff, /[\r\n]/); });
test('mehrere Empfänger im Mailfeld werden abgelehnt', () => assert.equal(pruefe({ ...gut, email: 'a@b.de,c@d.de' }).ok, false));
test('verstecktes Feld markiert Spam', () => { const r = pruefe({ ...gut, website: 'x' }); assert.ok(r.ok && r.spam); });
test('Kaufnebenkosten für Hessen', () => { const r = nebenkosten(400000, 2.98); assert.equal(r.steuer, 24000); assert.equal(r.summe, 43920); assert.equal(r.gesamt, 443920); assert.equal(nebenkosten(NaN, NaN).gesamt, 0); });
import { BILDNAME, lies } from '../src/lib/inserate.ts';
const eintrag = (id: string, titel: string, art: string) => `<li class="result__list--element"><figure><a href="/expose/79198971/${id}/1/1"><img src="//pictures.immobilienscout24.de/listings/4afd2df5-d167-4c45-bfcf-6cec31008d7f-2139941807.png/ORIG/resize/540x540%3E/format/jpg/quality/50" /></a></figure><div><h3><a href="/expose/79198971/${id}/1/1">${titel}</a></h3><div class="result__list__element__infos--location"><p>60486 Frankfurt am Main, Bockenheim</p></div> <p>${art}</p><ul><li><h4 class="result__list__element__infos__list--title">Kaufpreis</h4> <span class="x">&euro; 750.000</span></li><li><h4 class="result__list__element__infos__list--title">Wohnfl&auml;che</h4> <span class="x">185 m&sup2;</span></li></ul></div></li>`;
test('ImmoScout Liste wird gelesen, doppelte Objekte erscheinen einmal', () => {
  const r = lies(`<div id="is24--frame">${eintrag('1', 'Haus &amp; Garten', 'Haus zum Kauf')}${eintrag('2', 'Haus &amp; Garten', 'Anlageobjekte')}</div>`);
  assert.equal(r.length, 1); assert.deepEqual(r[0], { id: '1', titel: 'Haus & Garten', plz: '60486', ort: 'Frankfurt-Bockenheim', art: 'Haus zum Kauf', preis: '750.000 €', werte: [{ name: 'Wohnfläche', wert: '185 m²' }], bild: '4afd2df5-d167-4c45-bfcf-6cec31008d7f-2139941807.png', neu: false });
});
test('leere Liste ist erlaubt, fremdes Format nicht', () => { assert.deepEqual(lies('<div id="is24--frame"></div>'), []); assert.throws(() => lies('<html>Wartung</html>')); assert.throws(() => lies('<div id="is24--frame"><a href="/expose/1/2">x</a></div>')); });
test('Bildadresse lässt nur Inseratsfotos zu', () => { assert.ok(!BILDNAME.test('../../etc')); assert.ok(!BILDNAME.test('a.jpg')); });
