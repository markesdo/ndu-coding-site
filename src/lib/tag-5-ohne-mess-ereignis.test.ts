import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NOTIZEN_TAG_5 } from '../data/begleiter/tag-5';
import { METHODEN } from '../components/methoden';

// Seit 11.12.2026 abends (Markus: „Remove it. We want to simplify the process as much as possible for the students.“): An Tag 5
// und 6 testet niemand mit Menschen, zwei Studierende bauen allein – ein Mess-Ereignis im Produkt zählte nie etwas. Die
// Definition of Done hat darum drei Zeilen, auf der Tagesseite wie im Prompt, der sie in Linear schreibt.
const lies = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const TAG5 = lies('../pages/innolab/tag-5.astro');
const BACKLOG = lies('../pages/innolab/methoden/backlog.astro');
const NACH_LINEAR = BACKLOG.match(/const NACH_LINEAR = `([^`]+)`;/)?.[1] ?? '';
const folie = (q: string, id: string) => {
  const a = q.indexOf(`<h2 id="${id}">`);
  return a < 0 ? '' : q.slice(a, q.indexOf('</Folie>', a));
};
const DREI = [
  'Jedes Akzeptanzkriterium in der Vorschau geprüft, Beleg im Issue.',
  'Pull Request geprüft: Claude prüft ihn, Markus sieht ihn danach an.',
  'Auf Vercel live.',
];

describe('Tag 5 ohne Mess-Ereignis', () => {
  it('weder Tagesseite noch Backlog-Prompt noch Beispiel noch Begleiter nennen ein Mess-Ereignis', () => {
    expect(NACH_LINEAR.length).toBeGreaterThan(500);
    for (const [wo, text] of [['tag-5.astro', TAG5], ['NACH_LINEAR', NACH_LINEAR], ['backlog#vorgehen', folie(BACKLOG, 'vorgehen')], ['backlog#beispiel', folie(BACKLOG, 'beispiel')], ['backlog#beispiel-issue', folie(BACKLOG, 'beispiel-issue')], ['Begleiter tag-5', JSON.stringify(NOTIZEN_TAG_5)]]) {
      expect(text.length, wo).toBeGreaterThan(500);
      expect(text, wo).not.toMatch(/mess-?ereignis|mess-issue/i);
    }
  });

  it('die Definition of Done auf tag-5#dod hat genau drei Zeilen, ohne Übung', () => {
    const f = folie(TAG5, 'dod');
    expect(f).toContain('<h2 id="dod">Definition of Done: drei Zeilen für jedes Issue</h2>');
    const liste = f.slice(f.indexOf('<ol'), f.indexOf('</ol>'));
    const zeilen = [...liste.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
    expect(zeilen).toStrictEqual(DREI);
    expect(f).not.toMatch(/<Timer|<MiroFrame|<MiroLink/);
  });

  it('der Prompt schreibt genau diese drei Zeilen in die Projektbeschreibung', () => {
    const a = NACH_LINEAR.indexOf('einen Block „Definition of Done“ mit genau diesen drei Zeilen:\n');
    expect(a).toBeGreaterThan(0);
    const block = NACH_LINEAR.slice(a).split('\n').slice(1).filter((z) => /^\d+\. /.test(z));
    expect(block).toStrictEqual(DREI.map((z, i) => `${i + 1}. ${z}`));
  });

  it('#datenbank begründet ohne Ereignis und lässt überspringen, wenn Slice 1 nichts speichert', () => {
    const f = folie(TAG5, 'datenbank');
    expect(f).toContain('<h2 id="datenbank">Datenbank – nur, wenn Slice 1 etwas speichert</h2>');
    expect(f).toContain('<p class="folie-satz">Dann ein Supabase-Projekt für euer Produkt, verbunden mit Claude.</p>');
    const erster = f.match(/<(?:li|p)\b[^>]*data-schritt[^>]*>([\s\S]*?)<\/(?:li|p)>/)?.[1] ?? '';
    expect(erster).toBe('<strong>Speichert Slice 1 nichts?</strong> Dann weiter zum Design.');
    expect(f).toContain('<BeamerBilder bilder={DATENBANK_BILDER} />');
  });

  // Review 11.12.2026: Auch Tag 6 und 7 verlangen keine Messung mehr – das Review zeigt, was gebaut ist, gegen das Sprint-Ziel.
  it('Tag 6, Tag 7 und die Sprint-Seite (Review, Vorlage docs/SPRINTS.md) verlangen keine Messung', () => {
    const SPRINT = lies('../pages/innolab/methoden/sprint.astro');
    const vorlage = SPRINT.slice(SPRINT.indexOf('<h2 id="vorlage">'));
    for (const [wo, text] of [['tag-6.astro', lies('../pages/innolab/tag-6.astro')], ['tag-7.astro', lies('../pages/innolab/tag-7.astro')], ['sprint.astro', SPRINT], ['sprint#review', folie(SPRINT, 'review')], ['sprint#vorlage', vorlage]] as const) {
      expect(text.length, wo).toBeGreaterThan(300);
      expect(text, wo).not.toMatch(/mess-?ereignis|mess-issue|messung|ereignisse/i);
    }
  });

  it('kein Prüfpunkt verlangt ein Ereignis oder eine Messung im Produkt', () => {
    const punkte = METHODEN.flatMap((m) => (m.pruefliste ?? []).map((p) => ({ slug: m.slug, ...p })));
    expect(punkte.length).toBeGreaterThan(50);
    expect(punkte.filter((p) => /mess-?ereignis|messung|mess-issue/i.test(p.text)).map((p) => p.id)).toStrictEqual([]);
    expect(punkte.filter((p) => ['scrum', 'backlog', 'akzeptanzkriterien', 'schneiden', 'sprint', 'pitch'].includes(p.slug) && /ereignis/i.test(p.text)).map((p) => p.id)).toStrictEqual([]);
    expect(punkte.map((p) => p.id)).not.toContain('scrum-dod-messung');
  });
});
