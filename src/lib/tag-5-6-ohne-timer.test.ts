import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Markus, 11.12.2026: „Take out all time counters from day 5 and day 6. They are not needed.“ Weder die Tagesseiten noch
// die Methodenseiten, die nur Tag 5 und Tag 6 im Beamer durchlaufen, tragen eine <Timer>. Die Zeiten im Ablauf (<Block time=…>)
// bleiben – sie sind der Tagesplan, keine Uhr.
const SEITEN = ['tag-5', 'tag-6', 'methoden/backlog', 'methoden/akzeptanzkriterien', 'methoden/sprint', 'methoden/pitch'];

const quelle = (s: string) => readFileSync(new URL(`../pages/innolab/${s}.astro`, import.meta.url), 'utf8');

describe('Tag 5 und Tag 6 ohne Timer', () => {
  it.each(SEITEN)('%s: keine <Timer>, kein Import', (s) => {
    const q = quelle(s);
    expect(q.match(/<Timer\b/g) ?? []).toStrictEqual([]);
    expect(q).not.toMatch(/import Timer\b/);
  });

  it('der Ablauf behält seine Zeiten', () => {
    expect(quelle('tag-5')).toContain('<Block time="10:10–10:15" type="uebung" title="Definition of Done"');
    expect(quelle('tag-6')).toContain('<Block time="16:00–16:45" type="uebung" title="Pitch"');
  });
});
