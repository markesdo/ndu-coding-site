import { describe, expect, it } from 'vitest';
import { bloeckeAus, folienAus, hhmm, quellenAusGlob } from './begleiter';
import { METHODEN } from '../components/methoden';
import { NOTIZEN } from '../data/begleiter';

// Akzeptanzkriterien seit 11.12.2026 nachts (zwei Studierende, jede*r allein am eigenen Produkt): eine Übung von 10 Minuten,
// in der Claude die Kriterien schreibt und ihr jedes prüft; drei Rollen nur noch im Handout, kein Übertrag; #formen am
// Beispiel Issue 6; die gesparte Zeit geht an den Puffer danach.
const quellen = quellenAusGlob(import.meta.glob('/src/pages/innolab/**/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>);
const AK = '/innolab/methoden/akzeptanzkriterien';
const T5 = '/innolab/tag-5';
const q = () => quellen[AK] ?? '';
const folie = (id: string) => {
  const s = q();
  const a = s.indexOf(`<h2 id="${id}">`);
  expect(a, id).toBeGreaterThan(0);
  return s.slice(s.lastIndexOf('<Folie', a), s.indexOf('</Folie>', a));
};
const ohneHandout = (f: string) => f.replace(/<div class="nur-handout">[\s\S]*?<\/div>\s*$/, '');

describe('Akzeptanzkriterien einfach (11.12.2026 nachts)', () => {
  it('#vorgehen: genau ein Schritt, 10 min, ohne Paar- oder Alleinarbeit – auch nicht im Prompt', () => {
    const f = folie('vorgehen');
    expect(f).toContain('<h2 id="vorgehen">So geht ihr vor (10 min Übung)</h2>');
    expect(f).toContain('<p class="folie-satz">Claude schreibt die Kriterien, ihr prüft jedes: Kann ich das in der Vorschau nachmachen?</p>');
    expect(f.match(/data-schritt/g)?.length).toBe(1);
    expect(f).toContain('<strong>Prompt „Kriterien ins Issue“:</strong>');
    const prompt = q().match(/const KRITERIEN = `([\s\S]*?)`;/)?.[1] ?? '';
    expect(prompt).toContain('Schreib daraus selbst die Akzeptanzkriterien');
    // Mindestens ein Was-wenn je Issue, wie der Prüfpunkt akzeptanzkriterien-grenzfall verlangt; höchstens drei.
    const mindestens = 'mindestens einen, höchstens drei „Was wäre, wenn“';
    expect(prompt).toContain(mindestens);
    expect(ohneHandout(f)).toContain(mindestens);
    const ak = METHODEN.find((m) => m.slug === 'akzeptanzkriterien')!;
    expect(ak.ki).toContain('mindestens einen, höchstens drei Was-wenn-Fälle');
    expect(ak.pruefliste!.find((p) => p.id === 'akzeptanzkriterien-grenzfall')!.text).toMatch(/mindestens einen Fehler- oder Grenzfall/);
    expect(q().replace(/mindestens einen, höchstens drei/g, '')).not.toMatch(/höchstens drei/);
    expect(prompt).toContain('warte auf mein Okay');
    for (const text of [f, prompt]) expect(text).not.toMatch(/zu zweit|allein|Testerin|meine Stichworte/i);
  });

  it('#drei-rollen ist keine Folie mehr, #uebertrag gibt es nicht; die Kette endet auf #vorgehen', () => {
    const ids = folienAus(AK, q()).map((f) => f.id);
    expect(ids).toStrictEqual(['worum', 'formen', 'beispiel', 'vorgehen']);
    // Der Hintergrund steht noch im Handout.
    expect(q()).toMatch(/<div class="nur-handout">\s*<h2 id="drei-rollen">/);
    expect(q()).not.toContain('id="uebertrag"');
    expect(Object.values(quellen).filter((s) => s.includes('akzeptanzkriterien#uebertrag'))).toStrictEqual([]);
    expect(quellen[T5]).toContain(`<Folie zurueck="${AK}#vorgehen">`);
  });

  it('#formen: „Nicht so“, die drei Kästen mit Issue 6 und die Beschriftung – nicht mehr 7:27', () => {
    const f = folie('formen');
    const beamer = ohneHandout(f);
    expect(beamer).toContain('<p class="folie-satz">Ein Kriterium ist ein Beispiel, das ihr in der Vorschau nachmachen könnt.</p>');
    expect(beamer).toContain('<p class="paar" data-schritt><span class="nicht">Nicht so:</span> „Die Liste der Bar bleibt übersichtlich.“</p>');
    for (const t of ['„7:38 · Cappuccino · Nr. 17“ steht in der Liste der Bar', 'die Barista tippt auf „abgeholt“', 'Nr. 17 ist aus der Liste verschwunden']) {
      expect(beamer).toContain(`sub: '${t}'`);
    }
    expect(beamer).toContain('<Fluss beispiel');
    expect(beamer).toContain('Herstellen · einmal tippen · vergleichen');
    expect(beamer.match(/data-schritt/g)?.length).toBe(3);
    expect(f).not.toContain('7:27');
    // Was von der Folie ins Handout gewandert ist, steht dort.
    expect(f).toContain('Das Beispiel auf der Folie ist Issue 6 der Kaffeebar; Issue 2 folgt auf der Folie „Am Beispiel“.');
    expect(f).toContain('Wie es gerechnet oder gespeichert wird, entscheidet, wer baut');
    expect(f).toContain('Darum steht bei euch unter jeder Regel mindestens ein Beispiel.');
    // Dieselbe Zeile wie in der Ansicht für die Bar im Prototyp, dasselbe „abgeholt“ wie Issue 6 im Backlog.
    expect(quellen['/innolab/methoden/prototyp-spike']).toContain('7:38 · Cappuccino · Nr. 17 · fertig 7:31');
    expect(quellen['/innolab/methoden/backlog']).toContain('Die Bar tippt bei der Übergabe auf „abgeholt“, und die Bestellung verschwindet aus ihrer Liste.');
  });

  it('#worum und #beispiel ohne Workshop und Rollen: Claude entwirft, ihr prüft', () => {
    const worum = ohneHandout(folie('worum'));
    expect(worum).toContain('„If we build what we agree to, what will we check to see that we’re done?“');
    expect(worum).toContain('„When it comes time to demonstrate this later at a product review, how will we do that?“');
    expect(worum).toContain('<li data-schritt><strong>Claude schreibt</strong> die Kriterien, ihr prüft jedes.</li>');
    expect(worum).not.toMatch(/Gemeinsam|während ihr redet/);
    expect(q()).not.toContain('gemeinsam festgelegt');
    const b = folie('beispiel');
    expect(b).toContain('7:27');
    expect(b).toContain('von Claude entworfen, von der Product Ownerin geprüft');
    expect(b).toContain('Die 3 Minuten hat die Product Ownerin beim Prüfen festgelegt');
    expect(b).not.toMatch(/Workshop|\(Product Ownerin\)|\(Tester\)|Developer|entstehen im Gespräch/);
  });

  it('Puffer: endet der Block Akzeptanzkriterien, beginnt er – überall dieselbe Uhrzeit', () => {
    const b = bloeckeAus(quellen[T5]);
    const ak = b.find((x) => x.href === AK)!;
    const puffer = b.find((x) => x.href === '#technik')!;
    expect(ak.bis - ak.von).toBe(20);
    expect(METHODEN.find((m) => m.slug === 'akzeptanzkriterien')!.dauer).toBe(20);
    expect(puffer.von).toBe(ak.bis);
    expect(puffer.bis - puffer.von).toBe(55);
    const zeit = hhmm(puffer.von);
    expect(zeit).toBe('11:20');
    expect(q()).toContain(`macht ihr im Puffer um ${zeit}.`);
    const nennungen = [...quellen[T5].matchAll(/Puffer um (\d{1,2}:\d{2})/g)].map((m) => m[1]);
    expect(nennungen.length).toBeGreaterThan(0);
    expect(new Set(nennungen)).toStrictEqual(new Set([zeit]));
    expect(quellen[T5]).toContain(`{/* ${zeit}–12:15 Puffer`);
    // Begleiter: nur die eine Zeile zur Übung, ohne Paararbeit.
    const n = NOTIZEN[AK];
    expect(Object.keys(n)).toStrictEqual(['vorgehen']);
    expect(n.vorgehen.live).toStrictEqual(['„Fragt bei jedem Kriterium: Kann ich das in der Vorschau nachmachen?“']);
    expect(JSON.stringify(n)).not.toMatch(/zu zweit|Testerin/);
  });
});
