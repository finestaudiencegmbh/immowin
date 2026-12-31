export const felder: [string, string][] = [['objektart', 'Objektart'], ['typ', 'Typ'], ['flaeche', 'Fläche in m²'], ['zimmer', 'Zimmer'], ['baeder', 'Badezimmer'], ['einheiten', 'Einheiten'], ['grundstueck', 'Grundstück in m²'], ['baujahr', 'Baujahr'], ['nutzung', 'Nutzung'], ['zustand', 'Zustand'], ['qualitaet', 'Qualität der Ausstattung'], ['ausstattung', 'Vorhanden'], ['energieklasse', 'Energieklasse'], ['strasse', 'Straße'], ['hausnummer', 'Hausnummer'], ['plz', 'PLZ'], ['ort', 'Ort'], ['zeitpunkt', 'Verkauf geplant'], ['anliegen', 'Anliegen'], ['kontaktweg', 'Kontaktweg'], ['gesucht', 'Gesucht'], ['budget', 'Budget in Euro'], ['finanzierung', 'Finanzierung']];
const arten = ['Immobilienbewertung', 'Suchprofil', 'Kontakt'];
const zeile = (v: unknown, max = 200) => (typeof v === 'string' ? v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, max) : '');

/** Mehrfachauswahl kommt als ein Text an. */
export const sammle = (f: FormData): Record<string, unknown> => Object.fromEntries([...new Set(f.keys())].map((k) => [k, f.getAll(k).join(', ')]));

export type Ergebnis = { ok: true; spam: boolean; email: string; betreff: string; text: string } | { ok: false; fehler: string };
/** Prüft eine Formularanfrage und baut daraus die E-Mail. */
export function pruefe(d: Record<string, unknown>): Ergebnis {
  const formular = zeile(d.formular), vorname = zeile(d.vorname, 60), nachname = zeile(d.nachname, 60), name = `${vorname} ${nachname}`, email = zeile(d.email, 150), telefon = zeile(d.telefon, 40);
  if (!arten.includes(formular)) return { ok: false, fehler: 'Das Formular ist unvollständig. Bitte laden Sie die Seite neu.' };
  if (!vorname || !nachname) return { ok: false, fehler: 'Bitte geben Sie Ihren Vor- und Nachnamen an.' };
  if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) return { ok: false, fehler: 'Bitte geben Sie eine gültige E-Mail-Adresse an.' };
  if (telefon.replace(/\D/g, '').length < 6) return { ok: false, fehler: 'Bitte geben Sie eine Telefonnummer an.' };
  if (formular === 'Immobilienbewertung' && (!zeile(d.objektart) || !/^\d{5}$/.test(zeile(d.plz)) || !zeile(d.ort))) return { ok: false, fehler: 'Bitte geben Sie Objektart, Postleitzahl und Ort an.' };
  const zeilen = felder.map(([k, t]) => [t, zeile(d[k])]).filter(([, v]) => v).map(([t, v]) => `${t}: ${v}`);
  const nachricht = typeof d.nachricht === 'string' ? d.nachricht.trim().slice(0, 3000) : '';
  const lage = [zeile(d.objektart) || zeile(d.gesucht), zeile(d.ort)].filter(Boolean).join(' in ');
  return { ok: true, spam: !!zeile(d.website), email, betreff: `${formular}: ${name}${lage ? ` (${lage})` : ''}`, text: [`Neue Anfrage über die Website: ${formular}`, `Name: ${name}\nE-Mail: ${email}\nTelefon: ${telefon}`, zeilen.join('\n'), nachricht && `Nachricht:\n${nachricht}`].filter(Boolean).join('\n\n') };
}
