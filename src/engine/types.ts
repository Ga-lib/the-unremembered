export const VAR_NAMES = [
  'memoryDebt', 'identityDrift', 'observationPressure', 'contradictionIndex', 'nTrust',
  'childTrust', 'authorAwareness', 'fourthPresence', 'playerAwareness', 'timelineIntegrity',
] as const;
export type VarName = (typeof VAR_NAMES)[number];

/** `wall` is for words written on things: walls, envelopes, notes. */
export type Speaker = 'narrator' | 'wall' | 'galib' | 'phone' | 'voice' | 'n' | 'child' | 'duplicate' | 'fourth' | 'author';
/** `{memory}` in a line is replaced by the player's own words from the memory prompt. */
export interface Line {
  by: Speaker;
  text: string;
  /** For `phone` lines: what the top of the screen says. Defaults to an unknown number. */
  from?: string;
}

export type Condition =
  | { flag: string }
  | { clue: string }
  | { visited: string }
  | { atLeast: [VarName, number] }
  /** The object has already been looked at this many times (counted before the current look). */
  | { looks: [objectId: string, count: number] }
  /** At least this many turns have been taken in the current scene. */
  | { turns: number }
  | { not: Condition }
  | { all: Condition[] }
  | { any: Condition[] };

export type Effect =
  | { set: string }
  /** Applied once per playthrough for each `id`. */
  | { add: [VarName, number]; id: string }
  | { clue: string }
  | { question: string }
  | { resolve: string }
  | { knows: [Speaker, string] }
  | { ask: 'memory' }
  | { goto: string }
  | { endChapter: true };

export interface Response { id: string; when?: Condition; lines: Line[]; effects?: Effect[] }

export const INTENTS = [
  'look', 'take', 'use', 'open', 'close', 'turn', 'turnAway', 'wait', 'ask', 'answer',
  'refuse', 'compare', 'read', 'touch', 'wave', 'leave', 'listen', 'hide', 'destroy', 'show',
] as const;
export type Intent = (typeof INTENTS)[number];

export interface ObjectDef {
  id: string;
  name: string;
  aliases: string[];
  when?: Condition;
  /** When to list it as a choice. While it is there it can always be typed, or picked in the drawing. */
  suggest?: Condition;
  /** The first response whose condition holds is used, so order them most specific first. */
  look: Response[];
}

export interface ActionDef {
  id: string;
  /** Short button text, written as the player would say it. */
  label: string;
  intents: Intent[];
  /** Object or character id. Leave out for actions with no target, such as waiting. */
  target?: string;
  /** Extra words that point to this action, such as "who wrote". */
  phrases?: string[];
  when?: Condition;
  /** Whether, or when, to offer it as a choice. It can be typed either way. Defaults to true. */
  suggest?: boolean | Condition;
  responses: Response[];
}

/** Runs by itself after a turn, once, when its condition holds. */
export interface EventDef { id: string; when: Condition; response: Response }

export interface CharacterDef { id: string; name: string; aliases: string[]; when?: Condition }

export interface SceneDef {
  id: string;
  chapter: number;
  title: string;
  inWorldTime: string;
  intro: Line[];
  objects: ObjectDef[];
  characters: CharacterDef[];
  actions: ActionDef[];
  events: EventDef[];
}

export type JournalSection = 'memories' | 'evidence' | 'statements' | 'contradictions' | 'questions' | 'history';
export type EntryKind = 'observation' | 'claim' | 'theory' | 'conflict';

export interface ClueDef {
  id: string;
  section: JournalSection;
  title: string;
  text: string;
  source: string;
  kind: EntryKind;
  inWorldTime: string;
  related?: string[];
}
export interface QuestionDef { id: string; text: string }

export interface Story {
  startScene: string;
  /** In order. `clues` are the things there are to notice in that chapter. */
  chapters: { scene: string; clues: string[] }[];
  scenes: Record<string, SceneDef>;
  clues: Record<string, ClueDef>;
  questions: Record<string, QuestionDef>;
}

export interface HistoryEntry {
  seq: number;
  sceneId: string;
  /** What the player typed or tapped, or an event id for automatic events. */
  input: string;
  kind: 'typed' | 'object' | 'action' | 'event' | 'memory';
  /** Response id, or null when the text was not understood. */
  result: string | null;
  inWorldTime: string;
}

export interface GameState {
  schemaVersion: number;
  sceneId: string;
  chapter: number;
  chapterEnded: boolean;
  vars: Record<VarName, number>;
  flags: string[];
  /** Ids of one-time effects already applied. */
  applied: string[];
  discoveredClues: { id: string; seq: number }[];
  openQuestions: string[];
  resolvedQuestions: string[];
  visitedScenes: string[];
  characterKnowledge: Partial<Record<Speaker, string[]>>;
  /** Keyed by `sceneId/objectId`. */
  looks: Record<string, number>;
  firedEvents: string[];
  turnsInScene: number;
  seq: number;
  memorySeed: string | null;
  /** Set while the game waits for the player to answer the memory prompt. */
  asking: 'memory' | null;
  history: HistoryEntry[];
}

export type Suggestion = { kind: 'object'; id: string; label: string } | { kind: 'action'; id: string; label: string };

export type Parsed =
  | { kind: 'object'; objectId: string }
  | { kind: 'action'; actionId: string }
  | { kind: 'unclear'; reason: 'empty' | 'noTarget' | 'unknown'; suggestions: Suggestion[] };

export interface TurnResult { state: GameState; lines: Line[]; newClues: string[]; understood: boolean; suggestions: Suggestion[] }
