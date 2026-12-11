// Alle Begleiter-Notizen: Seitenpfad → h2-id der Folie → Notiz. Ein Test prüft, dass jeder Eintrag auf eine Folie zeigt.
import type { Notiz } from './typen';
import { NOTIZEN_TAG_1 } from './tag-1';
import { NOTIZEN_PROBLEM_RAHMEN } from './problem-rahmen';
import { NOTIZEN_ANNAHMEN } from './annahmen';
import { NOTIZEN_INTERVIEW } from './interview';
import { NOTIZEN_ABSCHLUSS } from './abschluss';
import { NOTIZEN_TAG_2, NOTIZEN_TAG_2_ABSCHLUSS } from './tag-2';
import { NOTIZEN_SYNTHESE } from './synthese';
import { NOTIZEN_JOURNEY_MAP } from './journey-map';
import { NOTIZEN_TAG_3_EXPERIENCE_MAP } from './tag-3-experience-map';
import { NOTIZEN_BAUM } from './baum';
import { NOTIZEN_ZIEL_CHANCE } from './ziel-chance';
import { NOTIZEN_HMW } from './hmw';
import { NOTIZEN_IDEATION } from './ideation';
import { NOTIZEN_KUNDENPROFIL } from './kundenprofil';
import { NOTIZEN_TAG_4 } from './tag-4';
import { NOTIZEN_VALUE_MAP } from './value-map';
import { NOTIZEN_CONCEPT_STORY } from './concept-story';
import { NOTIZEN_GESCHAEFTSMODELL } from './geschaeftsmodell';
import { NOTIZEN_EXPERIMENT } from './experiment';
import { NOTIZEN_STORY_MAP } from './story-map';
import { NOTIZEN_USAGE_STORY } from './usage-story';
import { NOTIZEN_PROTOTYP_SPIKE } from './prototyp-spike';
import { NOTIZEN_SCRUM } from './scrum';
import { NOTIZEN_PITCH } from './pitch';
import { NOTIZEN_TAG_5 } from './tag-5';
import { NOTIZEN_AKZEPTANZKRITERIEN } from './akzeptanzkriterien';

export type { Notiz } from './typen';

export const NOTIZEN: Record<string, Record<string, Notiz>> = {
  '/innolab/tag-1': NOTIZEN_TAG_1,
  '/innolab/methoden/problem-rahmen': NOTIZEN_PROBLEM_RAHMEN,
  '/innolab/methoden/annahmen': NOTIZEN_ANNAHMEN,
  '/innolab/methoden/interview': NOTIZEN_INTERVIEW,
  '/innolab/tag-1/abschluss': NOTIZEN_ABSCHLUSS,
  // Außerhalb von Tag 1: Der Begleiter folgt diesen Seiten Folie für Folie, in dieser Reihenfolge (lib/begleiter notizSeiten).
  '/innolab/tag-2': NOTIZEN_TAG_2,
  '/innolab/methoden/synthese': NOTIZEN_SYNTHESE,
  '/innolab/methoden/journey-map': NOTIZEN_JOURNEY_MAP,
  '/innolab/tag-3/experience-map': NOTIZEN_TAG_3_EXPERIENCE_MAP,
  '/innolab/methoden/baum': NOTIZEN_BAUM,
  '/innolab/methoden/ziel-chance': NOTIZEN_ZIEL_CHANCE,
  '/innolab/methoden/kundenprofil': NOTIZEN_KUNDENPROFIL,
  '/innolab/methoden/hmw': NOTIZEN_HMW,
  '/innolab/tag-2/abschluss': NOTIZEN_TAG_2_ABSCHLUSS,
  '/innolab/methoden/ideation': NOTIZEN_IDEATION,
  // Tag 4 beginnt auf der Tagesseite (9:00 #arbeitsfluss); deren Folien von 9:35 (Was bauen wir?), 14:05 (Slice 1 im Baum, nach der Story Map) und 17:15 findet der Begleiter über die Beamer-Position.
  '/innolab/tag-4': NOTIZEN_TAG_4,
  '/innolab/methoden/value-map': NOTIZEN_VALUE_MAP,
  '/innolab/methoden/concept-story': NOTIZEN_CONCEPT_STORY,
  '/innolab/methoden/geschaeftsmodell': NOTIZEN_GESCHAEFTSMODELL,
  '/innolab/methoden/experiment': NOTIZEN_EXPERIMENT,
  '/innolab/methoden/story-map': NOTIZEN_STORY_MAP,
  // Tag 4 nach der Story Map (14:05–17:15); scrum enthält auch die Tag-5-Folien team bis uebertrag.
  '/innolab/methoden/usage-story': NOTIZEN_USAGE_STORY,
  '/innolab/methoden/prototyp-spike': NOTIZEN_PROTOTYP_SPIKE,
  '/innolab/methoden/scrum': NOTIZEN_SCRUM,
  '/innolab/methoden/pitch': NOTIZEN_PITCH,
  '/innolab/tag-5': NOTIZEN_TAG_5,
  // Tag 5, 11:00–11:20: nur die Übungsfolie.
  '/innolab/methoden/akzeptanzkriterien': NOTIZEN_AKZEPTANZKRITERIEN,
};
