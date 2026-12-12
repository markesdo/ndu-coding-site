import { darfKopierbarSein } from './kopieren';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bloeckeAus, folienAus, hhmm, quellenAusGlob } from './begleiter';
import { METHODEN } from '../components/methoden';
import { NOTIZEN } from '../data/begleiter';
import { DEPLOY_DURCH_CLAUDE, FIGMA_CHECK, INNOLAB_REPOS, SETUP_MAC_ZEILE, SUPABASE_PRUEFFRAGE, setupMacZeile } from '../components/kurs-befehle';
import { TAKT_STATIONEN } from '../components/issue-takt';
import { INNOLAB_PRODUKTE, produktEinrichten } from '../components/innolab-produkte';

// Entscheidung Markus 26.11.2026 nachts: Tag 4 ganz ohne Claude – der Prototyp entsteht auf Papier. Claude Pro und Claude
// Code richten alle an Tag 5 gemeinsam ein, als eigener Block vor der ersten Nutzung (Backlog: Issues nach Linear), und am
// Nachmittag baut Claude Code Slice 1 nach den Papier-Skizzen. Vorher (26.11.–27.11.) stand der Block an Tag 4 um 11:00
// auf der Experiment-Seite (tag-4-claude-pro.test.ts).
const quellen = quellenAusGlob(import.meta.glob('/src/pages/innolab/**/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>);
const seite = (p: string) => quellen[p] ?? '';
const folie = (p: string, id: string) => {
  const q = seite(p);
  const a = q.indexOf(`<h2 id="${id}">`);
  return a < 0 ? '' : q.slice(a, q.indexOf('</Folie>', a));
};
// Das öffnende <Folie …> vor einer Überschrift.
const folienTag = (p: string, id: string) => {
  const q = seite(p);
  const a = q.indexOf(`<h2 id="${id}">`);
  const auf = q.lastIndexOf('<Folie', a);
  return q.slice(auf, q.indexOf('>', auf) + 1);
};
const setup = () => readFileSync(new URL('../pages/setup.astro', import.meta.url), 'utf8');
const T4 = '/innolab/tag-4';
const T5 = '/innolab/tag-5';
const EX = '/innolab/methoden/experiment';
const ohneKommentare = (q: string) => q.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
// Was im Beamer zu sehen ist: alle Folien einer Seite ohne Handout und Kommentare.
const beamer = (p: string) =>
  (ohneKommentare(seite(p)).match(/<Folie\b[\s\S]*?<\/Folie>/g) ?? []).map((f) => f.replace(/<div class="nur-handout">[\s\S]*?<\/div>\s*(?=<\/Folie>|$)/, '').replace(/<p class="nur-handout">[\s\S]*?<\/p>/g, '')).join('\n');

describe('Tag 4 ohne Claude (Markus 26.11.2026 nachts)', () => {
  it('der Ablauf von Tag 4 nennt weder Claude Pro noch Claude Code; die Experiment-Karte beginnt direkt nach dem Geschäftsmodell', () => {
    const t4 = seite(T4);
    const ablauf = t4.slice(t4.indexOf('<h2 id="ablauf">'), t4.indexOf('</div>', t4.indexOf('<div class="schedule"')));
    expect(ablauf.length).toBeGreaterThan(1000);
    expect(ablauf.match(/Claude/g) ?? []).toStrictEqual([]);
    const b = bloeckeAus(t4);
    const gm = b.findIndex((x) => x.titel === 'Geschäftsmodell');
    expect(b[gm + 1]).toMatchObject({ titel: 'Experiment-Karte', von: b[gm].bis });
    expect(t4).not.toContain('experiment#claude-pro-jetzt');
  });

  it('die Experiment-Seite hat keine Claude-Pro-Folien mehr; ihre erste Folie ist die Theorie', () => {
    const q = seite(EX);
    expect(q).not.toMatch(/id="claude-pro-jetzt"|id="claude-code-opus"/);
    expect(folienAus(EX, q)[0].id).toBe('annahmen-der-idee');
  });

  it('keine Folie von Tag 4 schickt Studierende in Claude Code oder zu /model opus', () => {
    const pfade = [T4, ...['value-map', 'concept-story', 'geschaeftsmodell', 'experiment', 'story-map', 'usage-story', 'prototyp-spike'].map((x) => `/innolab/methoden/${x}`)];
    const funde = pfade.flatMap((p) => {
      const b = beamer(p);
      expect(b.length, p).toBeGreaterThan(500);
      return (b.match(/\/model opus|Claude Code (öffnen|starten|baut –|, mit Opus)|<code>claude<\/code>/g) ?? []).map((m) => `${p}: ${m}`);
    });
    expect(funde).toStrictEqual([]);
    // Code-Review #459: auch im Handout der Tag-4-Seiten kein /model opus und kein „in Claude Code“ als Ort der Arbeit –
    // nur die Vorschau auf Tag 5 (Feld „Für Claude Code (an Tag 5 …)“ und der Hinweis „An Tag 5 baut Claude Code daraus“).
    const handout = pfade.flatMap((p) => {
      const q = ohneKommentare(seite(p)).replace('Für Claude Code (an Tag 5, mit Opus – /model opus)', '');
      return (q.match(/\/model opus|in Claude Code <code>/g) ?? []).map((m) => `${p}: ${m}`);
    });
    expect(handout).toStrictEqual([]);
    // Die Story Map fragt Claude nicht mehr, auch nicht zu Hause (seit 27.11.2026 ohne „Annahmen hinter Slice 1“).
    expect(folie('/innolab/methoden/story-map', 'schritt-festhalten')).toContain('<h2 id="schritt-festhalten">11 · Fertig auf Miro</h2>');
    expect(seite('/innolab/methoden/story-map')).not.toContain('Annahmen hinter Slice 1');
  });

  // Entscheidung Dozent 27.11.2026: Die freiwillige Claude-Hausaufgabe auf den Tag-4-Seiten fällt weg. „Prüfen“ bleibt als
  // Selbstprüfung mit der Prüfliste (Selbstpruefung.astro, dieselbe Checklisten-ID wie ClaudePruefung); die Methoden von
  // Tag 2 und 3 prüfen weiter mit Claude – außer der Value Map (Tag 3, an Tag 4 nachgeholt; Entscheidung Dozent 27.11.2026):
  // Sie prüft ebenfalls nur selbst.
  it('Tag-4-Seiten und Value Map: Prüfen nur selbst – kein claude.ai, kein ClaudePruefung, kein Claude-Prompt; Tag 2 und 3 behalten ihre', () => {
    const tag4 = ['concept-story', 'geschaeftsmodell', 'experiment', 'story-map', 'usage-story', 'prototyp-spike'];
    for (const slug of [...tag4, 'value-map']) {
      const q = seite(`/innolab/methoden/${slug}`);
      expect(q, slug).not.toMatch(/claude\.ai|ClaudePruefung|<Prompt\b[^>]*label="[^"]*(Prüfen lassen|zu Hause)|Zu Hause, in|Wer mag, lässt zu Hause/);
      const a = q.indexOf('<h2 id="pruefen">Prüfen</h2>');
      expect(a, slug).toBeGreaterThan(0);
      const pruefen = q.slice(a, q.indexOf(`<Selbstpruefung slug="${slug}" />`, a));
      expect(pruefen, slug).toContain('Prüft selbst mit der Liste unten und hakt ab, was erfüllt ist.');
      expect(pruefen.length, slug).toBeLessThan(400);
    }
    // Die Methoden-Karte (und methode_erklaeren im Werkstatt-Connector) nennt die gestrichenen Prompts nicht mehr. Was Claude
    // mit Connector an einem Bild prüfen kann, bleibt dort beschrieben (Code-Review #470: kein „keine Rolle“ gegen die
    // Server-Anweisung, die Tag-4-Bilder weiter prüfen lässt).
    expect(METHODEN.filter((x) => tag4.includes(x.slug)).map((m) => m.ki).filter((ki) => /Gegenprobe|Annahmen hinter/.test(ki))).toStrictEqual([]);
    // Selbstprüfung hakt an derselben Liste wie ClaudePruefung ab (gleiche Checklisten-ID), ohne Prompt.
    const selbst = readFileSync(new URL('../components/Selbstpruefung.astro', import.meta.url), 'utf8');
    expect(selbst).toContain('<Checklist id={pruefChecklisteId(m)} items={m.pruefliste.map((p) => p.text)} ids={m.pruefliste.map((p) => p.id)} />');
    expect(selbst).not.toMatch(/Prompt|claude\.ai/);
    // Value Map: auch der Ablauf (vorgehen-fit) und die Begleiter-Notiz schicken nicht mehr zur Claude-Prüfung, sondern zur Liste.
    const vm = seite('/innolab/methoden/value-map');
    expect(vm).not.toMatch(/Prüfung mit Claude|nach dem Kurstag/);
    expect(vm).toContain('Geprüft wird selbst, mit der Liste unter „Prüfen“.</p>');
    const vmNotiz = JSON.stringify(NOTIZEN['/innolab/methoden/value-map'] ?? {});
    expect(vmNotiz.length).toBeGreaterThan(1000);
    expect(vmNotiz).not.toMatch(/Claude/);
    expect(vmNotiz).toContain('Prüfen selbst mit der Prüfliste.');
    // Tag 2 und 3 (ohne die Value Map) prüfen weiter mit Claude.
    const frueher = METHODEN.filter((m) => (m.tag === 2 || m.tag === 3) && m.slug !== 'value-map' && m.pruefliste && !m.stillgelegt && seite(`/innolab/methoden/${m.slug}`).includes('<h2 id="pruefen">'));
    expect(frueher.map((m) => m.slug)).toEqual(expect.arrayContaining(['synthese', 'journey-map', 'ziel-chance', 'kundenprofil', 'hmw', 'ideation']));
    for (const m of frueher) {
      const q = seite(`/innolab/methoden/${m.slug}`);
      expect(q, m.slug).toContain(`<ClaudePruefung slug="${m.slug}"`);
      expect(q, m.slug).not.toContain('<Selbstpruefung');
    }
    expect(readFileSync(new URL('../components/ClaudePruefung.astro', import.meta.url), 'utf8')).toContain('In claude.ai ein neues Gespräch öffnen');
  });

  it('Tag 4: Hinweis „Claude Code ab Tag 5“ vor dem Ablauf – installieren bis Tag 5, Pro gemeinsam an Tag 5', () => {
    const t4 = seite(T4);
    const hinweis = t4.indexOf('<Callout type="info" title="Heute ohne Claude – Claude Code ab Tag 5">');
    expect(hinweis).toBeGreaterThan(0);
    expect(hinweis).toBeLessThan(t4.indexOf('<h2 id="ablauf">'));
    const text = t4.slice(hinweis, t4.indexOf('</Callout>', hinweis));
    expect(text).toContain('Installiert es bis Tag 5 auf eurem Mac (<a href="/setup#lokal-schnellweg">mit dem Setup-Skript</a>)');
    expect(text).toContain('href="/innolab/tag-5#claude-pro-jetzt"');
    expect(t4).not.toMatch(/Vor Tag 4: Claude Code installieren|um 11:00 gemeinsam/);
  });
});

// Umbau 11./12.12.2026 (Änderungsliste Tag 5, v1–v4 und Nachtrag Technik-Entscheidung): Start 09:15, kein Debrief, keine
// Teamaufstellung, kein Planning zu dritt. Jede*r richtet ein neues Repo aus der Vorlage ein; die Regeln für Claude holt der
// Start-Check als docs/INNOLAB.md von der Site. Folien-ids debrief, claude-pro-jetzt, linear-einrichten, bauen-skizzen und
// stoerfall bleiben, weil andere Seiten darauf zeigen.
const INNOLAB = readFileSync(new URL('../../public/innolab/INNOLAB.md', import.meta.url), 'utf8');
// Erster Prompt in der README der Vorlage (Schritt 4 „App starten“); tag-5#vercel und das Cheat Sheet nutzen ihn wörtlich.
const APP_STARTEN = 'Starte die App und sag mir, wie ich sie im Browser öffne.';
// Quelltext einer Bilder-Liste (const NAME = [ … ];) auf tag-5.
const liste = (name: string) => {
  const q = seite('/innolab/tag-5');
  const a = q.indexOf(`const ${name} = [`);
  return a < 0 ? '' : q.slice(a, q.indexOf('];', a));
};
const konst = (p: string, name: string) => seite(p).match(new RegExp(`const ${name} = \`([^\`]+)\`;`))?.[1] ?? '';
// Die zwei Prompts „Design übernehmen“ setzen den gemeinsamen Teil ein; konst() liest den Quelltext wörtlich.
const voll = (n: string) => konst(T5, n).replace('${UEBERNEHMEN_GEMEINSAM}', konst(T5, 'UEBERNEHMEN_GEMEINSAM'));

describe('Tag 5: Ablauf nach dem Umbau (12.12.2026)', () => {
  // Seit 11.12.2026 spät (Markus): Die Theorie zur Karte E1 steht nur im Handout, der Tag beginnt um 09:15 mit dem Einrichten;
  // Design ist eine Folie (13:15–13:50), das Sprint-Ziel steht im Backlog-Prompt, das erste Bauen beginnt um 13:50.
  it('Ablauf 09:15–17:00: Einrichten, DoD, Backlog, Kriterien, Puffer, Design, Bauen', () => {
    const b = bloeckeAus(seite(T5));
    expect(b[0]).toMatchObject({ von: 9 * 60 + 15, titel: 'Einrichten', href: '#claude-pro-jetzt' });
    expect(b.map((x) => `${hhmm(x.von)}–${hhmm(x.bis)} ${x.titel} ${x.href ?? ''}`)).toStrictEqual([
      '09:15–10:10 Einrichten #claude-pro-jetzt',
      '10:10–10:15 Definition of Done #dod',
      '10:15–10:25 Pause ',
      '10:25–11:00 Backlog aus Issues /innolab/methoden/backlog',
      '11:00–11:20 Akzeptanzkriterien /innolab/methoden/akzeptanzkriterien',
      '11:20–12:15 Technik und Datenbank #technik',
      '12:15–13:15 Mittagspause ',
      '13:15–13:50 Design #design-system',
      '13:50–14:30 Bauen #bauen-skizzen',
      '14:30–14:40 Pause ',
      '14:40–15:35 Bauen #bauen',
      '15:35–15:45 Pause ',
      '15:45–16:45 Bauen #bauen',
      '16:45–17:00 Abschluss #abschluss',
    ]);
    expect(seite(T5)).toContain('Samstag, 12. Dezember 2026 · 09:15–17:00 · online in Teams');
    // Gestrichen: Debrief, Teamaufstellung, Schneiden als Block, Planning zu dritt, docs/TEAM.md und docs/SPRINTS.md.
    const t5 = ohneKommentare(seite(T5));
    expect(t5).not.toMatch(/scrum#team|docs\/TEAM\.md|docs\/SPRINTS\.md|Test-Debrief|Issues aus allen drei Produkten|Pull Requests der anderen|Du mergst nichts|mergen tust du nicht/);
    expect(t5).not.toContain('linear.app/leihbar-team/project/');
  });

  it('Folien in Beamer-Reihenfolge mit den alten ids; #faden und #methoden stehen vor der ersten Folie', () => {
    expect(folienAus(T5, seite(T5)).map((f) => f.id)).toStrictEqual([
      'claude-pro-jetzt', 'was-macht-was', 'repo', 'repo-oeffnen', 'repo-einladen', 'claude-starten', 'vercel', 'linear-einrichten', 'dod', 'technik', 'datenbank', 'design-system', 'bauen-skizzen',
    ]);
    expect(folienTag(T5, 'dod')).toBe('<Folie weiter="/innolab/methoden/backlog" weiterTitel="Backlog aus Issues">');
    expect(folienTag(T5, 'technik')).toBe('<Folie zurueck="/innolab/methoden/akzeptanzkriterien#vorgehen">');
    expect(folienTag(T5, 'bauen-skizzen')).toBe('<Folie weiter="#abschluss" weiterTitel="Abschluss">');
    for (const id of ['claude-pro-jetzt', 'was-macht-was', 'repo', 'repo-oeffnen', 'repo-einladen', 'claude-starten', 'linear-einrichten', 'vercel', 'datenbank', 'design-system']) expect(folienTag(T5, id), id).toBe('<Folie>');
    const t5 = seite(T5);
    const erste = t5.indexOf('<Folie');
    for (const id of ['ablauf', 'alles-da', 'faden', 'methoden']) expect(t5.indexOf(`<h2 id="${id}">`), id).toBeLessThan(erste);
    expect(t5.indexOf('<h2 id="alles-da">')).toBeGreaterThan(t5.indexOf('<h2 id="ablauf">'));
    // Störfall bleibt als Anker (sprint.astro zeigt darauf); seit 11.12.2026 spät ohne Sprint-Folie unter #bauen, nicht im Beamer.
    const bauen = t5.slice(t5.indexOf('<h2 id="bauen">'), t5.indexOf('<h2 id="abschluss">'));
    expect(bauen).toContain('<h3 id="stoerfall">Optional: ein Störfall</h3>');
    expect(t5).not.toContain('Ein Testbefund aus dem Debrief');
    expect(seite('/innolab/methoden/sprint')).toContain("next={{ href: '/innolab/tag-5#stoerfall', t: 'Tag 5 · Störfall' }}");
    // Die Kette des Tages: tag-5 → Backlog → Akzeptanzkriterien → tag-5#technik.
    expect(seite('/innolab/methoden/akzeptanzkriterien')).toContain("next={{ href: '/innolab/tag-5#technik', t: 'Tag 5 · Technik-Entscheidung' }}");
    expect(seite(T5)).toContain("next={{ href: '/innolab/methoden/backlog', t: 'Backlog aus Issues' }}");
  });

  it('Claude Pro: zwei Schritte, wer Pro hat, macht mit Schritt 3 weiter – dem ersten Schritt auf #repo', () => {
    const pro = folie(T5, 'claude-pro-jetzt');
    const schritte = (x: string) => [...x.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1]);
    expect(schritte(pro)).toStrictEqual(['Claude Pro neu abschließen,', 'Gleich wieder kündigen:']);
    expect(pro).toContain('<strong>Ihr habt schon Pro oder Max?</strong> Dann nichts abschließen, nichts kündigen: weiter mit Schritt 3.');
    expect(pro).toContain('21,60 €');
    expect(pro).toContain('Pro läuft trotzdem bis etwa 12. Jänner.');
    expect(pro).toContain('keine Erstattung anfordern');
    const repo = folie(T5, 'repo');
    expect(repo).toContain('<ol class="gross" start="3">');
    expect(schritte(repo)).toStrictEqual(['Vorlage:']);
    // Vorlage seit 11.12.2026 abends: ndu-innolab-projekt (mit docs/INNOLAB.md und Erlaubnissen). Seit 11.12.2026 nachts eigene
    // Screenshots der Innolab-Vorlage: eine Liste REPO_BILDER für die Schritte im Handout und die Bilder im Beamer.
    expect(repo).toContain('<a href="https://github.com/markesdo/ndu-innolab-projekt" target="_blank" rel="noopener">markesdo/ndu-innolab-projekt</a> → <em>Use this template</em>');
    expect(repo).not.toContain('href="https://github.com/markesdo/ndu-projekt"');
    // Seit 11.12.2026 feste Repo-Namen je Produkt statt „klein, mit Bindestrich“: als Kopier-Chips im Schritt 3, der im
    // Beamer und im Handout steht (weder nur-beamer noch nur-handout).
    const schritt3 = repo.slice(repo.indexOf('<ol class="gross" start="3">'), repo.indexOf('</ol>', repo.indexOf('<ol class="gross" start="3">')));
    // Seit 11.12.2026 nachts aus einer Liste (INNOLAB_REPOS in kurs-befehle.ts), dieselbe wie für die Zeilen auf #repo-oeffnen.
    expect(INNOLAB_REPOS.map((r) => `Produkt ${r.produkt} ${r.name}`)).toStrictEqual([
      'Produkt 1 grundriss-einrichtung', 'Produkt 2 leihdir', 'Produkt 3 outfit-schrank',
    ]);
    expect(schritt3).toContain('{INNOLAB_REPOS.map((r) => <li>Produkt {r.produkt}: <code data-kopieren>{r.name}</code></li>)}');
    expect(schritt3).not.toMatch(/nur-(beamer|handout)/);
    expect(seite(T5)).not.toContain('klein, mit Bindestrich');
    expect(repo).toContain('<p><strong>Warum feste Namen:</strong> Markus erkennt euer Repo sofort');
    expect(repo).toContain('<Schritte id="innolab-repo" nummer="3" steps={REPO_BILDER} />');
    const bilder = liste('REPO_BILDER');
    expect([...bilder.matchAll(/bild\('([^']+)'\)/g)].map((m) => m[1])).toStrictEqual(['innolab/repo-1-template', 'innolab/repo-2-menue', 'innolab/repo-3-formular']);
    expect(bilder).toContain('Oben muss <code>markesdo/ndu-innolab-projekt</code> als Vorlage stehen. <em>Owner</em>: euer eigenes Konto.');
    expect([...bilder.matchAll(/marks: \[([^\]]*)\]/g)].map((m) => (m[1].match(/\{ x:/g) ?? []).length)).toStrictEqual([1, 1, 3]);
    // Kein Hinweis mehr, dass die Bilder die alte Vorlage zeigen – weder im Handout noch im Begleiter.
    expect(seite(T5)).not.toMatch(/im Bild (steht noch|die ältere Vorlage)|zeigen noch die alte Vorlage/);
    expect(JSON.stringify(NOTIZEN[T5].repo)).not.toContain('Bilder zeigen sie noch');
    // Beamer: Schritt 3, dann die drei Bilder (nur im Beamer, je ein data-schritt).
    expect(repo.indexOf('<BeamerBilder bilder={REPO_BILDER} />')).toBeGreaterThan(repo.indexOf('<ol class="gross" start="3">'));
    expect(repo).toContain('nicht Leihbar, nicht euer Werkstatt-Ordner „2026-…“');
    // Kein /model am Morgen (Vorlage startet mit Sonnet); Opus erst ab 13:15.
    const morgen = ['debrief', 'claude-pro-jetzt', 'repo', 'repo-oeffnen', 'repo-einladen', 'claude-starten', 'vercel', 'linear-einrichten', 'dod', 'technik'].map((id) => folie(T5, id)).join('\n');
    expect(morgen).not.toContain('/model opus');
    for (const r of INNOLAB_REPOS) {
      const einrichten = produktEinrichten(r.produkt);
      expect(einrichten).toContain('Schreib docs/PRODUKT.md mit genau diesem Text – nichts weglassen, nichts dazuerfinden.');
      expect(einrichten).toContain('Zeig mir zuerst, was du schreibst und wo du ersetzt, und warte auf mein Okay.');
      expect(einrichten).toContain('Kein Brainstorm und keine Issues');
    }
  });

  it('Start-Check: Repo-Name und falsches Repo, Collaborator, INNOLAB.md holen und in CLAUDE.md eintragen; Supabase hält nicht auf', () => {
    const l = folie(T5, 'linear-einrichten');
    expect([...l.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual(['Linear im Browser:', 'Claude mit Linear verbinden:', 'Start-Check im neuen Repo:']);
    expect(l).toContain('<ol class="gross" start="11">');
    expect(l).toContain('Konten habt ihr aus dem Coding-Kurs.');
    expect(l).toContain('<Prompt label="Start-Check · Claude Code">{START_CHECK}</Prompt>');
    // Ende des Einrichtens: lokal, live im Browser und „Alles grün“ (Markus 12.12.2026: das Handy ist beim Einrichten optional).
    expect(l).toContain('<p class="wo-fertig"><strong>Fertig, wenn:</strong> <code>localhost</code> und die <code>….vercel.app</code>-Adresse in eurem Browser aufgehen und Claude „Alles grün“ meldet – um 10:10 sagt ihr die Zeile laut.');
    expect(l).toContain('href="https://linear.app/leihbar-team/team/INN/projects"');
    expect(seite(T5)).not.toMatch(/\/ndu-linear/);
    const check = konst(T5, 'START_CHECK');
    expect(check.length).toBeGreaterThan(3000);
    expect(check).toContain('wie das Repo auf GitHub heißt');
    expect(check).toContain('Das Repo ist rot, wenn es leihbar, prop-calc oder schichtplan heißt, wenn sein Name mit „2026-“ beginnt');
    expect(check).toContain('oder wenn in docs/BACKLOG.md schon Issues aus dem Coding-Kurs stehen');
    expect(check).toContain('gh api repos/BESITZER/NAME/collaborators/markesdo');
    expect(check).toContain('gh api repos/BESITZER/NAME/invitations (steht markesdo dort, ist die Einladung offen – das zählt auch als grün)');
    // Repo aus der Innolab-Vorlage: Dateien da → nur grün melden, nichts holen, CLAUDE.md nicht anfassen. curl nur als Rückfall.
    expect(check).toContain('Ist alles aus Schritt 4 schon da, sind sie grün, und du änderst an ihnen nichts. Nur was fehlt (ein Repo aus der älteren Vorlage), holst du nach:');
    expect(check).toContain('docs/INNOLAB.md fehlt oder beginnt nicht mit „# Innolab“: curl -fsSL ${INNOLAB_URL} -o docs/INNOLAB.md');
    expect(check).not.toContain('holst du immer neu');
    // Die Adresse im Start-Check ist die öffentliche Site aus astro.config.mjs plus der Pfad der Datei in public/.
    const site = readFileSync(new URL('../../astro.config.mjs', import.meta.url), 'utf8').match(/\bsite: '([^']+)'/)?.[1];
    expect(site).toBe('https://ndu.datamonkeys.ai');
    expect(seite(T5)).toContain(`const INNOLAB_URL = '${site}/innolab/INNOLAB.md';`);
    expect(check).toContain('danach muss die erste Zeile mit „# Innolab“ beginnen');
    expect(INNOLAB.startsWith('# Innolab')).toBe(true);
    expect(check).toContain('„In diesem Repo gilt docs/INNOLAB.md; wo sie CLAUDE.md oder docs/LINEAR.md widerspricht, gilt docs/INNOLAB.md.“');
    expect(check).toContain('Fehlende Zeilen „@docs/LINEAR.md“ oder „@docs/INNOLAB.md“');
    expect(check).toContain('Unter „Projektstruktur“ kommt die Zeile „docs/INNOLAB.md — Regeln für das Innolab (gehen vor)“');
    expect(check).toContain('docs/LINEAR.md fehlt: curl -fsSL https://raw.githubusercontent.com/markesdo/ndu-innolab-projekt/main/docs/LINEAR.md -o docs/LINEAR.md');
    expect(check).toContain('Issues: Linear · Team INN · Projekt [Name meines Projekts, genau wie in Linear]');
    expect(check).toContain('In Linear legst du nichts an.');
    expect(check).toContain('Bin ich nicht auf main, sag das; dann schlägst du in Schritt 6 keine Änderung vor, sondern sagst mir, wie ich auf main wechsle (git switch main)');
    expect(check).toContain('Team INN ist grün, wenn du das Team siehst und es dort den Status „In Review“ gibt.');
    expect(check).toContain('„Alles grün“ nur, wenn Repo, GitHub, Linear-Verbindung, Team INN, mein Projekt, docs/LINEAR.md und docs/INNOLAB.md grün sind');
    expect(check).toContain('Collaborator, Supabase-Einträge und Werkstatt zeigst du in der Tabelle, sie halten den Check aber nicht auf');
    expect(check).toContain('Gibt es noch keine, ist das kein Fehler: Das Supabase-Projekt kommt später am Tag.');
    expect(check).toContain('committe nur sie mit der Nachricht „Linear: Team INN, Projekt [Name]“ und push den Commit zu GitHub (git push). Klappt der Push nicht, sag in einem Satz, warum, und melde „Hängt bei: GitHub“.');
    // v2 #12: keine Zeile zu ANTHROPIC_API_KEY (Claude Code warnt selbst).
    expect(check).not.toContain('ANTHROPIC_API_KEY');
  });

  it('Einrichten endet lokal und auf Vercel: #vercel steht zwischen #repo und #linear-einrichten, Import im Dashboard zuerst', () => {
    const v = folie(T5, 'vercel');
    expect(v).toContain('<h2 id="vercel">Eure App: lokal und im Netz</h2>');
    expect([...v.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual(['Lokal starten:', 'Vercel durch Claude:', 'Im Browser öffnen:']);
    // Seit 12.12.2026: Die Kurzfassung steht nur im Beamer; das Handout erzählt die Schritte unter <h3>.
    expect(v).toContain('<ol class="gross nur-beamer" start="8">');
    expect(v).not.toContain('href="/neues-projekt#starten"');
    // Claude startet die App; der Deploy-Prompt kommt zuerst, anmelden nur, wenn Claude fragt (kein /mcp auf der Folie).
    expect(v).toContain('<li data-schritt><strong>Lokal starten:</strong> Prompt „App starten“ aus dem Handout – Claude startet die App und nennt die Adresse.</li>');
    expect(v).toContain('<li data-schritt><strong>Vercel durch Claude:</strong> Prompt „Deploy durch Claude“ aus dem Handout. Plan lesen: Steht dort euer Repo, „Okay“.</li>');
    expect(v.slice(0, v.indexOf('<div class="nur-handout">'))).not.toMatch(/\/mcp|npm run dev|zweites Terminal/);
    expect(v).toContain('<Prompt label="Deploy durch Claude · Claude Code">{DEPLOY_INNOLAB}</Prompt>');
    expect(beamer(T5)).not.toContain('Add New…');
    expect(v).toContain('<p class="small">Klappt der Deploy nicht: auf <a href="https://vercel.com/dashboard" target="_blank" rel="noopener">vercel.com</a> <em>Add New… → Project</em> → euer neues Repo → <em>Import</em> → <em>Deploy</em>.</p>');
    expect(v).toContain('Die Adresse unter <em>Domains</em> ist öffentlich.');
    // Der Puffer um 11:20 hat kein Vercel mehr.
    expect(folie(T5, 'technik')).toContain('<p class="nur-beamer small">Weiter: die Datenbank.</p>');
  });

  // Seit 12.12.2026 steht supabase in der .mcp.json der Vorlage: #datenbank hat kein /ndu-commit mehr.
  it('Datenbank ohne /ndu-commit (.mcp.json kommt aus der Vorlage); HTML-Export aus Downloads, nicht ins Repo; Push und Merge ohne Rückfrage', () => {
    const d = folie(T5, 'datenbank');
    expect(d).not.toContain('/ndu-commit');
    const b = folie(T5, 'bauen-skizzen');
    expect(b).toContain('Claude liest die Datei aus dem Ordner Downloads – nicht ins Repo legen');
    expect(b).not.toContain('in den Projektordner ziehen');
    // Vorlage ndu-innolab-projekt (df3f56b): Push, Pull Request und Merge ohne Rückfrage; Gefährliches sperrt ein Hook.
    expect(b).toContain('In der Innolab-Vorlage pusht Claude, öffnet den Pull Request und mergt, ohne zu fragen.');
    expect(b).toContain('meldet Claude „Gesperrt in der Innolab-Vorlage“: Markus rufen');
    expect(b).toContain('In einem Repo aus der älteren Vorlage fragt Claude bei Push, Pull Request und Merge');
    expect(INNOLAB).toContain('lies ihn aus dem Ordner Downloads – leg ihn nicht ins Repo');
    expect(INNOLAB).toContain('Ist die einzige Änderung `.mcp.json`');
  });

  // Seit 11.12.2026 (Markus): keine eigenen Karten, kein Test – der Einstieg ist reine Theorie an der Karte E1 der Kaffeebar.
  // Seit 11.12.2026 spät nur im Handout (Tag 4 hat die Karte schon behandelt, E1 läuft nicht): keine Folie, nicht in der Kette.
  const abschnitt = (id: string) => {
    const q = seite(T5);
    const a = q.indexOf(`<h2 id="${id}">`);
    const ende = [q.indexOf('<h2 id=', a + 5), q.indexOf('{/* 09:15–10:10 Einrichten', a)].filter((x) => x > 0);
    return a < 0 ? '' : q.slice(a, Math.min(...ende));
  };
  it('#debrief steht nur im Handout, nicht in der Beamer-Kette', () => {
    const t5 = ohneKommentare(seite(T5));
    const ids = folienAus(T5, seite(T5)).map((f) => f.id);
    expect(ids).not.toContain('debrief');
    expect(t5).toMatch(/<div class="nur-handout">\s*<h2 id="debrief">/);
    expect(abschnitt('debrief')).not.toContain('data-schritt');
    expect(Object.keys(NOTIZEN[T5])).not.toContain('debrief');
  });
  it('#debrief: Karte E1 der Kaffeebar lesen – vier Zeilen, dann „Wir entscheiden vorher“ mit drei Bändern; ohne Uhr und Miro', () => {
    const f = abschnitt('debrief');
    expect(f).toContain('<h2 id="debrief">Eine Experiment-Karte lesen</h2>');
    expect(f).toContain('<p class="folie-satz">Vier Zeilen, eine Schwelle – am Beispiel der Kaffeebar.</p>');
    expect(f).toContain('<Karte label="Beispiel · Experiment-Karte E1 der Kaffeebar" text={KAFFEEBAR_KARTE_E1} />');
    const schritte = [...f.matchAll(/<li[^>]*><strong>([^<]+)<\/strong>[\s\S]*?<\/li>/g)];
    expect(schritte.map((x) => x[1])).toStrictEqual(['Wir glauben, dass …', 'Um das zu prüfen …', 'Wir messen …', 'Wir haben recht, wenn …', 'Wir entscheiden vorher']);
    expect(schritte.map((x) => x[0].match(/<span class="bsp">([^<]+)<\/span>/)?.[1] ?? '')).toStrictEqual([
      'A5: bei Schlange Aufsteller statt Automat', 'Aufsteller an der Hallentür, drei Morgen', 'Einträge am Aufsteller und Strichliste am Automaten', '10 von 30', '',
    ]);
    expect([...schritte[4][0].matchAll(/<span class="b-\w+">([^<]+)<\/span>/g)].map((x) => x[1])).toStrictEqual([
      'ab 10 → Concierge', '5–9 → wiederholen, eine Sache ändern', 'unter 5 → Wartezeit-Anzeige',
    ]);
    expect(f).toContain('Test Card, S. 44–46');
    expect(f).toContain('({THOMKE}, S. 86)');
    expect(f).not.toMatch(/<Timer|<MiroLink|<MiroFrame|Höchstens 5 Minuten|Warum ein Gespräch/);
  });

  // Seit 11.12.2026 gestrichen (Markus): der Abschnitt „Vom Zählen zur Entscheidung“. Was nach dem Zählen käme, steht auf
  // experiment#so-liefe-e1 und #lernkarte; kein Link zeigt mehr auf das alte Ziel.
  it('#debrief-danach ist weg: keine Überschrift auf Tag 5, kein Link aus src/pages', () => {
    expect(seite(T5)).not.toContain('id="debrief-danach"');
    const alle = import.meta.glob('/src/pages/**/*.{astro,md,mdx,ts}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    expect(Object.keys(alle).length).toBeGreaterThan(10);
    const verlinkt = Object.entries(alle).filter(([, q]) => q.includes('#debrief-danach')).map(([d]) => d);
    expect(verlinkt).toStrictEqual([]);
    // Wer „nach dem Zählen“ oder die Entscheidung nach dem Test (S. 61–63) nachlesen will, landet nicht mehr auf tag-5#debrief.
    expect(seite(T4)).toContain('was nach dem Zählen käme, unter <a href="/innolab/methoden/experiment#so-liefe-e1">So würde E1 laufen</a>');
    expect(seite(T4)).not.toContain('was nach dem Zählen käme, könnt ihr nachlesen (<a href="/innolab/tag-5#debrief">');
    expect(seite('/innolab/methoden/experiment')).toContain('weitermachen, umschwenken, verwerfen ({BLAND}, S. 61–63) – zum Nachlesen an der Lernkarte E1 der Kaffeebar (<a href="#lernkarte">So sähe die Lernkarte aus</a>)');
  });

  it('Puffer 11:20: Technik-Entscheidung (Stack fest, nur Zusätzliches, erst zeigen, dann ENTSCHEIDUNGEN.md), Datenbank', () => {
    const t = folie(T5, 'technik');
    expect(t).toContain('<p class="folie-satz">Next.js, Supabase und Vercel stehen fest – entschieden wird nur, was darüber hinaus nötig ist.</p>');
    expect(t).toContain('eine freie Wahl gibt es darum nicht');
    expect(t).toContain('<Prompt label="Technik-Entscheidung · Claude Code"');
    const technik = konst(T5, 'TECHNIK');
    expect(technik).toContain('Lies docs/PRODUKT.md und über den Linear-MCP die Issues für Slice 1 in meinem Projekt – nur das Projekt aus der Zeile „Issues: Linear ·“ in docs/BACKLOG.md.');
    expect(technik).toContain('Next.js, Supabase und Vercel aus der Vorlage stehen fest; die stellst du nicht zur Wahl.');
    expect(technik).toContain('höchstens zwei Möglichkeiten mit Kosten oder Gratis-Kontingent und Grenzen, und welche die einfachste ist');
    expect(technik).toContain('nur in .env.local und in die Environment Variables bei Vercel, nie in den Code und nie mit export im Terminal');
    expect(technik).toContain('Dann warte auf meine Entscheidung.');
    expect(technik).toContain('committest nur diese Datei');
    expect(technik).toContain('Du liest nur: nichts installieren, nichts anlegen');
    const d = folie(T5, 'datenbank');
    for (const a of ['datenbank-projekt', 'datenbank-mcp', 'datenbank-env', 'datenbank-vercel']) expect(d, a).toContain(`href="/neues-projekt#${a}"`);
    expect(d).toContain('{SUPABASE_PRUEFFRAGE}</Prompt>');
    expect(d).toContain('eins pausieren, nicht löschen');
    expect(d).toContain('nie mit <code>export</code> im Terminal');
    expect(seite(T5)).not.toContain('nicht pausiert (Gratis-Projekte');
  });

  // Seit 11.12.2026 spät (Markus, vereinfacht): eine Design-Folie, ein Prompt „Design übernehmen“ für beide Wege.
  it('Design ab 13:15 mit Opus: Weg A aus Figma oder Weg B Branding; „Design übernehmen“ legt das Tokens-Issue an', () => {
    const ds = folie(T5, 'design-system');
    expect(ds).toContain('<h2 id="design-system">Design: euer Look</h2>');
    expect(ds).toContain('<code>/model opus</code>');
    // Seit 12.12.2026 (Markus): Weg A = euer Design aus UI/UX-Design in Figma; keine Bindung an den Papier-Prototyp.
    expect(ds).toContain('<p class="folie-satz">Ab jetzt mit Opus. Ihr bringt euren Look mit – was gebaut wird, steht in euren Issues.</p>');
    expect(ds).toContain('<strong>Euer Design aus UI/UX-Design steht in Figma → Weg A:</strong> <code>/mcp</code> → <em>plugin:figma:figma</em> → <em>Authenticate</em>; in Figma Rechtsklick auf den Frame → <em>Copy link to selection</em>.');
    expect(ds).toContain('<strong>Noch kein eigenes Design → Weg B:</strong> Claude Design, Prompt „Branding“. Passt es? Dann <em>Share</em> → <em>Copy private link</em>.');
    expect(ds).toContain('<p class="small hoehepunkt">Euer Höhepunkt: das Sticky bei Station 5 eurer Usage Story – den Satz braucht ihr im Prompt.</p>');
    expect(ds).toContain('<MiroLink name="T4 · 5 · Usage Story · Produkt 1">');
    expect(konst(T5, 'BRANDING')).toContain('[Produkt in einem Satz, für wen. Am Höhepunkt steht am Bildschirm: … Das Gefühl dabei: …]');
    expect(ds).toContain('<strong>Prompt „Design übernehmen“</strong> eures Wegs in Claude Code – Link hinein, Tabelle lesen, „Okay“.');
    expect(ds).toContain('<p class="wo-fertig repo-weiter"><strong>Fertig, wenn:</strong> das Issue „Design-Tokens übernehmen“ in eurer Reihenfolge ganz oben steht.</p>');
    expect(konst(T5, 'BRANDING')).toContain('ein Branding in einer Richtung');
    expect(konst(T5, 'BRANDING')).toContain('– den Höhepunkt-Screen unserer App, wie oben beschrieben, im neuen Look, auf dem Handy (375 px) – nur diesen einen Screen');
    expect(ds).toContain('rechnet damit, dass es vom selben Pro-Kontingent zehrt');
    expect(ds).toContain('Darum: ein Entwurf in einer Richtung');
    // Jeder Nachmittags-Prompt in Claude Code nennt Opus.
    expect(ds).toContain('<Prompt label="Design übernehmen aus Figma · Claude Code, mit Opus" note="Statt [Link] der Link aus Figma.">{UEBERNEHMEN_FIGMA}</Prompt>');
    expect(ds).toContain('<Prompt label="Design übernehmen aus Claude Design · Claude Code, mit Opus" note="Statt [Link] der private Link aus Claude Design.">{UEBERNEHMEN_CLAUDE_DESIGN}</Prompt>');
    // Link aus Claude Design nicht lesbar: HTML-Export oder CSS-Variablen statt des Links.
    expect(konst(T5, 'CSS_VARIABLEN')).toBe('Gib mir Farben, Schriften, Abstände und Radien als CSS-Variablen in einem Codeblock.');
    expect(ds).toContain('<em>Share</em> → <em>Export</em> → <em>HTML</em>');
  });

  // Seit 11.12.2026 spät (Vorlage 53ea6a9): /ndu-issue und /ndu-merge. Die Folie zeigt den Takt als Kreis mit vier Stationen;
  // die drei kurzen Prompts bleiben im Handout als Rückfall.
  it('Bauen: „Euer Takt pro Issue“ mit vier Stationen, Helfern und Cheat Sheet; die drei Prompts als Rückfall im Handout', () => {
    const f = folie(T5, 'bauen-skizzen');
    expect(f).toContain('<h2 id="bauen-skizzen">Euer Takt pro Issue</h2>');
    expect(f).toContain('<IssueTakt schritte />');
    const takt = readFileSync(new URL('../components/bild/IssueTakt.astro', import.meta.url), 'utf8');
    // Seit der Design-Konsultation 11.12.2026: vier Karten aus components/issue-takt.ts (wie das Cheat Sheet), Titel, Befehl
    // und Halt prüft issue-takt.test.ts gerendert. Station 4 nur /clear (Markus 12.12.2026): kein /usage, kein Gauge-Symbol.
    expect(takt).toContain("import { TAKT_ROLLEN, TAKT_STATIONEN, TAKT_WEITER } from '../issue-takt';");
    expect(takt).not.toMatch(/\/usage|Gauge/);
    expect(takt).toContain('aria-label="Takt pro Issue in vier Schritten: 1 Plan – ihr tippt /ndu-issue mit Kennung, Claude zeigt den Plan und wartet, ihr prüft den Plan; 2 Vorschau – ihr tippt „Okay.“, Claude baut, nennt den Vorschau-Link und wartet, ihr prüft im Browser; 3 Live stellen – /ndu-merge; 4 Aufräumen – /clear; dann weiter bei 1"');
    expect(takt).toContain("const schritt = schritte ? { 'data-schritt': '' } : {};");
    // Die Grafik gibt es nur noch kompakt auf der Folie: keine Kopier-Knöpfe, keine große Fassung; --bg-soft gibt es nicht.
    expect(takt).not.toMatch(/data-kopieren|kopierbar|gross/);
    expect(takt).not.toContain('--bg-soft');
    // Karten mit gemeinsamen Zeilen (Subgrid); die Halt-Zeile ist die einzige Farbe; kein gestrichelter Rücksprung mehr.
    expect(takt).toContain('.takt-reihe {\n    list-style: none; margin: 0; padding: 0;\n    display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: 2em;');
    expect(takt).toContain(':global(html[data-beamer]) .takt { font-size: .8rem;');
    expect(takt).toContain('display: grid; grid-row: span 4; grid-template-rows: subgrid; row-gap: .7em;');
    expect(takt).toContain('.takt-halt { padding: .5em .6em; background: var(--accent-soft); border-left: 3px solid var(--accent);');
    expect(takt).not.toMatch(/takt-zurueck|dashed/);
    // Code-Review #515: der Befehl schrumpft mit der Kartenbreite (cqi von .takt); zwei mal zwei nur im Handout, Grenze in em.
    expect(takt).toContain('font-size: min(1.15em, calc((100cqi - 15em) / 44));');
    expect(takt).toContain('@container (max-width: 56em) {');
    expect(takt).not.toMatch(/@container \(max-width: \d+px\)/);
    expect(takt).toContain('@media (max-width: 700px)');
    // Helfer, Zeile „Entwurf:“ und „/ndu-commit, /ndu-review macht /ndu-issue“ stehen seit 11.12.2026 nur noch im Handout
    // und auf dem Cheat Sheet (Befehle-Liste, Zeile „Entwurf:“ unter Schritt 1), nicht mehr im Beamer.
    expect(f).toContain('<code>/ndu-commit</code> und <code>/ndu-review</code> braucht ihr dafür nicht – das macht <code>/ndu-issue</code> selbst. Alle Befehle stehen auf dem <a href="/innolab/cheatsheet">Cheat Sheet</a>, auch die Helfer <code>/ndu-explain</code>, <code>/ndu-beratung</code> und <code>/ndu-check</code>.</p>');
    expect(seite('/innolab/cheatsheet')).toContain('<p class="entwurf">Der Link zum Entwurf steht im Issue (Zeile „Entwurf:“) – Claude liest ihn selbst.</p>');
    // /usage und „Kein Opus“ stehen seit der Design-Konsultation 11.12.2026 nur noch auf dem Cheat Sheet („Wenn etwas hakt“).
    expect(f).not.toMatch(/\/usage|Kein Opus/);
    expect(f).toContain('→ <code>/ndu-merge</code> → <code>/clear</code> → nächstes Issue.');
    expect(f).toContain('7. Ihr öffnet die Live-Adresse, dann <code>/clear</code>');
    expect(seite(T5)).toContain('<Block time="15:45–16:45" type="uebung" title="Bauen" href="#bauen">Nächstes Issue, gleicher Ablauf.</Block>');
    expect(f).toContain('href="/innolab/cheatsheet"');
    expect(f).toContain('<Prompt label="1 · Claude Code, mit Opus" note="Statt INN-n die Kennung. Den Entwurf liest Claude aus der Zeile „Entwurf:“ im Issue.">Setz INN-n um.</Prompt>');
    expect(f).toContain('<Prompt label="2 · nach dem Plan">Okay.</Prompt>');
    expect(f).toContain('<Prompt label="3 · nach dem Prüfen der Vorschau">Passt, merge.</Prompt>');
    // Im Beamer eine Bedingung; der Rückfall „In Review mit Belegen“ steht im Handout.
    expect(f).toContain('<p class="wo-fertig"><strong>Fertig, wenn:</strong> die Vorschau euren Höhepunkt-Screen im neuen Design zeigt.</p>');
    expect(f).toContain('<p class="nur-handout">Reicht die Zeit dafür nicht, ist auch das fertig: Das Issue steht mit Belegen auf In Review.</p>');
    expect(f).toContain('zuerst „Design-Tokens übernehmen“ – klein, gleich gemergt');
    expect(konst(T5, 'OHNE_INNOLAB')).toContain('curl -fsSL ${INNOLAB_URL}');
    const b = bloeckeAus(seite(T5)).filter((x) => x.titel === 'Bauen');
    expect(b.map((x) => [hhmm(x.von), hhmm(x.bis), x.href])).toStrictEqual([['13:50', '14:30', '#bauen-skizzen'], ['14:40', '15:35', '#bauen'], ['15:45', '16:45', '#bauen']]);
    // Gewohnheiten gegen das Limit unter #bauen.
    const t5 = seite(T5);
    const gew = t5.slice(t5.indexOf('<h2 id="bauen">'), t5.indexOf('<h2 id="abschluss">'));
    expect(gew).toContain('<strong>Ein Issue je Gespräch,</strong> danach <code>/clear</code>.');
    expect(gew).toContain('Steht es über etwa 70 %: nur noch das laufende Issue fertig machen.');
    // Abschluss: neue Checkliste ohne TEAM.md, SPRINTS.md, Störfall-Pflicht und Testpersonen.
    // -v4 seit 11.12.2026: ohne das Gespräch über Karte E1.
    expect(t5).toContain('<Checklist id="il-tag5-sprint-v4"');
    expect(t5).not.toMatch(/il-tag5-sprint-v[23]"|Zwei Testpersonen/);
    const liste = t5.slice(t5.indexOf('<Checklist id="il-tag5-sprint-v4"'), t5.indexOf(']} />', t5.indexOf('<Checklist id="il-tag5-sprint-v4"')));
    expect(liste).toMatch(/^\s+'Linear: Issues mit Akzeptanzkriterien/m);
    expect(liste).not.toMatch(/Gespräch|Wie würdet ihr/);
  });
});

// v3 #5: Die Regeln für Claude liegen öffentlich auf der Site (public/innolab/INNOLAB.md); der Start-Check holt sie.
describe('public/innolab/INNOLAB.md', () => {
  it('existiert, beginnt mit „# Innolab“ und ist ohne Anmeldung erreichbar (Matcher in middleware.ts)', () => {
    expect(INNOLAB.startsWith('# Innolab: Regeln für Claude Code in diesem Repo\n')).toBe(true);
    expect(readFileSync(new URL('../../middleware.ts', import.meta.url), 'utf8')).toContain('|innolab/INNOLAB\\\\.md$');
  });
  it('kennt /ndu-issue und /ndu-merge wie die Vorlage (Zeile 7 gleich wie docs/INNOLAB.md in ndu-innolab-projekt)', () => {
    expect(INNOLAB).toContain('- Du setzt nur ein Issue um, dessen Kennung die Person nennt, etwa mit `/ndu-issue INN-12` oder „Setz INN-12 um“. „Passt, merge“ und `/ndu-merge` bedeuten dasselbe. Du wählst nie selbst das nächste Issue und beginnst nie das nächste Issue von dir aus.');
  });
  // Seit 12.12.2026 wie in den zwei Prompts „Design übernehmen“: „(kein Link)“ im Tokens-Issue, sonst dessen Kennung.
  it('„Entwurf: Tokens im Issue“ zählt als Entwurf; ein Design-System aus Claude Design über seine Dateien', () => {
    const md = readFileSync(new URL('../../public/innolab/INNOLAB.md', import.meta.url), 'utf8');
    expect(md).toContain('– oder „Tokens im Issue“: Im Issue „Design-Tokens übernehmen“ selbst heißt die Zeile „Entwurf: Tokens im Issue (kein Link)“, in einem Issue mit Screen steht dahinter dessen Kennung. Dann stehen die Tokens als Tabelle unter Kontext im Issue „Design-Tokens übernehmen“; das zählt als Entwurf. Fehlt beim ersten Issue mit Oberfläche ein Entwurf, frag');
    expect(md).not.toContain('INN-x');
    expect(md).toContain('ist es ein Design-System, lies seine Dateien project/README.md und project/tokens.json, nicht die Seite');
    // Kriterien mit „folgt“: wie in /ndu-issue, über dem Plan, ein Okay, danach nur dieser Abschnitt zurück.
    expect(md).toContain('Stehen unter „Akzeptanzkriterien“ noch „folgt“ oder nichts, schreibst du sie vorher: den Normalfall als „Gegeben … wenn … dann …“ und mindestens einen, höchstens drei „Was wäre, wenn“');
    expect(md).toContain('Ist das Issue jemand anderem zugewiesen, schreibst du keine Kriterien und weist nicht um');
    expect(md).toContain('Nach In Progress schreibst du nur diesen Abschnitt zurück – mit den Korrekturen aus dem „Okay“, ohne „Annahme:“ – und prüfst, dass der Rest der Beschreibung noch steht; sonst stellst du sie wieder her und hältst an.');
  });

  it('nennt die Beispieldaten der Vorlage (0038721) vor „Design“', () => {
    const datei = readFileSync(new URL('../../public/innolab/INNOLAB.md', import.meta.url), 'utf8');
    expect(datei).toContain('   - **Beispieldaten.** Im Ordner `beispieldaten/` liegen erfundene Daten und Bilder je Produkt');
    expect(datei.indexOf('**Beispieldaten.**')).toBeLessThan(datei.indexOf('**Design'));
  });

  // Gegen die Vorlage auf GitHub nur auf Wunsch (Netz): PRUEF_VORLAGE=1 npx vitest run src/lib/tag-5-claude-pro.test.ts
  it.skipIf(!process.env.PRUEF_VORLAGE)('ist gleich wie docs/INNOLAB.md der Vorlage, bis auf den ersten Absatz', async () => {
    // Über die API statt raw.githubusercontent.com: Dort liegt die Datei einige Minuten im Cache.
    const vorlage = await (await fetch('https://api.github.com/repos/markesdo/ndu-innolab-projekt/contents/docs/INNOLAB.md', { headers: { Accept: 'application/vnd.github.raw' } })).text();
    const ohneErstenAbsatz = (t: string) => t.split('\n').filter((_, i) => i !== 2).join('\n');
    expect(vorlage.startsWith('# Innolab')).toBe(true);
    expect(ohneErstenAbsatz(INNOLAB)).toBe(ohneErstenAbsatz(vorlage));
  });
  it('nennt die beiden Haltepunkte und dass Claude nie selbst das nächste Issue beginnt', () => {
    expect(INNOLAB).toContain('## Nur zwei Haltepunkte');
    expect(INNOLAB).toContain('1. **Nach dem Plan.** Höchstens sechs Zeilen');
    expect(INNOLAB).toContain('Dann warte auf „Okay“.');
    expect(INNOLAB).toContain('2. **Vor dem Merge.** Warte auf „Passt, merge“.');
    expect(INNOLAB).toContain('Du wählst nie selbst das nächste Issue und beginnst nie das nächste Issue von dir aus.');
    expect(INNOLAB).toContain('Am Ende nennst du das nächste Issue aus der Zeile „Reihenfolge:“');
  });
  it('Pflicht-Prüfung bei Login, Datenbank oder Formular; Muss-Funde vor dem Pull Request', () => {
    expect(INNOLAB).toContain('**Prüfung bei Login, Datenbank oder Formular (Pflicht).**');
    expect(INNOLAB).toContain('.claude/commands/ndu-review.md');
    expect(INNOLAB).toContain('Funde mit „Muss“ behebst du vor dem Pull Request');
  });
  it('keine neuen externen Dienste, Pakete oder Schlüssel ohne Eintrag in docs/ENTSCHEIDUNGEN.md – sonst Verweis auf die Technik-Entscheidung', () => {
    expect(INNOLAB).toContain('Du führst keinen neuen externen Dienst, kein Paket für einen externen Dienst und keinen API-Schlüssel ein, der nicht als Entscheidung in `docs/ENTSCHEIDUNGEN.md` steht.');
    expect(INNOLAB).toContain('https://ndu.datamonkeys.ai/innolab/tag-5#technik');
    expect(seite(T5)).toContain('<h2 id="technik">');
    expect(INNOLAB).toContain('https://ndu.datamonkeys.ai/innolab/tag-5#datenbank');
    expect(seite(T5)).toContain('<h2 id="datenbank">');
  });
  it('enthält keine Namen von Studierenden und keine Projekt-Links aus Linear', () => {
    // Die Namen stehen zusammengesetzt hier, damit eine Suche im Repo diese Datei nicht als Fund meldet.
    const namen = [['So', 'fie'], ['Joa', 'chim'], ['He', 'wen'], ['Ch', 'en']].map((t) => t.join(''));
    // Grenzen mit \p{L} statt \b: \b kennt nur ASCII, sonst zählte „Tippflächen“ als Fund.
    const ohne = (q: string) => namen.filter((n) => new RegExp(`(?<!\\p{L})${n}(?!\\p{L})`, 'iu').test(q));
    expect(ohne(INNOLAB)).toStrictEqual([]);
    expect(ohne(seite(T5))).toStrictEqual([]);
    expect(INNOLAB).not.toContain('linear.app/leihbar-team/project/');
    // Gegenprobe: Die Suche schlägt an, wenn ein Name drin steht.
    expect(ohne(`${INNOLAB}\n${namen[2]}`)).toStrictEqual([namen[2]]);
    expect(ohne('Tippflächen')).toStrictEqual([]);
  });
});

describe('Tag 5: Setup-Seite und Anker', () => {
  it('die Anker der Setup-Seite, auf die die Folie zeigt, sind Überschriften', () => {
    const s = setup();
    for (const a of ['claude-pro', 'claude-code-browser', 'lokal-schnellweg', 'lokal-starten']) expect(s, a).toMatch(new RegExp(`<h[2-4] id="${a}">`));
  });

  it('Setup, Tag-2-Abschluss und Tag 3 schicken zu Tag 5, nicht mehr zu Tag 4 um 11:00', () => {
    const s = setup();
    const texte = [s, seite('/innolab/tag-2/abschluss'), seite('/innolab/tag-3'), seite(T4)];
    expect(texte.every((x) => x.length > 1000)).toBe(true);
    expect(texte.flatMap((x) => x.match(/experiment#claude-pro-jetzt|Pro gemeinsam neu ab, um 11:00|an Tag 4 neu abschließen|28\.11\.–28\.12\./g) ?? [])).toStrictEqual([]);
    expect(s).toContain('<li><strong>Innolab (12.12.–12.01.):</strong> An Innolab-Tag 5 (12. Dezember) schließen wir Pro gemeinsam neu ab');
    expect(s).toContain('(<a href="/innolab/tag-5#claude-pro-jetzt">Folie</a>)');
    expect(seite('/innolab/tag-2/abschluss')).toContain('<p data-schritt>Claude Pro erst an Tag 5 neu abschließen, am 12. Dezember gemeinsam in der Besprechung.</p>');
    expect(seite('/innolab/tag-3')).toContain('<p><strong>Tag 4 ist online und ohne Claude Code:</strong>');
  });

  // Nachtrag 26.11. abends: Claude und Claude Code immer mit Opus; im Innolab keine Dateien in VS Code, nur Terminal und claude.
  // Seit 11.12.2026 spät trennt tag-5#bauen-skizzen die beiden Grenzen; die Setup-Seite (Coding-Kurs) bleibt unverändert.
  it('Setup: Opus mit /model opus und der Ausweichzeile, ohne Versionsnummer', () => {
    const s = setup();
    const zeile = 'Meldet Claude ein Limit oder gibt es Opus nicht: <code>/model</code> und das vorgeschlagene Standardmodell wählen, dann weiter.';
    expect(s.split(zeile)).toHaveLength(3);
    for (const id of ['claude-code-opus', 'lokal-opus']) expect(s).toContain(`<p id="${id}"><strong>Modell: Opus.</strong>`);
    expect(s.match(/<Prompt label="Claude Code">\/model opus<\/Prompt>/g)).toHaveLength(2);
    expect(seite(T5)).not.toContain(zeile);
    expect(s.match(/Opus \d|opus-\d/gi) ?? []).toStrictEqual([]);
    expect(s).toContain('<h4 id="lokal-starten">VS Code, Claude und App starten</h4>');
    expect(s).toContain('<Prompt label="Terminal in VS Code">claude</Prompt>');
  });
});

// Cheat Sheet fürs Bauen (bis 12.12.2026 „Spickzettel“): eigene Seite ohne Seitenleiste, offen neben VS Code (halber
// Bildschirm ~640 px) oder im ganzen Fenster. Breit zwei Spalten, bis 900 px eine. Von Tag 5 verlinkt, im Innolab-Menü
// ganz am Ende; die alte Adresse leitet um.
const takt = () => readFileSync(new URL('../components/bild/IssueTakt.astro', import.meta.url), 'utf8');
describe('/innolab/cheatsheet', () => {
  const q = () => seite('/innolab/cheatsheet');
  const abschnitt = (id: string) => {
    const s = q();
    const a = s.indexOf(`<h2 id="${id}">`);
    return a < 0 ? '' : s.slice(a, s.indexOf('</section>', a));
  };
  const stil = () => q().slice(q().indexOf('<style>'));

  it('eigenes Gerüst ohne Layout: keine Seitenleiste, keine Kopfleiste; Kopier-Knöpfe, „Seite aktualisiert“, Innolab-Favicon von Hand', () => {
    const s = q();
    expect(s.length).toBeGreaterThan(2000);
    expect(seite('/innolab/spickzettel')).toBe('');
    expect(s).not.toMatch(/<Layout\b|layouts\/Layout/);
    expect(s).not.toMatch(/<aside\b|class="sidebar"|class="topbar"/);
    expect(s).toContain('<html lang="de" data-bereich="innolab">');
    expect(s).toContain("import '../../styles/global.css';");
    expect(s).toContain("import '../../components/kopier-knopf';");
    expect(s).toContain('<NeuLaden />');
    expect(s).toContain('<meta name="ndu-build" content={BUILD} />');
    expect(s).toContain('<link rel="icon" href="/favicon-innolab.svg" type="image/svg+xml" />');
    expect(s).toContain('<title>Cheat Sheet: Bauen mit Claude Code · {BEREICHE.innolab.titel}</title>');
    expect(s).toContain("<FooterNav prev={{ href: '/innolab/tag-5#bauen-skizzen', t: 'Tag 5 · Euer Takt pro Issue' }} />");
  });

  // Markus 12.12.2026: „nicht klar, Schrift zu klein, oben besser; unklar, was Befehl und was Erklärung ist; /usage raus“.
  // Oben ein Satz, wie man die Seite liest, und der Takt als senkrechte Liste mit Rollen-Zeilen.
  const takte = () => q().slice(q().indexOf('<ol class="takt">'), q().indexOf('</ol>', q().indexOf('<ol class="takt">')));

  it('Kopf: „Cheat Sheet“, Satz zum Lesen der Seite, zurück zu Tag 5 und Drucken; darunter der Takt ohne die alte Grafik', () => {
    const s = q();
    const kopf = s.slice(s.indexOf('<header class="kopf">'), s.indexOf('</header>'));
    expect(kopf).toContain('<h1>Cheat Sheet</h1>');
    expect(kopf).toContain('<p class="unterzeile">Pro Issue vier Schritte. Was im Kasten steht, tippt ihr in Claude Code.</p>');
    expect(kopf).toContain('href="/innolab/tag-5#bauen-skizzen"');
    expect(kopf).toContain('data-drucken');
    expect(s.indexOf('<ol class="takt">')).toBeGreaterThan(s.indexOf('</header>'));
    expect(s.indexOf('<ol class="takt">')).toBeLessThan(s.indexOf('<div class="spalten">'));
    expect(s).not.toContain('<IssueTakt');
    expect(stil()).toContain('.kopf h1 { font-size: 2rem;');
    // Die Folie behält die kompakte Grafik.
    expect(folie(T5, 'bauen-skizzen')).toContain('<IssueTakt schritte />');
  });

  it('Takt: vier Schritte aus components/issue-takt.ts mit Rollen „Ihr tippt“, „Claude“, „Halt · Ihr prüft“; Schritt 4 nur /clear', () => {
    // Titel, Befehle und Halt der gerenderten Seite prüft issue-takt.test.ts; hier die Quelle.
    const t = takte();
    expect(q()).toContain("import { TAKT_ROLLEN, TAKT_STATIONEN, TAKT_WEITER } from '../../components/issue-takt';");
    expect(t).toContain('{TAKT_STATIONEN.map(({ titel, tippt, claude, prueft }, i) => (');
    // Was ihr tippt, steht im Kasten mit Kopier-Knopf; /ndu-issue kopiert ohne Nummer.
    expect(t).toContain('<dd><code class="tippen" data-kopieren data-wert="/ndu-issue INN-" data-label="/ndu-issue INN-">{tippt}</code> <span class="notiz">n = Nummer eures Issues in Linear</span></dd>');
    expect(t).toContain('<dd><code class="tippen" data-kopieren>{tippt}</code></dd>');
    expect(t).toContain('<dt><Hand size={18} aria-hidden="true" /> {TAKT_ROLLEN.prueft}</dt>');
    expect(t).toContain('<p class="entwurf">Der Link zum Entwurf steht im Issue (Zeile „Entwurf:“) – Claude liest ihn selbst.</p>');
    expect(t).toContain('<span class="handy">Handy-Ansicht: in Chrome <kbd>⌥⌘I</kbd>, dann <kbd>⇧⌘M</kbd> – oben ein iPhone wählen.</span>');
    expect(t).toContain('<p class="weiter"><RotateCcw size={18} aria-hidden="true" /> {TAKT_WEITER}</p>');
    expect(t).not.toMatch(/\/usage|Halt \d/);
    // Rollen als Zeilen: Beschriftung links in fester Spalte.
    expect(stil()).toContain('.rollen { display: grid; grid-template-columns: 9rem 1fr;');
    expect(stil()).toContain('.halt { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid;');
    expect(stil()).toContain('.rollen dt { font-size: .875rem; font-weight: 600; color: var(--muted); }');
    // Die zwei unverständlichen Zeilen und der alte Rücksprung sind weg (Markus 12.12.2026).
    expect(q()).not.toMatch(/hinter die Kennung den privaten Link|Ohne Befehle:|class="zeile|wieder bei 1/);
  });

  it('ein Kasten mit Akzent-Rand heißt „das tippt ihr“; Erwähnungen ohne Kasten', () => {
    expect(stil()).toContain('.blatt code.tippen, .blatt code[data-kopieren] { color: var(--fg); background: var(--code-bg); border: 1.5px solid var(--accent);');
    // Jedes <code> auf der Seite ist zum Tippen (Klasse tippen oder Kopier-Knopf).
    const codes = [...q().matchAll(/<code\b([^>]*)>/g)].map((m) => m[1]);
    expect(codes.length).toBeGreaterThan(10);
    expect(codes.filter((a) => !/class="tippen"|data-kopieren/.test(a))).toStrictEqual([]);
    expect(q()).toContain('<span class="erwaehnung">[Image #1]</span>');
    expect(q()).toContain('<span class="erwaehnung">….vercel.app</span>');
    // Größen: Text 1.125rem, Codes so groß wie der Text, kbd 1rem, Kopier-Knopf 2rem.
    expect(stil()).toContain('.blatt { max-width: 1180px; margin: 0 auto; padding: 2.5rem 3rem; font-size: 1.125rem;');
    expect(stil()).toContain('.blatt code { font-size: 1em; }');
    expect(stil()).toContain('.blatt code.satz { display: block; font-family: inherit;');
    expect(stil()).toContain('.blatt kbd { font-size: 1rem; padding: .15em .5em; min-width: 1.9em;');
    expect(stil()).toContain('.blatt :global(.kopieren-btn) { width: 2rem; height: 2rem; }');
    expect(stil()).toContain('h2 { font-size: 1.25rem; font-weight: 700; color: var(--fg);');
    for (const m of stil().matchAll(/font-size: ([\d.]+)rem/g)) expect(Number(m[1]), m[0]).toBeGreaterThanOrEqual(0.875);
  });

  it('breit zwei Spalten (links Befehle, Screenshot; rechts Wenn etwas hakt als Karte, Wo liegt was), bis 900 px eine Spalte mit „hakt“ zuerst', () => {
    const s = q();
    expect(stil()).toContain('.spalten { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 3.5rem;');
    const [links, rechts] = s.slice(s.indexOf('<div class="spalten">')).split('<div class="spalte">').slice(1);
    expect([...links.matchAll(/<h2 id="([^"]+)">/g)].map((m) => m[1])).toStrictEqual(['befehle', 'screenshot']);
    expect([...rechts.matchAll(/<h2 id="([^"]+)">/g)].map((m) => m[1])).toStrictEqual(['hakt', 'wo']);
    expect(s).toContain('<section class="abschnitt hakt karte">');
    const schmal = stil().slice(stil().indexOf('@media (max-width: 900px)'));
    expect(schmal).toContain('.spalte { display: contents; }');
    expect(['hakt', 'befehle', 'screenshot', 'wo'].map((k) => schmal.match(new RegExp(`\\.${k} \\{ order: (\\d); \\}`))?.[1])).toStrictEqual(['1', '2', '3', '4']);
    // Sprung zu „Wenn etwas hakt“ nur schmal.
    expect(s).toContain('<p class="sprung nicht-drucken"><a href="#hakt">Hakt etwas? → Wenn etwas hakt</a></p>');
    expect(stil()).toContain('.sprung { display: none;');
    expect(schmal).toContain('.sprung { display: block; }');
    // Zeilen bündig: links Befehl, rechts Beschreibung.
    expect(stil()).toContain('grid-template-columns: 13rem 1fr;');
    expect(stil()).toContain('grid-template-columns: subgrid;');
  });

  it('Befehle: eine Liste; /usage auf dem Cheat Sheet nur bei „Pro-Kontingent aufgebraucht“, nicht im Takt pro Issue; jeder /ndu-Befehl, den ihr tippt, kommt vor', () => {
    const s = q();
    const befehle = abschnitt('befehle');
    expect(befehle).not.toMatch(/<h3|class="fussnote"|\/ndu-commit|\/ndu-review|\/ndu-idee|\/ndu-brainstorm|\/ndu-linear/);
    expect(befehle).not.toMatch(/\/usage|\/clear/);
    expect(befehle).toContain('<code data-kopieren>{z.befehl}</code>');
    expect([...s.matchAll(/\{ befehl: '([^']+)', wann: '([^']+)' \}/g)].map((m) => m[1])).toStrictEqual(['/ndu-check', '/ndu-explain', '/ndu-beratung', '/model opus']);
    expect(s).toContain("{ befehl: '/ndu-beratung', wann: 'Festgefahren: ein frischer Blick aufs Problem.' }");
    for (const m of s.matchAll(/wann: '([^']+)'/g)) expect(m[1].split(/\s+/).length, m[1]).toBeLessThanOrEqual(10);
    expect(befehle).toContain('<code data-kopieren>/mcp</code>');
    expect(befehle).toContain('<kbd>Esc</kbd>');
    expect(befehle).toContain('<li><span class="zelle"><kbd>Shift</kbd><kbd>Tab</kbd></span><span>Steht unten „plan mode on“: drücken, bis „auto mode on“.</span></li>');
    for (const b of ['ndu-issue', 'ndu-merge', 'ndu-check', 'ndu-explain', 'ndu-beratung']) expect(s, b).toContain(`/${b}`);
    expect(s.match(/\/usage/g)).toHaveLength(2); // Kopf-Kommentar und die Zeile „Pro-Kontingent aufgebraucht“
    expect(abschnitt('hakt')).toContain('<li><strong>Pro-Kontingent aufgebraucht</strong><span><code data-kopieren>/usage</code> zeigt, wann es zurückkommt; Markus rufen.</span></li>');
  });

  it('Screenshot an Claude: ⌘⌃⇧4, im Terminal ⌃ ctrl + V, Satz zum Kopieren; Fußnote nur „Ctrl+V, nicht Cmd+V.“', () => {
    const a = abschnitt('screenshot');
    expect(a).toContain('<kbd>⌘ cmd</kbd><kbd>⌃ ctrl</kbd><kbd>⇧ shift</kbd><kbd>4</kbd>');
    expect(a).toContain('<kbd>⌃ ctrl</kbd><kbd>V</kbd>');
    expect(a).toContain('<p class="fussnote">Ctrl+V, nicht Cmd+V.</p>');
    expect(a).not.toMatch(/AirDrop|Handy/);
    const satz = a.match(/<code class="satz" data-kopieren data-label="Satz zum Screenshot">([^<]+)<\/code>/);
    expect(satz?.[1]).toBe('Auf dem Screenshot: Ändere nur das, was ich jetzt beschreibe, sonst nichts.');
    expect(darfKopierbarSein(satz![1])).toBe(true);
  });

  it('Wenn etwas hakt: Symptom in eigener Zeile, Handlung darunter; „Unknown command“ mit den Sätzen statt Befehlen', () => {
    const s = q();
    const hakt = abschnitt('hakt');
    expect([...hakt.matchAll(/<li><strong>([^<]+)<\/strong><span>/g)].map((m) => m[1])).toStrictEqual([
      'Claude fragt um Erlaubnis', 'Claude dreht sich zweimal im Kreis', '„Unknown command“ bei /ndu-issue', 'localhost geht nicht auf', 'Vorschau verlangt Vercel-Anmeldung', 'Kein Opus', 'Pro-Kontingent aufgebraucht', '„Gesperrt in der Innolab-Vorlage“', 'Supabase richtig verbunden?', 'Claude kann Figma nicht lesen',
    ]);
    expect(stil()).toContain('.stoerungen > li { display: flex; flex-direction: column;');
    expect(hakt).toContain('<li><strong>„Unknown command“ bei /ndu-issue</strong><span>Als Satz schreiben: <code class="tippen">Setz INN-n um.</code> – später: <code data-kopieren>Passt, merge.</code></span></li>');
    expect(hakt).not.toMatch(/QR|aufs Handy|vercel\.com →/);
    expect(hakt).toContain('<li><strong>Vorschau verlangt Vercel-Anmeldung</strong><span>Claude sagen: <code class="satz" data-kopieren data-label="Satz zur Vercel-Vorschau">{VORSCHAU_OHNE_LOGIN}</code> Klappt nicht: Markus rufen.</span></li>');
    // Seit 12.12.2026: derselbe Satz wie der Prompt „App starten“ auf tag-5#vercel.
    expect(hakt).toContain(`<li><strong>localhost geht nicht auf</strong><span>Claude sagen: <code class="satz" data-kopieren data-label="Satz zum lokalen Start">${APP_STARTEN}</code></span></li>`);
    expect(s).toContain('<li><span class="zelle"><code data-kopieren>/mcp</code></span><span>Linear, Vercel, Supabase oder Figma neu verbinden: <em>Authenticate</em>.</span></li>');
    expect(s).toContain("const VORSCHAU_OHNE_LOGIN = 'Schalte im Vercel-Projekt dieses Repos die Deployment Protection (Vercel Authentication) für Previews aus, damit Vorschau-Links ohne Anmeldung aufgehen – nur in diesem Projekt.';");
    expect(hakt).toContain('<code class="satz" data-kopieren data-label="Supabase-Prüffrage">{PRUEFFRAGE}</code>');
    expect(hakt).toContain('<code class="satz" data-kopieren data-label="Satz gegen das Im-Kreis-Drehen">{KREIS}</code>');
    expect(s.match(/Markus rufen/g)).toHaveLength(5);
    expect(s).not.toMatch(/Markus holen|Markus fragen/);
    const wo = abschnitt('wo');
    expect(wo).toContain('<li><strong>Miro</strong><span>Story Map, Usage Story, Prototyp (Tag 4/5).</span></li>');
    expect(wo).toContain('<li><strong>Figma</strong><span>euer Design aus UI/UX-Design (Weg A); Claude liest per MCP.</span></li>');
    expect(wo).toContain('<li><strong>Claude Design</strong><span>euer Look, wenn es noch kein eigenes Design gibt (Weg B).</span></li>');
    expect(wo).toContain('<li><strong>Vercel</strong><span>Live-Adresse <span class="erwaehnung">….vercel.app</span> unter <em>Domains</em>. Aufs Handy: Chrome → Rechtsklick → QR-Code.</span></li>');
    expect(s).toContain(':global(.kopieren-btn)');
  });

  it('keine Namen von Studierenden, keine Projekt-Links aus Linear, keine Miro-Links', () => {
    const namen = [['So', 'fie'], ['Joa', 'chim'], ['He', 'wen'], ['Ch', 'en']].map((t) => t.join(''));
    expect(namen.filter((n) => new RegExp(`(?<!\\p{L})${n}(?!\\p{L})`, 'iu').test(q()))).toStrictEqual([]);
    expect(q()).not.toContain('linear.app/leihbar-team/project/');
    expect(q()).not.toContain('<MiroLink');
  });
});

// Alte Adresse /innolab/spickzettel: Astro baut eine Weiterleitungsseite; wie jede Kursseite hinter dem Kurspasswort.
describe('Cheat Sheet: Adresse, Links und Menü', () => {
  it('astro.config.mjs leitet /innolab/spickzettel auf /innolab/cheatsheet um', () => {
    const cfg = readFileSync(new URL('../../astro.config.mjs', import.meta.url), 'utf8');
    expect(cfg).toContain("redirects: { '/innolab/spickzettel': '/innolab/cheatsheet' },");
  });
  it('Tag 5 verlinkt das Cheat Sheet (#bauen-skizzen, Handout, „Habt ihr alles?“, #vercel); nirgends mehr „Spickzettel“', () => {
    const t5 = seite(T5);
    expect(folie(T5, 'bauen-skizzen')).toContain('<a class="btn primary mit-icon" href="/innolab/cheatsheet" target="_blank" rel="noopener"><NotebookText size={20} aria-hidden="true" /> Cheat Sheet öffnen</a>');
    expect(t5.slice(t5.indexOf('<h2 id="alles-da">'), t5.indexOf('<h2 id="faden">'))).toContain("'<strong>Cheat Sheet:</strong> Das <a href=\"/innolab/cheatsheet\">Cheat Sheet</a> fürs Bauen ist in einem zweiten Fenster offen.'");
    expect(folie(T5, 'vercel')).toContain('der Satz aus dem <a href="/innolab/cheatsheet#hakt">Cheat Sheet</a>.');
    expect(t5).not.toMatch(/spickzettel/i);
    expect(takt()).not.toMatch(/spickzettel/i);
    expect(JSON.stringify(NOTIZEN[T5])).not.toMatch(/spickzettel/i);
  });
});

// Markus 12.12.2026: geprüft wird die Vorschau im Browser (Handy-Ansicht: Fenster schmal ziehen), das Handy ist optional –
// wie /ndu-issue der Vorlage (863cca4). Die Regeln fürs Design („Handy zuerst, 375 px“) und das Sprint-Ziel bleiben.
describe('Vorschau im Browser statt am Handy', () => {
  it('Takt Schritt 2 „Vorschau“: Claude baut und nennt den Vorschau-Link, ihr prüft im Browser – Korrektur in euren Worten', () => {
    expect(TAKT_STATIONEN[1]).toStrictEqual({ titel: 'Vorschau', tippt: 'Okay.', claude: 'baut, nennt den Vorschau-Link und wartet.', prueft: 'Link im Browser öffnen. Passt etwas nicht: in euren Worten sagen.' });
    expect(takt()).not.toMatch(/Smartphone/);
  });
  it('kein „am Handy prüfen“ / „Vorschau am Handy“ mehr auf Tag 5, dem Cheat Sheet und im Takt; DoD und Begleiter sagen „in der Vorschau“', () => {
    for (const [name, text] of [['tag-5', seite(T5)], ['cheatsheet', seite('/innolab/cheatsheet')], ['IssueTakt', takt()], ['begleiter', JSON.stringify(NOTIZEN[T5])]] as const) {
      expect(text, name).not.toMatch(/Vorschau am Handy|(?:prüft|Prüfen|geprüft|prüfen) am Handy|am Handy (?:prüfen|geprüft)|Vorschau-Links ohne Anmeldung am Handy/);
    }
    const t5 = seite(T5);
    expect(t5).toContain('<li><strong>Jedes Akzeptanzkriterium</strong> in der Vorschau geprüft, Beleg im Issue.</li>');
    expect(seite('/innolab/methoden/backlog')).toContain('1. Jedes Akzeptanzkriterium in der Vorschau geprüft, Beleg im Issue.');
    expect(seite('/innolab/methoden/backlog')).not.toContain('am Handy geprüft');
    const f = folie(T5, 'bauen-skizzen');
    expect(f).toContain('→ ihr prüft die Vorschau im Browser (Handy-Ansicht: in Chrome <kbd>⌥⌘I</kbd>, dann <kbd>⇧⌘M</kbd> – oben ein iPhone wählen, 375 px) →');
    expect(f).toContain('5. Ihr öffnet die Vorschau im Browser – Handy-Ansicht: in Chrome <kbd>⌥⌘I</kbd>, dann <kbd>⇧⌘M</kbd>, oben ein iPhone wählen (375 px) – und geht die Kriterien einzeln durch.');
    // Im Beamer seit 11.12.2026 nicht mehr: dort nur der Knopf zum Cheat Sheet, das die Handy-Ansicht nennt.
    expect(seite('/innolab/cheatsheet')).toContain('<span class="handy">Handy-Ansicht: in Chrome <kbd>⌥⌘I</kbd>, dann <kbd>⇧⌘M</kbd>');
    expect(JSON.stringify(NOTIZEN[T5]['bauen-skizzen'])).toContain('Handy-Ansicht: Chrome ⌥⌘I, dann ⇧⌘M');
    // Ein Fenster lässt sich in Chrome nicht auf 375 px ziehen: Geräte-Ansicht statt „schmal ziehen“.
    for (const t of [seite(T5), seite('/innolab/cheatsheet'), takt(), JSON.stringify(NOTIZEN[T5])]) expect(t).not.toMatch(/schmal ziehen/);
    expect(t5).toContain('Plan, Bau bis zur Vorschau, Prüfen in der Vorschau, Merge.');
    expect(konst(T5, 'UEBERNEHMEN_GEMEINSAM')).toContain('Gegeben die Startseite, wenn ich sie am Handy öffne, dann sehe ich Farben und Schrift aus dem Design.');
    expect(JSON.stringify(NOTIZEN[T5]['bauen-skizzen'])).toContain('Habt ihr jedes Kriterium in der Vorschau gesehen?');
    // Bleibt: Design fürs Handy und das Sprint-Ziel (seit 11.12.2026 spät im Backlog-Prompt).
    expect(t5).toContain('auf dem Handy (375 px)');
    expect(seite('/innolab/methoden/backlog')).toContain('der am Höhepunkt endet: wer am Handy was sieht');
  });
});

// Entscheidung Markus 12.12.2026: Vorschau-Links gehen am Handy ohne Vercel-Anmeldung auf. Der Innolab-Deploy-Prompt lässt
// Claude die Deployment Protection für Previews ausschalten – nur weil die Person es verlangt; INNOLAB.md Schritt 7 (beim
// Bauen eines Issues: „stell von dir aus nichts um“, auf ausdrückliche Bitte schon) passt dazu. Der Text aus dem Coding-Kurs (neues-projekt) bleibt unverändert.
describe('tag-5: Vorschau ohne Vercel-Anmeldung', () => {
  it('#vercel: der Deploy-Prompt hängt das Ausschalten an; kein „am Handy anmelden“ mehr; neues-projekt unverändert', () => {
    const v = folie(T5, 'vercel');
    expect(konst(T5, 'DEPLOY_INNOLAB')).toBe('${DEPLOY_DURCH_CLAUDE} Schalte danach im Vercel-Projekt die Deployment Protection (Vercel Authentication) für Previews aus, damit Vorschau-Links ohne Anmeldung aufgehen – nur in diesem Projekt.');
    expect(v).toContain('darum schaltet Claude mit dem Prompt die Deployment Protection für Previews aus, nur in diesem Projekt.');
    expect(seite(T5)).not.toMatch(/mit demselben Vercel-Konto an|stellt ihr beim Einrichten einmal selbst um|Claude stellt das nicht um/);
    expect(DEPLOY_DURCH_CLAUDE).not.toContain('Deployment Protection');
    // INNOLAB.md Schritt 7 (gleich wie die Vorlage, Commit 863cca4): von sich aus nichts umstellen, auf ausdrückliche Bitte schon.
    expect(INNOLAB).toContain('7. Gib die lokale Adresse und die Vorschau-Adresse von Vercel für diesen Branch. Verlangt die Vorschau eine Vercel-Anmeldung, sag das – stell von dir aus nichts um. Bittet die Person ausdrücklich darum, schaltest du die Deployment Protection (Vercel Authentication) für Previews in genau diesem Vercel-Projekt aus; klappt das nicht, nenn ihr den Weg im Dashboard: Settings → Deployment Protection → Vercel Authentication aus → Save.');
    expect(INNOLAB).not.toContain('stell selbst nichts um');
    // Seit 12.12.2026 (Handout vereinfacht): auf #vercel kein Weg durchs Dashboard mehr – der verstümmelte Satz „Vorschau verlangt
    // danach trotzdem eine Anmeldung? Klappt das nicht: …“ ist weg; es bleibt der Verweis auf den Satz im Cheat Sheet.
    expect(v).not.toContain('Vorschau verlangt danach trotzdem eine Anmeldung? Klappt das nicht');
    expect(v).not.toContain('Settings → Deployment Protection');
    // Im Cheat Sheet steht statt des Wegs „Klappt nicht: Markus rufen.“ (Markus 12.12.2026).
    expect(seite('/innolab/cheatsheet')).toContain('{VORSCHAU_OHNE_LOGIN}</code> Klappt nicht: Markus rufen.</span></li>');
    // Handy beim Einrichten optional: Schritt 10 im Browser, QR-Code als Option.
    expect(v).toContain('<li data-schritt><strong>Im Browser öffnen:</strong> <code>localhost:3000</code> und die <code>….vercel.app</code>-Adresse, die Claude meldet. Optional aufs Handy: QR-Code aus Chrome.</li>');
    expect(v).toContain('<summary>Optional: aufs Handy</summary>');
  });
});

// Markus 12.12.2026: Das Handout von #vercel war eng (5690 px bei 1440 px Breite, jeder Schritt dreimal erzählt). Jetzt drei
// Blöcke unter <h3>, je mit dem Ergebnis des Schritts; was nur manchmal oder gar nicht nötig ist, liegt eingeklappt in
// <details class="fallback">. Zuerst der Prompt – das Verbinden des Vercel-Plugins ist die Ausnahme. Die Folie bleibt, wie sie war.
describe('tag-5: #vercel im Handout – drei Blöcke, der Rest eingeklappt', () => {
  const v = folie(T5, 'vercel');
  const h = v.slice(v.indexOf('<div class="nur-handout">'));
  const folieOben = v.slice(0, v.indexOf('<div class="nur-handout">'));

  it('drei <h3> (Schritt 8, 9, 10) und drei Aufklapper, in dieser Reihenfolge', () => {
    expect([...h.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1])).toStrictEqual(['Schritt 8 · Lokal starten', 'Schritt 9 · Vercel durch Claude', 'Schritt 10 · Im Browser öffnen']);
    expect([...h.matchAll(/<summary>([^<]+)<\/summary>/g)].map((m) => m[1])).toStrictEqual(['Ohne Claude starten', 'Vercel fragt nach einer Anmeldung', 'Optional: aufs Handy', 'Wenn es hakt']);
    expect(h.match(/<details class="fallback">/g)?.length).toBe(4);
    // Die Folie selbst hat weder Zwischenüberschriften noch Aufklapper.
    expect(folieOben).not.toMatch(/<h3|<details/);
    expect(folieOben).toContain('<div class="repo-folie">');
    expect(seite(T5)).not.toContain('vercel-folie');
  });

  it('Schritt 9: erst der Prompt mit der Prüfung des Plans, das Verbinden als eingeklappte Ausnahme danach', () => {
    expect(h).toContain('Steht dort der Name eures Repos – nicht <code>leihbar</code> –, antwortet ihr „Okay“.');
    expect(h).toContain('und trägt sie oben in <code>README.md</code> ein.');
    const prompt = h.indexOf('<Prompt label="Deploy durch Claude · Claude Code"');
    const verbinden = h.indexOf('<summary>Vercel fragt nach einer Anmeldung</summary>');
    expect(h).toContain('Fragt Claude um Erlaubnis: lesen, dann <em>Yes</em>.');
    expect(prompt).toBeGreaterThan(h.indexOf('<h3>Schritt 9 · Vercel durch Claude</h3>'));
    expect(verbinden).toBeGreaterThan(prompt);
    // Die Bilder zum Verbinden und zum QR-Code liegen je in ihrem Aufklapper.
    const klapper = [...h.matchAll(/<details class="fallback">[\s\S]*?<\/details>/g)].map((m) => m[0]);
    expect(klapper[1]).toContain('<Schritte id="innolab-vercel" nummer="9" steps={VERCEL_BILDER} />');
    expect(klapper[1]).toContain('Danach den Prompt noch einmal schicken.');
    // Ein Aufklapper für beide Anmeldungen: zuerst die CLI (neues Terminal, zurück ins erste, „weiter“), dann das Plugin.
    expect(klapper[1]).toContain('<strong>Die Vercel-CLI ist nicht angemeldet:</strong> Im Terminal von VS Code mit <em>+</em> ein neues Terminal öffnen, <code data-kopieren>npx vercel login</code> eingeben und im Browser bestätigen. Zurück ins erste Terminal und „weiter“ schreiben.');
    expect(klapper[1].indexOf('npx vercel login')).toBeLessThan(klapper[1].indexOf('<Schritte id="innolab-vercel"'));
    // npx vercel login nur als Kopier-Knopf im Aufklapper, nicht mehr in der Notiz des Prompts.
    expect(v.match(/npx vercel login/g)).toHaveLength(1);
    expect(klapper[2]).toContain('<Schritte id="innolab-qr" nummer="10" steps={QR_BILDER} />');
    expect(klapper[3]).toContain('Klappt der Deploy nicht:');
    expect(klapper[3]).toContain('<strong>Vorschau ohne Anmeldung:</strong>');
  });

  it('nichts doppelt: kein Weg über neues-projekt#starten, die Erfolgsseite nur als Satz in 9.3', () => {
    expect(v).not.toContain('href="/neues-projekt#starten"');
    expect(h).not.toContain('<strong>Lokal:</strong>');
    expect(liste('VERCEL_BILDER')).not.toContain('vc-mcp-4-erfolg');
    expect(liste('VERCEL_BILDER')).toContain('<em>Allow Access</em> (2). Bei „Authentication successful“: Tab schließen, zurück zu Claude.');
  });

  it('Bilder in den Aufklappern sind so breit wie der Text', () => {
    expect(seite(T5)).toContain(':global(.folie:has(> h2#vercel)) details.fallback :global(.shots) { max-width: 36em; }');
  });
});

// Markus 12.12.2026 (Fable-Konsult, „build it“): Claude startet die App – Prompt „App starten“ wörtlich wie in der README der
// Vorlage. Die Kurzfassung der Schritte 8–10 nur im Beamer; Kopier-Knöpfe für Befehle im Handout.
describe('tag-5: #vercel – Claude startet die App, eine Anmelde-Hilfe, Kopier-Knöpfe', () => {
  const v = folie(T5, 'vercel');
  const h = v.slice(v.indexOf('<div class="nur-handout">'));

  it('Schritt 8: Prompt „App starten“, dann localhost:3000 als Link; ohne Claude nur eingeklappt', () => {
    expect(h).toContain(`<Prompt label="App starten · Claude Code">${APP_STARTEN}</Prompt>`);
    expect(h).toContain('Dann <a href="http://localhost:3000" target="_blank" rel="noopener">localhost:3000</a> öffnen: Ihr seht die Startseite mit eurem Produktnamen. Nennt Claude eine andere Adresse, nehmt die.');
    const acht = h.slice(h.indexOf('<h3>Schritt 8'), h.indexOf('<h3>Schritt 9'));
    // npm run dev nur im Aufklapper „Ohne Claude starten“, als Kopier-Knopf; danach zurück ins erste Terminal.
    const ohne = acht.slice(acht.indexOf('<details class="fallback">'));
    expect(ohne).toContain('<summary>Ohne Claude starten</summary>');
    expect(ohne).toContain('<code data-kopieren>npm run dev</code>');
    expect(ohne).toContain('Dann zurück ins erste Terminal – in der Liste rechts das oberste, dort läuft Claude.');
    expect(acht.slice(0, acht.indexOf('<details class="fallback">'))).not.toMatch(/npm run dev|zweites|<kbd>⌘<\/kbd> \+ Klick/);
  });

  it('„App starten“ ist wörtlich der Satz aus der README der Vorlage (Schritt 4)', () => {
    expect(APP_STARTEN).toBe('Starte die App und sag mir, wie ich sie im Browser öffne.');
    expect(darfKopierbarSein(APP_STARTEN)).toBe(true);
  });
  // Gegen die Vorlage auf GitHub nur auf Wunsch (Netz): PRUEF_VORLAGE=1 npx vitest run src/lib/tag-5-claude-pro.test.ts
  it.skipIf(!process.env.PRUEF_VORLAGE)('README der Vorlage enthält den Satz „App starten“', async () => {
    const readme = await (await fetch('https://api.github.com/repos/markesdo/ndu-innolab-projekt/contents/README.md', { headers: { Accept: 'application/vnd.github.raw' } })).text();
    expect(readme).toContain(`   > ${APP_STARTEN}\n`);
  });

  it('die Kurzfassung 8–10 steht nur im Beamer', () => {
    const ol = v.match(/<ol class="([^"]+)" start="8">/);
    expect(ol?.[1].split(' ')).toStrictEqual(['gross', 'nur-beamer']);
  });

  it('Kopier-Knöpfe: /ndu-commit in Schritt 7, /plugin install und /mcp im Linear-Absatz – je einmal', () => {
    const start = folie(T5, 'claude-starten');
    expect(start).toContain('danach <code data-kopieren>/ndu-commit</code>.</p>');
    const lin = folie(T5, 'linear-einrichten');
    const absatz = lin.slice(lin.indexOf('<p><strong>Team und Projekte:</strong>'), lin.indexOf('</p>', lin.indexOf('<p><strong>Team und Projekte:</strong>')));
    expect(absatz.match(/<code data-kopieren>\/mcp<\/code>/g)).toHaveLength(1);
    expect(absatz.match(/<code data-kopieren>\/plugin install linear@claude-plugins-official<\/code>/g)).toHaveLength(1);
    expect(absatz).not.toMatch(/<code>\/(mcp|plugin)/);
    for (const w of ['/ndu-commit', '/mcp', '/plugin install linear@claude-plugins-official', 'npx vercel login', 'npm run dev']) expect(darfKopierbarSein(w), w).toBe(true);
    // Keine Knöpfe auf Platzhaltern wie ….vercel.app.
    expect(v).not.toMatch(/<code data-kopieren>[^<]*…/);
  });
});

// Markus 11.12.2026: Das Einrichten ganz zeigen – Repo holen (Terminal-Zeile), Markus einladen, Claude starten – je eine Folie
// mit markierten Screenshots, die im Beamer einzeln aufgehen (BeamerBilder), und im Handout nur das Nötige als Schritte.
describe('tag-5: Einrichten in Folien mit Bildern', () => {
  const NEU = ['repo-oeffnen', 'repo-einladen', 'claude-starten'];
  // Seit 11.12.2026 spät auch Pro, Linear, Datenbank und Claude Design mit Bildern im Beamer (VERCEL_BILDER nur im Handout).
  const LISTEN: Record<string, string[]> = { 'claude-pro-jetzt': ['PRO_BILDER'], repo: ['REPO_BILDER'], 'repo-oeffnen': ['OEFFNEN_BILDER'], 'repo-einladen': ['EINLADEN_BILDER'], 'claude-starten': ['CLAUDE_BILDER'], vercel: ['QR_BILDER'], 'linear-einrichten': ['LINEAR_BILDER'], datenbank: ['DATENBANK_BILDER'], 'design-system': ['DESIGN_SYSTEM_BILDER'] };

  it('Reihenfolge #repo → #repo-oeffnen → #repo-einladen → #claude-starten → #vercel; ohne Timer', () => {
    const ids = folienAus(T5, seite(T5)).map((f) => f.id);
    const a = ids.indexOf('repo');
    expect(ids.slice(a, a + 5)).toStrictEqual(['repo', 'repo-oeffnen', 'repo-einladen', 'claude-starten', 'vercel']);
    for (const id of NEU) expect(folie(T5, id), id).not.toContain('<Timer');
    expect(folie(T5, 'claude-starten')).toContain('<p class="nur-beamer small repo-weiter">Weiter: die App lokal und im Netz.</p>');
  });

  it('jede Folie zeigt ihre Liste im Beamer und als Schritte im Handout; jedes Beamer-Bild hat einen Ausschnitt um alle Markierungen', () => {
    const zahlen = (t: string) => [...t.matchAll(/\{ x: (\d+), y: (\d+), w: (\d+), h: (\d+)/g)].map((m) => m.slice(1, 5).map(Number));
    let n = 0;
    for (const [id, namen] of Object.entries(LISTEN)) {
      const f = folie(T5, id);
      for (const name of namen) {
        expect(f, `${id} ${name}`).toContain(`<BeamerBilder bilder={${name}} />`);
        expect(f.slice(f.indexOf('<div class="nur-handout">')), `${id} ${name}`).toMatch(new RegExp(`<Schritte id="innolab-[a-z-]+"( nummer="\\d+")? steps=\\{${name}\\} />`));
        const zeilen = liste(name).split('\n').filter((l) => l.includes('img: bild('));
        expect(zeilen.length, name).toBeGreaterThan(0);
        for (const z of zeilen) {
          const [c] = zahlen(z.slice(z.indexOf('beamer: ')));
          expect(c, z.slice(0, 50)).toBeDefined();
          // Spalte im Beamer: höchstens 560 px – breiter würde verkleinert und unlesbar.
          expect(c[2], z.slice(0, 50)).toBeLessThanOrEqual(560);
          const marks = zahlen(z.slice(z.indexOf('marks: '), z.indexOf('beamer: ')));
          expect(marks.length, z.slice(0, 50)).toBeGreaterThan(0);
          for (const [x, y, w, h] of marks) {
            expect(x >= c[0] && y >= c[1] && x + w <= c[0] + c[2] && y + h <= c[1] + c[3], `${z.slice(0, 50)} ${x},${y}`).toBe(true);
          }
          n++;
        }
      }
    }
    expect(n).toBe(4 + 3 + 1 + 3 + 5 + 2 + 3 + 2 + 3);
    // Die Komponente deckt jedes Bild einzeln auf und bricht den Build ab, wenn eine Markierung außerhalb liegt.
    const k = readFileSync(new URL('../components/BeamerBilder.astro', import.meta.url), 'utf8');
    expect(k).toContain('<figure class="beamer-bild" data-schritt>');
    expect(k).toContain('Markierung außerhalb des Ausschnitts');
  });

  // Seit 11.12.2026 nachts: je Produkt eine fertige Zeile (setupMacZeile mit dem Namen aus INNOLAB_REPOS) statt einer Zeile
  // mit NAME-EURES-REPOS zum Ersetzen. SETUP_MAC_ZEILE bleibt mit Platzhalter für neues-projekt.
  it('#repo-oeffnen: drei fertige Zeilen fürs Terminal, eine je Produkt, auf der Folie (Beamer und Handout)', () => {
    const f = folie(T5, 'repo-oeffnen');
    expect(SETUP_MAC_ZEILE).toBe('bash -c "$(curl -fsSL https://raw.githubusercontent.com/markesdo/ndu-coding-2026/main/setup-mac.sh)" _ NAME-EURES-REPOS');
    const zeilen = INNOLAB_REPOS.map((r) => setupMacZeile(r.name));
    expect(zeilen.map((z) => z.slice(z.lastIndexOf('"') + 2))).toStrictEqual(['_ grundriss-einrichtung', '_ leihdir', '_ outfit-schrank']);
    for (const z of zeilen) expect(z).toBe(SETUP_MAC_ZEILE.replace('_ NAME-EURES-REPOS', z.slice(z.lastIndexOf('_ '))));
    // Im <ol> der Folie, nicht im Handout-Teil: damit im Beamer und im Handout sichtbar.
    const ol = f.slice(f.indexOf('<ol class="gross" start="4">'), f.indexOf('</ol>'));
    // Ein Schritt 4 mit drei Teilen ohne eigene Nummer.
    expect(ol).toContain('<li><strong>Repo auf den Mac holen:</strong>\n        <ul class="teile">');
    expect([...ol.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual(['Terminal öffnen:', 'Diese Zeile einfügen', 'VS Code öffnet sich von selbst', 'VS Code fragt:']);
    // Wie im Bildtext von OEFFNEN_BILDER: derselbe Weg über das Menü, wenn VS Code nicht aufgeht oder Leihbar zeigt.
    expect(ol).toContain('<li data-schritt><strong>VS Code öffnet sich von selbst</strong> mit eurem neuen Repo. Öffnet es sich nicht oder steht links Leihbar: <em>File → Open Folder…</em> → Ordner <code>code</code> → euer Repo → <em>Open</em>.</li>');
    // Seit Review #521: Ein frisch geklontes Repo steht nie in „Open Recent“ – darum Open Folder, auch in der Bildunterschrift.
    expect(seite(T5)).not.toContain('Open Recent');
    expect(liste('OEFFNEN_BILDER')).toContain('Steht dort Leihbar: <em>File → Open Folder…</em> → Ordner <code>code</code> →');
    expect(ol).toContain('<strong>Diese Zeile einfügen</strong> – die mit eurer Produktnummer:');
    const prompt = '{INNOLAB_REPOS.map((r) => <Prompt label={`Terminal (macOS) · Produkt ${r.produkt}`}>{setupMacZeile(r.name)}</Prompt>)}';
    expect(ol).toContain(prompt);
    expect(ol.match(/<Prompt\b/g)).toHaveLength(1);
    expect(beamer(T5)).toContain(prompt);
    expect(ol).toContain('<kbd>⌘</kbd> + <kbd>Leertaste</kbd>, „Terminal“');
    expect(ol).toContain('<em>Yes, I trust the authors</em>');
    expect(seite(T5)).not.toContain('NAME-EURES-REPOS');
    expect(seite(T5)).not.toContain('SETUP_MAC_ZEILE');
    expect(f).not.toContain('Ohne den Namen am Ende holt das Skript wieder Leihbar.');
    expect(JSON.stringify(NOTIZEN[T5]['repo-oeffnen'])).not.toContain('NAME-EURES-REPOS');
    const np = readFileSync(new URL('../pages/neues-projekt.astro', import.meta.url), 'utf8');
    expect(np).toContain('<Prompt label="Terminal (macOS)" note="NAME-EURES-REPOS durch den Namen aus Schritt 1 ersetzen. Das _ davor bleibt so stehen.">{SETUP_MAC_ZEILE}</Prompt>');
    expect(np).toContain('>{DEPLOY_DURCH_CLAUDE}</Prompt>');
    expect(liste('OEFFNEN_BILDER')).toContain('nicht <code>leihbar</code>');
  });

  // Review PR #503: #repo-oeffnen zählte 4, 5, 6 – danach kamen 5 und 6 noch einmal. Die Schritte des Einrichtens laufen
  // über alle Folien durch (3 → 4 → 5 → 6, 7 → 8–10 → 11–13), im Beamer wie in den Schritte-Labels des Handouts.
  it('Schrittnummern von #repo bis #linear-einrichten steigen streng, ohne Doppel; Schritte-Labels passen dazu', () => {
    const ids = ['repo', 'repo-oeffnen', 'repo-einladen', 'claude-starten', 'vercel', 'linear-einrichten'];
    const nummern: number[] = [];
    const labels: number[] = [];
    for (const id of ids) {
      const f = folie(T5, id);
      for (const m of f.matchAll(/<ol class="gross(?: nur-beamer)?" start="(\d+)">([\s\S]*?)<\/ol>/g)) {
        // Teile ohne eigene Nummer (<ul>) zählen nicht mit.
        const oben = m[2].replace(/<ul\b[\s\S]*?<\/ul>/g, '');
        const n = (oben.match(/<li\b/g) ?? []).length;
        expect(n, id).toBeGreaterThan(0);
        for (let i = 0; i < n; i++) nummern.push(Number(m[1]) + i);
      }
      for (const m of f.matchAll(/<Schritte id="[^"]+" nummer="(\d+)"/g)) labels.push(Number(m[1]));
    }
    expect(nummern).toStrictEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    expect(labels).toStrictEqual([3, 4, 5, 6, 9, 10, 12]);
    for (const l of labels) expect(nummern, String(l)).toContain(l);
  });

  it('#repo-einladen: markesdo kopierbar, Warnung vor ähnlichen Namen; #claude-starten: Pro-Konto, /login, Trust-Frage, Produkt einrichten', () => {
    expect(liste('EINLADEN_BILDER')).toContain('<code data-kopieren>markesdo</code> eintippen und <strong>genau diesen Namen</strong> wählen');
    expect([...liste('EINLADEN_BILDER').matchAll(/bild\('([^']+)'\)/g)].map((m) => m[1])).toStrictEqual(['setup/collab-1', 'setup/collab-2', 'setup/collab-3']);
    const c = liste('CLAUDE_BILDER');
    expect([...c.matchAll(/bild\('([^']+)'\)/g)].map((m) => m[1])).toStrictEqual(['setup/claude-1-eintippen', 'setup/claude-3-methode', 'setup/claude-6-authorize', 'setup/claude-10-trust', 'lokal/mac-neu-1']);
    expect(c).toContain('mit dem ihr heute Pro abgeschlossen habt');
    expect(c).toContain('<code data-kopieren>/login</code>');
    expect(c).toContain('Mit <kbd>↓</kbd> auf <em>Yes, I trust this folder</em>, dann <kbd>Enter</kbd>.');
    const f = folie(T5, 'claude-starten');
    // Wie im Bildtext von CLAUDE_BILDER: das Terminal in VS Code, nicht das Terminal vom Mac aus Schritt 4.
    expect(f).toContain('<li data-schritt><strong>Claude starten:</strong> in VS Code oben <em>Terminal</em> → <em>New Terminal</em>, dann <code>claude</code>, mit dem Pro-Konto anmelden, dem Ordner vertrauen.</li>');
    expect(c).toContain('In VS Code oben im Menü <em>Terminal</em> → <em>New Terminal</em>.');
    expect(f).toContain('<ol class="gross" start="7">');
    expect(f).toContain('<li data-schritt><strong>Prompt „Produkt einrichten“</strong> mit eurer Produktnummer aus dem Handout.</li>');
    expect(f).toContain('<Prompt label={`Produkt einrichten · Claude Code · Produkt ${p.produkt}`}>{produktEinrichten(p.produkt)}</Prompt>');
    expect(f).toContain('Die Vorlage startet mit Sonnet.');
    expect(f).toContain('href="/setup#lokal-schnellweg"');
  });

  it('kein Codespace in den Einrichte-Folien und ihren Bildtexten; Begleiter hat Notizen zu jeder neuen Folie', () => {
    // Alt-Texte beschreiben den Screenshot (GitHub zeigt dort „Open in a codespace“); gesehen wird alles andere.
    const text = [...Object.keys(LISTEN).map((id) => folie(T5, id)), ...Object.values(LISTEN).flat().map(liste)].join('\n').replace(/alt: '[^']*'/g, '');
    expect(text.length).toBeGreaterThan(5000);
    expect(text).not.toMatch(/Codespace/i);
    for (const id of NEU) expect(NOTIZEN[T5][id]?.live.length, id).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(NOTIZEN[T5]['claude-starten'])).toContain('No, exit');
    expect(JSON.stringify(NOTIZEN[T5]['repo-einladen'])).toContain('ähnliche Namen');
    expect(JSON.stringify(NOTIZEN[T5]['repo-oeffnen'])).toContain('leihbar');
    expect(JSON.stringify(NOTIZEN[T5].vercel)).not.toContain('Add New → Project → neues Repo');
  });

  it('#vercel Schritt 10: QR-Code aus Chrome als Bilder; ⋮-Menü und AirDrop nur als Zeile im Handout', () => {
    const v = folie(T5, 'vercel');
    expect([...liste('QR_BILDER').matchAll(/bild\('([^']+)'\)/g)].map((m) => m[1])).toStrictEqual(['innolab/qr-1-menue', 'innolab/qr-2-code']);
    expect(liste('QR_BILDER')).toContain('Rechtsklick auf die Seite → <em>QR-Code für diese Seite erstellen</em>');
    expect(v).toContain('Menü ⋮ → „Streamen, speichern und teilen“ → „QR-Code erstellen“');
    expect(v).toContain('AirDrop ans eigene iPhone');
    expect(seite(T5)).not.toMatch(/qrcode|npx qr/i);
  });
});

// Markus 11.12.2026 spät: Auch wo ihr an Tag 5 in anderen Werkzeugen klickt (Pro, Vercel-Plugin, Linear, Supabase, Claude Design),
// stehen markierte Bilder aus dem Coding-Kurs im Handout – nur die, die zählen; wo ein Bild Leihbar zeigt, sagt es der Text.
describe('tag-5: Bilder für Pro, Vercel, Linear, Datenbank und Claude Design', () => {
  const BILDER: Record<string, { liste: string; bilder: string[]; beamer: boolean }> = {
    'claude-pro-jetzt': { liste: 'PRO_BILDER', bilder: ['setup/pro-1-login', 'setup/pro-4-yearly', 'setup/pro-5-monthly', 'setup/pro-6-checkout'], beamer: true },
    vercel: { liste: 'VERCEL_BILDER', bilder: ['tag2/vc-mcp-1-team', 'tag2/vc-mcp-2-authorize', 'tag2/vc-mcp-3-allow'], beamer: false },
    'linear-einrichten': { liste: 'LINEAR_BILDER', bilder: ['tag2/mcp-5-liste', 'tag2/mcp-6-authenticate', 'tag3/lin-2-konto'], beamer: true },
    datenbank: { liste: 'DATENBANK_BILDER', bilder: ['tag2/mcp-6-authenticate', 'tag2/mcp-9-verbunden'], beamer: true },
    'design-system': { liste: 'DESIGN_SYSTEM_BILDER', bilder: ['tag3/cd-1-system', 'tag3/cd-3-ergebnis', 'tag3/cd-10-link'], beamer: true },
  };
  const handout = (f: string) => f.slice(f.indexOf('<div class="nur-handout">'));
  const ohneHandout = (f: string) => f.slice(0, f.indexOf('<div class="nur-handout">'));

  it('jede Folie hat im Handout einen Schritte-Block mit mindestens zwei Bildern; die Bilder sind genau die gewählten', () => {
    for (const [id, { liste: name, bilder }] of Object.entries(BILDER)) {
      const f = folie(T5, id);
      const m = handout(f).match(new RegExp(`<Schritte id="innolab-[a-z-]+"(?: nummer="\\d+")? steps=\\{${name}\\} />`));
      expect(m, id).not.toBeNull();
      const imgs = [...liste(name).matchAll(/img: bild\('([^']+)'\)/g)].map((x) => x[1]);
      expect(imgs.length, id).toBeGreaterThanOrEqual(2);
      expect(imgs, id).toStrictEqual(bilder);
    }
  });

  it('im Beamer: Bilder zwischen den Schritten, ohne die Nummern zu verschieben; #vercel bleibt ohne Plugin-Bilder', () => {
    const schritte = (f: string) => [...ohneHandout(f).matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((x) => x[1]);
    for (const [id, { liste: name, beamer }] of Object.entries(BILDER)) {
      const f = folie(T5, id);
      expect(ohneHandout(f).includes(`<BeamerBilder bilder={${name}} />`), id).toBe(beamer);
      if (beamer) expect(ohneHandout(f), id).toContain('<div class="repo-folie">');
    }
    expect(schritte(folie(T5, 'linear-einrichten'))).toStrictEqual(['Linear im Browser:', 'Claude mit Linear verbinden:', 'Start-Check im neuen Repo:']);
    expect(folie(T5, 'linear-einrichten')).toContain('<ol class="gross" start="13">');
    expect(schritte(folie(T5, 'datenbank'))).toStrictEqual(['Anmelden:', 'Prompt „Supabase einrichten“:', 'Prüffrage:']);
    // Die Bilder zeigen die Anmeldung: Sie gehen nach Schritt 1 auf, vor dem Prompt.
    expect(folie(T5, 'datenbank')).toContain('<BeamerBilder bilder={DATENBANK_BILDER} />\n      <ol class="gross" start="2">');
    expect(schritte(folie(T5, 'design-system'))).toStrictEqual(['In Claude Code:', 'Euer Design aus UI/UX-Design steht in Figma → Weg A:', 'Noch kein eigenes Design → Weg B:', 'Prompt „Design übernehmen“']);
    expect(folie(T5, 'vercel')).toContain('<Schritte id="innolab-vercel" nummer="9" steps={VERCEL_BILDER} />');
    expect(folie(T5, 'vercel')).not.toContain('href="/tag-2#vercel-plugin"');
  });

  it('Bilder aus Leihbar sagen es im Text; Pro: Monthly, 21,60 €, kein neues Konto; Linear: welche Zeile in /mcp', () => {
    const pro = liste('PRO_BILDER');
    expect(pro).toContain('<strong>demselben Konto wie im Oktober</strong>');
    expect(pro).toContain('Auf <em>Monthly</em> klicken (2).');
    expect(pro).toContain('21,60 €');
    expect(pro).not.toMatch(/pro-2-konto|pro-3-geburtstag/);
    expect(liste('LINEAR_BILDER')).toContain('Im Bild stehen nur context7 und supabase aus Leihbar; bei euch steht dort auch <em>plugin:linear:linear</em>.');
    expect(liste('LINEAR_BILDER')).toContain('Im Bild das Menü von Supabase – bei Linear sieht es gleich aus.');
    const db = liste('DATENBANK_BILDER');
    expect(db).toContain('Im Bild Leihbar aus dem Coding-Kurs – bei euch steht als URL nur <code>https://mcp.supabase.com/mcp</code>.');
    expect(db).toContain('Im Bild der Ordner Leihbar, bei euch euer neues Repo.');
    expect(liste('DESIGN_SYSTEM_BILDER')).toContain('Im Bild das System „Leihbar“ aus dem Coding-Kurs – bei euch steht dort euer Produkt.');
    expect(liste('DESIGN_SYSTEM_BILDER')).toContain('Er kommt in den Prompt „Design übernehmen aus Claude Design“. Im Bild ein Entwurf aus Leihbar – beim Design-System sieht das Feld gleich aus.');
    // Review #527: der Link des Design-Systems, nicht der des Entwurfs mit dem Höhepunkt-Screen.
    expect(liste('DESIGN_SYSTEM_BILDER')).toContain('– der Link des Design-Systems selbst, nicht der des Entwurfs mit eurem Höhepunkt-Screen.');
    // Kein Codespace in den neuen Bildtexten (Alt-Texte ausgenommen).
    const texte = Object.values(BILDER).map((b) => liste(b.liste)).join('\n').replace(/alt: '[^']*'/g, '');
    expect(texte).not.toMatch(/Codespace/i);
    for (const id of ['claude-pro-jetzt', 'linear-einrichten', 'datenbank', 'design-system']) expect(NOTIZEN[T5][id]?.live.join(' '), id).toMatch(/Beamer|Bilder/);
  });
});

// Markus 11.12.2026: „Keep it simple and the layout should have enough white space so it is easy to follow for them.“
describe('tag-5#bauen-skizzen: Beamer nur Takt, Knopf zum Cheat Sheet, „Fertig, wenn“; Adressen klickbar', () => {
  const beamerTeil = (id: string) => ohneKommentare(folie(T5, id)).replace(/<div class="nur-handout">[\s\S]*$/, '');
  it('im Beamer ein Knopf zum Cheat Sheet, keine Helfer- und Commit-Befehle mehr', () => {
    const b = beamerTeil('bauen-skizzen');
    expect(b).toContain('<IssueTakt schritte />');
    expect(b).toMatch(/<a class="btn primary mit-icon" href="\/innolab\/cheatsheet"[^>]*>[\s\S]*?Cheat Sheet öffnen<\/a>/);
    expect(b).toContain('<p class="small">Im zweiten Fenster offen lassen.</p>');
    expect(b).not.toContain('/ndu-explain');
    expect(b).not.toContain('/ndu-commit');
    expect(b).not.toContain('Handy-Ansicht');
    expect(b).toContain('<strong>Fertig, wenn:</strong>');
  });
  // Seit 12.12.2026 läuft Supabase nur über den MCP: #datenbank verlinkt das Supabase-Dashboard nicht mehr.
  it('vercel.com ist ein Link aufs Dashboard; #datenbank hat keinen Link aufs Supabase-Dashboard', () => {
    expect(folie(T5, 'vercel').match(/<a href="https:\/\/vercel\.com\/dashboard" target="_blank" rel="noopener">vercel\.com<\/a>/g)).toHaveLength(1);
    expect(folie(T5, 'datenbank')).not.toMatch(/supabase\.com\/dashboard/);
    expect(liste('DATENBANK_BILDER')).not.toMatch(/supabase\.com\/dashboard/);
  });
});

// Markus 11.12.2026 spät (vereinfacht): eine Design-Folie und ein Prompt „Design übernehmen“ für beide Wege. Seit 12.12.2026
// ohne Bindung an den Papier-Prototyp: Weg A ist euer Design aus UI/UX-Design in Figma, Claude zeigt nur Issue und Tokens,
// wartet auf das Okay und hängt dann „Entwurf:“ an – keine Zeile „Skizze:“, kein Bild von Miro. Was gebaut wird, steht in den
// Issues. Ihr tippt danach nur /ndu-issue INN-n. Das Sprint-Ziel kommt mit der Reihenfolge im Backlog.
describe('tag-5: eine Design-Folie, „Design übernehmen“, Zeile „Entwurf:“ im Issue, ohne Papier-Prototyp', () => {
  it('nur eine Design-Folie; keine Folien #design-screen und #sprint, keine alten Prompts', () => {
    const t5 = seite(T5);
    expect(folienAus(T5, t5).map((f) => f.id).filter((id) => id.startsWith('design'))).toStrictEqual(['design-system']);
    expect(t5).not.toMatch(/id="design-screen"|id="sprint"/);
    expect(t5).not.toMatch(/DESIGN_FIGMA|DESIGN_SCREEN|TOKENS_ISSUE|ENTWUERFE_VERLINKEN|SPRINT_ZIEL|DESIGN_UEBERNEHMEN\b/);
    expect(t5).not.toContain('id="design-uebernehmen"');
    expect(Object.keys(NOTIZEN[T5])).not.toContain('design-screen');
    expect(Object.keys(NOTIZEN[T5])).not.toContain('sprint');
  });

  it('nirgends auf Tag 5 und dem Cheat Sheet ein Link oder [Link] hinter /ndu-issue; kein „privater Link dahinter“', () => {
    for (const p of [T5, '/innolab/cheatsheet']) {
      const q = seite(p);
      expect(q, p).not.toMatch(/\/ndu-issue INN-n\s*(https?:|\[Link)/);
      expect(q, p).not.toMatch(/privaten Link aus Claude Design dahinter|hinter die Kennung den|Link aus Claude Design anhängen/);
    }
    expect(readFileSync(new URL('../components/bild/IssueTakt.astro', import.meta.url), 'utf8')).not.toMatch(/\[Link\]|https:/);
  });

  it('„Design übernehmen“: erst zeigen, auf Okay warten, dann Issue anlegen und „Entwurf:“ anhängen; Claude baut nichts', () => {
    const d = konst(T5, 'UEBERNEHMEN_GEMEINSAM');
    // Keine Bindung an den Papier-Prototyp: kein Bild von Miro, keine Zeile „Skizze:“, keine Tabelle Issue → Blatt.
    expect(d).not.toMatch(/Skizze|Papier|Prototyp|Miro|Blatt|Unter dieser Nachricht/);
    expect(d).not.toContain('4. ');
    expect(d.startsWith('Zeig mir dann, ohne etwas zu ändern:')).toBe(true);
    expect(d).toContain('2. die Tokens als Tabelle: Name → Wert.');
    const zwei = d.indexOf('2. die Tokens als Tabelle');
    // Review #524: Vor dem Okay sieht man, welche Issues „Entwurf:“ bekommen und mit welcher Zeile; danach genau diese.
    const drei = d.indexOf('3. eine kurze Liste der offenen Issues meines Projekts, die einen Screen bauen – je mit der Zeile „Entwurf:“, die sie bekommen.');
    expect(drei).toBeGreaterThan(zwei);
    const okay = d.indexOf('Warte auf mein Okay.');
    expect(okay).toBeGreaterThan(drei);
    // Angelegt und angehängt wird erst nach dem Okay; danach nichts bauen.
    const danach = d.indexOf('Danach legst du das Issue an');
    expect(danach).toBeGreaterThan(okay);
    expect(d.indexOf('Genau an die Issues aus 3 hängst du ans Ende die Zeile „Entwurf:“ wie in der Liste; steht dort schon eine, ersetzt du sie.')).toBeGreaterThan(danach);
    expect(d).toContain('Den Rest lässt du stehen. Du baust nichts. Nenn mir die Kennung des Issues.');
    // Zweiter Lauf: das bestehende Issue ändern, nicht „das neue“ nennen.
    expect(d).toContain('Danach legst du das Issue an oder änderst das bestehende und setzt es');
    expect(d.slice(okay)).not.toContain('neuen');
    expect(d).toContain('Kontext: die Tabelle aus 2.');
    // Zweimal oder nach einem Wegwechsel: kein zweites Issue.
    expect(d).toContain('Leg kein zweites an.');
    expect(d).toContain('steht dort schon eine, ersetzt du sie');
    // Der gemeinsame Teil kennt keinen Weg; Kriterien schreibt er selbst, nie „folgt“.
    expect(d).not.toContain('folgt');
    expect(d).not.toMatch(/Figma|Claude Design|Artifact/);
    expect(folie(T5, 'design-system')).not.toContain('Ohne Link schreibt Claude die Tokens als Tabelle ins Issue');
  });

  it('zwei Prompts „Design übernehmen“: je ein Kopf für Figma und Claude Design, danach der gemeinsame Teil', () => {
    for (const n of ['UEBERNEHMEN_FIGMA', 'UEBERNEHMEN_CLAUDE_DESIGN']) {
      const q = konst(T5, n);
      expect(q.split('${UEBERNEHMEN_GEMEINSAM}'), n).toHaveLength(2);
      expect(q.endsWith('\n\n${UEBERNEHMEN_GEMEINSAM}'), n).toBe(true);
      // Nur eine Lücke zum Ausfüllen: der Link oben.
      expect(voll(n).match(/\[[^\]]+\]/g), n).toStrictEqual(['[Link]']);
      expect(voll(n), n).not.toMatch(/Skizze|Papier|Prototyp|Miro/);
    }
    const figma = voll('UEBERNEHMEN_FIGMA');
    expect(figma.startsWith('Übernimm mein Design aus Figma: [Link]\n\nLies es über den Figma-MCP. In Figma änderst du nichts.')).toBe(true);
    expect(figma).toContain('Gibt es keine: Lies einen Frame, höchstens zwei');
    expect(figma).toContain('Frames suchst du nur über ihre Namen');
    expect(figma).toContain('So wenige Abrufe wie möglich: Ich habe 200 am Tag.');
    // Review #527: ohne node-id nicht einfach anhalten – Seitennamen nennen und fragen.
    expect(figma).toContain('Lehnt der Figma-MCP ab, sag es und warte. Fehlt im Link die node-id, nenn mir die Seiten der Datei (nur ihre Namen) und frag, auf welcher das Design steht.');
    expect(figma).not.toMatch(/Artifact|Downloads|CSS-Variablen|HTML/);
    // Review #527 (2): kein passender Frame → Link zur Datei ohne node-id; fehlende Werte über search_design_system, nicht erfinden.
    expect(figma).toContain('gibt es keinen, der Link zur Datei ohne node-id.');
    expect(figma).toContain('– Hol fehlende Abstände und Radien über search_design_system; fehlt dann noch etwas, sag es, statt es zu erfinden.');
    const cd = voll('UEBERNEHMEN_CLAUDE_DESIGN');
    expect(cd.startsWith('Übernimm mein Design aus Claude Design: [Link]')).toBe(true);
    expect(cd).toContain('mit deinem Artifact-Werkzeug');
    // Live-Test 12.12.2026: Der private Link eines Design-Systems liefert beim einfachen Lesen nichts; die Werte stehen in seinen Dateien.
    expect(cd).toContain('Lies den privaten Link mit deinem Artifact-Werkzeug. Es ist ein Design-System: Lies seine Dateien project/README.md und project/tokens.json, nicht die Seite.');
    expect(cd).toContain('such nicht im Web und rate keine Werte');
    expect(cd).toContain('Steht oben statt des Links der Name einer HTML-Datei, lies sie aus dem Ordner Downloads und leg sie nicht ins Repo.');
    expect(cd).toContain('Ohne Link (HTML-Datei, CSS-Variablen oder Farben und Schrift als Text): im neuen Issue „Tokens im Issue (kein Link)“');
    expect(cd).toContain('Stehen oben CSS-Variablen oder Farben und Schrift als Text, nimm sie.');
    // Review #527: Link ohne project/tokens.json (etwa ein Entwurf statt des Systems) – dann die Seite, sonst anhalten.
    expect(cd).toContain('Gibt es dort keine project/tokens.json, lies die Seite selbst; steht auch dort nichts, sag es und warte.');
    expect(folie(T5, 'design-system')).toContain('den Link des Design-Systems selbst, nicht den des Entwurfs mit eurem Höhepunkt-Screen');
    expect(cd).toContain('Ein Dateiname kommt nie in eine Zeile „Entwurf:“.');
    expect(cd).not.toMatch(/Figma|Frame|Abrufe/);
    // Platz im Handout: Figma unter Weg A, Claude Design unter Weg B; beide gleich lautende Einleitung davor.
    const ds = folie(T5, 'design-system');
    const a = ds.indexOf('<h3 id="weg-a">');
    const b = ds.indexOf('<h3 id="weg-b">');
    const f = ds.indexOf('{UEBERNEHMEN_FIGMA}');
    expect(f).toBeGreaterThan(a);
    expect(b).toBeGreaterThan(f);
    expect(ds.indexOf('{UEBERNEHMEN_CLAUDE_DESIGN}')).toBeGreaterThan(b);
    expect(ds.indexOf('{UEBERNEHMEN_CLAUDE_DESIGN}')).toBeGreaterThan(ds.indexOf('<strong>Vorsicht Kontingent:</strong>'));
    expect(ds.indexOf('<strong>Kann Claude Code den privaten Link nicht lesen:</strong>')).toBeGreaterThan(ds.indexOf('{UEBERNEHMEN_CLAUDE_DESIGN}'));
    expect(ds.indexOf('<p><strong>Auf beiden Wegen gleich:</strong>')).toBeLessThan(a);
    expect(ds).toContain('In der Adresse steht dann <code>node-id=</code>. Der Link kommt in den Prompt gleich darunter.');
  });

  it('Weg A: /mcp im Beamer; Konto-Prüfung nur im Handout, wenn der Figma-MCP ablehnt; Bilder von /mcp aus Tag 2', () => {
    const ds = folie(T5, 'design-system');
    expect(FIGMA_CHECK).toBe('Prüf über den Figma-MCP, mit welchem Konto, Plan und Seat du verbunden bist. Ändere nichts.');
    const handout = ds.slice(ds.indexOf('<div class="nur-handout">'));
    expect(ds.slice(0, ds.indexOf('<div class="nur-handout">'))).not.toContain('FIGMA_CHECK');
    expect(handout).toContain('<strong>Lehnt der Figma-MCP ab</strong>');
    expect(handout).toContain('{FIGMA_CHECK}</Prompt>');
    expect(handout).toContain('Steht dort Education: weiter. Sonst Markus rufen.');
    expect(handout).toContain('<Schritte id="innolab-figma" steps={FIGMA_BILDER} />');
    expect([...liste('FIGMA_BILDER').matchAll(/img: bild\('([^']+)'\)/g)].map((x) => x[1])).toStrictEqual(['tag2/mcp-5-liste', 'tag2/pl-3-mcp', 'tag2/mcp-9-verbunden']);
    for (const z of liste('FIGMA_BILDER').split('\n').filter((l) => l.includes('img: bild('))) expect(z).toMatch(/Im Bild (Supabase|Vercel) – bei euch <em>plugin:figma:figma<\/em>/);
  });

  it('Folie: kein Screenshot des Prototyps von Miro, Weg A nennt UI/UX-Design, Prototyp-Dateien von Tag 4 sind nicht das Design', () => {
    const ds = folie(T5, 'design-system');
    expect(ds).not.toMatch(/T4 · 6 · Prototyp|Bildschirmfoto|Screenshot|Skizze|⌃<\/kbd> <kbd>V|fehlende Blätter/);
    expect(ds).not.toContain('die Screens kommen von eurem Papier-Prototyp');
    expect(ds).toContain('<h3 id="weg-a">Weg A – euer Design aus UI/UX-Design steht in Figma</h3>');
    expect(ds).toContain('Die Prototyp-Dateien von Tag 4 sind nicht das Design.');
    expect(ds).not.toContain('Graue Frames von Tag 4');
    expect(ds).toContain('Was gebaut wird und welche Screens es gibt, steht in euren Issues in Linear – Ziel und Akzeptanzkriterien. Wir wollen mehr bauen als den Prototyp.');
    expect(ds).toContain('<p><strong>Link:</strong> In Figma die Datei mit eurem Design aus UI/UX-Design öffnen, auf der Seite mit Farben, Schrift und Komponenten. Rechtsklick auf den Frame mit Farben und Schrift → <em>Copy link to selection</em> (je nach Version unter <em>Copy/Paste as</em>).');
    const notiz = JSON.stringify(NOTIZEN[T5]['design-system']);
    expect(notiz).not.toMatch(/Papier|Graue Frames/);
    expect(notiz).toContain('UI/UX');
    // Rückweg, wenn Figma gar nicht geht: der Claude-Design-Prompt nimmt Farben und Schrift als Text.
    expect(notiz).toContain('Farben und Schrift als Text statt des Links in „Design übernehmen aus Claude Design“.');
  });

  it('INNOLAB.md: Entwurf-Zeile im Issue; Look und passende Figma-Screens als Vorlage, gebaut wird nach dem Issue – keine Zeile „Skizze:“', () => {
    expect(INNOLAB).toContain('Den Entwurf findest du im Issue in der Zeile `Entwurf:`');
    expect(INNOLAB).toContain('Aus dem Entwurf kommen der Look und – hat die Figma-Datei passende Screens – deren Layout als Vorlage; was gebaut wird und der Ablauf kommen aus dem Issue (Ziel, Akzeptanzkriterien). Eine ältere Zeile `Skizze:` im Issue ist nur ein Hinweis; es entscheidet das Issue.');
    // „Skizze:“ nur noch in diesem Hinweis, nie als Quelle für Screens; kein Papier-Prototyp.
    expect(INNOLAB.match(/Skizze/g)).toHaveLength(1);
    expect(INNOLAB).not.toContain('Papier-Prototyp');
    // Weg A: der Link zur Figma-Datei oder -Seite (wie im Handout), erst Variablen und Styles, Screenshots nur von Frames.
    expect(INNOLAB).not.toContain('ein Link zu einem Figma-Frame');
    expect(INNOLAB).toContain('ein Link zur Figma-Datei oder -Seite mit dem Design (über den Figma-MCP: erst Variablen und Styles mit get_variable_defs und search_design_system; Screenshot oder Design-Kontext nur von einzelnen Frames, nie von einer ganzen Seite – Limit 200 Abrufe am Tag; ein Link auf einen einzelnen Frame steht für einen Screen, außer im Issue „Design-Tokens übernehmen“: dort ist er nur die Quelle für den Look; in Figma änderst du nichts)');
  });
});

// Seit 12.12.2026 (Markus): je Produkt ein fertiger Prompt „Produkt einrichten“, der Brief steht schon darin
// (innolab-produkte.ts, Briefe in src/data/innolab-produkte/). Vorher: ein Prompt, Brief aus der Mappe darunter einfügen.
describe('Tag 5 #claude-starten: Produkt einrichten je Produkt', () => {
  // Review #523 (Markus: Option 2): Das Repo ist öffentlich – in den Briefen keine wörtlichen Interview-Zitate und keine
  // Notizen, was eine Person noch nicht gemacht hat.
  it('Briefe ohne Interview-Zitate und ohne Lücken-Notizen', () => {
    for (const p of INNOLAB_PRODUKTE) {
      expect(p.brief, `Produkt ${p.produkt}`).not.toContain('„Ich ');
      expect(p.brief, `Produkt ${p.produkt}`).not.toMatch(/noch leer|nicht gelaufen|noch kein Outcome|nicht fertig einsortiert|kein eigener/);
    }
  });

  it('drei Prompts aus INNOLAB_PRODUKTE, je mit Produktname und eigenem Brief; kein Einfüge-Hinweis mehr', () => {
    expect(INNOLAB_PRODUKTE.map((p) => [p.produkt, p.name, p.produktName])).toStrictEqual([
      [1, 'grundriss-einrichtung', 'Grundriss & Einrichtungsberatung'],
      [2, 'leihdir', 'LeihDir'],
      [3, 'outfit-schrank', 'Outfit aus dem eigenen Schrank'],
    ]);
    for (const p of INNOLAB_PRODUKTE) {
      const t = produktEinrichten(p.produkt);
      expect(t.startsWith('Richte dieses neue Repo für mein Produkt ein. Unten steht mein Produkt-Brief.\n'), String(p.produkt)).toBe(true);
      expect(t).toContain(`2. Ersetz den Platzhalter „Mein Projekt“ überall durch „${p.produktName}“.`);
      // Der Brief folgt nach der Trennlinie, vollständig und unverändert; seine erste Überschrift trägt denselben Namen.
      const [, brief] = t.split('\n\n---\n\n');
      expect(brief).toBe(p.brief);
      expect(brief.split('\n')[0]).toBe(`# Produkt-Brief — ${p.produktName}`);
      expect(brief.length, String(p.produkt)).toBeGreaterThan(2500);
      // Jeder Prompt hat nur seinen eigenen Brief.
      for (const q of INNOLAB_PRODUKTE) if (q !== p) expect(t).not.toContain(`# Produkt-Brief — ${q.produktName}`);
    }
    expect(() => produktEinrichten(4)).toThrow();

    const f = folie(T5, 'claude-starten');
    expect(f.match(/<Prompt label=\{`Produkt einrichten/g)?.length).toBe(1);
    expect(f).toContain('{INNOLAB_PRODUKTE.map((p) => (');
    expect(f).toContain('<summary>Produkt {p.produkt} · {p.produktName}</summary>');
    expect(f).toContain('den Prompt mit eurer Produktnummer kopieren – euer Produkt-Brief steht schon drin, aus Werkstatt und Miro zusammengeführt.');
    expect(f).not.toContain('Darunter den Text');
    // Die Checkliste „Habt ihr alles?“ verlangt den Brief nicht mehr – er steckt im Prompt.
    expect(seite(T5)).not.toContain('den Produkt-Brief braucht ihr beim Einrichten');
    expect(f).not.toContain('darunter euer Produkt-Brief');
    expect(f).not.toContain('den Text des Produkt-Briefs kopieren');
    expect(seite(T5)).not.toContain('PRODUKT_EINRICHTEN');
    expect(JSON.stringify(NOTIZEN[T5]['claude-starten'])).not.toContain('aus der Mappe kopieren');
  });
});

// Markus 12.12.2026: Supabase nur über den Supabase-MCP, ohne Dashboard. Die Vorlage trägt supabase (kontoweit) in .mcp.json
// ein; der Prompt „Supabase einrichten“ liest erst, wartet auf das Okay, legt dann an. Kein Werkzeug löscht ein Projekt, execute_sql und
// apply_migration können aber Tabellen löschen, und bis zum Umstellen erreicht der MCP jedes Projekt im Konto – darum die Regeln: nur das eigene Projekt, pausieren nur nach Rückfrage, nie löschen.
describe('tag-5#datenbank: Supabase über den MCP', () => {
  const einrichten = konst(T5, 'SUPABASE_EINRICHTEN');
  it('Prompt „Supabase einrichten“: erst lesen und Okay, nie löschen, Publishable Key, nur dieses Projekt', () => {
    for (const t of ['Dann warte auf mein Okay.', 'Pausieren, nie löschen.', 'sb_publishable_', 'nicht den alten anon-Key', 'Andere Supabase-Projekte fasst du nie an.', 'ich öffne das Supabase-Dashboard nicht', 'Nenn nie Werte von Schlüsseln', 'Region eu-central-1 (Frankfurt)', 'Committe nur .mcp.json und docs/ENTSCHEIDUNGEN.md auf main', 'https://mcp.supabase.com/mcp?project_ref= und direkt dahinter die Projekt-ID', 'Fragt /mcp dann nach Authenticate, einmal neu anmelden.', 'jede Tabelle gleich mit Row Level Security', 'MCP nur dieses Projekt, Commit']) expect(einrichten, t).toContain(t);
    // Erst lesen, dann warten – Anlegen steht hinter dem Okay.
    expect(einrichten.indexOf('Dann warte auf mein Okay.')).toBeLessThan(einrichten.indexOf('Leg ein Projekt an'));
    // Schon festgenagelt (manueller Weg): nichts listen, nichts anlegen, nichts pausieren – weiter mit Schritt 4.
    expect(einrichten).toContain('Zeigt .mcp.json schon mit project_ref auf ein Projekt: Listen, anlegen und pausieren entfällt. Prüf mit get_project, dass sein Name genau dem Repo-Namen entspricht – sonst halt an, nenn mir den Namen und schreib nichts in docs/ENTSCHEIDUNGEN.md.');
    expect(einrichten).toContain('Passt er, hol über get_project_url und get_publishable_keys die Werte dieses Projekts und mach mit Schritt 4 weiter.');
    // Pausieren nur, wenn ein Projekt neu angelegt oder wieder gestartet werden muss; ein pausiertes passendes Projekt wird wieder gestartet.
    expect(einrichten).toContain('2. Musst du ein neues anlegen oder ein pausiertes wieder starten und sind schon zwei aktiv, frag mich, welches du pausieren sollst.');
    expect(einrichten).toContain('Hat das passende Projekt nicht den Status ACTIVE_HEALTHY (etwa INACTIVE), sag, dass du es wieder starten würdest.');
    expect(einrichten).toContain('Gibt es genau ein Projekt, dessen Name genau dem Repo-Namen entspricht, nimm das und leg kein zweites an. Gibt es mehrere oder nur ähnliche Namen, nenn sie und frag mich.');
    expect(einrichten).toContain('3. Nach dem Okay: Ist das passende Projekt pausiert, starte es wieder. Gibt es noch keins: Leg ein Projekt an');
    expect(einrichten).toContain('eine Zeile mit dem heutigen Datum, dem Namen und der Projekt-ID');
    expect(einrichten).toContain('4. Hol die Adresse und den Publishable Key des Projekts');
    expect(einrichten).not.toContain('des neuen Projekts');
    expect(folie(T5, 'datenbank')).toContain('jedes Mal <em>Yes</em> – nie „don’t ask again“ bei Supabase.');
    // Festnageln erst, wenn die Zeile in ENTSCHEIDUNGEN.md steht; der Hinweis zum Neu-Anmelden steht auch im Handout.
    expect(einrichten.indexOf('docs/ENTSCHEIDUNGEN.md eine Zeile')).toBeLessThan(einrichten.indexOf('?project_ref='));
    expect(folie(T5, 'datenbank')).toContain('Fragt <code>/mcp</code> dann nach <em>Authenticate</em>: einmal neu anmelden.');
    expect(folie(T5, 'datenbank')).toContain('<span class="small">Fehlt supabase in der Liste: Aufklapper „von Hand“ unten.</span>');
    expect(einrichten).not.toMatch(/\[[^\]]*\]/);
    expect(folie(T5, 'datenbank')).toContain('<Prompt label="Supabase einrichten · Claude Code"');
    expect(folie(T5, 'datenbank')).toContain('>{SUPABASE_EINRICHTEN}</Prompt>');
  });
  it('Prüffrage aus kurs-befehle.ts, gleich im Cheat Sheet; vergleicht mit .env.local ohne Werte', () => {
    expect(SUPABASE_PRUEFFRAGE).toBe('Welches Supabase-Projekt gehört zu diesem Repo, und welche Tabellen hat es? Nutze den Supabase-MCP und vergleich die Adresse mit .env.local – ohne Werte zu nennen.');
    expect(seite('/innolab/cheatsheet')).toContain('const PRUEFFRAGE = SUPABASE_PRUEFFRAGE;');
    expect(folie(T5, 'datenbank')).toContain('note="Die Antwort nennt ein Projekt, das wie euer Repo heißt, noch ohne Tabellen. Nennt Claude Leihbar: Markus rufen.">{SUPABASE_PRUEFFRAGE}</Prompt>');
  });
  it('Weg von Hand nur im Aufklapper: 7a–d und claude mcp add für ältere Repos', () => {
    const d = folie(T5, 'datenbank');
    const auf = d.slice(d.indexOf('<details class="fallback">'), d.indexOf('</details>'));
    expect(auf).toContain('<summary>Klappt es über Claude nicht: der Weg von Hand</summary>');
    for (const a of ['datenbank-projekt', 'datenbank-mcp', 'datenbank-env', 'datenbank-vercel']) expect(auf, a).toContain(`href="/neues-projekt#${a}"`);
    expect(d.slice(0, d.indexOf('<details class="fallback">'))).not.toContain('/neues-projekt#');
    expect(auf).toContain('<code data-kopieren>{SUPABASE_MCP_ADD}</code>');
    expect(auf).toContain('Macht 7a, 7c und 7d; 7b überspringt ihr, wenn <em>supabase</em> schon in <code>/mcp</code> steht. Dann den Prompt „Supabase einrichten“: Claude erkennt das Projekt, trägt es ein und stellt den MCP um.');
    const add = seite(T5).match(/const SUPABASE_MCP_ADD = '([^']+)';/)?.[1] ?? '';
    expect(add).toBe('claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp"');
    expect(darfKopierbarSein(add)).toBe(true);
  });
  it('INNOLAB.md: Projekt aus docs/ENTSCHEIDUNGEN.md, andere nie anfassen', () => {
    // Festgenagelt (project_ref) gibt es kein list_projects: geprüft wird get_project_url gegen .env.local.
    expect(INNOLAB).toContain('Zeigt `supabase` in `.mcp.json` mit `project_ref=` auf ein Projekt, prüf mit `get_project`, dass sein Name genau dem Repo-Namen entspricht – sonst anhalten, den Namen nennen und nichts in `docs/ENTSCHEIDUNGEN.md` schreiben.');
    expect(INNOLAB).toContain('Dann muss die Adresse aus `get_project_url` dieselbe sein wie in `.env.local`, und `docs/ENTSCHEIDUNGEN.md` nennt dieses Projekt.');
    expect(INNOLAB).toContain('seine Zeile in `docs/ENTSCHEIDUNGEN.md` nennt Name und Projekt-ID');
    // Fehlt nur die Zeile: schreiben, nur sie auf main committen und pushen, bevor der Branch fürs Issue entsteht.
    expect(INNOLAB).toContain('Fehlt nur diese Zeile, schlag sie vor, schreib sie nach Okay, committe nur `docs/ENTSCHEIDUNGEN.md` auf `main` („Supabase verbunden“) und push – vor dem Branch für das Issue.');
    expect(INNOLAB).toContain('Hat `.mcp.json` noch kein `project_ref`');
    // Nur bei genau einem Projekt mit genau dem Repo-Namen festnageln.
    expect(INNOLAB).toContain('nimm über den Supabase-MCP das eine Projekt, dessen Name genau dem Repo-Namen entspricht');
    expect(INNOLAB).toContain('Gibt es mehrere oder nur ähnliche Namen: nenn die Namen, frag und stell nichts um.');
    // Start-Check: nach „Supabase einrichten“ dürfen genau .mcp.json und docs/ENTSCHEIDUNGEN.md offen sein.
    expect(INNOLAB).toContain('Sind genau `.mcp.json` und `docs/ENTSCHEIDUNGEN.md` geändert oder nur `docs/ENTSCHEIDUNGEN.md` (Supabase eingerichtet), committe nur diese Dateien mit der Nachricht „Supabase verbunden“ und push sie.');
    expect(INNOLAB).toContain('Andere Supabase-Projekte fasst du nie an.');
    expect(INNOLAB).toContain('Jede neue Tabelle bekommt Row Level Security in derselben Migration. Nach jeder Migration prüfst du mit `get_advisors` die Sicherheit');
  });
});
