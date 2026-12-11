// Toolbox des Innolabs: jede Methode beantwortet eine Frage und ergibt ein Artefakt. Spätere Methoden bauen auf
// diesen Artefakten auf, statt sie neu zu erarbeiten (Chancen etwa nur im Baum; das Kundenprofil übernimmt sie mit ihren Zitat-IDs). methoden.test.ts prüft die Kette.
// Ohne Astro, damit testbar.
import type { ArtefaktName } from '../werkstatt/schemas/index.js';
import { MCP_WERKZEUGE } from '../werkstatt/vertrag.js';
import { MOM_TEST_GRUPPE, NACH_MOM_TEST } from './innolab-zeiten.js';

export type Ort = 'repo' | 'miro' | 'linear' | 'live' | 'vortrag' | 'werkstatt';

export const ORTE: Record<Ort, string> = {
  repo: 'Repo',
  miro: 'Miro',
  linear: 'Linear',
  live: 'Live-App',
  vortrag: 'Präsentation',
  werkstatt: 'Werkstatt',
};

export interface Artefakt {
  id: string;
  name: string;
  lebtIn: Ort[];
  /** Datei oder Abschnitt im Projekt-Repo, wenn es dort festgehalten wird; nur in der Werkstatt: die Datei in der Mappe. */
  pfad?: string;
  /** Name in der Werkstatt-Mappe, wenn das Artefakt dort bearbeitet wird. Die IDs hier bleiben, auch wo die Werkstatt
   *  anders heißt („transkripte“ → leitfaden). Interview-Notizen kommen nie ins App-Repo (öffentlich), nur
   *  pseudonymisiert in die private Mappe (interviews). */
  werkstatt?: ArtefaktName;
  /** Frame auf dem Miro-Board, wenn das Artefakt nur dort liegt (ohne pfad): Claude prüft es dann an einem Bild des Frames. */
  miro?: string;
  /** Im Miro-Frame hat jede Person eine eigene Spalte (gemeinsamer Frame): aufs Bild kommt dann die eigene Spalte. */
  miroSpalte?: boolean;
  /** Ab Kurstag 5 liegt das Ergebnis in einem anderen Frame, je Person ein ganzer Frame (keine Spalte): Methoden ab Tag 5
   *  nennen in Prüf-Prompt und Bildern diesen Frame. Die Story Map ist am 12.12.2026 nach „T5 · 1 · Story Map · Produkt n“
   *  kopiert worden; Slice 1 ist dort geschnitten. */
  miroAbTag5?: string;
  /** Ein Teil des Ergebnisses liegt in einem zweiten Frame (je Person eine Spalte darin): ein eigenes Bild. Feld = Name
   *  des Felds in dieser Spalte, z. B. der Ideen-Vergleich der Value Map in T3 · 4. */
  miroAuch?: { frame: string; feld: string };
  /** Hausaufgabe zwischen zwei Kurstagen: fällig zu Kurstag bisTag (sonst am Tag nach der Methode), anzahl = so viele
   *  Einträge je Person (tag_stand zählt mit). */
  hausaufgabe?: { bisTag: number; anzahl?: number };
}

export const ARTEFAKTE: Artefakt[] = [
  { id: 'brief', name: 'Produkt-Brief mit Outcome-Metrik', lebtIn: ['werkstatt'], pfad: 'mappe/brief.json', werkstatt: 'brief' },
  { id: 'entscheidungen', name: 'Entscheidungslog', lebtIn: ['werkstatt'], pfad: 'mappe/entscheidungen.json', werkstatt: 'entscheidungen' },
  { id: 'transkripte', name: 'Leitfaden und Interview-Notizen (pseudonymisiert)', lebtIn: ['werkstatt'], pfad: 'mappe/leitfaden.json', werkstatt: 'leitfaden' },
  { id: 'annahmen', name: 'Annahmen-Map', lebtIn: ['miro', 'werkstatt'], pfad: 'mappe/annahmen.json', werkstatt: 'annahmen' },
  { id: 'synthese', name: 'Interviews mit Snapshots (pseudonymisiert)', lebtIn: ['miro', 'werkstatt'], pfad: 'mappe/interviews.json', werkstatt: 'interviews', hausaufgabe: { bisTag: 2, anzahl: 5 } },
  // Tag 3 liegt seit 21.11.2026 ganz auf Miro (Entscheidung 39): Profil und Value Map im eigenen Canvas-Frame, HMW und Ideen je in der eigenen Spalte.
  { id: 'profil', name: 'Kundenprofil (Jobs, Pains, Gains), je Spalte geordnet', lebtIn: ['miro'], miro: 'T3 · 4 · Canvas · Produkt n' },
  // Seit 11.11.2026 nur auf Miro, ohne Datei im Repo (Entscheidung Markus): Map in T2 · 1, jeder Baum im eigenen Frame.
  { id: 'journey', name: 'Experience Map mit Momenten (Äste des Baums)', lebtIn: ['miro'], miro: 'T2 · 1 · Experience Map', miroSpalte: true },
  { id: 'baum', name: 'Opportunity Solution Tree (Chancen unter den Momenten)', lebtIn: ['miro'], miro: 'Baum · Produkt n' },
  // Seit 21.11.2026 nur auf Miro (Entscheidungen 31, 39): je Person eine Spalte in T3 · 1, Begründung im Feld „Begründen“.
  { id: 'ziel', name: 'Ziel-Chance mit vier Linsen', lebtIn: ['miro'], miro: 'T3 · 1 · Ziel-Chance', miroSpalte: true },
  { id: 'chancen', name: 'How-Might-We-Frage zur Ziel-Chance', lebtIn: ['miro'], miro: 'T3 · 2 · How Might We', miroSpalte: true },
  { id: 'ideen', name: 'Drei Ideen für die Ziel-Chance, je als Lückensatz', lebtIn: ['miro'], miro: 'T3 · 3 · Ideation', miroSpalte: true },
  // Value Map und Fit im Canvas; der Ideen-Vergleich mit den „?“ im gemeinsamen Frame T3 · 4 (Prüfpunkte value-map-fit-vergleich, -wahl, -fragezeichen).
  { id: 'valuemap', name: 'Spitzenreiter mit Value Map und Fit', lebtIn: ['miro'], miro: 'T3 · 4 · Canvas · Produkt n', miroAuch: { frame: 'T3 · 4 · Kundenprofil & Value Map', feld: 'Ideen vergleichen und wählen' } },
  // Tag 4 liegt seit dem Nachtrag 26.11.2026 abends ganz auf Miro (keine docs-Dateien mehr für Studierende): je Produkt ein
  // Frame; Karte E1 und Story Map in der eigenen Spalte eines gemeinsamen Frames. Geprüft wird an einem Bild (pruefungAufMiro).
  // Die Lernkarten (T4 · 8 · Lernkarten · Produkt n) entstehen erst nach dem Test, zu Hause – kein eigenes Bild im Prüf-Prompt.
  { id: 'concept', name: 'Concept Story', lebtIn: ['miro'], miro: 'T4 · 1 · Concept Story · Produkt n' },
  { id: 'experimente', name: 'Experiment-Karte E1', lebtIn: ['miro'], miro: 'T4 · 3 · Annahmen der Idee', miroSpalte: true },
  { id: 'origin', name: 'Origin Story als Text für Aufsteller oder Landingpage', lebtIn: ['miro'], miro: 'T4 · 8 · Origin Story · Produkt n' },
  { id: 'geschaeftsmodell', name: 'Geschäftsmodell', lebtIn: ['miro'], miro: 'T4 · 2 · Geschäftsmodell · Produkt n' },
  { id: 'storymap', name: 'Story Map mit Slice 1', lebtIn: ['miro'], miro: 'T4 · 4 · Story Map', miroSpalte: true, miroAbTag5: 'T5 · 1 · Story Map · Produkt n' },
  { id: 'usage', name: 'Usage Story des Kernablaufs', lebtIn: ['miro'], miro: 'T4 · 5 · Usage Story · Produkt n' },
  // Seit 26.11.2026 nachts Prototyp auf Papier (gebaut wird an Tag 5): Skizzen, Kriterien, Karte E2 und Befunde im Frame.
  { id: 'spike', name: 'Prototyp auf Papier und Testbefunde', lebtIn: ['miro'], miro: 'T4 · 6 · Prototyp · Produkt n' },
  { id: 'team', name: 'Team-Vereinbarung mit Definition of Done', lebtIn: ['repo'], pfad: 'docs/TEAM.md' },
  { id: 'issues', name: 'Backlog aus Issues', lebtIn: ['linear'] },
  { id: 'kriterien', name: 'Akzeptanzkriterien', lebtIn: ['linear'] },
  { id: 'geschnitten', name: 'Issues geschnitten und quer gelesen', lebtIn: ['linear'] },
  { id: 'inkrement', name: 'Laufendes Inkrement', lebtIn: ['live', 'repo'] },
  { id: 'sprintlog', name: 'Sprint-Protokoll: Ziele, Review, Retro', lebtIn: ['repo'], pfad: 'docs/SPRINTS.md' },
  { id: 'pitch', name: 'Pitch mit Demo und Belegen', lebtIn: ['vortrag', 'repo'], pfad: 'docs/PITCH.md' },
];

/** Ein Punkt der Prüfliste. Die ID (<slug>-<thema>) bleibt, wenn der Text umformuliert oder die Reihenfolge geändert
 *  wird: Fokus-Prüfung (artefakt_pruefen mit pruefpunkt), die Häkchen der Checkliste und das geplante Kalibrierungslog
 *  verweisen darauf. Ein neues Thema bekommt eine neue ID; eine gestrichene ID wird nie wieder vergeben (methoden.test.ts).
 *  alt: die Positions-ID, die artefakt_pruefen bis NDU-28 vergab (annahmen-5) – eingefroren, damit sie in alten
 *  Gesprächen weiter auf denselben Punkt zeigt; neue Punkte bekommen keine. */
export interface Pruefpunkt {
  id: string;
  alt?: string;
  text: string;
  /** Kurzform für eine Folie (z. B. „Prüfen“ der Experience Map); nur Anzeige, nie im Prompt. */
  kurz?: string;
  /** Was Claude bei diesem Punkt zusätzlich tut und fragt, statt selbst einzuordnen (anleitung von artefakt_pruefen und Prüf-Prompt). */
  frage?: string;
}

export interface Methode {
  slug: string;
  name: string;
  /** Kurstag, an dem die Methode eingeführt wird (1–6; an Tag 6 nur noch der Pitch, nach dem Sprint; Tag 7 ist die
   *  Präsentation – dort kommt nichts Neues dazu). Ausnahme „scrum“: Agil und Scrum an Tag 4 (Lego4Scrum seit 25.11.2026 stillgelegt), Teamaufstellung und
   *  Definition of Done (Artefakt team) zu Beginn von Tag 5. */
  tag: number;
  /** Minuten für Input, Übung und Festhalten zusammen. */
  dauer: number;
  /** Die eine Frage, die diese Methode beantwortet. */
  frage: string;
  /** Artefakt-IDs, auf denen sie aufbaut – müssen von einer früheren Methode stammen. */
  braucht: string[];
  /** Artefakt-IDs, die sie erzeugt – jedes Artefakt entsteht genau einmal. */
  ergibt: string[];
  /** Wofür Claude hier da ist – immer erst nach der eigenen Arbeit. */
  ki: string;
  /** Herkunft der Methode, damit die Quelle genannt ist. */
  quelle?: string;
  /** Prüfliste: die häufigen Fehler als prüfbare Sätze. Die Studierenden haken sie ab, Claude prüft dagegen
   *  (ClaudePruefung.astro). Pflicht, sobald die Methode eine eigene Seite hat. */
  pruefliste?: Pruefpunkt[];
  /** Stand der Prüfliste aus der Zeit, als die Checkliste Häkchen je Position speicherte: Teil des localStorage-Schlüssels
   *  il-<slug>-<stand> (Checklist.astro). Seit NDU-28 speichert sie je Prüfpunkt-ID; ein neuer Stand ist nicht mehr nötig,
   *  der Schlüssel bleibt, damit vorhandene Häkchen bleiben. */
  prueflisteStand?: number;
  /** Verrät die Prüfliste die Lösung einer Übung, ist sie wie deren Auflösung zu: frei, sobald der Präsentator die Gruppe
   *  aufdeckt, spätestens ab ab (lib/aufgedeckt.ts gruppeFrei). Der Connector hält sich daran (methode_erklaeren,
   *  artefakt_pruefen); auf der Methodenseite steht die Prüfliste dafür selbst in <Aufloesung>. */
  prueflisteNach?: { gruppe: string; ab: string };
  /** In diesem Kursjahr nicht genutzt (Entscheidungslog seit 21.11.2026, NDU-70): nicht in der Toolbox und auf keiner
   *  Tagesseite, methode_erklaeren kennt sie nicht. Die Methodenseite bleibt für alte Links, mit Hinweis. */
  stillgelegt?: true;
}

/** In Kursreihenfolge – die Prüfung „braucht nur Früheres“ verlässt sich darauf. */
export const METHODEN: Methode[] = [
  {
    slug: 'problem-rahmen', name: 'Problem-Rahmen & Produkt-Brief', tag: 1, dauer: 60,
    frage: 'Welches Problem lösen wir für wen – und woran merken wir, dass es gelungen ist?',
    braucht: [], ergibt: ['brief'],
    ki: 'Findet versteckte Lösungen im Problemsatz und Ziele, die man nicht messen kann.',
    pruefliste: [
      { id: 'problem-rahmen-zielgruppe', alt: 'problem-rahmen-1', text: 'Die Zielgruppe ist eine konkrete Person in einer konkreten Situation – nicht „alle“.' },
      { id: 'problem-rahmen-loesung', alt: 'problem-rahmen-2', text: 'Der Problemsatz enthält keine Lösung: kein „App“, keine „Plattform“, keine Funktion.' },
      { id: 'problem-rahmen-heute', alt: 'problem-rahmen-3', text: 'Es steht da, wie das Problem heute gelöst wird – auch „gar nicht“ ist eine Antwort.' },
      { id: 'problem-rahmen-nicht', alt: 'problem-rahmen-4', text: '„Was macht es NICHT?“ nennt drei Dinge, die naheliegen würden.' },
      { id: 'problem-rahmen-outcome', alt: 'problem-rahmen-5', text: 'Die Outcome-Metrik beschreibt, was Menschen anders tun – nicht, was das Produkt kann, und nicht, wie oft eine Funktion benutzt wird – und lässt sich schon an wenigen Menschen beobachten.' },
    ],
  },
  {
    slug: 'entscheidungslog', name: 'Entscheidungslog', tag: 1, dauer: 5, prueflisteStand: 2, stillgelegt: true,
    frage: 'Was haben wir geglaubt, wie geprüft, was gelernt – und was haben wir darum geändert?',
    braucht: ['brief'], ergibt: ['entscheidungen'],
    ki: 'Prüft am Ende jedes Tages, welche Entscheidung ohne Beleg dasteht.',
    pruefliste: [
      { id: 'entscheidungslog-felder', alt: 'entscheidungslog-1', text: 'Jede Zeile nennt Datum, Entscheidung und Grund.' },
      { id: 'entscheidungslog-beleg', alt: 'entscheidungslog-2', text: 'Jede Produktentscheidung nennt einen Beleg – oder ausdrücklich „noch keiner“.' },
      { id: 'entscheidungslog-tatsache', alt: 'entscheidungslog-3', text: 'Keine Annahme ist als Tatsache formuliert („Pendler*innen wollen …“ statt „Wir glauben, dass …“).' },
      { id: 'entscheidungslog-ersetzt', alt: 'entscheidungslog-4', text: 'Wo ein Test etwas widerlegt hat, steht die Änderung als neue Zeile da („ersetzt D…“ mit der ID der alten Zeile) – die alte bleibt stehen und trägt „ersetzt am …“.' },
    ],
    quelle: 'Eigene Methode des Kurses nach der Learning Card von David J. Bland & Alex Osterwalder, „Testing Business Ideas“ (2019), S. 55, 61–62, 315',
  },
  {
    slug: 'annahmen', name: 'Annahmen-Map', tag: 1, dauer: 45,
    frage: 'Welche Annahmen müssen stimmen – und welche ist am riskantesten?',
    braucht: ['brief'], ergibt: ['annahmen'],
    pruefliste: [
      { id: 'annahmen-pruefbar', alt: 'annahmen-1', text: 'Jede Annahme ist ein prüfbarer Satz: „Wir glauben, dass …“.' },
      { id: 'annahmen-arten', alt: 'annahmen-2', text: 'Alle vier Arten kommen vor: wünschenswert, machbar, wirtschaftlich, bedienbar.' },
      { id: 'annahmen-wichtig-beleg', alt: 'annahmen-3', text: 'Bei jeder Annahme steht, wie wichtig sie ist und welchen Beleg es gibt.' },
      { id: 'annahmen-riskanteste', alt: 'annahmen-4', text: 'Die riskanteste Annahme – sehr wichtig, kaum Beleg – ist markiert.' },
      { id: 'annahmen-loesung', alt: 'annahmen-5', text: 'Keine Annahme ist eine Aufgabe („Logo gestalten“) oder eine Funktion („Es gibt einen Login“).' },
      // Mit NDU-31 angehängt (darum alt annahmen-6). Seit NDU-28 hängen die Häkchen an der ID, die Reihenfolge ist frei.
      { id: 'annahmen-getan-quelle', alt: 'annahmen-6', text: 'Wo „getan“ steht, nennt die Beleg-Notiz die Quelle oder es ist eine Entscheidung (D…) als Beleg angegeben – Interview-IDs allein reichen nicht.' },
    ],
    ki: 'Red Team: sucht Annahmen, die ihr übersehen habt.',
    quelle: 'David J. Bland & Alex Osterwalder, Testing Business Ideas',
  },
  {
    slug: 'interview', name: 'Jobs to be Done & Mom Test', tag: 1, dauer: 120, prueflisteStand: 2,
    prueflisteNach: { gruppe: MOM_TEST_GRUPPE, ab: NACH_MOM_TEST },
    frage: 'Was tun Menschen heute wirklich, um ihren Job zu erledigen?',
    braucht: ['brief', 'annahmen'], ergibt: ['transkripte'],
    pruefliste: [
      { id: 'interview-ziel', alt: 'interview-1', text: 'Das Ziel ist eine Forschungsfrage aus der riskantesten Annahme der Annahmen-Map.' },
      { id: 'interview-zukunft', alt: 'interview-2', text: 'Keine Frage nach der Zukunft („Würdest du …?“, „Wie viel würdest du zahlen?“).' },
      { id: 'interview-idee', alt: 'interview-3', text: 'Keine Frage stellt eure Idee vor oder will sie bewertet haben.' },
      { id: 'interview-letztes-mal', alt: 'interview-4', text: 'Die Kernfragen fragen nach dem letzten konkreten Mal („Erzähl vom letzten Mal, als …“).' },
      { id: 'interview-heute', alt: 'interview-5', text: 'Mindestens eine Frage zielt darauf, was die Person heute schon tut, um das Problem zu lösen – und was sie das kostet.' },
      { id: 'interview-nachfragen', alt: 'interview-6', text: 'Nachfragen sind vorbereitet („Warum?“, „Was ist dann passiert?“, „Und davor?“).' },
      { id: 'interview-einwilligung', alt: 'interview-7', text: 'Am Anfang stehen die Bitte um Einwilligung zur Aufnahme und die Zusage, dass nichts mit Namen ins Projekt kommt.' },
    ],
    ki: 'Markiert suggestive und hypothetische Fragen im Leitfaden und spielt zur Probe eine zurückhaltende Person aus der Zielgruppe.',
    quelle: 'Rob Fitzpatrick, The Mom Test; Clayton Christensen, Jobs to be Done',
  },
  {
    slug: 'synthese', name: 'Interview-Synthese', tag: 2, dauer: 60,
    frage: 'Was haben wir aus jedem Interview gelernt – und was hören die anderen darin?',
    braucht: ['transkripte', 'annahmen'], ergibt: ['synthese'],
    quelle: 'Teresa Torres, „Continuous Discovery Habits“ (2021), S. 67–77; Rob Fitzpatrick, „The Mom Test“ (2013), S. 98–102',
    pruefliste: [
      { id: 'synthese-snapshot', alt: 'synthese-1', text: 'Jedes Interview hat einen Snapshot mit einprägsamem Zitat, Kurzinfos, Einsichten und Chancen.' },
      { id: 'synthese-chance-beduerfnis', alt: 'synthese-2', text: 'Jede Chance ist ein Bedürfnis, ein Schmerzpunkt oder ein Wunsch in den Worten der Person – keine Lösung und keine Funktion.' },
      { id: 'synthese-einsichten', alt: 'synthese-3', text: 'Einsichten (auffälliges Verhalten) stehen getrennt von den Chancen.' },
      { id: 'synthese-belege', text: 'Jede Chance nennt mindestens eine Zitat-ID als Beleg.' },
      { id: 'synthese-pseudonym', alt: 'synthese-4', text: 'Kein Eintrag nennt Namen, Arbeitgeber oder etwas, woran man die Person erkennt – nur das Pseudonym.' },
      {
        id: 'synthese-beleg-nachgetragen',
        alt: 'synthese-5',
        text: 'Jedes Zitat, das für oder gegen eine eurer Annahmen spricht, ist in der Annahmen-Map bei dieser Annahme als Beleg nachgetragen.',
        // Der Punkt fragt nach Zitaten, die für oder gegen eine Annahme sprechen; welche das sind, entscheidet die Person (NICHT_EINORDNEN).
        frage:
          'Nenn Zitate, die bei keiner Annahme als Beleg stehen, aber das Thema einer Annahme berühren (Annahme nur per ID), und frag, ob und wofür oder wogegen sie sprechen. Frag bei jedem Zitat, zu dem du eine Rückfrage stellst, ob es eine konkrete Begebenheit erzählt oder eine allgemeine Aussage ist – welche Belegstufe passt?',
      },
    ],
    ki: 'Prüft nach der Besprechung, ob eure Chancen Bedürfnisse sind und keine Lösungen – mit Zitat aus euren Interviews.',
  },
  {
    slug: 'journey-map', name: 'Experience Map', tag: 2, dauer: 60,
    frage: 'Welche Momente erleben eure Interviewpartner*innen wirklich – und welche werden die Äste eures Baums?',
    braucht: ['brief', 'synthese'], ergibt: ['journey'],
    quelle: 'Teresa Torres, „Continuous Discovery Habits“ (2021), S. 50–57, 86–87; Lexie Kane, „The Peak–End Rule“, Nielsen Norman Group (2018)',
    pruefliste: [
      { id: 'journey-map-geschichten', text: 'Die Map ist aus den Geschichten eurer Interviews gebaut: Jeder Knoten lässt sich mindestens einer Geschichte zuordnen.', kurz: 'Aus den Geschichten gebaut – jeder Knoten hat eine Geschichte' },
      { id: 'journey-map-erleben', text: 'Sie zeigt, was die Menschen erleben – nicht euer Produkt und keine Bildschirmabfolge.', kurz: 'Erleben, nicht euer Produkt' },
      { id: 'journey-map-umwege', text: 'Sie zeigt auch Umwege, Wiederholungen, Schleifen und Abbrüche, nicht nur den glatten Weg.', kurz: 'Umwege, Wiederholungen, Schleifen, Abbrüche' },
      { id: 'journey-map-momente-getrennt', text: 'Die Momente überschneiden sich nicht: Jeder ist ein eigener Zeitpunkt.', kurz: 'Momente überschneiden sich nicht' },
      { id: 'journey-map-worte-belegt', text: 'Jeder Moment steht in den Worten der Kundschaft und ist mit Zitat-IDs belegt.', kurz: 'In den Worten der Kundschaft, mit Zitat-ID' },
      { id: 'journey-map-hoehepunkt-ende', text: 'Stärkster Moment und Ende sind markiert, je als Wort mit Zitat-ID an dem Moment, in dem sie liegen (etwa ‚Tief · I3-3‘, ‚Ende · I3-5‘).', kurz: 'Stärkster Moment und Ende markiert: ‚Tief · I3-3‘' },
    ],
    ki: 'Liest eure Interviews und fragt, welche Geschichte in der Map fehlt und wo sich Momente überschneiden.',
  },
  {
    slug: 'baum', name: 'Opportunity Solution Tree', tag: 3, dauer: 65,
    frage: 'Welche Chancen aus den Interviews gehören unter welchen Moment – und wie hängen sie zusammen?',
    braucht: ['brief', 'synthese', 'journey'], ergibt: ['baum'],
    quelle: 'Teresa Torres, „Continuous Discovery Habits“ (2021), Kap. 6, S. 78–95',
    pruefliste: [
      { id: 'baum-chance-beduerfnis', text: 'Jede Chance ist ein Bedürfnis, ein Schmerzpunkt oder ein Wunsch in den Worten der Kundschaft – keine Lösung.' },
      { id: 'baum-belegt', text: 'Jede gehörte Chance im Baum nennt mindestens eine Zitat-ID und zeigt, wie viele der echten Interviews sie tragen („X von N“, etwa „2 von 3“ oder „1 von 3“); Interviews mit dem Pseudonym „Synthetisch“ zählen weder als Zitat-ID noch für diese Zahl; ergänzte übergeordnete Chancen sind als ergänzt markiert.' },
      { id: 'baum-ein-elternteil', text: 'Jede Chance hängt unter genau einer obersten Chance (einem Moment der Experience Map); keine hängt an zwei Chancen.' },
      { id: 'baum-kind-teil', text: 'Eine Teilchance ist ein Teil der Chance darüber; Geschwister lassen sich einzeln lösen.' },
      { id: 'baum-stapel', text: 'Keine senkrechte Kette: Wo unter einer Chance nur eine Teilchance hängt, ist notiert, wonach ihr als Nächstes fragt.' },
      { id: 'baum-konkret', text: 'Keine Chance ist ein Gefühl ohne Ursache oder so allgemein wie „Das ist zu schwer“.' },
    ],
    ki: 'Liest eure Interviews und sucht die sechs Anti-Muster – mit Zitat aus Baum und Interview.',
  },
  {
    slug: 'ziel-chance', name: 'Ziel-Chance wählen', tag: 3, dauer: 50,
    frage: 'An welcher Chance arbeiten wir als Nächstes – und warum gerade an dieser?',
    braucht: ['brief', 'synthese', 'baum'], ergibt: ['ziel'],
    quelle: 'Teresa Torres, „Continuous Discovery Habits“ (2021), Kap. 7, S. 96–104',
    pruefliste: [
      { id: 'ziel-chance-geschwister', text: 'Verglichen wurden Geschwister miteinander – nicht jede Chance einzeln mit „Sollen wir das machen?“.' },
      { id: 'ziel-chance-blatt', text: 'Die Ziel-Chance ist ein Blatt: Unter ihr hängt keine Teilchance mehr.' },
      { id: 'ziel-chance-linsen', text: 'Zu jeder der vier Linsen steht ein Satz: Größe, Markt, eigene Lage, Kundschaft.' },
      { id: 'ziel-chance-belegt', text: 'Größe und Kundschaft sind mit Zitat-IDs aus den Interviews belegt.' },
      { id: 'ziel-chance-begruendung', text: 'Die Begründung nennt die Linse, die den Ausschlag gibt, und die Linse, die dagegen spricht.' },
    ],
    ki: 'Fragt nach, welche Linse bei eurer Wahl den Ausschlag gibt und wo ihr vom gewünschten Ergebnis rückwärts argumentiert.',
  },
  {
    slug: 'kundenprofil', name: 'Kundenprofil', tag: 3, dauer: 30,
    frage: 'Welche Jobs, Pains und Gains hat dieses Segment – und welche zählen am meisten?',
    braucht: ['synthese', 'baum', 'ziel'], ergibt: ['profil'],
    pruefliste: [
      { id: 'kundenprofil-segment', text: 'Das Profil beschreibt genau ein Segment.' },
      { id: 'kundenprofil-jobs', text: 'Jobs sind Aufgaben der Person – keine Ergebnisse und keine Funktionen eures Produkts.' },
      { id: 'kundenprofil-sozial-emotional', text: 'Neben funktionalen Jobs steht mindestens ein sozialer oder emotionaler.' },
      { id: 'kundenprofil-konkret', text: 'Pains und Gains sind konkret: „mehr als fünf Leute in der Schlange“ statt „zu voll“.' },
      { id: 'kundenprofil-produkt', text: 'Kein Eintrag beschreibt euer Produkt oder eure Lösung.' },
      { id: 'kundenprofil-ziel-chance', text: 'Die Ziel-Chance steht als Pain im Profil; jeder Eintrag verweist auf Zitat-IDs aus den Interviews oder trägt ein „?“ (Vermutung).' },
      { id: 'kundenprofil-geordnet', text: 'Jede Spalte ist für sich geordnet: Jobs nach Wichtigkeit, Pains nach Schwere, Gains nach Relevanz.' },
    ],
    ki: 'Prüft gegen die häufigen Fehler: vermischte Segmente, Jobs mit Ergebnissen verwechselt, vage Pains, nur funktionale Jobs.',
    quelle: 'Osterwalder, Pigneur, Bernarda, Smith, „Value Proposition Design“ (2014), S. 44–80 (PDF)',
  },
  {
    slug: 'hmw', name: 'How Might We', tag: 3, dauer: 30,
    frage: 'Welche Frage öffnet für die Ziel-Chance möglichst viele Ideen?',
    braucht: ['ziel'], ergibt: ['chancen'],
    quelle: 'Warren Berger, „The Secret Phrase Top Innovators Use“, HBR Blog Network (2012), S. 1–2; Teresa Torres, „Continuous Discovery Habits“ (2021), S. 31, 94–95; Thomas Wedell-Wedellsborg, „Are You Solving the Right Problems?“, Harvard Business Review (2017), S. 1–2, 7',
    pruefliste: [
      { id: 'hmw-wie-koennten', text: 'Jede Frage beginnt mit „Wie könnten wir …“ und hängt an eurer Ziel-Chance.' },
      { id: 'hmw-loesung', text: 'Keine Lösung steckt drin: Es gibt mehr als einen Weg, die Frage zu beantworten.' },
      { id: 'hmw-reichweite', text: 'Die Frage ist ehrgeizig, aber erreichbar – nicht so weit wie „den Morgen schöner machen“, nicht so eng wie eine einzelne Zahl.' },
      { id: 'hmw-kundensicht', text: 'Sie ist aus Sicht der Kundschaft gestellt, nicht aus Sicht eures Produkts.' },
      { id: 'hmw-auswahl', text: 'Eine Frage ist ausgewählt, mit einem Satz, warum.' },
    ],
    ki: 'Prüft, ob eine Frage eine Lösung vorgibt, zu weit oder zu eng ist und aus Sicht der Kundschaft gestellt ist.',
  },
  {
    slug: 'ideation', name: 'Ideation', tag: 3, dauer: 90,
    frage: 'Welche Lösungen gibt es für die Ziel-Chance – und welche drei gehen, je als Lückensatz, weiter?',
    braucht: ['chancen', 'profil'], ergibt: ['ideen'],
    quelle: 'Teresa Torres, „Continuous Discovery Habits“ (2021), Kap. 8, S. 106–114; Osterwalder, Pigneur, Bernarda, Smith, „Value Proposition Design“ (2014), S. 183–184 (PDF, Lückensatz)',
    pruefliste: [
      { id: 'ideation-menge', text: 'Für die Ziel-Chance stehen 15 bis 20 Ideen, allein entstanden und um gespendete Ideen ergänzt.' },
      { id: 'ideation-aussortiert', text: 'Ideen, die die Ziel-Chance nicht lösen, sind aussortiert und stehen getrennt.' },
      { id: 'ideation-drei', text: 'Genau drei Ideen gehen weiter, jede als Lückensatz gegen euer Profil: welchen Job, Pain und Gain sie treffen soll.' },
      { id: 'ideation-verschieden', text: 'Die drei sind verschiedene Arten von Idee, keine Varianten derselben Idee.' },
      { id: 'ideation-claude', text: 'Ideen von Claude sind als solche markiert.' },
    ],
    ki: 'Nach der ersten eigenen Runde, wenn ihr feststeckt: analoge Produkte aus anderen Branchen und extreme Nutzer*innen.',
  },
  {
    slug: 'value-map', name: 'Value Map & Fit', tag: 3, dauer: 45,
    frage: 'Welche unserer drei Ideen arbeiten wir heute aus – und wie genau schafft sie Wert?',
    braucht: ['profil', 'ideen'], ergibt: ['valuemap'],
    pruefliste: [
      { id: 'value-map-segment', text: 'Unter Products and Services steht nur, was für dieses Segment gedacht ist.' },
      { id: 'value-map-fit-vergleich', text: 'Der Ideen-Vergleich hakt die drei Lückensätze gegen die obersten Einträge des Profils ab (✓, ✗ oder ?).' },
      { id: 'value-map-wahl', text: 'Der Spitzenreiter auf Papier ist gewählt, mit einem Satz warum; die anderen beiden bleiben offen.' },
      {
        id: 'value-map-wirkung',
        text: 'Bei Pain Relievers und Gain Creators stehen keine Produkte, sondern was sich für die Kundschaft ändert – mit der ID dessen, was der Zettel trifft: (→ P1), (→ G1), auch (→ J1) oder zwei IDs wie (→ P2, G1). Ältere IDs ohne Pfeil wie (P1) dürfen bleiben.',
        // Entscheidung 26.11.2026: Pfeil-Schreibweise. Seit 27.11. (Selbstprüfung ohne Claude) steht die Toleranz für IDs ohne Pfeil auch im Text.
        frage: 'Eine ID ohne Pfeil wie „(P1)“ ist die ältere Schreibweise und kein Befund; frag nur nach, wenn unklar ist, was der Zettel trifft.',
      },
      { id: 'value-map-geordnet', text: 'Products and Services, Pain Relievers und Gain Creators sind je für sich geordnet: das Unverzichtbare oben.' },
      { id: 'value-map-adressiert', text: 'Die obersten Einträge des Profils sind adressiert – oder es steht da, warum nicht.' },
      { id: 'value-map-fit-zeichen', text: 'Im Fit trägt rechts jeder Eintrag genau ein Zeichen (✓, ✗ oder ?), links steht jeder ✓ bei einem Zettel mit Pfeil und ID, und zum höchsten ✗ steht ein Satz.' },
      { id: 'value-map-fragezeichen', text: 'Jedes „?“ aller drei Ideen steht mit Frage, wo es entstanden ist – am Satz im Feld „Ideen vergleichen und wählen“, am Zettel im Canvas; an Tag 4 werden sie Annahmen.' },
    ],
    ki: 'Markiert Pain Relievers, die zu keinem Pain passen, und fragt nach jedem ✓ im Ideen-Vergleich und im Fit der Value Map.',
    quelle: 'Osterwalder, Pigneur, Bernarda, Smith, „Value Proposition Design“ (2014), S. 44–118, 347–348 (PDF)',
  },
  {
    // Seit 25.11.2026 (NDU-66): an Tag 3 nur Theorie, geschrieben an Tag 4 (seit 27.11. 09:40–10:30: 20 min Theorie, 30 min Übung).
    slug: 'concept-story', name: 'Concept Story', tag: 4, dauer: 50,
    frage: 'Warum versteht jemand in Sekunden, dass euer Produkt besser ist als das, was er heute tut?',
    braucht: ['annahmen', 'synthese', 'profil', 'ideen', 'valuemap'], ergibt: ['concept'],
    pruefliste: [
      { id: 'concept-story-stationen', text: 'Alle sieben Stationen sind gefüllt; die Exposition beschreibt die Welt der Zielgruppe, was darin gut ist, und ihr großes Ziel – nicht das Produkt.' },
      { id: 'concept-story-produkt', text: 'Die steigende Handlung nennt Namen und Art des Produkts in einem Satz.' },
      { id: 'concept-story-krise', text: 'Die Krise nennt mindestens eine heutige Alternative aus den Interviews und mindestens einen inneren Widerstand.' },
      { id: 'concept-story-hoehepunkt', text: 'Der Höhepunkt löst Pain und Krise auf und sagt, wie er anders und besser ist als die Alternativen.' },
      { id: 'concept-story-linie', text: 'Neben der Story steht die einfache Lösung als Linie – und die Story hat ihr gegenüber Krise und Höhepunkt.' },
      { id: 'concept-story-fallend', text: 'Die fallende Handlung ist ein Gedanke, keine Handlung, und steht als Annahme mit ID bereit.' },
      { id: 'concept-story-ende', text: 'Das Ende nennt das Ziel der Person und ein messbares Ziel des Geschäfts; jede Behauptung trägt eine J-, P-, G- oder Zitat-ID.' },
    ],
    ki: 'Prüft, ob die Story Krise und Höhepunkt hat oder nur eine Linie ist; schreibt sie nicht um.',
    quelle: 'Donna Lichaw, The User’s Journey (Rosenfeld 2016), Kap. 1–4, 6–8',
  },
  {
    slug: 'geschaeftsmodell', name: 'Geschäftsmodell', tag: 4, dauer: 20,
    frage: 'Wer zahlt wofür – und welche Annahme steckt dahinter?',
    braucht: ['profil', 'valuemap', 'concept', 'annahmen', 'brief'], ergibt: ['geschaeftsmodell'],
    pruefliste: [
      { id: 'geschaeftsmodell-verweise', text: 'Wer? und Was? verweisen auf Kundenprofil und Value Map; Wie? und Wert? stehen neu da.' },
      { id: 'geschaeftsmodell-wert', text: 'Bei Wert? steht, wer wofür zahlt – und wie die Kundschaft heute bezahlt.' },
      { id: 'geschaeftsmodell-kosten', text: 'Die wichtigsten Kosten sind als Posten genannt, nicht als „gering“.' },
      { id: 'geschaeftsmodell-annahme', text: 'Die Annahme, an der das Modell hängt, steht in der Annahmen-Map, Art „wirtschaftlich“, mit Wichtigkeit und Beleg – sie sagt, dass der Ertrag die Kosten deckt, nicht bloß, dass Umsatz entsteht.' },
      { id: 'geschaeftsmodell-widerspruch', text: 'Nichts im Modell widerspricht der Krise der Concept Story oder einem Pain im Kundenprofil.' },
    ],
    ki: 'Prüft, ob Wer, Was, Wie und Wert zusammenpassen und die Annahme den Ertrag gegen die Kosten stellt; schreibt Modell und Annahme nicht um.',
    quelle: 'Gassmann, Frankenberger, Csik: Geschäftsmodelle entwickeln, 2. Aufl. 2017 (St. Galler Business Model Navigator); Osterwalder u. a., Value Proposition Design, S. 27–28, 115–118 (PDF); Cagan, Inspired, S. 189–190, 277; Torres, Continuous Discovery Habits, S. 118, 125–128; Bland & Osterwalder, Testing Business Ideas, S. 34–35, 39',
  },
  {
    slug: 'experiment', name: 'Experiment-Karte & Origin Story', tag: 4, dauer: 40, prueflisteStand: 2,
    frage: 'An welcher Annahme hängt der Spitzenreiter – und wie prüfen wir sie diese Woche?',
    braucht: ['annahmen', 'ideen', 'valuemap', 'concept', 'geschaeftsmodell'], ergibt: ['experimente', 'origin'],
    pruefliste: [
      { id: 'experiment-annahmen-arten', text: 'Die Annahmen kommen aus den Schritten der gewählten Idee und decken alle fünf Arten ab; jede ist so formuliert, dass ihr sie braucht, und konkret genug, um sie zu beobachten.' },
      { id: 'experiment-eine-annahme', text: 'Die Karte testet genau eine Annahme – die oberste rechts in der Annahmen-Map – und nennt ihre ID und Art.' },
      { id: 'experiment-wer-wo-was', text: 'Die Karte sagt genau, wer, wo und was; gemessen wird eine Handlung, keine Meinung.' },
      { id: 'experiment-schwelle', text: 'Die Schwelle steht als „x von y“ fest, bevor der Test läuft – und mit ihr, was ihr bei welchem Ergebnis tut: Schwelle erreicht, knapp darunter, deutlich darunter.' },
      { id: 'experiment-schnellster', text: 'Es ist der schnellste Test dieser Woche, der den stärksten Beleg liefert, den ihr euch leisten könnt.' },
      { id: 'experiment-danach', text: 'Es steht da, was die Testpersonen danach erfahren; die riskanteste Annahme der anderen beiden Ideen steht je als Zeile darunter.' },
      { id: 'experiment-origin', text: 'An Tag 4: Die Origin Story führt zu genau einer Handlung, und diese Handlung ist die Messgröße der Karte.' },
      // Seit 27.11.2026 läuft E1 nicht (Entscheidung des Dozenten): Eine Lernkarte gibt es nur, wenn jemand E2 testet.
      {
        id: 'experiment-lernkarte',
        text: 'Nur wenn ihr E2 mit dem Prototyp getestet habt (E1 läuft in diesem Kurs nicht – sonst überspringen): Die Lernkarte nennt die Verlässlichkeit mit Grund und den Befund (gestützt, widerlegt, unklar oder neue Einsicht), bevor sie sagt, was ihr deshalb tut.',
        frage: 'Ist keine Lernkarte im Bild, überspring diesen Punkt ohne Befund – E1 läuft in diesem Kurs nicht.',
      },
    ],
    ki: 'Prüft, ob Karte E1 genau eine Annahme testet und die Schwelle vor dem Test feststeht; schreibt nichts um.',
    quelle: 'Teresa Torres, Continuous Discovery Habits, Kap. 9–10; David J. Bland & Alexander Osterwalder, Testing Business Ideas; Stefan H. Thomke, The Scientific Mindset (2027), S. 72, 86–87, 127; Origin Story nach Donna Lichaw, Kap. 4',
  },
  {
    slug: 'story-map', name: 'Story Map', tag: 4, dauer: 85,
    frage: 'Was tun Menschen mit eurem Produkt, von Anfang bis Ende – und was baut ihr zuerst, um welchen Outcome zu erreichen?',
    braucht: ['brief', 'profil', 'valuemap', 'journey', 'annahmen'], ergibt: ['storymap'],
    pruefliste: [
      { id: 'story-map-rahmen', text: 'Der Rahmen steht da: für wen die Map ist und welchen Outcome das Produkt erreichen soll.' },
      { id: 'story-map-schritte', text: 'Jeder Schritt ist ein kurzer Verb-Satz aus Sicht der Person, die handelt – kein Bildschirm, kein Feature.' },
      { id: 'story-map-erzaehlbar', text: 'Die Map lässt sich von links nach rechts mit „und dann …“ erzählen, und jede Gruppe, die mitspielt, hat eigene Schritte darin.' },
      { id: 'story-map-alternativen', text: 'Unter den Schritten stehen Alternativen, Details und Fehlerfälle – mindestens eine Antwort auf „Was ist, wenn …?“ pro Aktivität mit Software-Schritten.' },
      { id: 'story-map-slice-ziel', text: 'Slice 1 nennt, was Menschen danach anders tun, und was ihr damit lernen wollt (mit Annahmen-ID).' },
      { id: 'story-map-slice-durchgehend', text: 'Slice 1 geht durch alle Aktivitäten von Anfang bis Ende; keine Aktivität wurde nach unten geschoben.' },
      { id: 'story-map-kein-software', text: 'Was in Slice 1 keine Software ist, steht trotzdem auf der Map und ist als „kein Software-Schritt“ markiert.' },
      { id: 'story-map-pains', text: 'Jeder Pain am Rand hat einen Task, der ihn löst – oder der Pain Reliever, der nicht hält, ist in der Value Map gestrichen.' },
    ],
    ki: 'Spielt „Was ist, wenn …?“: fehlende Schritte dazwischen, Fehlerwege, eine zweite Gruppe.',
    quelle: 'Jeff Patton, User Story Mapping (O’Reilly 2014), Read This First, Kap. 1–5, 14',
  },
  {
    slug: 'usage-story', name: 'Usage Story', tag: 4, dauer: 30,
    frage: 'Wo erlebt die Person im Kernablauf den Wert – und wie schnell ist danach Schluss?',
    braucht: ['annahmen', 'synthese', 'storymap', 'journey', 'profil', 'concept'], ergibt: ['usage'],
    pruefliste: [
      { id: 'usage-story-person', text: 'Die Story hat eine Person aus den Interviews (Pseudonym, ID), Zeit, Ort und das Ziel aus der Concept Story.' },
      { id: 'usage-story-ausloeser', text: 'Der Auslöser ist ein Ereignis oder eine Aufforderung an einem Moment der Experience Map und passt zum Pain der Concept Story.' },
      { id: 'usage-story-schritte', text: 'Die Schritte sind die Tasks aus Slice 1 der Story Map, in ihrer Reihenfolge; jeder bringt die Person weiter als der vorige.' },
      { id: 'usage-story-krise', text: 'Die Krise ist eine Hürde – Anmeldung, Bezahlen, Zweifel oder Bedienung – mit Beleg (Profil-, Annahme- oder Zitat-ID).' },
      { id: 'usage-story-hoehepunkt', text: 'Der Höhepunkt ist ein konkreter Bildschirm oder Moment, in dem die Person den Wert erlebt – und sagt, wie.' },
      { id: 'usage-story-nach-gipfel', text: 'Nach dem Höhepunkt kommen höchstens ein, zwei Schritte bis zum Ende; die Story endet nicht am Gipfel.' },
      { id: 'usage-story-ende', text: 'Das Ende sagt, wo die Person steht und was die nächste Episode wäre.' },
    ],
    ki: 'Prüft, ob der Höhepunkt nahe am Ende liegt und danach schnell Schluss ist.',
    quelle: 'Donna Lichaw, The User’s Journey (Rosenfeld 2016), Kap. 2, 5–8',
  },
  {
    // Seit 26.11.2026 nachts (Dozent): Prototyp auf Papier, ohne Claude an Tag 4; gebaut wird an Tag 5 (tag-5#bauen-skizzen).
    // 55 min = rund 20 Theorie und Beispiel + 33 Übung (10 Papier, 3 Abnahmekriterien, 10 Karte E2, 10 Trockenlauf) + 2
    // Übergang. Prüfliste Stand 3: ohne Branch, Link und Zeitbox; Felder 3 Karte E2 und 4 Tests.
    slug: 'prototyp-spike', name: 'Prototyp auf Papier & Usability-Test', tag: 4, dauer: 55, prueflisteStand: 3,
    frage: 'Erreichen fünf Menschen mit dem Prototyp auf Papier den Höhepunkt, ohne dass ihr helft?',
    braucht: ['usage', 'storymap', 'annahmen'], ergibt: ['spike'],
    pruefliste: [
      { id: 'prototyp-spike-skizzen', text: 'Skizzen für jeden Bildschirm der Usage Story (Papier oder lo-fi in Figma) liegen als Foto oder Bild im Feld „1 · Skizzen: Papier oder Figma (lo-fi)“; der Höhepunkt ist ein eigenes Blatt oder Frame mit Stern, und an jedem Knopf zeigt ein Pfeil, wohin er führt.' },
      { id: 'prototyp-spike-kriterien', text: 'Im Feld „2 · Abnahmekriterien“ stehen drei Sätze – „Der Prototyp zeigt …“ mit Zahl, „Er läuft …“, „Er hat nicht …“ –, jeder mit Ja oder Nein prüfbar.' },
      { id: 'prototyp-spike-karte', text: 'Die Karte E2 im Feld „3 · Karte E2“ nennt die Annahme (ID, Art) und die Schwelle „x von 5“, bevor jemand testet.' },
      { id: 'prototyp-spike-aufgabe', text: 'Die Aufgabe beschreibt Situation und Ziel, keine Bedienschritte und keine Begriffe aus der Oberfläche.' },
      { id: 'prototyp-spike-trockenlauf', text: 'Der Trockenlauf mit den anderen beiden steht in Feld „4 · Tests“, Zeile 0; die Testpersonen danach haben den Pain und kennen das Produkt nicht.' },
      { id: 'prototyp-spike-protokoll', text: 'Pro Testperson steht fest: Höhepunkt ohne Hilfe erreicht, Zeit, wo gehangen, Reaktion am Höhepunkt.' },
      { id: 'prototyp-spike-lernkarte', text: 'Nach den Tests: Lernkarte mit Verlässlichkeit und Befund (gestützt, widerlegt, unklar oder neue Einsicht), und was ihr deshalb ändert, in der Zeile „Beleg: … → darum: …“ mit U-IDs.' },
    ],
    ki: 'Heute keine Rolle – an Tag 5 baut Claude Code Slice 1 nach den Skizzen und Abnahmekriterien.',
    quelle: 'David J. Bland & Alexander Osterwalder, Testing Business Ideas (Paper Prototype, S. 182–185); Jakob Nielsen, NN/g 2000 und 2012; Marieke McCloskey, NN/g 2014',
  },
  {
    // Seit 25.11.2026 (NDU-72) ohne Lego4Scrum; seit 26.11.2026 Variante B (Foliensatz plus Kaffeebar-Übung): Agil & Scrum an
    // Tag 4 (40), Teamaufstellung und DoD an Tag 5 (40).
    slug: 'scrum', name: 'Scrum im Team', tag: 4, dauer: 80, prueflisteStand: 2,
    frage: 'Wie arbeiten wir als drei Scrum-Teams mit denselben drei Personen an drei Produkten?',
    braucht: ['brief'], ergibt: ['team'],
    pruefliste: [
      { id: 'scrum-produkte', text: 'Für jedes der drei Produkte stehen Product Owner, Linear-Projekt und als Produktziel der Outcome aus dem Produkt-Brief („Wir glauben, dass … Wir merken es, wenn …“), der sagt, was Menschen danach anders tun.' },
      { id: 'scrum-rollen', text: 'Alle drei sind Developers in allen drei Produkten; der Scrum Master für den Sprint ist genannt.' },
      { id: 'scrum-termine', text: 'Der Sprint hat ein Datum für Planning, Review und Retro; das Daily hat Zeit und Ort am Kurstag und eine Regel für dazwischen.' },
      { id: 'scrum-dod', text: 'Die Definition of Done ist eine Liste von Punkten, die sich im Browser, auf GitHub oder in Supabase prüfen lassen, und gilt für alle drei Produkte.' },
      { id: 'scrum-dod-messung', text: 'In der Definition of Done steht das Ereignis, das die Outcome-Metrik des Produkt-Briefs misst, mit seinen Feldern – ohne Name und E-Mail.' },
      { id: 'scrum-abweichungen', text: 'Unter „Abweichungen vom Scrum Guide“ stehen mindestens: drei Produkte in einem Takt, nur ein Sprint ohne nächsten danach, schriftliches Daily.' },
    ],
    ki: 'Keine Rolle – Scrum lernt ihr an der Kaffeebar und im Team.',
    quelle: 'Schwaber & Sutherland, Scrum Guide 2020; Manifesto for Agile Software Development (2001); Alexey Krivitsky, lego4scrum (2023); Ron Jeffries, The Nature of Software Development (2015)',
  },
  {
    slug: 'backlog', name: 'Backlog aus Issues', tag: 5, dauer: 40, prueflisteStand: 4,
    frage: 'Welche Issues ergeben sich aus dem ersten Slice – und in welcher Reihenfolge?',
    braucht: ['storymap', 'usage', 'spike', 'experimente', 'team'], ergibt: ['issues'],
    pruefliste: [
      { id: 'backlog-herkunft', text: 'Jedes Issue kommt aus einem nummerierten Sticky in Slice 1 der Story Map; ein Testbefund steht vorher als Sticky in Slice 1. Das Mess-Ereignis hat kein eigenes Issue, sondern steht als Zeile „Mess-Ereignis: …“ im ersten Issue, dessen Screen den Schritt enthält.' },
      { id: 'backlog-titel-ziel', text: 'Jedes Issue hat einen kurzen Titel als Verb-Satz und ein Ziel, das sagt, wer danach was kann und warum.' },
      { id: 'backlog-senkrecht', text: 'Jedes Issue ist ein senkrechter Schnitt: Danach kann jemand etwas, das vorher nicht ging – kein Issue heißt „Datenbank“ oder „Oberfläche“.' },
      { id: 'backlog-nicht-im-umfang', text: 'Unter Nicht im Umfang steht, was ihr bewusst weggelassen habt; offene Fragen stehen unter „Fragen aus dem Gespräch“, nicht als stille Annahmen.' },
      { id: 'backlog-reihenfolge', text: 'Die Reihenfolge ist begründet: zuerst, was Slice 1 bis zum Höhepunkt der Usage Story braucht, dann das Riskanteste; wo ihr vom Bauchgefühl abweicht, steht der Grund im Issue, das ihr vorzieht.' },
      { id: 'backlog-erzaehlt', text: 'Jeden Entwurf von Claude habt ihr gelesen und in euren Worten korrigiert, bevor es ihn in Linear angelegt hat; Rückfragen und Antworten stehen als erster Kommentar im Issue.' },
    ],
    ki: 'Prüft INVEST und ob die Reihenfolge Outcome und Risiko folgt – schlägt keine Issues vor und ändert keins.',
    quelle: 'Jeff Patton, User Story Mapping (O’Reilly 2014), Kap. 2, 4, 6–12; Bill Wake, INVEST in Good Stories (2003); Mike Cohn, Agile Estimating and Planning (2005), Kap. 9; Ron Jeffries, The Nature of Software Development (2015), S. 13, 36, 84–87; Vasco Duarte, NoEstimates (2016), S. 42–43, 71',
  },
  {
    slug: 'akzeptanzkriterien', name: 'Akzeptanzkriterien', tag: 5, dauer: 35, prueflisteStand: 3,
    frage: 'Woran prüfen wir, dass ein Issue fertig ist – und wie zeigen wir es im Review?',
    braucht: ['issues', 'brief', 'team'], ergibt: ['kriterien'],
    pruefliste: [
      { id: 'akzeptanzkriterien-szenario', text: 'Jedes Kriterium ist ein Szenario „Gegeben … wenn … dann …“ mit konkreten Werten oder eine Regel mit mindestens einem solchen Beispiel darunter.' },
      { id: 'akzeptanzkriterien-gegeben-zustand', text: 'Jedes „Gegeben“ beschreibt einen Zustand, keine Handlung.' },
      { id: 'akzeptanzkriterien-grenzfall', text: 'Jedes Issue hat mindestens einen Fehler- oder Grenzfall, der aus der Frage „Was, wenn …?“ kommt.' },
      { id: 'akzeptanzkriterien-kein-bau', text: 'Kein Kriterium sagt, wie es gebaut oder gespeichert wird.' },
      { id: 'akzeptanzkriterien-zeigbar', text: 'Jedes Kriterium lässt sich zeigen – im Browser am Handy oder als Zeile in der Tabelle –, und unter „Fertig, wenn“ steht, womit und mit welchen Daten ihr es im Review vorführt.' },
      { id: 'akzeptanzkriterien-ki', text: 'Hat das Produkt eine KI-Funktion: Es gibt eine Liste von Eingaben mit erwartetem Verhalten, Grenzfälle eingeschlossen, und eine Schwelle „x von y“.' },
    ],
    ki: 'Spielt die Testerin, wenn ihr allein seid, und schlägt höchstens drei Fehler- oder Grenzfälle vor – nachdem ihr den Normalfall allein und eure Was-wenn-Fälle zu zweit geschrieben habt; ins Issue schreibt es erst nach eurem Okay.',
    quelle: 'Jeff Patton, User Story Mapping (O’Reilly 2014), Kap. 6, 7, 11, 12, 16; Dan North, Introducing BDD (2006); Cucumber, Gherkin Reference; Bill Wake, INVEST (2003); Jeffries (2015), S. 44; Cohn (2005), S. 222; Duarte (2016), S. 70–71; Evals als Ergänzung des Kurses nach Anthropic, Define success criteria and build evaluations',
  },
  {
    slug: 'schneiden', name: 'Schneiden statt Schätzen', tag: 5, dauer: 30, prueflisteStand: 2,
    frage: 'Passt jedes Issue in einen Durchgang mit Claude – und versteht es das ganze Team?',
    braucht: ['issues', 'kriterien'], ergibt: ['geschnitten'],
    pruefliste: [
      { id: 'schneiden-plan-check', text: 'Zu jedem Issue, das in den Sprint kommen könnte, steht als Kommentar das Ergebnis des Plan-Checks: passt, geteilt in … oder ergänzt um ….' },
      { id: 'schneiden-ein-durchgang', text: 'Kein Issue braucht mehr als einen Durchgang; was zu groß war, ist geteilt, und jedes Teil ist ein senkrechter Schnitt mit mindestens einem eigenen Akzeptanzkriterium.' },
      { id: 'schneiden-entscheidung', text: 'Was Claude annehmen musste, steht jetzt als eure Entscheidung im Issue – in den Akzeptanzkriterien oder unter Nicht im Umfang.' },
      { id: 'schneiden-spike', text: 'Ein Teil, das nur dem Lernen dient, heißt Spike, nennt seine Frage und ist nicht für den Sprint vorgesehen.' },
      { id: 'schneiden-gesehen', text: 'Die geteilten Issues haben die beiden anderen gesehen; ihre Fragen sind im Issue beantwortet.' },
    ],
    ki: 'Macht im Plan-Modus einen Plan pro Issue, ohne zu bauen, und sagt, was es annehmen müsste – ihr entscheidet, ob es passt.',
    quelle: 'Vasco Duarte, NoEstimates (2016), S. 68–71, 80–88, 97; Ron Jeffries, The Nature of Software Development (2015), S. 37–40; Jeff Patton, User Story Mapping (2014), Kap. 4, 10–12, 16–17; Bill Wake, INVEST (2003); Gegenposition: James Grenning, Planning Poker (2002), und Mike Cohn, Agile Estimating and Planning (2005), S. 51–59; Teilen nach Cohn Kap. 12, S. 121–125',
  },
  {
    slug: 'sprint', name: 'Sprint', tag: 5, dauer: 115, prueflisteStand: 3,
    frage: 'Was liefern wir in diesem Sprint – und was lernen wir daraus?',
    braucht: ['geschnitten', 'team', 'brief'], ergibt: ['inkrement', 'sprintlog'],
    pruefliste: [
      { id: 'sprint-ziel', text: 'Jedes Produkt hat ein Sprint-Ziel in einem Satz, der sagt, was danach jemand kann – keine Liste von Issues.' },
      { id: 'sprint-auswahl', text: 'Die ausgewählten Issues stehen mit Kennung und Anzahl da; das Issue mit dem Mess-Ereignis ist dabei.' },
      { id: 'sprint-beleg', text: 'Jedes als fertig genannte Issue hat einen Beleg je Akzeptanzkriterium, den Link zum Pull Request und den Namen der prüfenden Person.' },
      { id: 'sprint-review', text: 'Das Review hält fest, ob das Sprint-Ziel erreicht ist, was Tests und Messung ergeben haben und welche Issues zurück in den Backlog gehen.' },
      { id: 'sprint-retro', text: 'Die Retro (Lightning Decision Jam) endet mit einer Maßnahme, einem ersten Schritt, der am selben Tag erledigt wurde, einer verantwortlichen Person und dem Datum der Prüfung.' },
    ],
    ki: 'Baut die Issues als Developer im Rahmen der Definition of Done; prüft, ob die Issues zusammen das Sprint-Ziel erreichen.',
    quelle: 'Schwaber & Sutherland, Scrum Guide 2020; Ron Jeffries, The Nature of Software Development (2015), Kap. 5–6; AJ&Smart, Lightning Decision Jam (2020)',
  },
  {
    slug: 'pitch', name: 'Pitch', tag: 6, dauer: 45, prueflisteStand: 2,
    frage: 'Überzeugt das Produkt – mit Belegen und einem sichtbaren Unterschied zu dem, was es heute gibt?',
    braucht: ['brief', 'profil', 'valuemap', 'concept', 'experimente', 'origin', 'geschaeftsmodell', 'usage', 'spike', 'inkrement', 'sprintlog'], ergibt: ['pitch'],
    pruefliste: [
      { id: 'pitch-einstieg', text: 'Der Einstieg ist die Concept Story: Die Nutzer*innen und ihr Problem kommen vor dem Produkt, und die Geschichte hört vor dem Höhepunkt auf.' },
      { id: 'pitch-demo', text: 'Die Demo folgt der Usage Story bis zum Höhepunkt, live am Handy auf der Produktions-URL; ihr führt sie vor, und ein Video liegt als Plan B bereit.' },
      { id: 'pitch-belege', text: 'Jede Behauptung über Nutzer*innen hat einen Beleg mit ID, eine Zahl mit der Zahl der Personen dahinter und ein Wort dazu, wie sicher sie ist – nicht sicherer als in der Lernkarte.' },
      { id: 'pitch-gescheitert', text: 'Mindestens eine Annahme, die nicht gehalten hat, kommt vor – mit der Entscheidung, die dazu auf der Lernkarte steht (Zeile „Beleg: … → darum: …“).' },
      { id: 'pitch-outcome', text: 'Die Zahlen der Outcome-Metrik stehen da, mit der Zahl der Personen dahinter, auch wenn sie klein ist.' },
      { id: 'pitch-position', text: 'Der Teil Position nennt gegenüber den heutigen Alternativen, was wegfällt, weniger wird, mehr wird und neu ist – alle vier, jede Zeile mit Beleg: einer ID aus dem Kundenprofil oder einem Verweis auf die Value Map.' },
      { id: 'pitch-pitch-satz', text: 'Der Pitch-Satz aus Abschnitt 3 des Produkt-Briefs steht da und verspricht nichts, was die Demo nicht zeigt.' },
      { id: 'pitch-geschaeftsmodell', text: 'Es steht da, wer zahlt und wofür, an welcher Annahme das Modell hängt – benannt, nicht gerechnet –, und was ihr als Nächstes prüft und warum.' },
    ],
    ki: 'Spielt eine skeptische Investorin; prüft jede Behauptung gegen Lernkarten und Testbefunde und verlangt keine Preis- oder Kostenrechnung.',
    quelle: 'Donna Lichaw, The User’s Journey (2016), Kap. 2, 7; W. Chan Kim & Renée Mauborgne, Blue Ocean Strategy (2005), S. 25–43, 82–93; Marty Cagan, Inspired (2018), S. 151–153, 189–190, 281–282; David J. Bland & Alexander Osterwalder, Testing Business Ideas (2019), S. 52, 56–57, 81; Stefan H. Thomke, The Scientific Mindset (2027), S. 111, 170',
  },
];

/** Sieben Termine: Tag 1–5 Input und Übung (Tag 2 als halber Tag online; an Tag 5 beginnt der eine Sprint), Tag 6 (ganzer
 *  Tag, online, 9–18 Uhr) Bauen, Tests und Scrum-Events, am Nachmittag der Pitch als letzte Methode, Tag 7 (halber Tag,
 *  online) Präsentation. Dazwischen arbeitet ihr zu Hause; gebaut wird bis Tag 6.
 *  Stand 12.11.2026 (Entscheidung Markus): Tag 2 endete nach der Experience Map; Tag 3 beginnt mit „Experience Map nachschärfen“ (tag-3/experience-map), dann der Baum; Geschäftsmodell
 *  und Experiment-Karte eröffnen Tag 4, Teamaufstellung und Definition of Done folgen an Tag 5 nach der Theorie zur Experiment-Karte (seit 11.12. statt Debrief), der Pitch
 *  an Tag 6; Tag 7 liegt am 16.01.2027. Seit 25.11.2026 (NDU-66) beginnt Tag 4 mit dem Nachholen von Value Map und Fit
 *  und der Concept Story; Geschäftsmodell und Experiment-Karte folgen nach der ersten Pause.
 *  datum steht auch als data-kurstag auf der Tagesseite (methoden.test.ts prüft das). Ohne datum: Termin folgt
 *  – dann keine Jetzt-Markierung auf der Tagesseite. */
export const TAGE: { n: number; datum?: string; titel: string; text: string }[] = [
  { n: 1, datum: '2026-10-22', titel: 'Rahmen & Verstehen', text: 'Problem und Outcome festlegen, Interviews vorbereiten, Annahmen sichtbar machen.' },
  { n: 2, datum: '2026-11-12', titel: 'Kunde & Erlebnis', text: 'Snapshots besprechen, Experience Map.' },
  { n: 3, datum: '2026-11-21', titel: 'Lösung & Story', text: 'Opportunity Solution Tree, Ziel-Chance, How Might We, Ideation; Kundenprofil und Value Map, der Story-Bogen als Theorie.' },
  { n: 4, datum: '2026-11-28', titel: 'Prototyp & Scrum', text: 'Value Map nachholen, Concept Story; Geschäftsmodell und Experiment-Karte; Story Map, Usage Story, erster Prototyp; drei Produkte, ein Takt: Agil und Scrum.' },
  { n: 5, datum: '2026-12-12', titel: 'Backlog & Sprint', text: 'Theorie: eine Experiment-Karte lesen, Einrichten (Repo, App lokal und auf Vercel, Linear), Definition of Done, Backlog, Akzeptanzkriterien, Technik und Datenbank, Design – dann wird gebaut.' },
  { n: 6, datum: '2026-12-19', titel: 'Bauen & Review', text: 'Fertig bauen, Usability-Tests über Kreuz, Sprint-Review und Retro: Der Prototyp steht. Danach der Pitch mit Probe.' },
  { n: 7, datum: '2027-01-16', titel: 'Präsentation', text: 'Präsentation an Stakeholder: Pitch, Live-Demo und Belege.' },
];

export const artefakt = (id: string): Artefakt | undefined => ARTEFAKTE.find((a) => a.id === id);

/** Die Methode, die ein Artefakt erzeugt. */
export const erzeugtVon = (id: string): Methode | undefined => METHODEN.find((m) => m.ergibt.includes(id));

/** Methoden eines Kurstags, in Kursreihenfolge – ohne stillgelegte (Toolbox, tag_stand „Methoden an Tag …“). */
export const methodenVonTag = (tag: number): Methode[] => METHODEN.filter((m) => m.tag === tag && !m.stillgelegt);

/** Umkehrung von braucht: die Methoden, die ein Ergebnis dieser Methode weiterverwenden („Wird gebraucht in“), in
 *  Kursreihenfolge, ohne stillgelegte (wie methodenVonTag). Nichts davon wird gepflegt – es folgt aus braucht. */
export const gebrauchtIn = (m: Methode): Methode[] =>
  METHODEN.filter((x) => x !== m && !x.stillgelegt && x.braucht.some((id) => m.ergibt.includes(id)));

/** So findet Claude ein Artefakt: als Datei im Repo oder über den Linear-MCP – Team und Projekt stehen in docs/BACKLOG.md,
 *  die Regeln für Linear in docs/LINEAR.md des Projekts. Was nur in der Werkstatt liegt, liest Claude über den Connector. */
export const LINEAR_QUELLE = 'die Issues über den Linear-MCP (Team und Projekt aus der Zeile „Issues: Linear ·“ in docs/BACKLOG.md)';

/** Wie der Prüf-Prompt ein Artefakt der Mappe nennt („Prüf meinen Produkt-Brief …“). */
export const WERKSTATT_AKKUSATIV: Record<ArtefaktName, string> = {
  brief: 'meinen Produkt-Brief',
  entscheidungen: 'mein Entscheidungslog',
  leitfaden: 'meinen Interviewleitfaden',
  annahmen: 'meine Annahmen-Map',
  interviews: 'meine Interviews und Snapshots',
};

const nurInWerkstatt = (a: Artefakt) => a.werkstatt !== undefined && !a.lebtIn.includes('repo');

/** Datei im Repo oder Linear; nichts für Artefakte, die nur in der Werkstatt liegen (die Mappe ist ein eigenes Repo). */
function quelle(id: string): string | undefined {
  const a = artefakt(id)!;
  if (nurInWerkstatt(a)) return undefined;
  return a.pfad ?? (a.lebtIn.includes('linear') ? LINEAR_QUELLE : undefined);
}

const nurAufMiro = (a: Artefakt) => a.miro !== undefined && !a.pfad && !a.werkstatt;

/** Ein Bildschirmfoto aus Miro: wo (ort, für den Prompt), was aufs Bild kommt (ausschnitt, für die Schritte) und welche
 *  Artefakte darauf stehen. Zwei Artefakte im selben Frame (Kundenprofil und Value Map im Canvas) sind ein Bild. */
export interface MiroBild { schluessel: string; ort: string; ausschnitt: string; namen: string[] }

/** Frame, in dem eine Methode an Kurstag tag das Artefakt findet: ab Tag 5 miroAbTag5 (ganzer Frame), sonst miro. */
const miroOrt = (a: Artefakt, tag: number) =>
  (tag >= 5 && a.miroAbTag5 ? { frame: a.miroAbTag5, spalte: false } : { frame: a.miro!, spalte: !!a.miroSpalte });

/** Bilder der Artefakte, die nur auf Miro liegen – je Ort eins, in der Reihenfolge der ids; tag = Kurstag der Methode,
 *  die die Bilder braucht (ohne Angabe: der Frame, in dem das Artefakt entsteht). */
export function miroBilder(ids: readonly string[], tag = 0): MiroBild[] {
  const bilder: MiroBild[] = [];
  const dazu = (b: Omit<MiroBild, 'namen'>, name: string) => {
    const da = bilder.find((x) => x.schluessel === b.schluessel);
    if (da) { if (!da.namen.includes(name)) da.namen.push(name); } else bilder.push({ ...b, namen: [name] });
  };
  for (const a of [...new Set(ids)].map((id) => artefakt(id)!).filter(nurAufMiro)) {
    const { frame, spalte } = miroOrt(a, tag);
    dazu({ schluessel: frame, ort: `Frame „${frame}“`, ausschnitt: spalte ? `eure Spalte im Frame „${frame}“` : `euren Frame „${frame}“` }, a.name);
    if (a.miroAuch) {
      const { frame, feld } = a.miroAuch;
      dazu({ schluessel: `${frame}#${feld}`, ort: `Feld „${feld}“ im Frame „${frame}“`, ausschnitt: `eure Spalte im Feld „${feld}“ im Frame „${frame}“` }, a.name);
    }
  }
  return bilder;
}

/** Bilder des Ergebnisses einer Methode (auf Miro). */
export const miroErgebnisBilder = (m: Methode): MiroBild[] => miroBilder(m.ergibt, m.tag);

/** Vorarbeit auf Miro als weitere Bilder – ohne Orte, die schon auf einem Bild des Ergebnisses sind (das Kundenprofil steht
 *  im selben Canvas wie die Value Map). */
export function miroVorarbeitBilder(m: Methode): MiroBild[] {
  const schon = new Set(miroBilder(m.ergibt, m.tag).map((b) => b.schluessel));
  return miroBilder(m.braucht, m.tag).filter((b) => !schon.has(b.schluessel));
}

/** „Kundenprofil … und Spitzenreiter … (Frame „T3 · 4 · Canvas · Produkt n“)“ – je Bild die Namen und der Ort. */
const bildListe = (bilder: MiroBild[]) => aufzaehlen(bilder.map((b) => `${aufzaehlen(b.namen)} (${b.ort})`));

const ZAHLWORT = ['ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
/** „ein Bild“, „zwei Bilder“ … */
export const anzahlBilder = (n: number) => (n === 1 ? 'ein Bild' : `${ZAHLWORT[n - 1] ?? n} Bilder`);

/** Ergebnis auf Miro im Prompt: je Artefakt die Orte („… (Frame „X“ und Feld „Y“ im Frame „Z“)“). */
function miroErgebnisSatz(m: Methode): string {
  const bilder = miroErgebnisBilder(m);
  const je = [...new Set(m.ergibt)].map((id) => artefakt(id)!).filter(nurAufMiro)
    .map((a) => `${a.name} (${aufzaehlen(bilder.filter((b) => b.namen.includes(a.name)).map((b) => b.ort))})`);
  return `Unter diese Nachricht füge ich ${anzahlBilder(bilder.length)} meines Ergebnisses aus Miro ein: ${aufzaehlen(je)}.`;
}

/** Was aufs Bildschirmfoto kommt: „eure Spalte im Frame „…““ oder „euren Frame „…““ (Hauptframe des Artefakts). */
export const miroBildAusschnitt = (a: Artefakt): string => (a.miroSpalte ? `eure Spalte im Frame „${a.miro}“` : `euren Frame „${a.miro}“`);

/** Vorarbeit, die nur auf Miro liegt: Claude bekommt sie als Bild(er) (Satz für den Prüf-Prompt, sonst leer). */
function miroVorarbeit(m: Methode): string {
  const bilder = miroVorarbeitBilder(m);
  return bilder.length ? `Zum Abgleich füge ich auch ${anzahlBilder(bilder.length)} aus Miro ein: ${bildListe(bilder)}.` : '';
}

/** Werkstatt-Artefakt der Vorarbeit: artefakt_pruefen liefert es zum Abgleich mit (jede Zeile in braucht macht jede Prüfung länger). */
function werkstattQuelle(id: string): ArtefaktName | undefined {
  const a = artefakt(id)!;
  return nurInWerkstatt(a) ? a.werkstatt : undefined;
}

/** Werkstatt-Artefakte der Vorarbeit, die zum Abgleich gehören (für die Interview-Methode: Brief und Annahmen-Map). */
export const werkstattVorarbeit = (m: Methode): ArtefaktName[] => [...new Set(m.braucht.map(werkstattQuelle).filter((n): n is ArtefaktName => !!n))];

/** „a“, „a und b“, „a, b und c“ – für Prompts, Werkstatt-Anleitung und Server-Anweisung. */
export const aufzaehlen = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} und ${xs.at(-1)}`);
const akkusativListe = (namen: ArtefaktName[]) => aufzaehlen(namen.map((n) => WERKSTATT_AKKUSATIV[n]));
const ausWerkstatt = (namen: ArtefaktName[]) => `${akkusativListe(namen)} (Werkzeug ${MCP_WERKZEUGE.artefaktLesen})`;

/** Wird das Ergebnis dieser Methode in der Werkstatt geprüft (Connector) statt als Datei im Repo? Mit pfad: immer die Datei. */
export function pruefungInWerkstatt(m: Methode, pfad?: string): boolean {
  return !pfad && m.ergibt.length > 0 && m.ergibt.every((id) => artefakt(id)?.werkstatt !== undefined);
}

/** Liegt das Ergebnis dieser Methode nur auf Miro (Experience Map, Baum)? Dann bekommt Claude ein Bild des Frames.
 *  Mit pfad: immer die Datei. */
export function pruefungAufMiro(m: Methode, pfad?: string): boolean {
  return !pfad && m.ergibt.length > 0 && m.ergibt.every((id) => nurAufMiro(artefakt(id)!));
}

/** Nachfrage an Claude nach einem Befund: nur nach Belegen, nie nach einer Formulierung. */
export const NACHFRAGE_BELEGE = 'Nachfragen nur nach Belegen, eine pro Befund: „Zeig mir die Interviewstelle zu diesem Befund.“ oder „Welche Zitate aus meinen anderen Interviews berühren diesen Moment? Nur zeigen, nicht einordnen.“';

/** „Danach entscheidet ihr“ unter dem Prüf-Prompt (ClaudePruefung.astro): je Punkt ein HTML-Text. Die Nachfrage nach
 *  Belegen steht nur beim Prüfen auf Miro (Experience Map, Baum): Bei artefakt_pruefen zitiert Claude die Vorarbeit
 *  zum Abgleich nie (Server-Anweisung, Regel 5) – dort würde die Nachfrage dagegen laufen. */
export function danachEntscheiden(m: Methode, pfad?: string): string[] {
  // Kein Entscheidungslog mehr (seit 21.11.2026 für diesen Kurs stillgelegt, Entscheidung 30, NDU-70): Was ihr lasst,
  // begründet ihr selbst, in einem Satz.
  const lassen = 'Stimmt er nicht oder ist es bewusst so: lassen – und in einem Satz sagen können, warum.';
  if (pruefungAufMiro(m, pfad)) {
    return [
      'Gibt Claude Befunde: im Kurs einen wählen, den wichtigsten. Die Frage selbst in einem Satz beantworten.',
      'Ein Befund ist eine Vermutung, kein Urteil: Prüft an euren Zitaten, ob er stimmt.',
      `${NACHFRAGE_BELEGE} Den neuen Text schreibt ihr selbst – Claude formuliert nichts.`,
      `Stimmt er: selbst auf Miro ändern. ${lassen}`,
      `Die übrigen Befunde bis Tag ${m.tag + 1}; nach dem Ändern höchstens einmal neu prüfen lassen.`,
      '„Passt alles“: weiter.',
    ];
  }
  const ort = pruefungInWerkstatt(m, pfad) ? 'in der Werkstatt („Bearbeiten“, speichern)' : 'dort, wo das Ergebnis liegt (Datei oder Issue)';
  return [
    'Einen Befund nach dem anderen: die Frage selbst in einem Satz beantworten, nicht im Chat mit Claude weiterschreiben lassen. Den neuen Text schreibt ihr.',
    'Ein Befund ist eine Vermutung, kein Urteil: Prüft an eurem Ergebnis und euren Belegen, ob er stimmt.',
    `Stimmt er: selbst ändern, ${ort}. ${lassen}`,
    '„Passt alles“: weiter. Nach dem Ändern höchstens einmal neu prüfen lassen.',
  ];
}

/** Claude ordnet nicht für die Person ein (Live-Test 11.11.: „spricht gegen A1“ statt einer Frage). Eine Quelle: für
 *  Server-Anweisung, Werkzeugbeschreibung und anleitung von artefakt_pruefen („die Person“), im kopierten Prompt „mich“. */
const nichtEinordnen = (fuer: string) => `Ordne nichts für ${fuer} ein: Zeig die Stelle und frag, wofür oder wogegen sie spricht – sag es nicht selbst.`;
export const NICHT_EINORDNEN = nichtEinordnen('die Person');

/** artefakt_pruefen mit pruefpunkt: jede Stelle, aber höchstens drei Rückfragen (anleitung, Server-Anweisung, Beschreibung). */
export const FOKUS_STELLEN = 'Nenn jede Stelle, die dagegen verstößt, auch mehr als drei, jede mit wörtlichem Zitat (und ID, wo eine steht).';
export const FOKUS_FRAGEN = 'Zu bis zu drei Stellen – bei mehr den drei deutlichsten – stellst du je eine Rückfrage; die übrigen nennst du nur mit Zitat (und ID).';

const REGELN_ANFANG = `Regeln: Zitier die Stelle, um die es geht. Nenn höchstens drei Befunde, die wichtigsten zuerst. ${nichtEinordnen('mich')}`;

/** Die Fragen einzelner Prüfpunkte, je mit ihrer ID („Bei synthese-beleg-nachgetragen: Frag …“). */
export const pruefFragen = (punkte: readonly Pruefpunkt[]): string[] => punkte.filter((p) => p.frage).map((p) => `Bei ${p.id}: ${p.frage}`);

// Die Regeln am Ende jedes Prüf-Prompts: Anfang, die Fragen der Prüfpunkte, dann was Claude nicht tut.
const regeln = (m: Methode, schluss: string) => [REGELN_ANFANG, ...pruefFragen(m.pruefliste ?? []), schluss].join(' ');

/** ID der abhakbaren Prüfliste (localStorage-Schlüssel in Checklist.astro); mit Stand, wo die Liste vor NDU-28 neu geschrieben wurde. */
export const pruefChecklisteId = (m: Methode): string => (m.prueflisteStand ? `il-${m.slug}-${m.prueflisteStand}` : `il-${m.slug}`);

/** Was Claude zum Abgleich liest: die Dateien der Vorarbeit (ohne die schon gelesenen) und die Werkstatt-Artefakte,
 *  z. B. ["docs/SPRINTS.md", "aus der Werkstatt meinen Produkt-Brief (Werkzeug artefakt_lesen)"]; Vorarbeit auf Miro kommt als Bild.
 *  Für Prompts, die dieselbe Vorarbeit lesen sollen wie die Prüfung (etwa die skeptische Investorin beim Pitch). */
export function vorarbeitLesen(m: Methode, schonGelesen: (string | undefined)[] = []): string[] {
  const gelesen = new Set(schonGelesen);
  const dateien = [...new Set(m.braucht.map(quelle).filter((p): p is string => !!p && !gelesen.has(p)))];
  const werkstatt = werkstattVorarbeit(m);
  return [dateien.join(', '), werkstatt.length ? `aus der Werkstatt ${ausWerkstatt(werkstatt)}` : ''].filter(Boolean);
}

// So nennt der Prompt, was eingefügt wird: je Datei einmal, mit allen Artefakten darin (bis 26.11.2026 etwa „Concept Story
// und Usage Story des Kernablaufs (docs/STORYS.md)“; seit dem Nachtrag liegen sie auf Miro). Nur Dateien im Repo; Werkstatt-Artefakte haben keine, Linear-Artefakte stehen in linear.
function einzufuegen(ids: readonly string[], ausser: readonly (string | undefined)[] = []): { dateien: string[]; linear: string[] } {
  const pfade = new Map<string, string[]>();
  const linear: string[] = [];
  for (const id of ids) {
    const a = artefakt(id)!;
    if (a.lebtIn.includes('linear')) {
      if (!linear.includes(a.name)) linear.push(a.name);
      continue;
    }
    const p = nurInWerkstatt(a) ? undefined : a.pfad;
    if (!p || ausser.includes(p)) continue;
    const namen = pfade.get(p) ?? [];
    if (!namen.includes(a.name)) pfade.set(p, [...namen, a.name]);
  }
  return { dateien: [...pfade].map(([p, namen]) => `${aufzaehlen(namen)} (${p})`), linear };
}

// Ein pfad, der eine Datei nennt (docs/interviews/I2.md), kein Satz wie „über den Linear-MCP die Issues …“.
const IST_DATEI = /^[^\s]+\.\w+$/;

/** Gibt es zu dieser Prüfung den Weg ohne Claude Code (Ergebnis als Text in Claude einfügen)? Nur für Ergebnisse in
 *  Dateien im Repo: Werkstatt-Artefakte haben keine (dort prüft artefakt_pruefen), Linear auch nicht. */
export function einfuegenMoeglich(m: Methode, pfad?: string): boolean {
  return pfad ? IST_DATEI.test(pfad) : einzufuegen(m.ergibt).dateien.length > 0;
}

// Dateien je mit ihren Namen: mit Semikolon getrennt, weil die Namen selbst „und“ enthalten („Origin Story … und Concept Story“).
const dateiListe = (dateien: string[]) => dateien.join('; ');

/** Was beim Ausweichweg „einfuegen“ als Ergebnis eingefügt wird. Vorarbeit in derselben Datei wie das Ergebnis (Concept
 *  und Usage Story lagen bis 26.11.2026 zusammen in docs/STORYS.md) steht beim Ergebnis. ausMiro: das Ergebnis liegt auch auf Miro (nicht bei pfad). */
function einfuegenErgebnis(m: Methode, pfad?: string) {
  const ergebnisPfade = pfad ? [pfad] : m.ergibt.map((id) => artefakt(id)!.pfad);
  const dateien = pfad ? [pfad] : einzufuegen([...m.ergibt, ...m.braucht.filter((id) => ergebnisPfade.includes(artefakt(id)!.pfad))]).dateien;
  const ausMiro = !pfad && m.ergibt.some((id) => artefakt(id)!.lebtIn.includes('miro'));
  return { ergebnisPfade, dateien, ausMiro };
}

/** Hinweis unter dem Prompt zum Einfügen (ClaudePruefung.astro): Miro nur, wo das Ergebnis auch dort liegt (wie im Prompt). */
export function einfuegenHinweis(m: Methode, pfad?: string): string {
  const { dateien, ausMiro } = einfuegenErgebnis(m, pfad);
  const inhalt = dateien.length > 1 ? 'den Inhalt der Dateien aus eurem Repo' : 'den Inhalt der Datei aus eurem Repo';
  return `Prompt in ein Gespräch mit Claude einfügen, darunter ${inhalt}${ausMiro ? ' oder den Text aus Miro' : ''} – und jeden weiteren Text, den der Prompt zum Abgleich nennt.`;
}

const REGELN_CHAT = 'Schreib nichts um und formulier keinen Text für mich – stell mir zu jedem Befund eine Frage, die mich weiterbringt. Passt alles, sag das in einem Satz.';

/** Prompt „Prüfen lassen“: Claude liest das Ergebnis der Methode und zum Abgleich die Vorarbeit, prüft gegen die
 *  Prüfliste und ändert nichts. pfad: nur einen Teil prüfen (z. B. ein Transkript statt aller Interview-Dateien).
 *  Liegt das Ergebnis in der Werkstatt, prüft Claude es dort mit artefakt_pruefen – nie über eine Datei unter docs/. Sonst
 *  liest Claude Code die Dateien im Repo und die Werkstatt über den Connector. weg „einfuegen“: der Ausweichweg ohne
 *  Claude Code – die Person fügt Ergebnis und Vorarbeit-Dateien als Text in Claude ein (einfuegenMoeglich). */
export function pruefPrompt(m: Methode, pfad?: string, weg: 'standard' | 'einfuegen' = 'standard'): string {
  if (!m.pruefliste) throw new Error(`pruefPrompt: Methode „${m.slug}“ hat keine Prüfliste`);
  // Mit der festen ID, damit Claude Befunde auch ohne Connector so nennt wie artefakt_pruefen.
  const liste = m.pruefliste.map((p, i) => `${i + 1}. ${p.text} (${p.id})`);
  const werkstattAbgleich = werkstattVorarbeit(m);

  if (weg === 'standard' && pruefungInWerkstatt(m, pfad)) {
    // Claude (claude.ai mit dem Connector) sieht nur die Mappe; Vorarbeit aus Dateien ließe sich so nicht lesen.
    const dateien = m.braucht.map(quelle).filter((p): p is string => !!p);
    if (dateien.length) throw new Error(`pruefPrompt: Methode „${m.slug}“ prüft in der Werkstatt, braucht aber Dateien: ${dateien.join(', ')}`);
    const namen = m.ergibt.map((id) => artefakt(id)!.werkstatt!);
    return [
      `Prüf ${akkusativListe(namen)} mit der Werkstatt (Werkzeug ${MCP_WERKZEUGE.artefaktPruefen}) gegen diese Prüfliste (${m.name}):`,
      ...liste,
      // artefakt_pruefen liefert die Vorarbeit aus der Mappe selbst mit (nur zum Abgleich).
      ...(werkstattAbgleich.length ? [`Zum Abgleich liefert das Werkzeug auch ${akkusativListe(werkstattAbgleich)} mit.`] : []),
      // Ohne Connector kopiert „Für Claude kopieren“ (Schalter „Prüf-Prompt mitkopieren“) genau diesen Prompt samt den
      // Texten darunter (werkstatt/ui/kopiertext.ts); ohne Schalter fügen die Studierenden sie selbst darunter.
      `Ohne Werkstatt-Zugang nimm stattdessen die Texte, die ich unter diese Nachricht einfüge: ${akkusativListe([...namen, ...werkstattAbgleich])}.`,
      '',
      regeln(m, REGELN_CHAT),
    ].join('\n');
  }

  if (weg === 'standard' && pruefungAufMiro(m, pfad)) {
    // Claude (claude.ai mit dem Connector) sieht das Bild des Frames und liest die Werkstatt selbst.
    const vorarbeit = einzufuegen(m.braucht);
    return [
      `${miroErgebnisSatz(m)} Prüf es gegen diese Prüfliste (${m.name}):`,
      ...liste,
      ...(miroVorarbeit(m) ? [miroVorarbeit(m)] : []),
      ...(vorarbeit.dateien.length ? [`Zum Abgleich füge ich auch ein: ${dateiListe(vorarbeit.dateien)}.`] : []),
      ...(werkstattAbgleich.length
        ? [
            `Zum Abgleich lies außerdem ${ausWerkstatt(werkstattAbgleich)}.`,
            'Ohne Werkstatt-Zugang nimm dafür die Texte, die ich aus „Für Claude kopieren“ ebenfalls einfüge.',
          ]
        : []),
      '',
      regeln(m, REGELN_CHAT),
    ].join('\n');
  }

  if (weg === 'einfuegen') {
    // Ohne Claude Code: das Ergebnis und die Vorarbeit aus Dateien als Text, die Werkstatt über den Connector.
    if (!einfuegenMoeglich(m, pfad)) throw new Error(`pruefPrompt: Methode „${m.slug}“ hat keinen Weg zum Einfügen`);
    const { ergebnisPfade, dateien: ergebnis, ausMiro } = einfuegenErgebnis(m, pfad);
    const vorarbeit = einzufuegen(m.braucht, ergebnisPfade);
    const inhalt = ergebnis.length > 1 ? 'Inhalt der Dateien' : 'Inhalt der Datei';
    return [
      `Unter diese Nachricht füge ich mein Ergebnis ein (${ausMiro ? `${inhalt} oder Text aus Miro` : inhalt}): ${dateiListe(ergebnis)}. Prüf es gegen diese Prüfliste (${m.name}):`,
      ...liste,
      ...(vorarbeit.dateien.length ? [`Zum Abgleich füge ich auch ein: ${dateiListe(vorarbeit.dateien)}.`] : []),
      ...(miroVorarbeit(m) ? [miroVorarbeit(m)] : []),
      ...(vorarbeit.linear.length ? [`Aus Linear kopiere ich zum Abgleich ${aufzaehlen(vorarbeit.linear)} dazu (Kennung, Titel und Text jedes Issues).`] : []),
      ...(werkstattAbgleich.length
        ? [
            `Zum Abgleich lies außerdem ${ausWerkstatt(werkstattAbgleich)}.`,
            'Ohne Werkstatt-Zugang nimm dafür die Texte, die ich aus „Für Claude kopieren“ ebenfalls einfüge.',
          ]
        : []),
      '',
      regeln(m, REGELN_CHAT),
    ].join('\n');
  }

  const pfade = pfad ? [pfad] : [...new Set(m.ergibt.map(quelle).filter((p): p is string => !!p))];
  // Viele Punkte lassen sich nur gegen die Vorarbeit prüfen (Zitate gegen Transkripte, IDs gegen das Kundenprofil).
  if (pfade.length === 0) throw new Error(`pruefPrompt: Methode „${m.slug}“ ergibt nichts, was Claude lesen kann`);
  // Ohne das, was Claude ohnehin liest – auch wenn pfad nur einen Teil davon nennt (z. B. ausgewählte Issues).
  const teile = vorarbeitLesen(m, [...pfade, ...m.ergibt.map(quelle)]);
  return [
    `Lies ${pfade.join(' und ')}.${teile.length ? ` Zum Abgleich lies auch ${teile.join(' und ')}.` : ''} Prüf es gegen diese Liste (${m.name}):`,
    ...liste,
    ...(miroVorarbeit(m) ? [miroVorarbeit(m)] : []),
    '',
    regeln(m, 'Schreib nichts um, ändere keine Datei und kein Issue – stell mir zu jedem Befund eine Frage, die mich weiterbringt. Passt alles, sag das in einem Satz.'),
  ].join('\n');
}
