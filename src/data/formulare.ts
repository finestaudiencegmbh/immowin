import { bild } from './objekte';
import wohnraum from '../assets/wohnraum.jpg';
import turm from '../assets/taunusturm.jpg';
import skyline from '../assets/skyline-frankfurt.jpg';
export const arten = [{ wert: 'Wohnung', art: 'wohnung', icon: 'wohnung' }, { wert: 'Haus', art: 'haus', icon: 'haus' }, { wert: 'Mehrfamilienhaus', art: 'mehrfamilienhaus', icon: 'mehrfamilienhaus' }, { wert: 'Grundstück', art: 'grundstueck', icon: 'grundstueck' }, { wert: 'Gewerbe', art: 'gewerbe', icon: 'gewerbe' }];
/** Das Foto neben dem Formular wechselt mit der gewählten Objektart. */
export const artBilder = { wohnung: wohnraum, haus: bild('stilvilla-hanau'), mehrfamilienhaus: bild('neubauwohnung-hanau'), grundstueck: skyline, gewerbe: turm };
const je = (fuer: string, liste: [string, string][]) => liste.map(([wert, icon]) => ({ wert, icon, fuer }));
/** Genauer Typ je Objektart */
export const typen = [
  ...je('wohnung', [['Etagenwohnung', 'etage'], ['Erdgeschosswohnung', 'erdgeschoss'], ['Dachgeschoss', 'dachgeschoss'], ['Maisonette', 'maisonette'], ['Penthouse', 'penthouse'], ['Apartment', 'apartment']]),
  ...je('haus', [['Einfamilienhaus', 'haus'], ['Doppelhaushälfte', 'doppelhaus'], ['Reihenhaus', 'reihenhaus'], ['Zweifamilienhaus', 'zweifamilienhaus'], ['Bungalow', 'bungalow'], ['Villa', 'villa']]),
  ...je('mehrfamilienhaus', [['Nur Wohnungen', 'mehrfamilienhaus'], ['Wohnen und Gewerbe', 'geschaeftshaus']]),
  ...je('grundstueck', [['Bauland zum Wohnen', 'grundstueck'], ['Gewerbegrundstück', 'gewerbe'], ['Acker, Wiese oder Wald', 'baum']]),
  ...je('gewerbe', [['Büro oder Praxis', 'koffer'], ['Laden oder Gastronomie', 'laden'], ['Halle oder Lager', 'halle'], ['Etwas anderes', 'mehr']]),
];
/** Merkmale zum Ankreuzen, manche gelten für mehrere Objektarten */
export const merkmale = [
  ...je('wohnung mehrfamilienhaus', [['Balkon', 'balkon']]), ...je('wohnung haus', [['Terrasse', 'schirm'], ['Garten', 'baum']]), ...je('haus', [['Garage', 'halle']]), ...je('wohnung haus mehrfamilienhaus gewerbe', [['Stellplatz', 'auto']]),
  ...je('wohnung mehrfamilienhaus gewerbe', [['Aufzug', 'aufzug']]), ...je('wohnung haus mehrfamilienhaus', [['Keller', 'keller']]), ...je('haus', [['Kamin', 'kamin']]), ...je('haus mehrfamilienhaus gewerbe', [['Solaranlage', 'solar']]),
  ...je('mehrfamilienhaus', [['Ausbaufähiges Dach', 'dachgeschoss']]), ...je('gewerbe', [['Lagerfläche', 'kiste'], ['Klimaanlage', 'klima'], ['Glasfaser', 'wlan']]),
  ...je('grundstueck', [['Erschlossen', 'stecker'], ['Bebauungsplan', 'plan'], ['Baugenehmigung', 'akte'], ['Altes Gebäude steht noch', 'haus']]),
];
