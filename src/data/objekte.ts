import type { ImageMetadata } from 'astro';
const bilder = import.meta.glob<{ default: ImageMetadata }>('../assets/objekte/*.jpg', { eager: true });
export const bild = (datei: string) => bilder[`../assets/objekte/${datei}.jpg`].default;

export type Region = 'frankfurt' | 'hanau' | 'offenbach' | 'wiesbaden' | 'main-kinzig-kreis' | 'kreis-offenbach' | 'weitere';
export interface Objekt { art: string; ort: string; gruppe: 'Wohnung' | 'Haus' | 'Mehrfamilienhaus' | 'Gewerbe'; region: Region; datei: string }
export const objekte: Objekt[] = [
  { art: 'Stilvilla', ort: 'Hanau', gruppe: 'Haus', region: 'hanau', datei: 'stilvilla-hanau' },
  { art: 'Altbauwohnung', ort: 'Offenbach am Main', gruppe: 'Wohnung', region: 'offenbach', datei: 'altbauwohnung-offenbach' },
  { art: 'Stadtvilla', ort: 'Hanau-Steinheim', gruppe: 'Haus', region: 'hanau', datei: 'stadtvilla-hanau-steinheim' },
  { art: 'Neubauwohnung', ort: 'Hanau', gruppe: 'Wohnung', region: 'hanau', datei: 'neubauwohnung-hanau' },
  { art: 'Mehrfamilienhaus', ort: 'Langenselbold', gruppe: 'Mehrfamilienhaus', region: 'main-kinzig-kreis', datei: 'mehrfamilienhaus-langenselbold' },
  { art: 'Reihenmittelhaus', ort: 'Dreieich', gruppe: 'Haus', region: 'kreis-offenbach', datei: 'reihenmittelhaus-dreieich' },
  { art: 'Mehrfamilienhaus', ort: 'Maintal-Dörnigheim', gruppe: 'Mehrfamilienhaus', region: 'main-kinzig-kreis', datei: 'mehrfamilienhaus-maintal-doernigheim' },
  { art: 'Reihenmittelhaus', ort: 'Bruchköbel', gruppe: 'Haus', region: 'main-kinzig-kreis', datei: 'reihenmittelhaus-bruchkoebel' },
  { art: 'Wohnung', ort: 'Frankfurt-Dornbusch', gruppe: 'Wohnung', region: 'frankfurt', datei: 'wohnung-frankfurt-dornbusch' },
  { art: 'Reihenmittelhaus', ort: 'Rodgau', gruppe: 'Haus', region: 'kreis-offenbach', datei: 'reihenmittelhaus-rodgau' },
  { art: 'Wohnung', ort: 'Neu-Isenburg', gruppe: 'Wohnung', region: 'kreis-offenbach', datei: 'wohnung-neu-isenburg' },
  { art: 'Wohnung', ort: 'Frankfurt-Sachsenhausen', gruppe: 'Wohnung', region: 'frankfurt', datei: 'wohnung-frankfurt-sachsenhausen' },
  { art: 'Gewerbegebäude', ort: 'Groß-Umstadt', gruppe: 'Gewerbe', region: 'weitere', datei: 'gewerbegebaeude-gross-umstadt' },
];
