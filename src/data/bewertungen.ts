/**
 * Originalbewertungen aus dem Google Unternehmensprofil.
 * Texte immer wörtlich übernehmen. Solange die Liste leer ist, bleibt der Abschnitt unsichtbar.
 */
export interface Bewertung { name: string; text: string; sterne: 1 | 2 | 3 | 4 | 5; datum?: string }
export const bewertungen: Bewertung[] = [];
