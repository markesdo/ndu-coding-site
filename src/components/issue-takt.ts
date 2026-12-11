// Der Takt pro Issue ab Tag 5 (Innolab-Vorlage ndu-innolab-projekt), eine Quelle für die Folie tag-5#bauen-skizzen
// (IssueTakt.astro) und das Cheat Sheet (/innolab/cheatsheet). Vier Schritte, zwei Haltepunkte wie in docs/INNOLAB.md der
// Vorlage („Nur zwei Haltepunkte“): nach dem Plan wartet Claude auf „Okay“, nach dem Bau bis zum Pull Request mit
// Vorschau-Link auf „Passt, merge“ – das ist /ndu-merge. Danach /clear: ein Issue pro Gespräch.
// prueft gibt es nur an den beiden Haltepunkten; die Zeile IST der Halt.
export type TaktStation = { titel: string; tippt: string; claude: string; prueft?: string };

export const TAKT_STATIONEN: TaktStation[] = [
  { titel: 'Plan', tippt: '/ndu-issue INN-n', claude: 'zeigt den Plan und wartet.', prueft: 'Stimmt der Plan?' },
  { titel: 'Vorschau', tippt: 'Okay.', claude: 'baut, nennt den Vorschau-Link und wartet.', prueft: 'Link im Browser öffnen. Passt etwas nicht: in euren Worten sagen.' },
  { titel: 'Live stellen', tippt: '/ndu-merge', claude: 'stellt live, setzt das Issue auf Done.' },
  { titel: 'Aufräumen', tippt: '/clear', claude: 'beginnt ein frisches Gespräch.' },
];

export const TAKT_ROLLEN = { tippt: 'Ihr tippt', claude: 'Claude', prueft: 'Halt · Ihr prüft' } as const;

export const TAKT_WEITER = 'Nächstes Issue: weiter bei 1';
