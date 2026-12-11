// Die Opportunity Solution Trees der Kaffeebar, einmal für alle Seiten. KAFFEEBAR_BAUM: Stand Tag 1 (tag-1, problem-rahmen),
// noch ohne Momente. KAFFEEBAR_BAUM_INTERVIEWS: nach den Interviews, mit den Momenten der Experience Map (baum.astro).
// Nach Torres: Chancen in den Worten der Kundschaft, mehrere Lösungen pro Chance, getestet wird eine Annahme.
// Der Test passt zum MVP-Beispiel auf Tag 1 (Schild „Per WhatsApp vorbestellen“).
import type { Knoten } from './bild/Baum.astro';
import { MOMENTNAMEN } from '../data/kaffeebar-skizzen';

export const KAFFEEBAR_BAUM: Knoten = { t: 'Mehr Pendler*innen steigen morgens mit Kaffee in den Zug', kinder: [
  { t: '„Wenn ich anstehe, reicht mir die Zeit nicht.“', kinder: [
    { t: 'Vorbestellen per App', kinder: [{ t: 'Bestellen 3 von 10 per WhatsApp vor?' }] },
    { t: 'Express-Theke' },
    { t: 'Kaffeewagen am Bahnsteig' },
  ] },
  { t: '„Geht sich ein Kaffee noch aus?“', kinder: [{ t: 'Wartezeit an der Tür' }] },
] };

// Der Baum der Kaffeebar nach den Interviews (Torres Kap. 6): oberste Ebene = die drei Momente der Experience Map (journey-map.astro), darunter die Chancen
// aus den Interview-Snapshots, nach der Regel der Studierenden (baum.astro, Folie inventar): Frage 1 und 3 sortieren aus, Frage 2 zählt –
// darum hängt „mitbestellen“ (1 von 5) mit drin. Belege (Zitat-IDs) stehen auf baum.astro.
// Darstellen mit <Baum momente …>. Die Momente heißen seit 20.11. wie die Spalten beim Zählen (MOMENTNAMEN), keine Ich-Sätze;
// genutzt nur an Tag 3 (experience-map, baum, ziel-chance).
export const KAFFEEBAR_BAUM_INTERVIEWS: Knoten = { t: 'Mehr Pendler*innen steigen morgens mit Kaffee in den Zug', kinder: [
  { t: MOMENTNAMEN.a, kinder: [
    { t: '„Geht sich ein Kaffee noch aus?“' },
    { t: '„Wenn ich anstehe, reicht mir die Zeit nicht.“' },
    { t: '„Schnell geht nur der Automat.“' },
  ] },
  { t: MOMENTNAMEN.c, kinder: [
    { t: '„Wann ist mein Kaffee fertig?“' },
    // Einmal gehört (I5-4, I5-6; „1 von 5“), treibt den Outcome: nach der Regel der Studierenden im Baum (Entscheidung 13, 20.11.).
    { t: '„Ich will für Kolleg*innen mitbestellen, ohne lange zu warten.“' },
  ] },
  { t: MOMENTNAMEN.d },
] };

// Der Baum der Kaffeebar ab Tag 4 (tag-4.astro #faden): unter der Ziel-Chance die drei Ideen aus der Ideation als Lösungen,
// der Spitzenreiter aus der Value Map markiert, darunter die riskanteste Annahme mit ihrem Test E1 (experiment.astro).
// Nach Torres hängen unter jeder Lösung die Annahmen-Tests, die zeigen, ob sie trägt (S. 25–27, wie auf tag-1.astro #faden).
export const KAFFEEBAR_BAUM_TAG_4: Knoten = { t: KAFFEEBAR_BAUM.t, kinder: [
  { t: '„Geht sich ein Kaffee noch aus?“', kinder: [
    { t: 'Wartezeit-Anzeige an der Tür' },
    { t: 'Spitzenreiter: Im Gehen bestellen', kinder: [{ t: 'A5 → E1: Aufsteller an der Hallentür, ab 10 von 30' }] },
    { t: 'Kaffeewagen am Bahnsteig' },
  ] },
] };

// Karte E1 der Kaffeebar und ihre Lernkarte, einmal für alle Seiten: experiment#karte-e1 und #lernkarte zeigen sie als Methode,
// tag-5#debrief (Theorie zum Einstieg, seit 11.12.2026) und #debrief-danach lesen dieselbe Karte. Zeilen nach Blands Test Card
// und Learning Card (S. 46, 55); Darstellung mit <Karte> (bild/Karte.astro).
export const KAFFEEBAR_KARTE_E1 = `E1 · A5 (wünschenswert)
Wir glauben, dass Pendler*innen, die beim Betreten der Halle die Schlange sehen, am Aufsteller bestellen, statt zum Automaten zu gehen.
Um das zu prüfen, stellen wir an drei Morgen (7:15–7:45) einen Aufsteller mit QR-Code an die Hallentür. Die Seite verspricht „Im Gehen bestellen – bald“ und bittet, den eigenen Zug einzutragen – wer Bescheid will, auch eine E-Mail-Adresse. Bestellen geht noch nicht; das steht auf der Seite.
Wir messen, wer bei Schlange zum Automaten geht (Strichliste) und wer am Aufsteller einen Zug einträgt.
Wir haben recht, wenn von den ersten 30, die bei Schlange zum Automaten gehen oder einen Zug eintragen, mindestens 10 eintragen.
Wir entscheiden vorher: ab 10 → Concierge · 5–9 → wiederholen, eine Sache ändern · unter 5 → Wartezeit-Anzeige
Danach erfahren die Testpersonen: wann es losgeht, per E-Mail · Wir sammeln: den eingetragenen Zug, freiwillig eine E-Mail-Adresse
Falls E1 scheitert: Wartezeit-Anzeige (A6) · Kaffeewagen („Am Bahnsteig gibt es keine Schlange“)`;

export const KAFFEEBAR_LERNKARTE_E1 = `Lernkarte E1 · A5
Wir glaubten, dass Pendler*innen, die beim Betreten der Halle die Schlange sehen, am Aufsteller bestellen, statt zum Automaten zu gehen.
Wir haben beobachtet: 8 von 30 trugen einen Zug ein, 22 gingen zum Automaten (Schwelle: 10 von 30).
Verlässlichkeit: mittel – echte Situation, aber ein kleiner Einsatz.
Daraus lernen wir: Es gibt sie, aber weniger als gedacht; offen ist, ob es am Aufsteller an der Tür liegt oder an der Idee.
Beleg: unklar → darum: weiter testen – derselbe Test, eine Sache geändert: Aufsteller an der Schlange statt an der Tür; Schwelle bleibt 10 von 30. Spitzenreiter bleibt.
Weicht ab von „Wir entscheiden vorher“? Nein – 8 liegt im Band 5–9: wiederholen, eine Sache ändern.`;
