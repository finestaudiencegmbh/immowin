/**
 * Originalbewertungen aus dem Google Unternehmensprofil, Stand Oktober 2026.
 * Texte immer wörtlich übernehmen, Tippfehler inklusive. Gekürzte Stellen mit […] kennzeichnen.
 */
export interface Bewertung { name: string; text: string; sterne: 1 | 2 | 3 | 4 | 5; datum?: string }
export const gesamt = '5,0 von 5 Sternen bei über 80 Google Bewertungen';
export const bewertungen: Bewertung[] = [
  { name: 'Karla Schäfer', sterne: 5, text: 'Wir haben uns von Anfang an sehr wohl gefühlt. Herr Schmitt hat immer super schnell geantwortet und alle unsere Fragen geklärt. Er ist leidenschaftlich bei seiner Arbeit dabei und wirkt dabei keineswegs aufgesetzt. Wir können ihn herzlich weiterempfehlen.' },
  { name: 'Sandra Schmitz', sterne: 5, text: 'Herr Schmitt hat uns beim Verkauf unserer Eigentumswohnung hervorragend begleitet. Die gesamte Abwicklung verlief professionell, zuverlässig und unkompliziert. Dank seiner kompetenten Beratung, seiner guten Erreichbarkeit und seines Engagements fühlten wir uns bestens betreut. Wir können Herrn Schmitt weiterempfehlen und bedanken uns für die angenehme Zusammenarbeit. […]' },
  { name: 'Niklas Menger', sterne: 5, text: 'Ich habe mit Elias Schmitt von Immowin Immobilien sehr gute Erfahrungen gemacht. Der Kontakt war von Anfang an freundlich, zuverlässig und unkompliziert. […] Absprachen wurden immer eingehalten, Rückmeldungen kamen schnell und der gesamte Ablauf war professionell organisiert. […]' },
  { name: 'Assia', sterne: 5, text: '[…] Der gesamte Prozess verlief reibungslos und stressfrei, da er sich um alle wichtigen Details gekümmert hat. Dank seines Engagements und seiner Expertise konnte ich mein Anliegen schneller als erwartet erfolgreich abschließen. […]' },
  { name: 'Larissa Rosen', sterne: 5, text: '[…] Der gesamte Ablauf war perfekt organisiert und wir mussten uns um so gut wie nichts kümmern. Genau so stellt man sich eine professionelle Immobilienvermittlung vor. Für uns war es ein echtes Rundum-sorglos-Paket. […]' },
];
