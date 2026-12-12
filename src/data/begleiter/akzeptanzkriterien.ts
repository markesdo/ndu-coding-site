import type { Notiz } from './typen';

// Begleiter-Notizen zu /innolab/methoden/akzeptanzkriterien (Tag 5, 11:00–11:20). Seit 11.12.2026 nachts: zwei Studierende,
// jede*r allein am eigenen Produkt – kein Gespräch zu zweit; Claude schreibt die Kriterien, die Studierenden prüfen jedes.
export const NOTIZEN_AKZEPTANZKRITERIEN: Record<string, Notiz> = {
  vorgehen: {
    // Als Satz zum Sagen (typen.ts: Regieanweisungen höchstens 12 Wörter, ohne „sie“).
    live: [
      'Nur die ersten zwei Issues – den Rest schreibt Claude beim Bauen.',
      'Annahmen laut vorlesen lassen: Stimmt der Wert?',
      '„Fragt bei jedem Kriterium: Kann ich das in der Vorschau nachmachen?“',
    ],
    uebung: { dauer: '10 min', form: 'jede*r allein mit Claude Code' },
  },
};
