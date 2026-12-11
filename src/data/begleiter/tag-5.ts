import type { Notiz } from './typen';

// Begleiter-Notizen zu /innolab/tag-5 (12.12.). Seit dem Umbau am 11./12.12.2026: kein Debrief, keine Teamaufstellung, kein
// Planning zu dritt. 09:15 Theorie „Eine Experiment-Karte lesen“ (ids debrief, debrief-danach; seit 11.12. ohne Gespräch), 09:25 Einrichten (claude-pro-jetzt, was-macht-was, repo,
// repo-oeffnen, repo-einladen, claude-starten, vercel, linear-einrichten), 10:10 Definition of Done (5 min, seit 11.12. abends ohne Messung im Produkt), 11:20 Puffer (technik, datenbank; seit 11.12. nachts 55 min), 13:15 Design (design-system,
// design-screen), 14:25 Sprint-Ziel, 14:40 Bauen (bauen-skizzen). Kurz gehalten: live, Fallen, Überleitung.
export const NOTIZEN_TAG_5: Record<string, Notiz> = {
  debrief: {
    live: [
      'Reine Theorie, 10 min, keine eigenen Karten – niemand hat getestet.',
      'Vier Zeilen der Kaffeebar-Karte nacheinander aufdecken.',
      'Schwelle als Zahl: 10 von 30, vorher festgelegt.',
      'Zuletzt die drei Bänder: ab 10 Concierge, 5–9 wiederholen, unter 5 Wartezeit-Anzeige.',
    ],
    kern: [
      {
        text: 'Die Test Card hat vier Teile – Hypothese, Experiment, Messgröße, Kriterium – und legt genau fest, wer getestet wird, wo und womit. Auf der Karte: „Wir glauben“, „Um das zu prüfen“, „Wir messen“, „Wir haben recht, wenn“.',
        quelle: 'David J. Bland & Alexander Osterwalder, Testing Business Ideas, S. 44–46 (Test Card S. 46)',
      },
      {
        text: 'Gegenmittel gegen das Nachjustieren: „a decision matrix that links possible outcomes to predetermined actions before any data comes in“ – auf der Karte die Zeile „Wir entscheiden vorher“.',
        quelle: 'Stefan H. Thomke, The Scientific Mindset, S. 86',
      },
      {
        text: 'Ohne echten Ort liefe E1 als simulierter Moment: Bild am Handy, Situation in einem Satz – „A strong assumption test simulates an experience“.',
        quelle: 'Teresa Torres, Continuous Discovery Habits, S. 135, 142–144',
      },
      {
        text: 'Vorsicht beim Erzählen: Die drei Bänder mit der Grenze bei etwa der halben Schwelle sind eine Setzung des Kurses; Bland bindet „Unclear Insight“ nicht an Zahlen.',
        quelle: 'Kursseite experiment#vorher-entscheiden; David J. Bland & Alexander Osterwalder, Testing Business Ideas, S. 63',
      },
    ],
    ueberleitung: 'Und wenn E1 liefe: Was käme nach dem Zählen?',
  },

  'debrief-danach': {
    live: [
      'Zählen, nicht überreden: was Menschen tun, beide Seiten zählen.',
      'Lernkarte: 8 von 30 gegen die Schwelle 10.',
      'Das Band entscheidet: 5–9 → wiederholen, eine Sache ändern.',
      'Ausblick: später so eine Zählung ins Produkt.',
    ],
    kern: [
      {
        text: 'Die Learning Card schließt jede Test Card ab: geglaubt, beobachtet, gelernt, darum – mit dem Feld „Data Reliability“ (drei Stufen).',
        quelle: 'David J. Bland & Alexander Osterwalder, Testing Business Ideas, S. 55',
      },
      {
        text: 'Erst der Befund („Evidence Supports Hypothesis“, „Evidence Refutes Hypothesis“, „Unclear Insight“, „New Insight“), dann die Handlung: weitermachen, umschwenken (Pivot) oder verwerfen (Kill).',
        quelle: 'David J. Bland & Alexander Osterwalder, Testing Business Ideas, S. 61, 63',
      },
      {
        text: 'Vorsicht beim Erzählen: Blands vier Fragen (Meinung oder Tatsache, sagen oder tun, Labor oder echt, kleiner oder großer Einsatz) sind ein Maßstab für die Stärke eines Belegs; zu einer Stufe rechnet er sie nicht zusammen. Schwach, mittel, stark ist unsere Einordnung.',
        quelle: 'David J. Bland & Alexander Osterwalder, Testing Business Ideas, S. 52; Einordnung: Kurs',
      },
    ],
    ueberleitung: 'Slice 1 baut ihr ohne diesen Beleg – jetzt richtet ihr ein, womit ihr baut.',
  },

  'claude-pro-jetzt': {
    live: [
      'Wer Pro oder Max hat: gleich zu Schritt 3.',
      'Falle: Erstattung statt Kündigung – beendet Pro sofort.',
      'Bezahlseite: nie den ganzen Bildschirm teilen lassen.',
      'Beamer: vier Bilder – Anmeldung, Yearly-Falle, Monthly, Bezahlseite.',
    ],
    uebung: { dauer: '10 min', form: 'alle zugleich, jede*r am eigenen Laptop' },
    ablauf: {
      achten: [
        'Falsches Konto: auf claude.ai mit demselben Konto wie im Oktober anmelden.',
      ],
    },
    ueberleitung: 'Pro läuft – bevor ihr einrichtet: was macht was?',
  },

  'was-macht-was': {
    live: [
      'Schritt 1 Werkzeuge: links euer Mac, rechts eure Konten im Internet.',
      'Schritt 2 Weg des Codes: Claude pusht, Vercel baut Vorschau, main live.',
      'Schritt 3 Claude redet mit: Linear, Vercel, Supabase, Entwurf per Link.',
      '„Ihr arbeitet nur in VS Code mit Claude – Claude redet mit allen anderen.“',
    ],
    ueberleitung: 'Jetzt richtet ihr das der Reihe nach ein – zuerst ein Repo für euer Produkt.',
  },

  repo: {
    live: [
      'Neues Repo aus ndu-innolab-projekt – nicht Leihbar, nicht „2026-…“.',
      'Drei Klicks zeigen: Use this template, Create a new repository, Formular.',
      'Zeit: 15 min für Repo, Mac, Einladung und Claude.',
    ],
    uebung: { dauer: '15 min (#repo bis #claude-starten)', form: 'jede*r allein am eigenen Laptop' },
    ablauf: {
      achten: [
        'Falle: alte Vorlage ndu-projekt gewählt – im Formular muss ndu-innolab-projekt stehen.',
        'Falle: Owner ist nicht das eigene Konto.',
      ],
    },
    ueberleitung: 'Das Repo steht auf GitHub – jetzt holt ihr es auf den Mac.',
  },

  'repo-oeffnen': {
    live: [
      'Zeile aus dem Handout kopieren, Repo-Namen statt NAME-EURES-REPOS.',
      'Falle: Name vergessen – dann holt das Skript Leihbar.',
      'Prüfen: links über der Dateiliste das neue Repo.',
    ],
    ablauf: {
      achten: [
        'Falle: falsches Fenster – VS Code zeigt leihbar oder „2026-…“. File → Open Recent → neues Projekt.',
        'Falle: das _ gelöscht oder ohne Leerzeichen davor – dann fehlt der Repo-Name im Skript.',
        'Claude Code fehlt noch: Setup-Skript sofort starten, 15–25 min.',
      ],
    },
    ueberleitung: 'Bevor Claude startet: Markus einladen.',
  },

  'repo-einladen': {
    live: [
      'Settings → Collaborators → Add people → markesdo.',
      'Falle: ähnliche Namen – genau markesdo wählen.',
      '„Pending Invite“ reicht; du nimmst später an.',
    ],
    ablauf: {
      achten: [
        'Falle: markesdom010 oder markesdo21-ai gewählt – Einladung löschen, neu einladen.',
        'Der Start-Check prüft die Einladung; offen zählt als grün.',
      ],
    },
    ueberleitung: 'Jetzt Claude Code im neuen Repo.',
  },

  'claude-starten': {
    live: [
      'Terminal → New Terminal, claude, mit dem Pro-Konto anmelden.',
      'Falle: Trust-Frage – vorausgewählt ist „No, exit“, erst ↓.',
      'Startbild prüfen: neuer Ordner und „Claude Pro“; sonst /login.',
      'Kein /model am Morgen: Die Vorlage startet mit Sonnet.',
    ],
    ablauf: {
      achten: [
        'Falle: Enter bei der Trust-Frage beendet Claude – einfach claude neu starten.',
        'Falle: anderes Konto angemeldet (ohne Pro) – /login mit dem Pro-Konto.',
        'Falle: Claude läuft im alten Fenster (Leihbar) – Ordner im Startbild prüfen.',
        'Produkt-Brief aus der Mappe kopieren; der Connector ist kein Muss.',
      ],
    },
    ueberleitung: 'Claude läuft und kennt euer Produkt – jetzt die App lokal und auf Vercel.',
  },

  'linear-einrichten': {
    live: [
      'Team Innolab (INN) und die Projekte stehen schon – niemand legt etwas an.',
      'Link klicken: Seht ihr „Innolab“? Dann /mcp, Authenticate.',
      'Start-Check einfügen, Tabelle lesen, „Okay“.',
      'Bilder zeigen Supabase im Ordner leihbar – bei euch plugin:linear:linear.',
      'Um 10:10: localhost, ….vercel.app im Browser, „Alles grün“ – eine Zeile laut.',
    ],
    uebung: { dauer: '10 min', form: 'jede*r allein in Claude Code, eine Zeile laut' },
    ablauf: {
      achten: [
        'Falsches Repo (leihbar, prop-calc, schichtplan, „2026-…“): Start-Check meldet rot, ändert nichts.',
        'Falsches Konto: Link im Browser zeigt nicht „Innolab“ – dort Konto wechseln, dann in /mcp trennen und neu anmelden.',
        'docs/INNOLAB.md fehlt: Repo aus der alten Vorlage – der Start-Check holt sie nach Okay nach.',
        'Hängt jemand: nur das Fenster teilen lassen; die anderen arbeiten weiter.',
      ],
    },
    ueberleitung: 'Alles grün – jetzt legt ihr fest, wann ein Issue fertig ist.',
  },

  dod: {
    live: [
      '5 min, nur vorlesen: drei Zeilen, für jedes Issue gleich.',
      'Zeile 2: Claude prüft den Pull Request, du siehst ihn danach an.',
      'Keine Messung: bis Tag 6 testet niemand mit Menschen.',
      'Nichts auf Miro – den Block schreibt gleich der Backlog-Prompt.',
    ],
    ablauf: {
      achten: ['Backlog gleich: Claude schlägt die Reihenfolge vor – lasst sie den Halbsatz je Issue laut lesen und entscheiden.'],
    },
    ueberleitung: 'In Linear schreibt es gleich der Backlog-Prompt – weiter mit den Issues.',
  },

  technik: {
    live: [
      'Next.js, Supabase, Vercel stehen fest – keine freie Wahl.',
      'Claude zeigt, was zusätzlich nötig ist, und wartet.',
      'Je Dienst eine Entscheidung mit Grund ins Log.',
      'Falle: Schlüssel mit export im Terminal – nur .env.local und Vercel.',
    ],
    uebung: { dauer: '10 min', form: 'jede*r allein in Claude Code' },
    ueberleitung: 'Entschieden – jetzt die Datenbank.',
  },

  vercel: {
    live: [
      'Zweites Terminal: npm run dev, localhost im eigenen Browser.',
      'Vercel durch Claude: /mcp → plugin:vercel:vercel → Authenticate, dann Deploy-Prompt.',
      'Optional aufs Handy: Chrome, Rechtsklick → QR-Code, Kamera.',
      'Dashboard-Import nur, wenn der Prompt hängt.',
    ],
    uebung: { dauer: '5 min', form: 'jede*r allein' },
    ablauf: {
      achten: [
        'Falle: Claude will Leihbar deployen – Plan lesen, erst dann „Okay“.',
        'Falle: Vercel-MCP ohne Häkchen „Access to all current and future projects“ – Claude sieht das neue Projekt nicht.',
        'Die Klicks fürs Vercel-Plugin stehen jetzt als Bilder im Handout (Schritt 9), nicht im Beamer.',
        'Vercel-CLI nicht angemeldet: im zweiten Terminal npx vercel login.',
        'Previews ohne Anmeldung: Der Prompt lässt Claude die Deployment Protection für Previews ausschalten, nur in diesem Projekt; sonst Dashboard → Settings → Deployment Protection.',
      ],
    },
    ueberleitung: 'Lokal und im Netz – jetzt Linear und der Start-Check.',
  },

  datenbank: {
    live: [
      'Neues Supabase-Projekt, Name wie das Repo, Frankfurt.',
      'Neue MCP-Verbindung, Claude neu starten, Prüffrage.',
      'Zwei aktive Projekte: altes pausieren, nicht löschen.',
      'Speichert Slice 1 nichts: Folie überspringen, weiter zum Design.',
      'Nicht fertig: nach dem Mittag, vor dem ersten speichernden Issue.',
      'Bilder zeigen leihbar: Name wie das Repo, Use this MCP server.',
    ],
    uebung: { dauer: '10 min', form: 'jede*r allein' },
    ablauf: {
      achten: [
        'Prüffrage nennt Leihbar-Tabellen: falsches Projekt im MCP.',
        'Am Ende /ndu-commit: .mcp.json gehört ins Repo.',
        'Nach dem Neustart läuft wieder das Standardmodell – nachmittags /model opus.',
        'Speicher für Fotos: Claude legt ihn erst nach Okay an; Regeln für Uploads ohne Login prüfen.',
      ],
    },
    ueberleitung: 'Nach dem Mittag: Design, ab dann mit Opus.',
  },

  'design-system': {
    live: [
      '„Ab jetzt /model opus – bei jedem Neustart wieder.“',
      'Farben und Schrift in Figma: Weg A, per MCP, ohne Claude Design.',
      'Sonst Weg B – graue Frames von Tag 4 haben keinen Look.',
      'Falle bleibt: Figma bestimmt nur den Look, nicht den Ablauf.',
      'Bilder zeigen Weg B mit dem System Leihbar.',
    ],
    uebung: { dauer: '30 min', form: 'jede*r allein – Figma-MCP oder Claude Design' },
    ablauf: {
      achten: [
        'Seat prüfen lassen: Education = 200 Abrufe am Tag.',
        'Kontingent: ein System, ein Entwurf, Änderungen per Kommentar.',
      ],
    },
    ueberleitung: 'Der Look steht – jetzt der Weg bis zum Höhepunkt.',
  },

  'design-screen': {
    live: [
      'Weg A: Höhepunkt-Frame in Figma, 375 px breit.',
      'Weg B: neues Design mit eigenem System, Bilder von Miro.',
      'Annahmen am Ende lesen – dort fehlt etwas im Issue.',
      'Entwürfe verlinken: Tabelle Frame → Issue lesen, dann Okay.',
      'Bilder: eigenes System wählen, Annahmen, Kommentar, privater Link.',
    ],
    uebung: { dauer: '35 min', form: 'jede*r allein in Figma oder Claude Design' },
    ablauf: {
      achten: [
        'Keine Variablen in Figma: Claude schlägt Tokens aus dem Frame vor, Tabelle zuerst.',
        'Desktop-Frames aus Figma: Claude überträgt den Look aufs Handy.',
        'Nach „Entwürfe verlinken“ tippen alle nur /ndu-issue INN-n.',
      ],
    },
    ueberleitung: 'Der Bauplan steht – noch ein Satz als Sprint-Ziel.',
  },

  sprint: {
    live: [
      'Ein Satz: wer kann bis Tag 6 was am Handy?',
      'Claude schreibt ihn in die Projektbeschreibung.',
      'Störfall nur, wer schneller ist.',
    ],
    uebung: { dauer: '5 min', form: 'jede*r allein' },
    ueberleitung: 'Jetzt wird gebaut – zuerst die Design-Tokens.',
  },

  'bauen-skizzen': {
    live: [
      'Zuerst „Design-Tokens übernehmen“, gleich mergen.',
      '/ndu-issue INN-n → Plan → „Okay“ → Vorschau im Browser → /ndu-merge → /clear.',
      'Handy-Ansicht: Chrome ⌥⌘I, dann ⇧⌘M, iPhone wählen (375 px).',
      'Fragen: Habt ihr jedes Kriterium in der Vorschau gesehen?',
      'Um 15:35: /usage – über 70 % nur noch das laufende Issue.',
    ],
    uebung: { dauer: '55 + 60 min (zwei Bau-Blöcke)', form: 'jede*r am eigenen Produkt' },
    ablauf: {
      achten: [
        'Dreht sich Claude zweimal am selben Fehler: hingehen, nicht weiter probieren lassen.',
        'Vorschau verlangt Vercel-Anmeldung: Satz aus dem Cheat Sheet an Claude.',
        'Push, PR und Merge ohne Rückfrage; „Gesperrt in der Innolab-Vorlage“ → hingehen.',
        'Kein Opus oder Limit: /model, vorgeschlagenes Standardmodell.',
      ],
    },
    kern: [
      {
        text: 'Pairing nach dem Papier-Prototyp: „Use what you learned from the paper prototype testing to inform your clickable prototype design.“ Bei euch wird daraus Slice 1 selbst, nicht ein Wegwerf-Prototyp.',
        quelle: 'David J. Bland & Alexander Osterwalder, Testing Business Ideas, S. 185',
      },
    ],
    ueberleitung: 'Um 16:45: Abschluss – der Sprint läuft bis Tag 6.',
  },
};
