import { describe, expect, it } from 'vitest';
import { quellenAusGlob } from './begleiter';
import { METHODEN, TAGE } from '../components/methoden';

// NDU-72 (Entscheidung Markus 25.11.2026): Tag 4 bis 7 sind online in Teams; Lego4Scrum fällt dieses Kursjahr weg, die
// Folien bleiben für das nächste Kursjahr.
const quellen = quellenAusGlob(import.meta.glob('/src/pages/innolab/**/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>);
const seite = (p: string) => quellen[p] ?? '';
const m = (slug: string) => `/innolab/methoden/${slug}`;

// Seiten, die an Tag 4 bis 6 auf dem Beamer oder im Handout gebraucht werden.
const TAG_4_BIS_6 = ['/innolab/tag-4', '/innolab/tag-5', '/innolab/tag-6', ...['value-map', 'concept-story', 'geschaeftsmodell', 'experiment', 'story-map', 'usage-story', 'prototyp-spike', 'backlog', 'akzeptanzkriterien', 'schneiden', 'sprint', 'pitch'].map(m)];

// Folien- und Fließtext ohne Bildbeschreibungen (alt) und ohne Sätze mit Quellenangabe – Zitate und Berichte aus Büchern
// („Handgeschriebene Karteikarten … ({GASSMANN}, I-2.3)“) dürfen den Raum nennen.
const ohneQuellen = (q: string) =>
  q.replace(/alt="[^"]*"/g, '').split(/(?<=[.!?“])\s+/).filter((satz) => !/\(\{[A-Z_]+\}|\(S\. \d|, S\. \d|\(I-\d/.test(satz)).join(' ');

describe('Ab Tag 4 online (NDU-72)', () => {
  it('Tag 4 bis 7 sagen in der Kopfzeile „online in Teams“', () => {
    for (const n of [4, 5, 6, 7]) {
      expect(seite(`/innolab/tag-${n}`), `tag-${n}`).toMatch(/class="eyebrow">[^<]*· online in Teams<\/span>/);
    }
  });

  it('keine Sätze, die den Raum voraussetzen, auf den Seiten von Tag 4 bis 6 und in der Teamaufstellung', () => {
    const scrumTeam = seite(m('scrum')).slice(seite(m('scrum')).indexOf('<h2 id="team">'));
    const texte = [...TAG_4_BIS_6.map(seite), scrumTeam].map(ohneQuellen);
    // Interview (Tag 1): die Übung im Kurs ohne Sitzordnung; echte Interviews draußen dürfen Ausdrucke haben.
    expect(seite(m('interview')).match(/Person rechts/g) ?? []).toStrictEqual([]);
    expect(texte.every((x) => x.length > 1000)).toBe(true);
    // „auf Papier“ als Bild („Fit auf Papier“) und Papierskizzen mit Foto gehen auch online; gemeint ist Papier als Ort der Arbeit.
    const raum = /im Raum|an die Tafel|Person rechts|auf dem Tisch|am Tisch|an eure Tische|am Beamer|Karteikarte|schreibt ihr auf Papier|ausgedruckt|Lego-Nachbesprechung|aus dem Lego|Beim Lego|vom Lego|mit Lego durch/gi;
    expect(texte.flatMap((x) => x.match(raum) ?? [])).toStrictEqual([]);
  });

  // Seit 26.11.2026 nachts: Tag 4 ohne Claude Code – installieren bis Tag 5, anmelden an Tag 5 gemeinsam.
  it('Claude Code bis Tag 5 installieren (anmelden an Tag 5) – auf Tag 4 vor dem Ablauf und in der Tag-3-Hausaufgabe', () => {
    const t4 = seite('/innolab/tag-4');
    const hinweis = t4.indexOf('<Callout type="info" title="Heute ohne Claude – Claude Code ab Tag 5">');
    expect(hinweis).toBeGreaterThan(0);
    expect(hinweis).toBeLessThan(t4.indexOf('<h2 id="ablauf">'));
    for (const q of [t4, seite('/innolab/tag-3')]) expect(q).toContain('href="/setup#lokal-schnellweg"');
    expect(seite('/innolab/tag-3')).toContain('href="/setup#claude-code-browser"');
    expect(t4.slice(hinweis, t4.indexOf('</Callout>', hinweis))).toContain('href="/innolab/tag-5#claude-pro-jetzt"');
    // Tag 3 sagt es einmal, im Hinweis zur Einrichtung (Code-Review #437).
    expect(seite('/innolab/tag-3').match(/Tag 4 ist online/g)).toHaveLength(1);
  });
});

describe('Lego4Scrum dieses Kursjahr stillgelegt (NDU-72)', () => {
  it('kein Lego-Block an Tag 4; Agil & Scrum bis 17:15, dann Origin Story (Prototyp weiterbauen ist seit 27.11. freiwillige Hausaufgabe)', () => {
    const t4 = seite('/innolab/tag-4');
    expect(t4).not.toMatch(/<Block[^>]*title="Lego4Scrum"/);
    expect(t4).toContain('<Block time="16:35–17:15" type="konzept" title="Agil & Scrum"');
    expect(t4).not.toContain('title="Prototyp weiterbauen / Puffer"');
    expect(t4).toContain('<Block time="17:15–17:30" type="plenum" title="Origin Story & Hausaufgabe"');
    expect(t4).toContain('(Lego4Scrum ist dieses Kursjahr nicht dabei)');
  });

  it('die Lego-Folien bleiben im Quelltext, abgeschaltet mit LEGO4SCRUM_AKTIV = false; kein Hinweis-Callout mehr', () => {
    const s = seite(m('scrum'));
    expect(s).toMatch(/^const LEGO4SCRUM_AKTIV = false;$/m);
    expect(s).not.toContain('Lego4Scrum: dieses Kursjahr nicht genutzt');
    const von = s.indexOf('{LEGO4SCRUM_AKTIV && (<>');
    expect(von).toBeGreaterThan(0);
    const block = s.slice(von, s.indexOf('</>)}', von));
    for (const id of ['lego', 'vision', 'produkt-board', 'lego-sprint', 'review-1', 'nachbesprechung']) expect(block, id).toContain(`<h2 id="${id}">`);
    // Außerhalb des Blocks verweist nichts auf seine Anker (sonst ein toter Link, solange er abgeschaltet ist).
    expect(s.replace(block, '').match(/href="#(lego|vision|produkt-board|lego-sprint|review-1|nachbesprechung)"/g) ?? []).toStrictEqual([]);
  });

  it('Prüfliste und Vorlage ohne Lego; Dauer der Methode = Agil an Tag 4 + Team an Tag 5', () => {
    const scrum = METHODEN.find((x) => x.slug === 'scrum')!;
    expect(scrum.pruefliste!.map((p) => p.id)).not.toContain('scrum-lego');
    expect(scrum.dauer).toBe(40 + 40);
    expect(seite(m('scrum'))).not.toMatch(/## Aus Lego4Scrum/);
    expect(seite(m('scrum'))).toContain('<h2 id="vorgehen">So geht ihr vor (80 min)</h2>');
  });

  // Seit dem Umbau von Tag 5 (12.12.2026): Störfall optional; seit 11.12.2026 spät unter #bauen (ohne Sprint-Folie). Seit 11.12.2026 ist der Einstieg reine
  // Theorie ohne Uhr: Der Block im Ablauf hat 10 Minuten, die Folien keinen Timer.
  it('Tag 5: Störfall ohne Lego-Bezug, Krivitsky nur als Quelle der Idee; die Theorie zur Karte E1 steht nur im Handout, keine Uhr', () => {
    const t5 = seite('/innolab/tag-5');
    const stoer = t5.slice(t5.indexOf('<Callout type="info" title="Wofür die Störung gut ist">'), t5.indexOf('</Callout>', t5.indexOf('title="Wofür die Störung gut ist"')));
    expect(stoer).toContain('Störungen mit Absicht einzubauen, stammt von Alexey Krivitsky');
    expect(stoer).not.toMatch(/scrum#nachbesprechung|Markus hat/);
    expect(t5).not.toContain('Ein Testbefund aus dem Debrief');
    const theorie = t5.slice(t5.indexOf('<h2 id="debrief">'), t5.indexOf('<h2 id="claude-pro-jetzt">'));
    expect(theorie).toContain('<h2 id="debrief">Eine Experiment-Karte lesen</h2>');
    expect(theorie).not.toContain('<Timer');
    // Seit 11.12.2026 spät nur im Handout, ohne eigenen Block im Ablauf.
    expect(t5).not.toContain('title="Eine Experiment-Karte lesen"');
  });

  it('Ab hier: Tag 5 – an Tag 4 geht es nach Scrum um 17:15 direkt in die Origin Story', () => {
    const s = seite(m('scrum'));
    // Seit 26.11.2026 eine Folie (Audit Tag 4): → führt von hier in den Abschluss von Tag 4.
    const von = s.indexOf('<Folie weiter="/innolab/tag-4#abschluss" weiterTitel="Abschluss Tag 4">');
    expect(von).toBeGreaterThan(0);
    const ab = s.slice(von, s.indexOf('</Folie>', von));
    // Review 3 #448: Titel für Tag 4, nicht „Ab hier: Tag 5“.
    expect(ab).toContain('<h2 id="weiter-tag-4">Weiter heute: Origin Story und Hausaufgabe</h2>');
    // Satz und Uhrzeit nur im Beamer (Review 2 #448): im Handout läse sich „Jetzt: Origin Story“ an Tag 5 falsch.
    expect(ab).toContain('<p class="folie-satz nur-beamer">Teamaufstellung und Definition of Done folgen an Tag 5.</p>');
    expect(ab).toContain('<p class="nur-beamer">Jetzt: Origin Story und Hausaufgabe. Den Prototyp baut Claude Code an Tag 5 aus euren Skizzen.</p>');
    expect(ab).toContain('An Tag 4 folgt jetzt der <a href="/innolab/tag-4#abschluss">Abschluss mit der Origin Story</a> (<a href="/innolab/tag-4#hausaufgabe">Hausaufgabe</a>). Gebaut wird der Prototyp an Tag 5: Claude Code baut Slice 1 aus euren Skizzen (<a href="/innolab/tag-5#bauen-skizzen">Tag 5, Bauen</a>).');
  });

  it('die Lego-Auflösungen springen dieses Kursjahr nicht von selbst auf: Zeitpunkt nach dem letzten Kurstag', () => {
    const s = seite(m('scrum'));
    const ab = [...s.matchAll(/<Aufloesung ab=\{(\w+)\}/g)].map((x) => x[1]);
    expect(ab).toStrictEqual(['AB_LEGO', 'NACH_REVIEW_1', 'NACH_LEGO']);
    const wert = (name: string) => s.match(new RegExp(`const ${name} = ([A-Z_]+|'[^']+');`))?.[1];
    const datum = (name: string): string => { const w = wert(name)!; return w.startsWith("'") ? w.slice(1, -1) : datum(w); };
    const letzterTag = TAGE.at(-1)!.datum!;
    for (const name of ab) expect(datum(name) > `${letzterTag}T23:59`, name).toBe(true);
  });

  it('Scrum lernt ihr an der Kaffeebar und im Team – nicht im Spiel', () => {
    expect(METHODEN.find((x) => x.slug === 'scrum')!.ki).toBe('Keine Rolle – Scrum lernt ihr an der Kaffeebar und im Team.');
  });
});
