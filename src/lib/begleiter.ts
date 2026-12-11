// Präsentator-Begleiter: Folienliste des Tages aus den Seitenquellen (<Folie> mit <h2 id>) und Zuordnung einer
// Beamer-Position (pfad, anker aus /api/position) zur Folie. Ohne DOM, damit testbar; die Seite ist pages/innolab/begleiter.astro.
import { textAusHtml, ueberschriftAusHtml } from '../components/abschnitt';
import { ohneAbgeschaltet } from '../components/abgeschaltet';
import type { Notiz } from '../data/begleiter/typen';
import { VORWISSEN, type VorwissenGrad } from '../data/begleiter/vorwissen';

/** satz = erster <p class="folie-satz"> der Folie (steht auf dem Beamer), sonst null. */
export type Folie = { pfad: string; id: string; titel: string; satz: string | null; unterIds: string[] };

/** Reihenfolge von Tag 1 nach dem Zeitplan in tag-1.astro (für „nächste Folie“ und die Folienliste). */
export const TAG_1_SEITEN: string[] = [
  '/innolab/tag-1',
  '/innolab/methoden/problem-rahmen',
  '/innolab/methoden/annahmen',
  '/innolab/methoden/interview',
  '/innolab/tag-1/abschluss',
];

/** Name je Seite von Tag 1, falls der Layout-Titel im Quelltext nicht lesbar ist. */
const SEITEN_NAMEN: Record<string, string> = {
  '/innolab/tag-1': 'Tag 1 · Rahmen & Verstehen',
  '/innolab/methoden/problem-rahmen': 'Problem-Rahmen & Produkt-Brief',
  '/innolab/methoden/annahmen': 'Annahmen-Map',
  '/innolab/methoden/interview': 'Jobs to be Done & Mom Test',
  '/innolab/tag-1/abschluss': 'Tag 1 · Abschluss',
  '/innolab/cheatsheet': 'Cheat Sheet: Bauen', // eigenes Gerüst ohne Layout, darum kein Layout-Titel
};

/** Glob-Schlüssel („../pages/innolab/tag-1.astro“ oder „/src/pages/innolab/tag-1.astro“) → „/innolab/tag-1“ (index → Ordner). */
export function pfadAusGlob(schluessel: string): string {
  return schluessel.replace(/^(?:\.\.\/)*(?:\/?src\/)?pages(?=\/)/, '').replace(/\.astro$/, '').replace(/\/index$/, '') || '/';
}

/** Ergebnis von import.meta.glob(…, { query: '?raw', … }) → Seitenpfad → Quelltext. */
export function quellenAusGlob(glob: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(glob).map(([k, v]) => [pfadAusGlob(k), v]));
}

/** Titel aus <Layout title="…">, title='…', title={"…"} oder title={`…`} (ohne ${}); sonst null. */
export function layoutTitel(quelle: string): string | null {
  const tag = quelle.match(/<Layout\b[^>]*?\btitle=(?:"([^"]*)"|'([^']*)'|\{\s*(?:"([^"]*)"|'([^']*)'|`([^`$]*)`)\s*\})/);
  const roh = tag?.slice(1).find((t) => t !== undefined);
  return roh === undefined ? null : textAusHtml(roh) || null;
}

/** Name einer Seite für Kopf und Folienliste: Layout-Titel, sonst SEITEN_NAMEN, sonst der Pfad. */
export function seitenLabel(pfad: string, quelle: string): string {
  return layoutTitel(quelle) ?? SEITEN_NAMEN[pfad] ?? pfad;
}

const UEBERSCHRIFT = /<(h2|h3)\b([^>]*)>([\s\S]*?)<\/\1>/g;

/**
 * Je <Folie …>…</Folie>: h2-id, Titel (ueberschriftAusHtml) und Unter-Anker = ids der h2/h3 in der Folie, dazu die
 * h2/h3 außerhalb jeder Folie, die nach ihr und vor der nächsten Folie stehen (z. B. #werkstatt, #pruefen). Anker vor
 * der ersten Folie (z. B. #ablauf) gehören zur ersten Folie.
 */
export function folienAus(pfad: string, roh: string): Folie[] {
  const quelle = ohneAbgeschaltet(roh);
  const bloecke = [...quelle.matchAll(/<Folie\b[^>]*>[\s\S]*?<\/Folie>/g)].map((m) => ({ von: m.index!, bis: m.index! + m[0].length }));
  const anker = [...quelle.matchAll(UEBERSCHRIFT)].flatMap((m) => {
    const id = m[2].match(/\bid="([^"]+)"/)?.[1];
    return id ? [{ id, tag: m[1], html: m[3], bei: m.index! }] : [];
  });
  const folien: (Folie & { von: number })[] = [];
  for (const b of bloecke) {
    const drin = anker.filter((a) => a.bei > b.von && a.bei < b.bis);
    const h2 = drin.find((a) => a.tag === 'h2');
    if (!h2) continue;
    const satz = quelle.slice(b.von, b.bis).match(/<p\b[^>]*\bclass="folie-satz"[^>]*>([\s\S]*?)<\/p>/)?.[1];
    folien.push({
      pfad, id: h2.id, titel: ueberschriftAusHtml(h2.html), satz: satz === undefined ? null : textAusHtml(satz) || null,
      unterIds: drin.filter((a) => a !== h2).map((a) => a.id), von: b.von,
    });
  }
  if (folien.length === 0) return [];
  for (const a of anker) {
    if (bloecke.some((b) => a.bei > b.von && a.bei < b.bis)) continue;
    const davor = folien.filter((f) => f.von < a.bei).at(-1) ?? folien[0];
    davor.unterIds.push(a.id);
  }
  return folien.map(({ von: _von, ...f }) => f);
}

/** Alle Folien von Tag 1 in Tagesreihenfolge; Schlüssel von quellen = Seitenpfad. */
export function tagFolien(quellen: Record<string, string>): Folie[] {
  return TAG_1_SEITEN.flatMap((pfad) => folienAus(pfad, quellen[pfad] ?? ''));
}

/** Seiten außerhalb von Tag 1, zu denen es Notizen gibt (data/begleiter/index.ts), in der Reihenfolge der Notizen. */
export function notizSeiten(notizen: Record<string, Record<string, Notiz>>): string[] {
  return Object.keys(notizen).filter((p) => !TAG_1_SEITEN.includes(p));
}

/**
 * Folien des Begleiters: zuerst Tag 1 wie bisher (gleiche Indizes, gleiche Reihenfolge), dahinter alle Folien jeder
 * Seite außerhalb von Tag 1, zu der es Notizen gibt – auch Folien dieser Seiten ohne eigene Notiz, damit der Begleiter
 * dort Folie für Folie folgt. Seiten ohne Notizen fehlen; für sie zeigt der Begleiter ihre Karte (kartenPfade).
 */
export function begleiterFolien(quellen: Record<string, string>, notizen: Record<string, Record<string, Notiz>>): Folie[] {
  return [...tagFolien(quellen), ...notizSeiten(notizen).flatMap((pfad) => folienAus(pfad, quellen[pfad] ?? ''))];
}

/** Gruppe einer Folie für Nummer und „Als Nächstes“: Tag 1 als Ganzes, sonst die Seite. */
export function folienGruppe(pfad: string): string {
  return TAG_1_SEITEN.includes(pfad) ? 'tag-1' : pfad;
}

/**
 * Index der Folie zur Beamer-Position: h2-id oder Unter-Anker. Leerer oder unbekannter Anker auf einer Seite der Liste →
 * erste Folie dieser Seite; Seite nicht in der Liste → null.
 */
export function folieZu(folien: Folie[], pfad: string, anker: string): number | null {
  const ersteDerSeite = folien.findIndex((f) => f.pfad === pfad);
  if (ersteDerSeite < 0) return null;
  if (anker) {
    const i = folien.findIndex((f) => f.pfad === pfad && (f.id === anker || f.unterIds.includes(anker)));
    if (i >= 0) return i;
  }
  return ersteDerSeite;
}

/** „pfad#id“ jeder Notiz, zu der es keine Folie gibt (z. B. nach Umbenennen der h2-id). */
export function notizenOhneFolie(folien: Folie[], notizen: Record<string, Record<string, Notiz>>): string[] {
  const da = new Set(folien.map((f) => `${f.pfad}#${f.id}`));
  return Object.entries(notizen).flatMap(([pfad, je]) => Object.keys(je).map((id) => `${pfad}#${id}`).filter((k) => !da.has(k)));
}

/** „pfad#id: Name“ jeder Notiz, deren miro.frame nicht auf dem Team-Board steht (miro-frames.ts). */
export function notizenMitFremdemFrame(notizen: Record<string, Record<string, Notiz>>, frames: Readonly<Record<string, string>>): string[] {
  return Object.entries(notizen).flatMap(([pfad, je]) =>
    Object.entries(je).flatMap(([id, n]) => {
      const frame = n.miro?.frame;
      return frame !== undefined && !Object.hasOwn(frames, frame) ? [`${pfad}#${id}: ${frame}`] : [];
    }),
  );
}

/** Ein Block aus dem Ablauf (<Block time="09:00–09:40" title="…" href="…">); von/bis in Minuten ab Mitternacht. */
export type Block = { von: number; bis: number; titel: string; href: string | null };

const minutenAus = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/** Alle <Block> mit lesbarer Zeit aus einer Seitenquelle (Ablauf von tag-1.astro), in Quelltext-Reihenfolge. */
export function bloeckeAus(quelle: string): Block[] {
  return [...quelle.matchAll(/<Block\b([^>]*)>/g)].flatMap((m) => {
    const attr = (name: string) => m[1].match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
    const zeit = attr('time')?.match(/^(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})$/);
    if (!zeit) return [];
    return [{ von: minutenAus(zeit[1]), bis: minutenAus(zeit[2]), titel: textAusHtml(attr('title') ?? ''), href: attr('href') ?? null }];
  });
}

/** Blöcke des Ablaufs von tag-1.astro; ohne Quelle oder ohne einen Block bricht der Build ab (wie bei fehlenden Folien). */
export function ablaufBloecke(quelle: string | undefined): Block[] {
  if (!quelle) throw new Error('Begleiter: Ablauf von Tag 1 nicht gefunden (Seitenpfad /innolab/tag-1 geändert?)');
  const bloecke = bloeckeAus(quelle);
  if (bloecke.length === 0) throw new Error('Begleiter: keine <Block time="…"> im Ablauf von Tag 1 gefunden');
  return bloecke;
}

/** Minuten ab Mitternacht → „HH:MM“, auf ganze Minuten gerundet (Frontmatter und Client nutzen dieselbe Funktion). */
export function hhmm(min: number): string {
  const r = Math.round(min);
  return `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`;
}

/** Kurstag aus data-kurstag="2026-10-22" im Ablauf, sonst null. */
export function kurstagAus(quelle: string): string | null {
  return quelle.match(/\bdata-kurstag="(\d{4}-\d{2}-\d{2})"/)?.[1] ?? null;
}

/** Führende Minuten aus einer Übungsdauer („60 min (15 + 10 …)“ → 60); ohne Zahl vorn („bis Tag 2 …“) null. */
export function uebungMinuten(dauer: string | undefined): number | null {
  const m = dauer?.match(/^(\d+)\s*min\b/);
  return m ? Number(m[1]) : null;
}

/** Soll-Zeit einer Folie: ihr Block (Titel, von, bis) und das Zeitfenster der Folie darin, alles in Minuten. */
export type PlanFolie = { block: string; von: number; bis: number; sollVon: number; sollBis: number };

/**
 * Soll-Zeit je Folie aus dem Ablauf. Ein Block mit href beginnt bei der Folie, auf die href zeigt („#kickoff“ auf
 * seite, „/pfad#anker“, „/pfad“), und reicht bis vor die Folie des nächsten Blocks; Pausen (ohne href) zählen nicht.
 * Im Block behält jede Übung immer ihre volle Dauer (minuten(i)), damit Soll-Fenster und Timer übereinstimmen und tempo
 * nicht „hinten“ meldet, solange der Timer läuft. Die übrigen Folien teilen sich den Rest; bleibt keiner (Übung so lang
 * wie der Block, z. B. Problem-Rahmen 60 in 60 min) oder ist die Übung länger, bekommen sie 0 min – sie sind kurze
 * Hinführungen, die Zeit dafür zählt in den Übungs-Timer hinein, und reicht der Block nicht, läuft der Plan über das
 * Blockende hinaus. Nur Übungen im Block: auf den Block gestreckt (nie kürzer). Ohne Übung: alle gleich viel.
 * Folien vor dem ersten Block → null.
 */
export function folienPlan(folien: Folie[], bloecke: Block[], minuten: (i: number) => number | null, seite = TAG_1_SEITEN[0]): (PlanFolie | null)[] {
  const starts = bloecke.flatMap((b) => {
    if (!b.href) return [];
    const [pfad, anker = ''] = b.href.startsWith('#') ? [seite, b.href.slice(1)] : b.href.split('#');
    const i = folieZu(folien, pfad, anker);
    return i === null ? [] : [{ b, i }];
  }).sort((x, y) => x.i - y.i);
  const plan: (PlanFolie | null)[] = folien.map(() => null);
  starts.forEach(({ b, i: von }, k) => {
    const bis = k + 1 < starts.length ? starts[k + 1].i : folien.length;
    if (bis <= von) return;
    const idx = Array.from({ length: bis - von }, (_, j) => von + j);
    const ueb = idx.map((i) => minuten(i));
    const dauer = b.bis - b.von;
    const uebSumme = ueb.reduce<number>((s, m) => s + (m ?? 0), 0);
    const ohne = ueb.filter((m) => m === null).length;
    let anteile: number[];
    if (uebSumme === 0) anteile = idx.map(() => dauer / idx.length);
    else if (ohne === 0) {
      const streck = Math.max(1, dauer / uebSumme);
      anteile = ueb.map((m) => (m ?? 0) * streck);
    } else {
      const rest = Math.max(0, dauer - uebSumme) / ohne;
      anteile = ueb.map((m) => m ?? rest);
    }
    let t = b.von;
    idx.forEach((i, j) => { plan[i] = { block: b.titel, von: b.von, bis: b.bis, sollVon: t, sollBis: t + anteile[j] }; t += anteile[j]; });
  });
  return plan;
}

/**
 * Wo Markus gegenüber dem Plan steht: rest = Minuten bis Blockende (negativ = überzogen); abweichung > 0 = so viele
 * Minuten hinten (Folie hätte schon vorbei sein sollen), < 0 = vorn (Folie wäre erst später dran), 0 = im Plan.
 */
export function tempo(p: PlanFolie, jetzt: number): { rest: number; abweichung: number } {
  const abweichung = jetzt > p.sollBis ? jetzt - p.sollBis : jetzt < p.sollVon ? jetzt - p.sollVon : 0;
  return { rest: Math.round(p.bis - jetzt), abweichung: Math.round(abweichung) };
}

/**
 * Was wischErlaubt vom DOM braucht (jedes Element erfüllt das, auch SVG-Icons), damit es ohne Browser testbar ist.
 * Fehlen die Breiten (manche SVG-Knoten), gilt der Knoten als nicht scrollbar.
 */
export type WischKnoten = {
  tagName: string; scrollWidth?: number; clientWidth?: number;
  classList: { contains(klasse: string): boolean }; parentElement: WischKnoten | null;
};

const WISCH_NIE = new Set(['SELECT', 'INPUT', 'TEXTAREA', 'DETAILS', 'PRE', 'TABLE']);

/**
 * Darf ein Wisch, der auf start beginnt, blättern? Nur im Kopf (.kopf) oder im Live-Block (.live) der Folie, also nie in
 * der Vorbereitung; auch dort nicht in Feldern, details, pre, table oder einem Element, das waagerecht scrollt
 * (scrollWidth > clientWidth), geprüft bis hinauf zum article.
 */
export function wischErlaubt(start: WischKnoten | null): boolean {
  let imBereich = false;
  for (let el = start; el; el = el.parentElement) {
    if (WISCH_NIE.has(el.tagName.toUpperCase()) || (el.scrollWidth ?? 0) > (el.clientWidth ?? 0) + 1) return false;
    if (el.classList.contains('kopf') || el.classList.contains('live')) imBereich = true;
    if (el.tagName.toUpperCase() === 'ARTICLE') break;
  }
  return imBereich;
}

/**
 * Form eines live-Stichworts für die Anzeige: zitat = Satz zum Sagen („…“), sonst Regieanweisung mit cue = Stichwort
 * vor dem ersten Doppelpunkt („Fragen“, „Falle“, „Nach 15 min“), rest = Text danach; takt = Minuten bei „Nach N min:“,
 * damit die Seite dazu die Uhrzeit ab Timer-Start zeigen kann.
 */
export function stichwortForm(s: string): { zitat: boolean; cue: string | null; rest: string; takt: number | null } {
  if (s.startsWith('„')) return { zitat: true, cue: null, rest: s, takt: null };
  const m = s.match(/^([^:„“]{2,24}):\s+(.*)$/s);
  if (!m) return { zitat: false, cue: null, rest: s, takt: null };
  const takt = m[1].match(/^Nach (\d+) min$/);
  return { zitat: false, cue: m[1], rest: m[2], takt: takt ? Number(takt[1]) : null };
}

/** Quellenangabe in Text und Links zerlegt: eine URL wird zum kurzen Link mit dem Host („hbr.org“), Satzzeichen danach bleiben Text. */
export function quelleTeile(quelle: string): ({ text: string } | { url: string; host: string })[] {
  const teile: ({ text: string } | { url: string; host: string })[] = [];
  let rest = quelle;
  for (const m of quelle.matchAll(/https?:\/\/[^\s;,)]+[^\s;,).]/g)) {
    const [vor] = rest.split(m[0], 1);
    if (vor) teile.push({ text: vor });
    teile.push({ url: m[0], host: new URL(m[0]).hostname.replace(/^www\./, '') });
    rest = rest.slice(vor.length + m[0].length);
  }
  if (rest) teile.push({ text: rest });
  return teile;
}

/** Streich-Eintrag der Tageskarte („… (toast).“, „… (vorgehen, Schritt 3).“) → Text und Folien-id in der Klammer am Ende. */
export function streichVerweis(eintrag: string): { text: string; id: string | null; zusatz: string } {
  const m = eintrag.match(/^(.*?)\s*\(([a-z0-9-]+)(, [^)]*)?\)\.?$/s);
  return m ? { text: m[1], id: m[2], zusatz: m[3] ?? '' } : { text: eintrag, id: null, zusatz: '' };
}

/**
 * Innolab-Seiten außerhalb von Tag 1, auf denen der Beamer stehen kann (ohne den Begleiter selbst und ohne Routen mit
 * Parametern): für jede zeigt der Begleiter eine eigene Karte statt der stehengebliebenen Tag-1-Folie. Sortiert.
 */
export function kartenPfade(quellen: Record<string, string>): string[] {
  return Object.keys(quellen)
    .filter((p) => (p === '/innolab' || p.startsWith('/innolab/')) && p !== '/innolab/begleiter' && !p.includes('[') && !TAG_1_SEITEN.includes(p))
    .sort();
}

/** Hinweis „schon bekannt“ oben im Live-Block: titel mit Stichwort vor dem Doppelpunkt, frage an den Raum, notiz = Antwort der Studierenden. */
export type VorwissenHinweis = { grad: VorwissenGrad; titel: string; frage: string; notiz: string | null };

/**
 * Vorwissen zur Seite pfad (/innolab/methoden/<slug>, data/begleiter/vorwissen.ts) als Text für den Begleiter, sonst
 * null. Regieanweisungen wie in typen.ts: Stichwort vorn, höchstens 12 Wörter.
 */
export function vorwissenHinweis(pfad: string): VorwissenHinweis | null {
  const slug = pfad.match(/^\/innolab\/methoden\/([a-z0-9-]+)$/)?.[1];
  const v = slug !== undefined && Object.hasOwn(VORWISSEN, slug) ? VORWISSEN[slug] : undefined;
  if (!v) return null;
  const lv = `„${v.lv}“`;
  const text = {
    bekannt: { titel: `Schon bekannt: aus ${lv}, Theorie kurz halten`, frage: 'Fragen: Was habt ihr dort dazu gemacht?' },
    teilweise: { titel: `Teilweise bekannt: aus ${lv}, Theorie kurz, Lücken füllen`, frage: 'Fragen: Was davon kennt ihr schon, was fehlt?' },
    unsicher: { titel: `Vielleicht bekannt: aus ${lv}, kurz nachfragen`, frage: 'Fragen: Kennt ihr das, vielleicht unter anderem Namen?' },
  }[v.grad];
  return { grad: v.grad, ...text, notiz: v.notiz ?? null };
}
