import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Werkzeugkarte from './Werkzeugkarte.astro';
import { INNOLAB, KURS, VERBINDUNGEN, WERKZEUGE, besteEbene, kartenDaten, verbindungenVon } from './werkzeuge';
import { folienAus } from '../lib/begleiter';
import { FIGMA_CHECK } from './kurs-befehle';

// Innolab Tag 5 (Folie „Was macht was“): dieselbe Werkzeugkarte wie auf Unser Stack, mit den Werkzeugen der Innolab-Vorlage.
// Die Kurs-Variante (Standard) bleibt unverändert – Unser Stack und Tag 3 zeigen genau, was sie vorher zeigten.
const T5 = readFileSync(new URL('../pages/innolab/tag-5.astro', import.meta.url), 'utf8');
const CHEAT = readFileSync(new URL('../pages/innolab/cheatsheet.astro', import.meta.url), 'utf8');

const knotenIds = (html: string) => [...html.matchAll(/class="wk-knoten[^"]*" data-id="([^"]+)"/g)].map((m) => m[1]);
const linienDaten = (html: string) => JSON.parse(html.match(/<script type="application\/json" class="wk-daten[^"]*">([\s\S]*?)<\/script>/)![1]);

describe('Werkzeugkarte, Kurs-Variante (Standard) unverändert', () => {
  it('rendert ohne Prop dieselben Werkzeuge und Linien wie vor der Innolab-Variante', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(Werkzeugkarte, {});
    expect(knotenIds(html)).toStrictEqual([
      'vscode', 'claude-code', 'claude-ai', 'ordner', 'github', 'localhost', 'vercel', 'env', 'supabase', 'backlog', 'linear', 'figma', 'claude-design',
    ]);
    expect(linienDaten(html).map((v: { von: string; nach: string; ebene: string; kurz: string }) => `${v.ebene} ${v.von}→${v.nach} ${v.kurz}`)).toStrictEqual([
      'code vscode→ordner öffnet', 'code ordner→github push', 'code github→vercel baut', 'code github→ordner pull',
      'app env→localhost Schlüssel', 'app localhost→supabase Daten', 'app vercel→supabase Daten',
      'claude claude-code→claude-ai Konto', 'claude claude-code→ordner Dateien', 'claude claude-code→github PR', 'claude claude-code→localhost Browser',
      'claude claude-code→vercel MCP', 'claude claude-code→supabase MCP', 'claude claude-code→linear MCP', 'claude claude-code→figma MCP',
      'claude claude-code→backlog Datei', 'claude claude-design→github Repo', 'claude claude-code→claude-design Link', 'claude backlog→linear Umzug',
    ]);
    // Die ausführlichen Texte stehen im HTML so wie in den Daten des Kurses.
    for (const v of VERBINDUNGEN) expect(html).toContain(v.text);
    expect(html).toContain('Claude öffnet eure App im Browser, klickt und macht Screenshots (Playwright).');
    expect(html).toContain('Mit /ndu-linear zieht der Backlog aus der Datei nach Linear um.');
    // Nichts von der Innolab-Variante: keine Schritte, keine Stufen, kein Hinweis unter einem Namen.
    expect(html).not.toMatch(/data-schritte|data-schritt|data-wk-stufe|wk-stufen|wk-hinweis-klein/);
    expect(kartenDaten()).toBe(KURS);
    expect(KURS.werkzeuge).toBe(WERKZEUGE);
  });
});

describe('Werkzeugkarte, Innolab-Variante', () => {
  // Seit 11.12.2026 (PR #514) mit Figma: der Look kommt aus Figma (Weg A) oder Claude Design (Weg B).
  it('hat genau die Werkzeuge der Innolab-Vorlage – mit Figma (Weg A) und Claude Design (Weg B), ohne docs/BACKLOG.md', () => {
    expect(INNOLAB.werkzeuge.map((w) => w.name)).toStrictEqual([
      'VS Code', 'Claude Code', 'claude.ai', 'Projektordner · Git', 'GitHub', 'Browser · localhost', 'Vercel', '.env.local', 'Supabase', 'Linear', 'Figma', 'Claude Design',
    ]);
    const alles = JSON.stringify(INNOLAB);
    expect(alles).not.toMatch(/BACKLOG|\/ndu-linear|Playwright/);
    const rolle = (id: string) => INNOLAB.werkzeuge.find((w) => w.id === id)!.rolle;
    expect(rolle('figma')).toBe('Look und Frames, Claude liest per MCP (Weg A).');
    expect(rolle('claude-design')).toBe('Euer Look: Farben und Schrift (Weg B).');
    expect(INNOLAB.werkzeuge.find((w) => w.id === 'supabase')!.hinweis).toBe('nur, wenn Slice 1 Daten speichert');
  });

  it('Linien wie in der Vorlage: Claude merged (/ndu-merge), Vercel baut jeden Pull Request, Linear über /ndu-issue, Entwurf per Link', () => {
    const text = (von: string, nach: string, ebene: string) => INNOLAB.verbindungen.find((v) => v.von === von && v.nach === nach && v.ebene === ebene)?.text;
    expect(text('github', 'vercel', 'code')).toBe('Vercel baut jeden Pull Request als Vorschau, main geht live.');
    expect(text('github', 'ordner', 'code')).toContain('holt Claude den neuen Stand');
    expect(text('claude-code', 'github', 'claude')).toContain('(/ndu-merge)');
    expect(text('claude-code', 'linear', 'claude')).toBe('Claude liest das Issue und setzt den Status (/ndu-issue, Linear-MCP).');
    expect(text('claude-code', 'claude-design', 'claude')).toBe('Claude liest euren Look über den privaten Link (Weg B).');
    expect(text('claude-code', 'figma', 'claude')).toBe('Claude liest Farben, Schrift und Frames aus eurer Figma-Datei (Figma-MCP, Weg A).');
    // Kein Playwright in der Vorlage: Claude öffnet localhost nicht.
    expect(text('claude-code', 'localhost', 'claude')).toBeUndefined();
    // Jedes Werkzeug ist verbunden, jede Linie führt zwischen bekannten Werkzeugen, jede Ebene hat Linien.
    const ids = INNOLAB.werkzeuge.map((w) => w.id);
    for (const v of INNOLAB.verbindungen) expect([ids.includes(v.von), ids.includes(v.nach)]).toStrictEqual([true, true]);
    for (const id of ids) expect(verbindungenVon(id, INNOLAB).length, id).toBeGreaterThan(0);
    for (const e of INNOLAB.ebenen) expect(INNOLAB.verbindungen.some((v) => v.ebene === e.id), e.id).toBe(true);
    expect(besteEbene('linear', INNOLAB)).toBe('claude');
  });

  it('rendert im Beamer drei Schritte: zuerst die Werkzeuge, dann „Weg des Codes“, dann „Claude redet mit“', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(Werkzeugkarte, { props: { variante: 'innolab', schritte: ['code', 'claude'] } });
    expect(knotenIds(html)).toStrictEqual(INNOLAB.werkzeuge.map((w) => w.id));
    expect(html).toMatch(/<figure class="wk[^"]*" data-ebene="code" data-schritte/);
    const schritte = [...html.matchAll(/<(\w+)[^>]*\bdata-schritt\b[^>]*>/g)].map((m) => m[0]);
    expect(schritte).toHaveLength(3);
    expect(schritte[0]).toMatch(/class="wk-feld/);
    expect(schritte.slice(1).map((s) => s.match(/data-wk-stufe="(\w+)"/)![1])).toStrictEqual(['code', 'claude']);
    expect(html).toContain('nur, wenn Slice 1 Daten speichert');
  });
});

describe('Tag 5: Folie „Was macht was“ und das Cheat Sheet', () => {
  it('steht direkt vor #repo, mit der Innolab-Karte in drei Schritten', () => {
    const ids = folienAus('/innolab/tag-5', T5).map((f) => f.id);
    expect(ids.indexOf('was-macht-was')).toBe(ids.indexOf('repo') - 1);
    const a = T5.indexOf('<h2 id="was-macht-was">Was macht was</h2>');
    const folie = T5.slice(a, T5.indexOf('</Folie>', a));
    expect(folie).toContain('<p class="folie-satz">Ihr arbeitet nur in VS Code mit Claude – Claude redet mit allen anderen.</p>');
    expect(folie).toContain(`<Werkzeugkarte variante="innolab" schritte={['code', 'claude']} />`);
  });

  it('das Cheat Sheet verlinkt die Werkzeugkarte unter „Wo liegt was“', () => {
    const wo = CHEAT.slice(CHEAT.indexOf('<h2 id="wo">'), CHEAT.indexOf('</section>', CHEAT.indexOf('<h2 id="wo">')));
    expect(wo).toContain('<li><strong>Was macht was</strong><span><a href="/innolab/tag-5#was-macht-was">die Werkzeugkarte</a>');
  });

  it('das Cheat Sheet deckt Figma ab (Weg A): /mcp nennt Figma, „Wenn etwas hakt“ prüft das Konto mit demselben Prompt wie Tag 5', () => {
    const hakt = CHEAT.slice(CHEAT.indexOf('<h2 id="hakt">'), CHEAT.indexOf('</section>', CHEAT.indexOf('<h2 id="hakt">')));
    expect(CHEAT).toContain('<li><span class="zelle"><code data-kopieren>/mcp</code></span><span>Linear, Vercel, Supabase oder Figma neu verbinden: <em>Authenticate</em>.</span></li>');
    expect(hakt).toContain('<li><strong>Claude kann Figma nicht lesen</strong><span>Fragen: <code class="satz" data-kopieren data-label="Figma-Konto prüfen">{FIGMA_CHECK}</code> Steht dort Education: weiter. Sonst Markus rufen.</span></li>');
    // Ein Prompt, eine Quelle: beide Seiten importieren FIGMA_CHECK aus kurs-befehle.ts, keine Seite hat eine eigene Kopie.
    expect(FIGMA_CHECK).toBe('Prüf über den Figma-MCP, mit welchem Konto, Plan und Seat du verbunden bist. Ändere nichts.');
    for (const q of [CHEAT, T5]) {
      expect(q).toMatch(/^import \{[^}]*\bFIGMA_CHECK\b[^}]*\} from '\.\.\/\.\.\/components\/kurs-befehle';$/m);
      expect(q).not.toMatch(/const FIGMA_CHECK\b/);
      expect(q).not.toContain(FIGMA_CHECK);
    }
    expect(T5).toContain('{FIGMA_CHECK}</Prompt>');
  });
});
