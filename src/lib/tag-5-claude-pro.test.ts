import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bloeckeAus, folienAus, hhmm, quellenAusGlob } from './begleiter';
import { METHODEN } from '../components/methoden';
import { NOTIZEN } from '../data/begleiter';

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
const konst = (p: string, name: string) => seite(p).match(new RegExp(`const ${name} = \`([^\`]+)\`;`))?.[1] ?? '';

describe('Tag 5: Ablauf nach dem Umbau (12.12.2026)', () => {
  it('Ablauf 09:15–17:00: Gespräch, Einrichten, DoD, Backlog, Kriterien, Puffer, Design, Sprint-Ziel, Bauen', () => {
    const b = bloeckeAus(seite(T5));
    expect(b.map((x) => `${hhmm(x.von)}–${hhmm(x.bis)} ${x.titel} ${x.href ?? ''}`)).toStrictEqual([
      '09:15–09:25 Wie würdet ihr testen? #debrief',
      '09:25–10:10 Einrichten #claude-pro-jetzt',
      '10:10–10:25 Definition of Done & Mess-Ereignis #dod',
      '10:25–10:35 Pause ',
      '10:35–11:15 Backlog aus Issues /innolab/methoden/backlog',
      '11:15–11:50 Akzeptanzkriterien /innolab/methoden/akzeptanzkriterien',
      '11:50–12:15 Technik und Datenbank #technik',
      '12:15–13:15 Mittagspause ',
      '13:15–14:25 Design #design-system',
      '14:25–14:30 Sprint-Ziel #sprint',
      '14:30–14:40 Pause ',
      '14:40–15:35 Bauen #bauen-skizzen',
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
      'debrief', 'claude-pro-jetzt', 'repo', 'vercel', 'linear-einrichten', 'dod', 'technik', 'datenbank', 'design-system', 'design-screen', 'sprint', 'bauen-skizzen',
    ]);
    expect(folienTag(T5, 'dod')).toBe('<Folie weiter="/innolab/methoden/backlog" weiterTitel="Backlog aus Issues">');
    expect(folienTag(T5, 'technik')).toBe('<Folie zurueck="/innolab/methoden/akzeptanzkriterien#uebertrag">');
    expect(folienTag(T5, 'bauen-skizzen')).toBe('<Folie weiter="#abschluss" weiterTitel="Abschluss">');
    for (const id of ['debrief', 'claude-pro-jetzt', 'repo', 'linear-einrichten', 'vercel', 'datenbank', 'design-system', 'design-screen', 'sprint']) expect(folienTag(T5, id), id).toBe('<Folie>');
    const t5 = seite(T5);
    const erste = t5.indexOf('<Folie');
    for (const id of ['ablauf', 'alles-da', 'faden', 'methoden']) expect(t5.indexOf(`<h2 id="${id}">`), id).toBeLessThan(erste);
    expect(t5.indexOf('<h2 id="alles-da">')).toBeGreaterThan(t5.indexOf('<h2 id="ablauf">'));
    // Störfall bleibt als Anker (sprint.astro zeigt darauf), optional im Handout des Sprint-Ziels, nicht im Beamer.
    const sprint = folie(T5, 'sprint');
    expect(sprint).toContain('<h3 id="stoerfall">Optional: ein Störfall</h3>');
    expect(sprint.indexOf('<h3 id="stoerfall">')).toBeGreaterThan(sprint.indexOf('<div class="nur-handout">'));
    expect(sprint).not.toContain('Ein Testbefund aus dem Debrief');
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
    expect([...pro.matchAll(/<Timer minuten=\{(\d+)\} \/>/g)].map((m) => m[1])).toStrictEqual(['10']);
    const repo = folie(T5, 'repo');
    expect(repo).toContain('<ol class="gross" start="3">');
    expect(schritte(repo)).toStrictEqual(['Vorlage:', 'Setup-Skript mit dem Repo-Namen', 'Markus einladen:', 'Claude Code:', 'Prompt „Produkt einrichten“']);
    for (const a of ['/neues-projekt#holen', '/setup#collaborator', '/setup#claude-code-browser']) expect(repo, a).toContain(`href="${a}"`);
    // Vorlage seit 11.12.2026 abends: ndu-innolab-projekt (mit docs/INNOLAB.md und Erlaubnissen). Die Bilder stammen aus dem
    // Coding-Kurs; der Text sagt, dass dort noch ndu-projekt steht.
    expect(repo).toContain('<a href="https://github.com/markesdo/ndu-innolab-projekt" target="_blank" rel="noopener">markesdo/ndu-innolab-projekt</a> → <em>Use this template</em>');
    expect(repo).not.toContain('href="https://github.com/markesdo/ndu-projekt"');
    expect(repo).toContain('<Schritte id="innolab-repo" nummer="3" steps={[');
    for (const b of ['projekt-1-template', 'projekt-2-menue', 'projekt-3-formular']) expect(repo, b).toContain(`bild('setup/${b}')`);
    expect(repo).toContain('Oben muss <code>markesdo/ndu-innolab-projekt</code> als Vorlage stehen – im Bild steht noch die alte, <code>ndu-projekt</code>');
    expect(repo).toContain('nicht Leihbar, nicht euer Werkstatt-Ordner „2026-…“');
    // Kein /model am Morgen (Vorlage startet mit Sonnet); Opus erst ab 13:15.
    const morgen = ['debrief', 'claude-pro-jetzt', 'repo', 'vercel', 'linear-einrichten', 'dod', 'technik'].map((id) => folie(T5, id)).join('\n');
    expect(morgen).not.toContain('/model opus');
    const einrichten = konst(T5, 'PRODUKT_EINRICHTEN');
    expect(einrichten).toContain('Schreib docs/PRODUKT.md nach dem Aufbau von docs/PRODUKT-VORLAGE.md');
    expect(einrichten).toContain('Zeig mir zuerst, was du schreibst und wo du ersetzt, und warte auf mein Okay.');
    expect(einrichten).toContain('Kein Brainstorm und keine Issues');
  });

  it('Start-Check: Repo-Name und falsches Repo, Collaborator, INNOLAB.md holen und in CLAUDE.md eintragen; Supabase hält nicht auf', () => {
    const l = folie(T5, 'linear-einrichten');
    expect([...l.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual(['Linear im Browser:', 'Claude mit Linear verbinden:', 'Start-Check im neuen Repo:']);
    expect(l).toContain('<ol class="gross" start="11">');
    expect(l).toContain('Konten habt ihr aus dem Coding-Kurs.');
    expect(l).toContain('<Prompt label="Start-Check · Claude Code">{START_CHECK}</Prompt>');
    // Ende des Einrichtens: lokal, live am Handy und „Alles grün“.
    expect(l).toContain('<p class="wo-fertig"><strong>Fertig, wenn:</strong> <code>localhost</code> in eurem Browser und die <code>….vercel.app</code>-Adresse am Handy aufgehen und Claude „Alles grün“ meldet – um 10:10 sagt ihr die Zeile laut.');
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
    expect([...v.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual(['Lokal starten:', 'Vercel:', 'Am Handy öffnen:']);
    expect(v).toContain('<ol class="gross" start="8">');
    expect(v).toContain('href="/neues-projekt#starten"');
    expect(v).toContain('<em>Add New… → Project</em> → bei eurem neuen Repo <em>Import</em> → <em>Deploy</em>');
    expect(v).toContain('href="/neues-projekt#deploy-frueh"');
    expect(v).toContain('Die Adresse unter <em>Domains</em> ist öffentlich. Nur die Vorschau eines Pull Requests kann eine Anmeldung bei Vercel verlangen');
    // Zeitplan des Einrichtens: 10 + 20 + 5 + 10 = 45 Minuten (09:25–10:10).
    const uhr = (id: string) => [...folie(T5, id).matchAll(/<Timer minuten=\{(\d+)\} \/>/g)].map((m) => Number(m[1]));
    expect(['claude-pro-jetzt', 'repo', 'vercel', 'linear-einrichten'].flatMap(uhr)).toStrictEqual([10, 20, 5, 10]);
    // Der Puffer um 11:50 hat kein Vercel mehr.
    expect(folie(T5, 'technik')).toContain('<p class="nur-beamer small">Weiter: die Datenbank.</p>');
  });

  it('Datenbank endet mit /ndu-commit (.mcp.json); HTML-Export aus Downloads, nicht ins Repo; Push und Merge ohne Rückfrage', () => {
    const d = folie(T5, 'datenbank');
    expect(d).toContain('<li data-schritt><strong><code>/ndu-commit</code>:</strong> die geänderte <code>.mcp.json</code> ins Repo.</li>');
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

  it('#debrief: höchstens 5 Minuten je Person', () => {
    const f = folie(T5, 'debrief');
    expect(f).toContain('<p class="nur-beamer small">Höchstens 5 Minuten je Person.</p>');
    expect(f).toContain('höchstens fünf Minuten je Person');
  });

  it('Puffer 11:50: Technik-Entscheidung (Stack fest, nur Zusätzliches, erst zeigen, dann ENTSCHEIDUNGEN.md), Datenbank', () => {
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
    expect(d).toContain('Mit welchem Supabase-Projekt bist du verbunden, und welche Tabellen hat es? Nutze den Supabase-MCP.');
    expect(d).toContain('eins pausieren, nicht löschen');
    expect(d).toContain('nie mit <code>export</code> im Terminal');
    expect(seite(T5)).not.toContain('nicht pausiert (Gratis-Projekte');
  });

  it('Design ab 13:15 mit Opus: Weg A aus Figma oder Weg B Branding; Entwurf bis zum Höhepunkt; Tokens-Issue zuerst', () => {
    const ds = folie(T5, 'design-system');
    expect(ds).toContain('<code>/model opus</code>');
    expect(ds).toContain('<strong>Habt ihr in Figma schon einen Look → Weg A:</strong>');
    expect(ds).toContain('<strong>Sonst → Weg B:</strong> Prompt „Branding“ – den Look entscheidet ihr.');
    expect(konst(T5, 'DESIGN_FIGMA')).toContain('Figma liefert nur den Look.');
    expect(konst(T5, 'BRANDING')).toContain('ein Branding in einer Richtung');
    expect(ds).toContain('rechnet damit, dass es vom selben Pro-Kontingent zehrt');
    const screen = konst(T5, 'DESIGN_SCREEN');
    expect(screen).toContain('fürs Handy (375 px)');
    expect(screen).toContain('Zeig für den Höhepunkt-Screen zusätzlich: keine Daten, Laden, Fehler.');
    expect(konst(T5, 'TOKENS_ISSUE')).toContain('Titel: Design-Tokens übernehmen');
    expect(konst(T5, 'TOKENS_ISSUE')).toContain('Setz es in der Zeile „Reihenfolge:“ der Projektbeschreibung an den Anfang');
    // Jeder Nachmittags-Prompt in Claude Code nennt Opus; Sprint-Ziel ist kurz und ohne Label.
    expect(folie(T5, 'design-screen')).toContain('<Prompt label="Issue Design-Tokens · Claude Code, mit Opus">');
    const sprint = folie(T5, 'sprint');
    expect([...sprint.matchAll(/<Timer minuten=\{(\d+)\} \/>/g)].map((m) => m[1])).toStrictEqual(['5']);
    expect(sprint).not.toMatch(/Label <code>Sprint<\/code>|Label „Sprint“/);
  });

  it('Bauen: ein Issue aus Linear in drei Prompts, zwei Haltepunkte; wer baut, mergt über Claude', () => {
    const f = folie(T5, 'bauen-skizzen');
    expect([...f.matchAll(/<li data-schritt><strong>([^<]+)<\/strong>/g)].map((m) => m[1])).toStrictEqual([
      'Wählen:', '„Setz INN-n um.“', '„Okay.“', 'Am Handy prüfen,', '„Passt, merge.“',
    ]);
    expect(f).toContain('<Prompt label="1 · Claude Code, mit Opus" note="Statt INN-n die Kennung. Beim ersten Issue mit Oberfläche den privaten Link aus Claude Design dahinter.">Setz INN-n um.</Prompt>');
    expect(f).toContain('<Prompt label="2 · nach dem Plan">Okay.</Prompt>');
    expect(f).toContain('<Prompt label="3 · nach dem Prüfen am Handy">Passt, merge.</Prompt>');
    expect(f).toContain('<p class="small">Meldet Claude ein Limit oder gibt es Opus nicht: <code>/model</code> und das vorgeschlagene Standardmodell wählen, dann weiter.</p>');
    expect(f).toContain('<p class="wo-fertig"><strong>Fertig, wenn:</strong> die Vorschau am Handy euren Höhepunkt-Screen im neuen Design zeigt – oder das Issue mit Belegen auf In Review steht.</p>');
    expect(f).toContain('zuerst „Design-Tokens übernehmen“ – klein, gleich gemergt');
    expect(konst(T5, 'OHNE_INNOLAB')).toContain('curl -fsSL ${INNOLAB_URL}');
    const b = bloeckeAus(seite(T5)).filter((x) => x.titel === 'Bauen');
    expect(b.map((x) => [hhmm(x.von), hhmm(x.bis), x.href])).toStrictEqual([['14:40', '15:35', '#bauen-skizzen'], ['15:45', '16:45', '#bauen']]);
    // Gewohnheiten gegen das Limit unter #bauen.
    const t5 = seite(T5);
    const gew = t5.slice(t5.indexOf('<h2 id="bauen">'), t5.indexOf('<h2 id="abschluss">'));
    expect(gew).toContain('<strong>Ein Issue je Gespräch,</strong> danach <code>/clear</code>.');
    expect(gew).toContain('Steht es über etwa 70 %: nur noch das laufende Issue fertig machen.');
    // Abschluss: neue Checkliste ohne TEAM.md, SPRINTS.md, Störfall-Pflicht und Testpersonen.
    expect(t5).toContain('<Checklist id="il-tag5-sprint-v3"');
    expect(t5).not.toMatch(/il-tag5-sprint-v2|Zwei Testpersonen/);
  });
});

// v3 #5: Die Regeln für Claude liegen öffentlich auf der Site (public/innolab/INNOLAB.md); der Start-Check holt sie.
describe('public/innolab/INNOLAB.md', () => {
  it('existiert, beginnt mit „# Innolab“ und ist ohne Anmeldung erreichbar (Matcher in middleware.ts)', () => {
    expect(INNOLAB.startsWith('# Innolab: Regeln für Claude Code in diesem Repo\n')).toBe(true);
    expect(readFileSync(new URL('../../middleware.ts', import.meta.url), 'utf8')).toContain('|innolab/INNOLAB\\\\.md$');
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
  it('Setup: Opus mit /model opus und derselben Ausweichzeile wie auf tag-5#bauen-skizzen, ohne Versionsnummer', () => {
    const s = setup();
    const zeile = 'Meldet Claude ein Limit oder gibt es Opus nicht: <code>/model</code> und das vorgeschlagene Standardmodell wählen, dann weiter.';
    expect(s.split(zeile)).toHaveLength(3);
    for (const id of ['claude-code-opus', 'lokal-opus']) expect(s).toContain(`<p id="${id}"><strong>Modell: Opus.</strong>`);
    expect(s.match(/<Prompt label="Claude Code">\/model opus<\/Prompt>/g)).toHaveLength(2);
    expect(seite(T5)).toContain(zeile);
    expect(s.match(/Opus \d|opus-\d/gi) ?? []).toStrictEqual([]);
    expect(s).toContain('<h4 id="lokal-starten">VS Code, Claude und App starten</h4>');
    expect(s).toContain('<Prompt label="Terminal in VS Code">claude</Prompt>');
  });
});
