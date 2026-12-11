import type { Notiz } from './typen';

// Begleiter-Notizen zu /innolab/tag-5 (12.12.). Seit dem Umbau am 11./12.12.2026: kein Debrief, keine Teamaufstellung, kein
// Planning zu dritt. 09:15 Gespräch „Wie würdet ihr testen?“ (id debrief), 09:25 Einrichten (claude-pro-jetzt, repo,
// vercel, linear-einrichten), 10:10 Definition of Done, 11:50 Puffer (technik, datenbank), 13:15 Design (design-system,
// design-screen), 14:25 Sprint-Ziel, 14:40 Bauen (bauen-skizzen). Kurz gehalten: live, Fallen, Überleitung.
export const NOTIZEN_TAG_5: Record<string, Notiz> = {
  debrief: {
    live: [
      'E1 und E2 laufen nicht: ein Gespräch je Person, höchstens 5 min.',
      'Fragen: Worauf wettet ihr? Wie würdet ihr es herausfinden?',
      'Fragen: Was würde euch umstimmen – welche Schwelle, vorher?',
      'Fragen: Misst euer Mess-Ereignis dieselbe Annahme oder eine andere?',
    ],
    uebung: { dauer: '10 min', form: 'je Person ein Gespräch mit Markus, die anderen hören zu' },
    kern: [
      {
        text: 'Gegenmittel gegen das Nachjustieren: „a decision matrix that links possible outcomes to predetermined actions before any data comes in“ – auf der Karte die Zeile „Wir entscheiden vorher“.',
        quelle: 'Stefan H. Thomke, The Scientific Mindset, S. 86',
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
      'Timer 10 min starten, sobald alle die Folie sehen.',
      'Wer Pro oder Max hat: gleich zu Schritt 3.',
      'Falle: Erstattung statt Kündigung – beendet Pro sofort.',
      'Bezahlseite: nie den ganzen Bildschirm teilen lassen.',
    ],
    uebung: { dauer: '10 min', form: 'alle zugleich, jede*r am eigenen Laptop' },
    ablauf: {
      achten: [
        'Falsches Konto: auf claude.ai mit demselben Konto wie im Oktober anmelden.',
      ],
    },
    ueberleitung: 'Pro läuft – jetzt ein Repo für euer Produkt.',
  },

  repo: {
    live: [
      'Neues Repo aus ndu-innolab-projekt – nicht Leihbar, nicht „2026-…“.',
      'Setup-Skript immer mit Repo-Namen, sonst kommt Leihbar.',
      'Collaborator markesdo einladen.',
      'Kein /model am Morgen: Die Vorlage startet mit Sonnet.',
    ],
    uebung: { dauer: '20 min', form: 'jede*r allein am eigenen Laptop' },
    ablauf: {
      achten: [
        'Falle: Werkstatt-Repo „2026-…“ geöffnet – dort nicht bauen.',
        'Falle: alte Vorlage ndu-projekt gewählt – die Bilder zeigen sie noch; im Formular muss ndu-innolab-projekt stehen.',
        'Claude Code fehlt noch: Setup-Skript sofort starten, 15–25 min.',
        'Produkt-Brief aus der Mappe kopieren; der Connector ist kein Muss.',
      ],
    },
    ueberleitung: 'Das Repo steht – jetzt die App lokal und auf Vercel.',
  },

  'linear-einrichten': {
    live: [
      'Team Innolab (INN) und die Projekte stehen schon – niemand legt etwas an.',
      'Link klicken: Seht ihr „Innolab“? Dann /mcp, Authenticate.',
      'Start-Check einfügen, Tabelle lesen, „Okay“.',
      'Um 10:10: localhost, ….vercel.app am Handy, „Alles grün“ – eine Zeile laut.',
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
      'Vier Zeilen, für jedes Issue gleich; Zeile 4 misst.',
      'Zeile 2: Claude prüft den Pull Request, du siehst ihn danach an.',
      'Mess-Ereignis als Sticky: Name, Felder, wann ausgelöst.',
      'Falle: Name oder E-Mail im Ereignis – nie.',
    ],
    uebung: { dauer: '10 min', form: 'jede*r allein auf Miro' },
    miro: { frame: 'T5 · 0 · Teamaufstellung & DoD', schritte: ['Je Person ein Sticky: Ereignis, Felder, Auslöser.'] },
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
      'vercel.com: Add New → Project → neues Repo → Import → Deploy.',
      '….vercel.app aus Domains am Handy öffnen.',
      'Repo fehlt in der Liste: Deploy-Prompt aus /neues-projekt#deploy-frueh.',
    ],
    uebung: { dauer: '5 min', form: 'jede*r allein' },
    ablauf: {
      achten: [
        'Falle: Leihbar statt neues Repo importiert – Projektname bei Vercel prüfen.',
        'Production-Adresse ist öffentlich; nur Vorschauen können eine Vercel-Anmeldung verlangen → Deployment Protection aus.',
      ],
    },
    ueberleitung: 'Lokal und im Netz – jetzt Linear und der Start-Check.',
  },

  datenbank: {
    live: [
      'Neues Supabase-Projekt, Name wie das Repo, Frankfurt.',
      'Neue MCP-Verbindung, Claude neu starten, Prüffrage.',
      'Zwei aktive Projekte: altes pausieren, nicht löschen.',
      'Nicht fertig: nach dem Mittag, vor dem ersten speichernden Issue.',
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
      'Look in Figma: Weg A. Sonst Weg B, Branding.',
      'Den Look entscheidet jede*r selbst.',
      'Falle: Figma bestimmt den Ablauf – nur den Look.',
    ],
    uebung: { dauer: '30 min', form: 'jede*r allein in Claude Design' },
    ablauf: {
      achten: [
        'Desktop-Frames aus Figma: Claude soll den Look aufs Handy übertragen.',
        'Kontingent: ein System, ein Entwurf, Änderungen per Kommentar.',
      ],
    },
    ueberleitung: 'Das System steht – jetzt der Weg bis zum Höhepunkt.',
  },

  'design-screen': {
    live: [
      'Neues Design mit dem eigenen System, Bilder von Miro dazu.',
      'Annahmen am Ende lesen – dort fehlt etwas im Issue.',
      'Privaten Link kopieren, Issue „Design-Tokens übernehmen“ anlegen.',
    ],
    uebung: { dauer: '35 min', form: 'jede*r allein in Claude Design' },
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
      '/ndu-issue INN-n → Plan → „Okay“ → Handy → /ndu-merge → /clear.',
      'Fragen: Habt ihr jedes Kriterium am Handy gesehen?',
      'Um 15:35: /usage – über 70 % nur noch das laufende Issue.',
    ],
    uebung: { dauer: '55 + 60 min (zwei Bau-Blöcke)', form: 'jede*r am eigenen Produkt' },
    ablauf: {
      achten: [
        'Dreht sich Claude zweimal am selben Fehler: hingehen, nicht weiter probieren lassen.',
        'Vorschau verlangt Vercel-Anmeldung: Deployment Protection aus.',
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
