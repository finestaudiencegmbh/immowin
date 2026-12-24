import { bild } from './objekte';
import wohnraum from '../assets/wohnraum.jpg';
import turm from '../assets/taunusturm.jpg';
import skyline from '../assets/skyline-frankfurt.jpg';
export const arten = [{ wert: 'Wohnung', art: 'wohnung', icon: 'wohnung' }, { wert: 'Haus', art: 'haus', icon: 'haus' }, { wert: 'Mehrfamilienhaus', art: 'mehrfamilienhaus', icon: 'mehrfamilienhaus' }, { wert: 'Grundstück', art: 'grundstueck', icon: 'grundstueck' }, { wert: 'Gewerbe', art: 'gewerbe', icon: 'gewerbe' }];
/** Das Foto neben dem Formular wechselt mit der gewählten Objektart. */
export const artBilder = { wohnung: wohnraum, haus: bild('stilvilla-hanau'), mehrfamilienhaus: bild('neubauwohnung-hanau'), grundstueck: skyline, gewerbe: turm };
