import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MIRO_FRAMES } from '../components/miro-frames';

// Dozent 11.12.2026: Die Product Owner ordnen ihren Backlog direkt in Linear; das Raster auf Miro fällt weg, der Frame wird
// gelöscht. Claude kann die Reihenfolge, die man in Linear zieht, über den Linear-MCP weder lesen noch setzen (list_issues
// sortiert nur nach createdAt/updatedAt, save_issue hat kein Feld dafür). Darum legt Claude in dieser Reihenfolge an, schreibt
// „Warum hier“ unter Kontext (Kommentare liefert get_issue nicht), setzt High nur für Platz 1 und schreibt die Zeile
// „Reihenfolge:“ in die Projektbeschreibung.
const quellen = import.meta.glob('/src/pages/innolab/**/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const BACKLOG = quellen['/src/pages/innolab/methoden/backlog.astro'] ?? '';
const folie = (id: string) => {
  const a = BACKLOG.indexOf(`<h2 id="${id}">`);
  return a < 0 ? '' : BACKLOG.slice(a, BACKLOG.indexOf('</Folie>', a));
};
const nachLinear = BACKLOG.match(/const NACH_LINEAR = `([^`]+)`;/)?.[1] ?? '';

describe('Backlog-Reihenfolge in Linear statt auf Miro', () => {
  // Der Frame wird nach dem Merge vom Board gelöscht; darum steht sein Name nirgends mehr in src, auch nicht in der Karte.
  // Der Suchtext ist zusammengesetzt, damit diese Datei sich nicht selbst findet.
  it('keine Datei in src nennt das Raster, keine Seite, nicht die Frame-Karte', () => {
    const alt = ['T5', '1', 'Backlog-Reihenfolge'].join(' · ');
    expect(Object.keys(MIRO_FRAMES)).not.toContain(alt);
    expect(Object.values(MIRO_FRAMES)).not.toContain('3458764687968819129');
    const src = new URL('..', import.meta.url);
    const dateien = (readdirSync(src, { recursive: true }) as string[]).filter((p) => /\.(astro|ts|tsx|js|mjs|md|mdx|json)$/.test(p));
    expect(dateien.length).toBeGreaterThan(100);
    expect(dateien.filter((p) => readFileSync(new URL(p, src), 'utf8').includes(alt))).toStrictEqual([]);
  });

  it('die Folie „So geht ihr vor“ hat keine Pille, dafür fünf Schritte mit zusammen 40 Minuten', () => {
    const f = folie('vorgehen');
    expect(f.length).toBeGreaterThan(1000);
    expect(f).not.toContain('<MiroFrame');
    expect(f).not.toMatch(/Raster/);
    expect([...f.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual([
      'Karten schreiben, allein:', 'Ordnen, allein:', 'Erzählen:', 'Nach Linear:', 'In Linear nachsehen:',
    ]);
    const minuten = [...f.matchAll(/<Timer minuten=\{(\d+)\} \/>/g)].map((m) => Number(m[1]));
    expect(minuten.reduce((a, b) => a + b, 0)).toBe(40);
    expect(f).toContain('Wie viel bringt es fürs Outcome? Wie riskant ist es – was wissen wir noch nicht?');
  });

  it('NACH_LINEAR: Reihenfolge, „Warum hier“ unter Kontext, High nur für Platz 1, Zeile in der Projektbeschreibung', () => {
    expect(nachLinear.length).toBeGreaterThan(500);
    expect(nachLinear).toContain('Leg sie erst nach meinem Okay in Linear an, in genau dieser Reihenfolge');
    expect(nachLinear).toContain('„Warum hier: …“ als erste Zeile unter Kontext');
    expect(nachLinear).toContain('Priorität High nur für Platz 1, für alle anderen Medium');
    expect(nachLinear).toContain('eine Zeile „Reihenfolge: INN-x → INN-y → …“');
    expect(nachLinear).toContain('die Fragen aus dem Gespräch als ersten Kommentar ins Issue');
  });

  it('Vorlage und Beispiel tragen „Warum hier“ unter Kontext; die Zeile in docs/BACKLOG.md passt zu docs/LINEAR.md', () => {
    expect(BACKLOG).toContain('## Kontext\nWarum hier: [ein Satz – Outcome und Risiko]');
    expect(BACKLOG).toContain('## Kontext\nWarum hier: der Höhepunkt der Usage Story.');
    expect(BACKLOG).toContain('„Issues: Linear · Team [Kürzel] · Projekt [Name]“');
    expect(BACKLOG).not.toContain('[Projekt] · [Datum]');
  });
});
