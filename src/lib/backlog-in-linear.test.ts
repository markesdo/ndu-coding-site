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

  // Umbau Tag 5 (12.12.2026): Claude schreibt die Issues, Prüfen in Linear. Kein Erzählen zu dritt, keine Karten von Hand.
  // Seit 11.12.2026 spät (Markus): Auf Miro wird nichts nummeriert und kein „Warum hier“ geschrieben – Claude schlägt die
  // Reihenfolge mit einem Halbsatz je Issue vor, die Product Ownerin sagt Okay oder ändert sie. Zwei Schritte, 28 Minuten.
  it('die Folie „So geht ihr vor“ hat genau zwei Schritte, kein Nummerieren und kein „Warum hier“ auf Miro, 28 Minuten im Titel', () => {
    const f = folie('vorgehen');
    expect(f.length).toBeGreaterThan(1000);
    expect(f).not.toContain('<MiroFrame');
    expect(f).not.toMatch(/Raster|Erzählen:|Karten schreiben/);
    expect([...f.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual([
      'Issues aus Slice 1:', 'In Linear nachsehen:',
    ]);
    expect(f.match(/<li data-schritt>/g)?.length).toBe(2);
    expect(f).not.toMatch(/[Nn]ummer|Warum hier|Stichwort/);
    expect(f).toContain('<li data-schritt><strong>Issues aus Slice 1:</strong> zwei Screenshots an Claude – Backbone und Slice 1, dazu eure Usage Story (<MiroLink name="T4 · 5 · Usage Story · Produkt 1">Produkt 1</MiroLink> · <MiroLink name="T4 · 5 · Usage Story · Produkt 2">2</MiroLink> · <MiroLink name="T4 · 5 · Usage Story · Produkt 3">3</MiroLink>); Claude schlägt die Issues und ihre Reihenfolge vor – je Issue ein Halbsatz, warum es dort steht. Ihr sagt Okay oder ändert die Reihenfolge; erst dann legt Claude an.</li>');
    // Folie und Handout sagen dasselbe: Linear-Liste manuell sortiert, bei Bedarf ziehen (Claude kann die Sortierung nicht setzen).
    expect(f).toContain('<li data-schritt><strong>In Linear nachsehen:</strong> Liste manuell sortiert (Ordering: Manual), bei Bedarf ziehen; Sprint-Ziel und Definition of Done in der Projektbeschreibung.</li>');
    expect(f).toContain('„Ordering: Manual“');
    expect(f).toContain('zieht es an seinen Platz');
    // Der Puffer nach den Akzeptanzkriterien liegt seit 11.12.2026 nachts um 11:20 (spät: 11:35).
    const akz = quellen['/src/pages/innolab/methoden/akzeptanzkriterien.astro'] ?? '';
    expect(akz).toContain('macht ihr im Puffer um 11:20.');
    expect(akz).not.toContain('11:35');
    expect(akz).not.toContain('11:50');
    expect(f).toContain('<p class="folie-satz">Claude schreibt die Issues aus eurem Slice 1 und schlägt die Reihenfolge vor – ihr entscheidet.</p>');
    // Der Screenshot braucht den Frame: der Miro-Link bleibt.
    expect(f).toContain('<MiroLink name="T5 · 1 · Story Map · Produkt 1">');
    // Seit 11.12.2026 spät ohne Uhren je Schritt (Markus: „Take out all time counters from day 5 and day 6“); die Minuten
    // stehen nur noch im Titel.
    expect(f).toContain('<h2 id="vorgehen">So geht ihr vor (28 min Übung)</h2>');
    expect(f).toContain('Davor: Theorie 7 Minuten – zusammen 35.');
    expect(f).not.toContain('<Timer');
    expect(f).toContain('Wie viel bringt es fürs Outcome? Wie riskant ist es – was wissen wir noch nicht?');
    expect(f).toContain('<Prompt label="Issues aus Slice 1 · Claude Code"');
    expect(BACKLOG).not.toContain('docs/TEAM.md');
    expect(BACKLOG).toContain("<FooterNav prev={{ href: '/innolab/tag-5#dod'");
  });

  it('NACH_LINEAR: erst lesen, Issues und Reihenfolge mit Halbsatz vorschlagen, auf Okay warten, dann anlegen; High nur für Platz 1, Reihenfolge und DoD in der Projektbeschreibung', () => {
    expect(nachLinear.length).toBeGreaterThan(500);
    expect(nachLinear).toContain('Backbone und Slice 1 aus meinem Frame „T5 · 1 · Story Map · Produkt n“');
    // Die Stickys tragen keine Nummer und kein Stichwort mehr; der Prompt erwartet sie nicht.
    expect(nachLinear).not.toMatch(/[Nn]ummer|Stichwort/);
    expect(nachLinear).toContain('1. Zähl mir zuerst auf, welche Stickys von Slice 1 du liest');
    expect(nachLinear).toContain('2. Dann schlag mir die Issues und ihre Reihenfolge vor');
    expect(nachLinear).toContain('dazu je Issue ein Halbsatz, warum es an dieser Stelle steht.');
    // Gleiche Regel wie backlog#reihenfolge und tag-5#bauen-skizzen; Design-Tokens kommt erst am Nachmittag (DESIGN_UEBERNEHMEN) nach vorn.
    // Seit 11.12.2026 spät (Markus): Höhepunkt zuerst – mit festen Beispieldaten, wo der Weg noch fehlt; Claude liest ihn wörtlich
    // von der Usage Story ab (zweites Bild), sein Halbsatz beginnt mit „Höhepunkt:“.
    expect(nachLinear).toContain('Darunter ein zweites Bild: mein Frame „T4 · 5 · Usage Story · Produkt n“.');
    expect(nachLinear).toContain('Schreib mir dann meinen Höhepunkt wörtlich ab: das große Sticky unter „5 Höhepunkt“; kleinere Stickys daneben zählen nicht. Ich bestätige oder ändere ihn.');
    expect(nachLinear).toContain('Ordne so: zuerst das Issue mit dem Höhepunkt – mit festen Beispieldaten, wo der Weg dorthin noch fehlt –, dann, was Slice 1 braucht, damit jemand ihn selbst erreicht; bei gleichem Wert entscheidet das Risiko.');
    expect(nachLinear).toContain('Beim Issue, das diesen Bildschirm liefert, beginnt der Halbsatz mit „Höhepunkt:“ und sagt, was dort am Bildschirm steht.');
    expect(nachLinear.indexOf('wörtlich ab')).toBeLessThan(nachLinear.indexOf('warte auf mein Okay'));
    expect(nachLinear.indexOf('„Höhepunkt:“')).toBeLessThan(nachLinear.indexOf('warte auf mein Okay'));
    expect(nachLinear).toContain('„Design-Tokens übernehmen“ legst du hier nicht an – das Issue kommt am Nachmittag dazu und steht dann ganz vorn.');
    expect(nachLinear).toContain('Dann warte auf mein Okay; ich sage Okay oder ändere die Reihenfolge oder das Sprint-Ziel.');
    // Seit 11.12.2026 spät (Markus): Das Sprint-Ziel schlägt Claude mit der Reihenfolge vor – vor dem Okay – und schreibt es danach
    // als Zeile in die Projektbeschreibung; eine eigene Folie auf Tag 5 gibt es nicht mehr.
    expect(nachLinear).toContain('Schlag dazu die Zeile „Sprint-Ziel:“ vor: ein Satz aus Slice 1, der am Höhepunkt endet: wer am Handy was sieht – keine Liste von Issues. Zeig mir Reihenfolge und Sprint-Ziel zusammen.');
    expect(nachLinear.indexOf('„Sprint-Ziel:“')).toBeGreaterThan(-1);
    expect(nachLinear.indexOf('„Sprint-Ziel:“')).toBeLessThan(nachLinear.indexOf('warte auf mein Okay'));
    expect(nachLinear).toContain('darunter die Zeile „Sprint-Ziel:“, wie ich sie freigegeben habe');
    // Weicht die Product Ownerin ab, steht ihr Grund im Issue (backlog-reihenfolge): eine Frage nach dem Warum, Halbsatz neu.
    expect(nachLinear).toContain('Ändere ich sie, frag mich in einer Frage, warum, und schreib den Halbsatz jedes verschobenen Issues in meinen Worten neu; zeig mir die neue Liste, bevor du anlegst.');
    expect(nachLinear.indexOf('verschobenen Issues')).toBeLessThan(nachLinear.indexOf('in Linear an'));
    expect(nachLinear.indexOf('warte auf mein Okay')).toBeLessThan(nachLinear.indexOf('in Linear an'));
    expect(nachLinear).toContain('Leg sie erst nach meinem Okay in Linear an, in genau dieser Reihenfolge');
    expect(nachLinear).toContain('„Warum hier: …“ als erste Zeile unter Kontext (dein Halbsatz, wie ich ihn freigegeben habe)');
    expect(nachLinear).toContain('Priorität High nur für Platz 1, für alle anderen Medium');
    expect(nachLinear).toContain('eine Zeile „Reihenfolge: INN-x → INN-y → …“');
    expect(nachLinear).toContain('die Fragen aus dem Gespräch als ersten Kommentar ins Issue');
    // Die Definition of Done steht in Linear, Zeile 2 neutral: Claude prüft, Markus sieht danach. Seit 11.12.2026 abends drei Zeilen.
    expect(nachLinear).toContain('einen Block „Definition of Done“ mit genau diesen drei Zeilen:');
    expect(nachLinear).toContain('2. Pull Request geprüft: Claude prüft ihn, Markus sieht ihn danach an.');
    expect(nachLinear).toContain('Steht dort schon eine Zeile „Reihenfolge:“ oder „Sprint-Ziel:“ oder ein Block „Definition of Done“, ersetzt du sie; den Rest der Beschreibung lässt du stehen.');
  });

  it('Vorlage und Beispiel tragen „Warum hier“ unter Kontext; die Zeile in docs/BACKLOG.md passt zu docs/LINEAR.md', () => {
    expect(BACKLOG).toContain('## Kontext\nWarum hier: [ein Satz – Outcome und Risiko]');
    expect(BACKLOG).toContain('## Kontext\nWarum hier: der Höhepunkt der Usage Story.');
    expect(BACKLOG).toContain('„Issues: Linear · Team [Kürzel] · Projekt [Name]“');
    expect(BACKLOG).not.toContain('[Projekt] · [Datum]');
  });
});
