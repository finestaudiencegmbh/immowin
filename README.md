# Immowin Immobilien

Website mit Astro und einem kleinen Node Server für die Formulare.

| Befehl | Zweck |
| --- | --- |
| `npm install` | Abhängigkeiten installieren |
| `npm run dev` | Lokal entwickeln |
| `npm test` | Formularprüfung und Rechner testen |
| `npm run build && npm start` | Produktionsversion starten |

## Inhalte ändern

* Kontaktdaten: `src/data/firma.ts`
* Referenzen: `src/data/objekte.ts`, Bilder in `src/assets/objekte`
* Regionen: `src/data/regionen.ts`
* Google Bewertungen: `src/data/bewertungen.ts`. Der Abschnitt erscheint, sobald Einträge vorhanden sind.

## Umgebungsvariablen

`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` für den Mailversand, `LEAD_AN` für den Empfänger, optional `LEAD_VON` für den Absender.
Ohne SMTP Zugang zeigt das Formular eine Fehlermeldung mit Telefonnummer.

`SITE_LIVE=true` gibt die Seite für Google frei. Bis dahin steht jede Seite auf `noindex`. Nach der Änderung neu bauen.

## Livegang

1. SMTP Zugang in Render eintragen und eine Testanfrage senden.
2. Impressum und Datenschutz rechtlich prüfen lassen.
3. Domain verbinden, `SITE_LIVE` auf `true` setzen, neu bauen.
4. `sitemap-index.xml` in der Google Search Console einreichen.

## Vorschau zum Kommentieren

`npm run build && node scripts/vorschau.mjs vorschau` baut alle Seiten in ein Dokument, das sich als Claude Artifact veröffentlichen lässt.

## 3D Modell

Das Haus auf der Startseite entsteht komplett im Code: `src/lib/haus.ts` (Modell) und `src/lib/buehne.ts` (Kamerafahrt, Licht, Beschriftung). Ohne WebGL oder JavaScript erscheint stattdessen `src/assets/modell.png`.
