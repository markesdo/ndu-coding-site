import type { Notiz } from './typen';

// Begleiter-Notizen zu /innolab/tag-5 (12.12.). Seit dem Umbau am 11./12.12.2026: kein Debrief, keine Teamaufstellung, kein
// Planning zu dritt. 09:15 Einrichten (die Theorie zur Karte E1, id debrief, seit 11.12. spät nur im Handout) (claude-pro-jetzt, was-macht-was, repo,
// repo-oeffnen, repo-einladen, claude-starten, vercel, linear-einrichten), 10:10 Definition of Done (5 min, seit 11.12. abends ohne Messung im Produkt), 11:20 Puffer (technik, datenbank; seit 11.12. nachts 55 min), 13:15 Design (design-system,
// seit 11.12. spät eine Folie; Sprint-Ziel im Backlog), 13:50 Bauen (bauen-skizzen), 14:40 und 15:45 Bauen. Kurz gehalten: live, Fallen, Überleitung.
export const NOTIZEN_TAG_5: Record<string, Notiz> = {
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
      'Feste Namen: grundriss-einrichtung, leihdir, outfit-schrank.',
      'Drei Klicks zeigen: Use this template, Create a new repository, Formular.',
      'Zeit: 15 min für Repo, Mac, Einladung und Claude.',
    ],
    uebung: { dauer: '15 min (#repo bis #claude-starten)', form: 'jede*r allein am eigenen Laptop' },
    ablauf: {
      achten: [
        'Falle: alte Vorlage ndu-projekt gewählt – im Formular muss ndu-innolab-projekt stehen.',
        'Falle: Owner ist nicht das eigene Konto.',
        'Falle: eigener Name statt des festen – im Start-Check prüfen, im Repo unter Settings → Repository name umbenennen.',
      ],
    },
    ueberleitung: 'Das Repo steht auf GitHub – jetzt holt ihr es auf den Mac.',
  },

  'repo-oeffnen': {
    live: [
      'Die Zeile mit der eigenen Produktnummer kopieren – der Repo-Name steht schon drin.',
      'Falle: Zeile eines anderen Produkts – dann holt das Skript das falsche Repo.',
      'Prüfen: links über der Dateiliste das neue Repo.',
    ],
    ablauf: {
      achten: [
        'Falle: falsches Fenster – VS Code zeigt leihbar oder „2026-…“. File → Open Folder… → Ordner code → neues Repo.',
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
        'Falle: Prompt einer anderen Produktnummer kopiert – der Brief steckt im Prompt, nichts aus der Mappe einfügen.',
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
      '„Was steht an eurem Höhepunkt wörtlich am Bildschirm?“',
    ],
    ablauf: {
      achten: [
        'Backlog gleich: Claude schlägt die Reihenfolge vor – lasst sie den Halbsatz je Issue laut lesen und entscheiden.',
        'Die Frage zum Höhepunkt vor dem Backlog an jede Person einzeln.',
        'Kommt eine Funktion statt eines Bildschirms: Station 5 der Usage Story gemeinsam lesen.',
        'Sprint-Ziel endet am Höhepunkt – daran misst das Review an Tag 6.',
      ],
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
      'Claude startet die App – kein zweites Terminal.',
      'Zuerst der Deploy-Prompt; anmelden nur, wenn Claude fragt.',
      'Optional aufs Handy: Chrome, Rechtsklick → QR-Code, Kamera.',
      'Dashboard-Import nur, wenn der Prompt hängt.',
    ],
    uebung: { dauer: '5 min', form: 'jede*r allein' },
    ablauf: {
      achten: [
        'Falle: Claude will Leihbar deployen – Plan lesen, erst dann „Okay“.',
        'Falle: Vercel-MCP ohne Häkchen „Access to all current and future projects“ – Claude sieht das neue Projekt nicht.',
        'Die Klicks fürs Vercel-Plugin stehen im Handout unter Schritt 9, eingeklappt – nicht im Beamer.',
        'Vercel-CLI nicht angemeldet: + neues Terminal, npx vercel login, zurück ins erste.',
        'Previews ohne Anmeldung: Der Prompt lässt Claude die Deployment Protection für Previews ausschalten, nur in diesem Projekt; sonst Dashboard → Settings → Deployment Protection.',
      ],
    },
    ueberleitung: 'Lokal und im Netz – jetzt Linear und der Start-Check.',
  },

  datenbank: {
    live: [
      'Supabase steckt schon im Repo: /mcp → Authenticate, Organisation wählen.',
      'Prompt ‚Supabase einrichten‘: Claude listet, wartet auf Okay, legt an.',
      'Zwei aktive Projekte: Claude fragt, altes pausieren, nicht löschen.',
      'Speichert Slice 1 nichts: Folie überspringen.',
      'Nicht fertig: nach dem Mittag, vor dem ersten speichernden Issue.',
      'Beamer: zwei Bilder – Authenticate, dann „Connected to supabase“.',
    ],
    uebung: { dauer: '10 min', form: 'jede*r allein' },
    ablauf: {
      achten: [
        'Erlaubnisfragen: Yes, nie ‚don’t ask again‘ bei Supabase – vor allem bei execute_sql und apply_migration.',
        'Bis zum Umstellen gilt die Verbindung fürs ganze Konto: Leihbar ist erreichbar. Danach nur dieses Projekt.',
        'Ab dem nächsten Start erreicht der MCP nur noch dieses Projekt. Fragt /mcp nach Authenticate: einmal neu anmelden.',
        'Jede Tabelle mit RLS in derselben Migration, danach get_advisors.',
        'Kein Werkzeug löscht Projekte – execute_sql und apply_migration können Tabellen löschen.',
        'Klappt es nicht: Aufklapper „von Hand“ (7a–d).',
      ],
    },
    ueberleitung: 'Nach dem Mittag: Design, ab dann mit Opus.',
  },

  'design-system': {
    live: [
      '„Ab jetzt /model opus – bei jedem Neustart wieder.“',
      'Design aus UI/UX in Figma: Weg A, per MCP. Sonst Weg B.',
      'Was gebaut wird, steht in den Issues – mehr als der Prototyp.',
      'Prompt „Design übernehmen“ eures Wegs: Link hinein, Tabelle lesen, Okay.',
      'Bilder zeigen Weg B mit dem System Leihbar.',
    ],
    uebung: { dauer: '35 min', form: 'jede*r allein – Figma-MCP oder Claude Design' },
    ablauf: {
      achten: [
        'Prototyp-Dateien von Tag 4 sind nicht das Design: Link zur UI/UX-Datei.',
        'Figma-MCP lehnt ab: Konto prüfen lassen – Education = 200 Abrufe am Tag. Geht es gar nicht: Farben und Schrift als Text statt des Links in „Design übernehmen aus Claude Design“.',
        'Link aus Claude Design nicht lesbar: HTML-Export oder CSS-Variablen aus Claude Design.',
        'Kontingent: ein Entwurf in einer Richtung, Änderungen per Kommentar.',
        'Weg gewechselt oder Prompt zweimal: Claude ändert das Issue, legt kein zweites an.',
      ],
    },
    ueberleitung: 'Das Issue steht ganz oben – jetzt einmal durch den Takt.',
  },

  'bauen-skizzen': {
    live: [
      'Zuerst „Design-Tokens übernehmen“, gleich mergen.',
      '/ndu-issue INN-n → Plan → „Okay“ → Vorschau im Browser → /ndu-merge → /clear.',
      'Handy-Ansicht: Chrome ⌥⌘I, dann ⇧⌘M, iPhone wählen (375 px).',
      'Fragen: Habt ihr jedes Kriterium in der Vorschau gesehen?',
      'Um 15:35: /usage – über 70 % nur noch das laufende Issue.',
    ],
    uebung: { dauer: '40 + 55 + 60 min (drei Bau-Blöcke)', form: 'jede*r am eigenen Produkt' },
    ablauf: {
      achten: [
        'Dreht sich Claude zweimal am selben Fehler: hingehen, nicht weiter probieren lassen.',
        'Vorschau verlangt Vercel-Anmeldung: Satz aus dem Cheat Sheet an Claude.',
        'Issue noch mit „folgt“: Claude zeigt Kriterien über dem Plan – erst lesen, dann Okay.',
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
