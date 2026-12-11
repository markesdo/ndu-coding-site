// Innolab Tag 5, #claude-starten: je Produkt ein fertiger Prompt „Produkt einrichten“ mit dem Produkt-Brief darin
// (aus Werkstatt und Miro zusammengeführt, Stand 12.12.2026), damit niemand etwas aus der Mappe einfügen muss.
// Die Briefe liegen als Markdown in src/data/innolab-produkte/; Repo-Name und Produktname kommen aus INNOLAB_REPOS.
import brief1 from '../data/innolab-produkte/produkt-1.md?raw';
import brief2 from '../data/innolab-produkte/produkt-2.md?raw';
import brief3 from '../data/innolab-produkte/produkt-3.md?raw';
import { INNOLAB_REPOS } from './kurs-befehle';

const BRIEFE: Record<number, string> = { 1: brief1, 2: brief2, 3: brief3 };

export const INNOLAB_PRODUKTE = INNOLAB_REPOS.map((r) => ({ ...r, brief: BRIEFE[r.produkt].trim() }));

export function produktEinrichten(n: number): string {
  const p = INNOLAB_PRODUKTE.find((x) => x.produkt === n);
  if (!p) throw new Error(`produktEinrichten: kein Produkt ${n} in INNOLAB_REPOS.`);
  return `Richte dieses neue Repo für mein Produkt ein. Unten steht mein Produkt-Brief.

1. Schreib docs/PRODUKT.md mit genau diesem Text – nichts weglassen, nichts dazuerfinden.
2. Ersetz den Platzhalter „Mein Projekt“ überall durch „${p.produktName}“.

Zeig mir zuerst, was du schreibst und wo du ersetzt, und warte auf mein Okay. Kein Brainstorm und keine Issues: Der Backlog entsteht heute in Linear. Wenn du fertig bist, sag mir, dass ich jetzt /ndu-commit eingebe.

---

${p.brief}`;
}
