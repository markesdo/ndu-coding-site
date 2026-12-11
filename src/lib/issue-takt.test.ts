import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import Cheatsheet from '../pages/innolab/cheatsheet.astro';
import Tag5 from '../pages/innolab/tag-5.astro';
import { TAKT_STATIONEN } from '../components/issue-takt';

// Design-Konsultation 11.12.2026: Der Takt pro Issue hat vier Schritte und zwei Haltepunkte, wie docs/INNOLAB.md der
// Vorlage (nach dem Plan auf „Okay“ warten, nach dem Bau bis zum Pull Request mit Vorschau-Link auf „Passt, merge“ =
// /ndu-merge warten; danach /clear). „Okay.“ ist der Befehl von Schritt 2, nicht das Ende von Schritt 1. Folie
// (tag-5#bauen-skizzen) und Cheat Sheet zeigen dieselben Schritte aus derselben Quelle (components/issue-takt.ts).
const TITEL = ['Plan', 'Vorschau', 'Live stellen', 'Aufräumen'];
const TIPPT = ['/ndu-issue INN-n', 'Okay.', '/ndu-merge', '/clear'];

const ohneAttr = (html: string) => html.replace(/ data-astro-[\w-]+(="[^"]*")?/g, '');
const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const render = async (Seite: Parameters<AstroContainer['renderToString']>[0]) => ohneAttr(await (await AstroContainer.create()).renderToString(Seite));

// Die Karten der Folie: jedes <li class="takt-station"> im Abschnitt ab <h2 id="bauen-skizzen"> bis zum Ende der Folie.
const folienKarten = (html: string) => {
  const a = html.indexOf('id="bauen-skizzen"');
  const teil = html.slice(a, html.indexOf('</ol>', a));
  return teil.split('<li class="takt-station"').slice(1);
};
const cheatSchritte = (html: string) => {
  const a = html.indexOf('<ol class="takt">');
  return html.slice(a, html.indexOf('</ol>', a)).split('<li class="station"').slice(1);
};
const erstes = (s: string, re: RegExp) => text(s.match(re)?.[1] ?? '');

describe('Takt pro Issue: Folie und Cheat Sheet aus einer Quelle', () => {
  it('Quelle: vier Schritte Plan, Vorschau, Live stellen, Aufräumen; „Ihr prüft“ nur an den beiden Haltepunkten', () => {
    expect(TAKT_STATIONEN.map((s) => s.titel)).toStrictEqual(TITEL);
    expect(TAKT_STATIONEN.map((s) => s.tippt)).toStrictEqual(TIPPT);
    expect(TAKT_STATIONEN.map((s) => Boolean(s.prueft))).toStrictEqual([true, true, false, false]);
    for (const p of ['../components/bild/IssueTakt.astro', '../pages/innolab/cheatsheet.astro']) {
      expect(readFileSync(new URL(p, import.meta.url), 'utf8'), p).toMatch(/import \{[^}]*TAKT_STATIONEN[^}]*\} from '[./]+\/?(?:components\/)?issue-takt';/);
    }
  });

  it('Folie #bauen-skizzen: vier Karten mit Titel und Befehl in dieser Reihenfolge, Halt genau auf Karte 1 und 2, jede Karte per →', async () => {
    const karten = folienKarten(await render(Tag5));
    expect(karten).toHaveLength(4);
    expect(karten.map((k) => erstes(k, /<span class="takt-titel">([\s\S]*?)<\/span>/))).toStrictEqual(TITEL);
    expect(karten.map((k) => erstes(k, /<code class="takt-chip">([\s\S]*?)<\/code>/))).toStrictEqual(TIPPT);
    expect(karten.map((k) => k.includes('class="takt-zeile takt-halt"'))).toStrictEqual([true, true, false, false]);
    expect(karten.map((k) => /^[^>]*data-schritt/.test(k))).toStrictEqual([true, true, true, true]);
    expect(karten.map((k) => erstes(k, /<p class="takt-zeile takt-halt">([\s\S]*?)<\/p>/)).slice(0, 2)).toStrictEqual([
      'Halt · Ihr prüft Stimmt der Plan?',
      'Halt · Ihr prüft Link im Browser öffnen. Passt etwas nicht: in euren Worten sagen.',
    ]);
    expect(karten[3]).toContain('Nächstes Issue: weiter bei 1');
  });

  it('Cheat Sheet: dieselben vier Schritte, Befehle zum Kopieren in dieser Reihenfolge, Halt genau in Schritt 1 und 2', async () => {
    const schritte = cheatSchritte(await render(Cheatsheet));
    expect(schritte).toHaveLength(4);
    expect(schritte.map((s) => erstes(s, /<p class="station-titel">([\s\S]*?)<\/p>/))).toStrictEqual(TITEL);
    expect(schritte.map((s) => erstes(s, /<code class="tippen" data-kopieren[^>]*>([\s\S]*?)<\/code>/))).toStrictEqual(TIPPT);
    expect(schritte.map((s) => s.includes('<div class="halt">'))).toStrictEqual([true, true, false, false]);
    // „Okay.“ steht in Schritt 2, nicht mehr am Ende von Schritt 1.
    expect(schritte[0]).not.toContain('Okay.');
    expect(schritte[3]).toContain('Nächstes Issue: weiter bei 1');
  });

  it('Folie #bauen-skizzen im Beamer: „Vier Schritte, zwei Haltepunkte – dort prüft ihr.“, ohne „Kein Opus“ und /usage', () => {
    const q = readFileSync(new URL('../pages/innolab/tag-5.astro', import.meta.url), 'utf8');
    const a = q.indexOf('<h2 id="bauen-skizzen">');
    const folie = q.slice(a, q.indexOf('</Folie>', a));
    const beamer = folie.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<div class="nur-handout">[\s\S]*$/, '').replace(/<p class="nur-handout">[\s\S]*?<\/p>/g, '');
    expect(beamer).toContain('<p class="folie-satz">Vier Schritte, zwei Haltepunkte – dort prüft ihr.</p>');
    expect(beamer).not.toMatch(/Kein Opus|\/usage/);
    expect(beamer).toContain('<p class="wo-fertig"><strong>Fertig, wenn:</strong> die Vorschau euren Höhepunkt-Screen im neuen Design zeigt.</p>');
    expect(beamer).not.toContain('In Review');
    expect(folie).toContain('<p class="nur-handout">Reicht die Zeit dafür nicht, ist auch das fertig: Das Issue steht mit Belegen auf In Review.</p>');
  });
});
