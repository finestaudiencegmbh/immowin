import type { ImageMetadata } from 'astro';
import { bild, type Region } from './objekte';
import skyline from '../assets/skyline-frankfurt.jpg'; import abend from '../assets/villa-abend.jpg'; import garten from '../assets/villa-garten.jpg'; import architektenhaus from '../assets/architektenhaus.jpg';
/** Titelbild einer Region. Nur eigene Objekte tragen eine Bildunterschrift, alles andere sind Stimmungsbilder. */
interface Titelbild { src: ImageMetadata; alt: string; text?: string }
export interface RegionSeite {
  slug: Region; name: string; in: string; titel: string; beschreibung: string; bild: Titelbild; intro: string;
  abschnitte: { icon: string; h: string; t: string }[]; fragen: { f: string; a: string }[]; orte: string[];
}
export const regionen: RegionSeite[] = [
  {
    slug: 'frankfurt', name: 'Frankfurt am Main', in: 'in Frankfurt',
    titel: 'Immobilienmakler Frankfurt am Main | Immowin Immobilien',
    beschreibung: 'Wohnung oder Haus in Frankfurt verkaufen: Immowin Immobilien im Taunusturm bewertet kostenlos und begleitet Sie vom ersten Gespräch bis nach dem Notartermin.',
    bild: { src: skyline, alt: 'Skyline von Frankfurt am Main' },
    intro: 'Unser Büro liegt im Taunusturm, mitten in der Stadt. Von hier aus verkaufen wir Wohnungen und Häuser in ganz Frankfurt, zum Beispiel in Sachsenhausen und am Dornbusch.',
    abschnitte: [
      { icon: 'ort', h: 'Der Stadtteil entscheidet über den Preis', t: 'In Frankfurt liegen zwischen zwei Straßen manchmal Welten. Lärm, Schnitt, Etage, Balkon und die Anbindung an U-Bahn und S-Bahn wirken direkt auf den Preis. Ein Durchschnittswert für die ganze Stadt hilft Ihnen deshalb wenig. Wir sehen uns Ihre Immobilie vor Ort an und vergleichen sie mit dem, was in der direkten Umgebung verkauft wird.' },
      { icon: 'akte', h: 'Eigentumswohnungen brauchen vollständige Unterlagen', t: 'Käufer und Banken wollen die Teilungserklärung, die Protokolle der letzten Eigentümerversammlungen, den Wirtschaftsplan und den Stand der Rücklage sehen. Fehlt etwas, verzögert sich die Finanzierung. Wir besorgen die Unterlagen bei der Hausverwaltung und prüfen sie, bevor die Wohnung online geht.' },
      { icon: 'schluessel', h: 'Vermietete Wohnung verkaufen', t: 'Eine vermietete Wohnung spricht vor allem Kapitalanleger an. Hier zählen Miete, Mietvertrag und Zustand des Hauses mehr als die Einrichtung. Wir bereiten die Zahlen so auf, dass ein Anleger schnell entscheiden kann, und stimmen Besichtigungen mit den Mietern ab.' },
    ],
    fragen: [
      { f: 'Verkaufen Sie in allen Frankfurter Stadtteilen?', a: 'Ja. Wir vermitteln Wohnungen, Häuser und Mehrfamilienhäuser im gesamten Stadtgebiet und im Umland.' },
      { f: 'Was gilt in Gebieten mit Erhaltungssatzung?', a: 'Für einige Frankfurter Quartiere gibt es Erhaltungssatzungen. Dort können Umbauten oder die Aufteilung in Eigentumswohnungen eine Genehmigung brauchen. Ob Ihre Adresse betroffen ist, klären wir bei der Stadt, bevor wir mit dem Verkauf starten.' },
    ],
    orte: ['Sachsenhausen', 'Dornbusch', 'Bornheim', 'Nordend', 'Bockenheim', 'Westend', 'Höchst', 'Bergen-Enkheim'],
  },
  {
    slug: 'hanau', name: 'Hanau', in: 'in Hanau',
    titel: 'Immobilienmakler Hanau | Haus und Wohnung verkaufen',
    beschreibung: 'Immobilienmakler für Hanau und Steinheim: Villen, Einfamilienhäuser und Wohnungen verkaufen. Kostenlose Bewertung durch Elias Schmitt von Immowin Immobilien.',
    bild: { src: bild('stadtvilla-hanau-steinheim'), alt: 'Stadtvilla in Hanau-Steinheim', text: 'Stadtvilla in Hanau-Steinheim' },
    intro: 'Hanau ist neben Frankfurt der Schwerpunkt unserer Arbeit. Wir haben hier von der Neubauwohnung bis zur Stilvilla sehr unterschiedliche Immobilien vermittelt.',
    abschnitte: [
      { icon: 'haus', h: 'Villa oder Neubau: Jede Immobilie braucht ihre eigenen Käufer', t: 'Eine Stadtvilla in Steinheim spricht andere Menschen an als eine moderne Etagenwohnung in der Innenstadt. Wir legen zuerst fest, wer Ihre Immobilie kaufen soll. Danach richten sich Bilder, Text, Preis und die Kanäle, auf denen wir werben.' },
      { icon: 'menschen', h: 'Hanau zieht Käufer aus Frankfurt an', t: 'Viele Familien und Paare suchen mehr Platz und wollen trotzdem schnell in Frankfurt sein. Genau diese Suchenden sprechen wir gezielt an. Unser Büro in der Frankfurter Innenstadt hilft dabei.' },
      { icon: 'analyse', h: 'Häuser aus den Nachkriegsjahrzehnten richtig bewerten', t: 'Bei älteren Häusern fragen Käufer zuerst nach Heizung, Dach, Fenstern und Dämmung. Wer die Antworten parat hat, verhandelt besser. Wir gehen das Haus mit Ihnen durch und ordnen ein, welche Arbeiten sich vor dem Verkauf lohnen und welche Sie sich sparen können.' },
    ],
    fragen: [
      { f: 'Sind Sie auch in den Hanauer Stadtteilen tätig?', a: 'Ja, zum Beispiel in Steinheim, Großauheim, Klein-Auheim, Mittelbuchen, Kesselstadt und Wolfgang.' },
      { f: 'Muss ich mein Haus vor dem Verkauf renovieren?', a: 'Meistens nicht. Kleine Reparaturen und ein aufgeräumter Garten bringen oft mehr als ein neues Bad, das der Käufer dann doch anders haben möchte. Wir sagen Ihnen vor Ort, was sinnvoll ist.' },
    ],
    orte: ['Steinheim', 'Kesselstadt', 'Großauheim', 'Klein-Auheim', 'Mittelbuchen', 'Wolfgang', 'Lamboy', 'Innenstadt'],
  },
  {
    slug: 'offenbach', name: 'Offenbach am Main', in: 'in Offenbach',
    titel: 'Immobilienmakler Offenbach am Main | Immowin Immobilien',
    beschreibung: 'Altbauwohnung, Haus oder Mehrfamilienhaus in Offenbach am Main verkaufen. Kostenlose Immobilienbewertung und persönliche Begleitung bis zur Übergabe.',
    bild: { src: bild('altbauwohnung-offenbach'), alt: 'Altbau in Offenbach am Main', text: 'Altbauwohnung in Offenbach am Main' },
    intro: 'Offenbach hat schöne Altbauten, gewachsene Viertel und eine direkte Verbindung nach Frankfurt. Wir zeigen Käufern, was Ihre Immobilie ausmacht, und verkaufen sie zu einem Preis, der dazu passt.',
    abschnitte: [
      { icon: 'wohnung', h: 'Altbau verkaufen heißt Fragen beantworten', t: 'Hohe Decken und Stuck begeistern bei der Besichtigung. Danach kommen die Fragen zu Leitungen, Feuchtigkeit, Heizung und Rücklage. Wir klären diese Punkte vorher und nehmen sie offen ins Exposé auf. Das schafft Vertrauen und beugt späteren Preisverhandlungen vor.' },
      { icon: 'menschen', h: 'Eigennutzer und Anleger gleichzeitig ansprechen', t: 'In Offenbach suchen Menschen eine Wohnung zum Selbstbezug, andere suchen eine Geldanlage. Je nach Zustand und Mietverhältnis passt die eine oder die andere Gruppe besser. Wir richten die Vermarktung danach aus.' },
      { icon: 'kamera', h: 'Bilder, die den ersten Klick gewinnen', t: 'Auf den Portalen entscheidet das erste Foto. Wir lassen Ihre Immobilie professionell fotografieren und schreiben ein Exposé, das die wichtigen Fragen gleich beantwortet.' },
    ],
    fragen: [
      { f: 'Kann ich eine vermietete Wohnung in Offenbach verkaufen?', a: 'Ja. Das Mietverhältnis geht dabei auf den Käufer über. Wir bereiten Mietvertrag und Abrechnungen auf und sprechen gezielt Kapitalanleger an.' },
      { f: 'Ist der Energieausweis Pflicht?', a: 'In der Regel ja. Er muss spätestens bei der Besichtigung vorliegen. Für einige Gebäude, etwa bestimmte Baudenkmäler, gelten Ausnahmen. Wir prüfen das und kümmern uns um die Beschaffung.' },
    ],
    orte: ['Innenstadt', 'Westend', 'Nordend', 'Bürgel', 'Rumpenheim', 'Bieber', 'Lauterborn', 'Tempelsee'],
  },
  {
    slug: 'wiesbaden', name: 'Wiesbaden', in: 'in Wiesbaden',
    titel: 'Immobilienmakler Wiesbaden | Immowin Immobilien',
    beschreibung: 'Altbauwohnung, Villa oder Mehrfamilienhaus in Wiesbaden verkaufen. Kostenlose Immobilienbewertung und Begleitung bis zur Übergabe durch Immowin Immobilien.',
    bild: { src: abend, alt: 'Moderne Villa am Abend' },
    intro: 'Wiesbaden steht für prächtige Altbauten, ruhige Villenlagen und die Nähe zum Rhein. Wir verkaufen Ihre Immobilie hier mit derselben Sorgfalt wie in Frankfurt.',
    abschnitte: [
      { icon: 'haus', h: 'Historische Häuser richtig einordnen', t: 'Viele Wiesbadener Häuser stammen aus der Zeit um 1900. Stuck, hohe Räume und alte Fassaden begeistern Käufer. Steht das Haus unter Denkmalschutz, wollen sie wissen, was sie verändern dürfen und welche Steuervorteile möglich sind. Wir klären den Schutzstatus, bevor wir mit dem Verkauf starten.' },
      { icon: 'ort', h: 'Von der Innenstadt bis in die Vororte', t: 'Eine Wohnung im Rheingauviertel hat andere Käufer als ein Haus in Sonnenberg oder Bierstadt. Wir schauen uns Lage, Straße und Zustand vor Ort an und leiten daraus Preis und Zielgruppe ab.' },
      { icon: 'geprueft', h: 'Käufer aus dem ganzen Rhein-Main-Gebiet', t: 'Wer in Frankfurt oder Mainz arbeitet, sucht oft auch in Wiesbaden. Von unserem Büro in Frankfurt aus sprechen wir diese Menschen gezielt an und prüfen ihre Finanzierung vor der Besichtigung.' },
    ],
    fragen: [
      { f: 'Kommen Sie für die Bewertung nach Wiesbaden?', a: 'Ja. Wir sehen uns Ihre Immobilie vor Ort an. Die Bewertung ist kostenlos und unverbindlich.' },
      { f: 'Kann ich ein denkmalgeschütztes Haus verkaufen?', a: 'Ja. Käufer müssen aber wissen, dass bauliche Änderungen genehmigt werden müssen. Wir besorgen die nötigen Unterlagen und weisen im Exposé darauf hin.' },
    ],
    orte: ['Innenstadt', 'Rheingauviertel', 'Westend', 'Sonnenberg', 'Biebrich', 'Bierstadt', 'Dotzheim', 'Mainz-Kastel'],
  },
  {
    slug: 'main-kinzig-kreis', name: 'Main-Kinzig-Kreis', in: 'im Main-Kinzig-Kreis',
    titel: 'Immobilienmakler Main-Kinzig-Kreis | Immowin Immobilien',
    beschreibung: 'Haus verkaufen in Maintal, Bruchköbel, Langenselbold und Umgebung. Immowin Immobilien bewertet kostenlos und verkauft Ihre Immobilie im Main-Kinzig-Kreis.',
    bild: { src: garten, alt: 'Modernes Haus mit Garten am Abend' },
    intro: 'Von Maintal bis Langenselbold vermitteln wir Reihenhäuser, Einfamilienhäuser und Mehrfamilienhäuser. Kurze Wege und feste Ansprechpartner gehören dazu.',
    abschnitte: [
      { icon: 'mehrfamilienhaus', h: 'Mehrfamilienhaus verkaufen', t: 'Beim Mehrfamilienhaus rechnet der Käufer. Er schaut auf Mieteinnahmen, Instandhaltung und Entwicklungsmöglichkeiten. Wir erstellen eine klare Übersicht aller Einheiten und prüfen, ob der Verkauf im Ganzen oder eine andere Lösung für Sie besser passt.' },
      { icon: 'sprechen', h: 'Diskret verkaufen, wenn die Nachbarn sich kennen', t: 'In kleineren Orten spricht sich ein Verkauf schnell herum. Auf Wunsch gehen wir zuerst auf vorgemerkte Suchkunden zu, bevor Ihre Immobilie öffentlich erscheint.' },
      { icon: 'menschen', h: 'Geerbtes Haus verkaufen', t: 'Nach einem Erbfall müssen oft mehrere Menschen gemeinsam entscheiden. Wir erklären allen Beteiligten den Wert, die nötigen Unterlagen und den Ablauf. Bei Steuer- und Rechtsfragen arbeiten Sie parallel mit Ihrem Steuerberater oder Notar.' },
    ],
    fragen: [
      { f: 'Welche Unterlagen brauche ich für den Hausverkauf?', a: 'Vor allem Grundbuchauszug, Flurkarte, Bauunterlagen, Wohnflächenberechnung und Energieausweis. Was fehlt, beschaffen wir für Sie.' },
      { f: 'Kommen Sie für die Bewertung zu uns?', a: 'Ja. Nach dem ersten Gespräch vereinbaren wir einen Termin bei Ihnen vor Ort. Die Bewertung ist für Verkäufer kostenlos und unverbindlich.' },
    ],
    orte: ['Maintal', 'Bruchköbel', 'Langenselbold', 'Erlensee', 'Nidderau', 'Rodenbach', 'Gelnhausen', 'Großkrotzenburg'],
  },
  {
    slug: 'kreis-offenbach', name: 'Kreis Offenbach', in: 'im Kreis Offenbach',
    titel: 'Immobilienmakler Kreis Offenbach | Dreieich, Neu-Isenburg, Rodgau',
    beschreibung: 'Haus oder Wohnung verkaufen in Dreieich, Neu-Isenburg, Rodgau und Umgebung. Kostenlose Immobilienbewertung durch Immowin Immobilien.',
    bild: { src: architektenhaus, alt: 'Modernes Einfamilienhaus mit Vorgarten' },
    intro: 'Dreieich, Neu-Isenburg und Rodgau sind bei Familien und Berufspendlern gefragt. Wir haben in allen drei Städten Immobilien vermittelt und kennen die Fragen der Käufer.',
    abschnitte: [
      { icon: 'analyse', h: 'Reihenhäuser sind besonders vergleichbar', t: 'Stehen in einer Straße mehrere ähnliche Häuser, vergleicht der Käufer jedes Detail. Ausbau, Garten, Garage und Energieverbrauch machen dann den Unterschied. Wir arbeiten heraus, was Ihr Haus mitbringt, und begründen den Preis mit nachvollziehbaren Zahlen.' },
      { icon: 'uhr', h: 'Verkauf und Umzug aufeinander abstimmen', t: 'Viele Eigentümer verkaufen, weil sie sich vergrößern oder verkleinern möchten. Dann muss der Zeitplan stimmen. Wir planen Übergabe und Zahlung so, dass Sie nicht unter Druck geraten, und unterstützen Sie auf Wunsch bei der Suche nach der nächsten Immobilie.' },
      { icon: 'geprueft', h: 'Nur Besichtigungen mit geprüften Interessenten', t: 'Sie möchten nicht jedes Wochenende Fremde durch Ihr Haus führen. Wir sprechen vorher mit den Interessenten und prüfen ihre Finanzierung. So kommen weniger Menschen, dafür die richtigen.' },
    ],
    fragen: [
      { f: 'Wie lange dauert der Verkauf eines Reihenhauses?', a: 'In der Regel finden wir innerhalb von 4 bis 6 Wochen einen Käufer. Danach folgen Notartermin, Kaufpreiszahlung und Übergabe.' },
      { f: 'Kann ich im Haus wohnen bleiben, bis das neue Zuhause fertig ist?', a: 'Oft ja. Der Übergabetermin ist verhandelbar und wird im Kaufvertrag festgehalten. Wir sprechen das früh mit den Interessenten an.' },
    ],
    orte: ['Dreieich', 'Neu-Isenburg', 'Rodgau', 'Dietzenbach', 'Langen', 'Rödermark', 'Mühlheim am Main', 'Heusenstamm'],
  },
];
