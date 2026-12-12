// Texte zum Kopieren, die auf mehreren Seiten gleich lauten müssen (neues-projekt und Innolab Tag 5).

// Setup-Skript für ein neues Repo auf dem Mac: am Ende „_“ und der Name des Repos (ohne Namen holt das Skript Leihbar).
export const SETUP_MAC_ZEILE = 'bash -c "$(curl -fsSL https://raw.githubusercontent.com/markesdo/ndu-coding-2026/main/setup-mac.sh)" _ NAME-EURES-REPOS';

// Innolab Tag 5: feste Repo-Namen je Produkt (tag-5#repo zeigt sie als Kopier-Chips, #repo-oeffnen die fertige Setup-Zeile);
// produktName ersetzt „Mein Projekt“ im Prompt „Produkt einrichten“ (innolab-produkte.ts).
export const INNOLAB_REPOS = [
  { produkt: 1, name: 'grundriss-einrichtung', produktName: 'Grundriss & Einrichtungsberatung' },
  { produkt: 2, name: 'leihdir', produktName: 'LeihDir' },
  { produkt: 3, name: 'outfit-schrank', produktName: 'Outfit aus dem eigenen Schrank' },
] as const;

// SETUP_MAC_ZEILE mit eingesetztem Repo-Namen (SETUP_MAC_ZEILE selbst bleibt mit Platzhalter, für neues-projekt).
export const setupMacZeile = (name: string) => SETUP_MAC_ZEILE.replace('NAME-EURES-REPOS', name);

// Die leere App eines neuen Repos über das Vercel-Plugin ins Netz: neues Projekt, nicht Leihbar; erst Plan, dann Okay.
export const DEPLOY_DURCH_CLAUDE = 'Deploye dieses Projekt auf Vercel – Projekt anlegen und deployen mit der Vercel-CLI (npx vercel), lesen und prüfen mit dem Vercel-MCP. Vorher: alles committen und auf main pushen. Das ist ein neues Projekt, nicht Leihbar: Leg ein neues Vercel-Projekt mit dem Namen dieses Repos an, Framework Next.js, verbunden mit genau diesem GitHub-Repo, damit jeder Push auf main automatisch deployt. Ein bestehendes Projekt wie leihbar fasst du nicht an. Environment Variables gibt es noch keine. Deploy nach Production, nicht als Preview. Bevor du etwas anlegst: sag mir in zwei Sätzen, was du vorhast, und warte auf mein Okay. Am Ende: die öffentliche Adresse unter Domains (…vercel.app), nicht die Deployment-Adresse – und trag sie oben in README.md ein.';

// Weg A (Innolab Tag 5, Figma-MCP plugin:figma:figma): Claude prüft, mit welchem Figma-Konto es verbunden ist – im Handout
// von tag-5#design-system und im Cheat Sheet unter „Wenn etwas hakt“.
export const FIGMA_CHECK = 'Prüf über den Figma-MCP, mit welchem Konto, Plan und Seat du verbunden bist. Ändere nichts.';

// Innolab Tag 5 (#datenbank): Claude prüft über den kontoweiten Supabase-MCP, welches Projekt zu diesem Repo gehört – im
// Handout von tag-5#datenbank und im Cheat Sheet unter „Wenn etwas hakt“.
export const SUPABASE_PRUEFFRAGE = 'Welches Supabase-Projekt gehört zu diesem Repo, und welche Tabellen hat es? Nutze den Supabase-MCP und vergleich die Adresse mit .env.local – ohne Werte zu nennen.';
