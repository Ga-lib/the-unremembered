import type { ActionDef, Condition, GameState, Intent, Parsed, SceneDef, Suggestion } from './types';

type Holds = (condition: Condition | undefined) => boolean;

const VERBS: Record<Intent, string[]> = {
  look: ['look', 'look at', 'inspect', 'examine', 'observe', 'check', 'see', 'view', 'watch', 'study', 'investigate', 'search', 'stare', 'stare at', 'find'],
  take: ['take', 'pick up', 'grab', 'collect', 'get', 'pick', 'lift', 'hold'],
  use: ['use', 'try', 'activate', 'operate'],
  open: ['open', 'unlock', 'pull', 'push'],
  close: ['close', 'shut', 'lock'],
  turn: ['turn', 'turn around', 'turn to', 'face', 'spin around'],
  turnAway: ['turn away', 'look away', 'face away', 'turn my back', 'avert my eyes', 'step away', 'step back'],
  wait: ['wait', 'stay', 'pause', 'do nothing', 'stand still', 'remain', 'freeze', 'dont move'],
  ask: ['ask', 'question', 'talk', 'talk to', 'speak', 'speak to', 'say to'],
  answer: ['answer', 'reply', 'respond', 'tell', 'say'],
  refuse: ['refuse', 'decline', 'reject', 'deny', 'ignore', 'dont answer', 'say no', 'say nothing', 'stay silent', 'keep quiet'],
  compare: ['compare', 'match', 'check against'],
  read: ['read'],
  touch: ['touch', 'feel', 'tap', 'press', 'reach', 'reach for', 'knock on'],
  wave: ['wave', 'wave at', 'wave to', 'greet'],
  leave: ['leave', 'go', 'go out', 'exit', 'walk out', 'go through', 'step through', 'follow'],
  listen: ['listen', 'listen to', 'hear'],
  hide: ['hide', 'conceal', 'put away', 'cover'],
  destroy: ['destroy', 'break', 'smash', 'tear', 'tear up', 'rip', 'rip up', 'burn'],
  show: ['show', 'give', 'hand'],
};

const VERB_PHRASES = (Object.entries(VERBS) as [Intent, string[]][])
  .flatMap(([intent, phrases]) => phrases.map((phrase) => ({ intent, words: phrase.split(' ') })));

const NEGATIONS = new Set(['dont', 'never', 'not', 'without', 'wont', 'cant']);
const STAY_PUT = /\b(turn|turning|move|moving|look|looking|leave|leaving|go|going)\b/;
const STAY_SILENT = /\b(answer|answering|reply|replying|respond|responding|speak|speaking|talk|talking|say|saying|tell)\b/;

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘‛′]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Edit distance that counts swapped neighbours as one typo. */
function typos(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Short words must match exactly: "bed" and "bad" are one letter apart. */
function sameWord(typed: string, known: string, fuzzy: boolean): boolean {
  if (typed === known) return true;
  if (!fuzzy || known.length < 5 || typed.length < 4) return false;
  return typos(typed, known) <= (known.length >= 8 ? 2 : 1);
}

function findPhrase(words: string[], phrase: string[], fuzzy = false): number {
  if (phrase.length === 0) return -1;
  for (let at = 0; at + phrase.length <= words.length; at++) {
    if (phrase.every((word, i) => sameWord(words[at + i], word, fuzzy))) return at;
  }
  return -1;
}

interface Target { id: string; isObject: boolean; at: number; length: number; chars: number }

function findTargets(words: string[], scene: SceneDef, holds: Holds): Target[] {
  const named = [
    ...scene.objects.map((o) => ({ ...o, isObject: true })),
    ...scene.characters.map((c) => ({ ...c, isObject: false })),
  ].filter((item) => holds(item.when));

  const collect = (fuzzy: boolean): Target[] =>
    named.flatMap((item) =>
      [item.name, ...item.aliases].flatMap((name) => {
        const phrase = normalize(name).split(' ');
        const at = findPhrase(words, phrase, fuzzy);
        return at < 0 ? [] : [{ id: item.id, isObject: item.isObject, at, length: phrase.length, chars: phrase.join('').length }];
      }),
    );

  const exact = collect(false);
  const found = (exact.length > 0 ? exact : collect(true)).sort((a, b) => b.length - a.length || b.chars - a.chars);

  // "wardrobe door" is the wardrobe, so a longer name claims its words.
  const kept: Target[] = [];
  for (const target of found) {
    const overlaps = kept.some((k) => target.at < k.at + k.length && k.at < target.at + target.length);
    if (!overlaps && !kept.some((k) => k.id === target.id)) kept.push(target);
  }
  // In "the phone in the mirror", the player is looking at the mirror.
  const isContainer = (t: Target) => words[t.at - 1] === 'in' || (words[t.at - 1] === 'the' && words[t.at - 2] === 'in');
  return kept.sort((a, b) => Number(isContainer(b)) - Number(isContainer(a)) || a.at - b.at);
}

function findIntent(words: string[]): Intent | null {
  let best: { intent: Intent; length: number; at: number } | null = null;
  for (const { intent, words: phrase } of VERB_PHRASES) {
    const at = findPhrase(words, phrase);
    if (at < 0) continue;
    if (!best || phrase.length > best.length || (phrase.length === best.length && at < best.at)) best = { intent, length: phrase.length, at };
  }
  return best?.intent ?? null;
}

/** Some actions can be typed but are not put in front of the player, or not yet. */
export const isOffered = (action: ActionDef, holds: Holds) => (typeof action.suggest === 'object' ? holds(action.suggest) : action.suggest !== false);

export function suggest(scene: SceneDef, state: GameState, holds: Holds): Suggestion[] {
  const looks = (id: string) => state.looks[`${scene.id}/${id}`] ?? 0;
  const objects = scene.objects
    .filter((o) => holds(o.when) && holds(o.suggest))
    .sort((a, b) => looks(a.id) - looks(b.id))
    .map((o): Suggestion => ({ kind: 'object', id: o.id, label: o.name }));
  const actions = scene.actions
    .filter((a) => holds(a.when) && isOffered(a, holds))
    .map((a): Suggestion => ({ kind: 'action', id: a.id, label: a.label }));
  return [...objects.slice(0, 2), ...actions.slice(0, 2), ...objects.slice(2)].slice(0, 4);
}

export function parse(text: string, scene: SceneDef, state: GameState, holds: Holds): Parsed {
  const unclear = (reason: 'empty' | 'noTarget' | 'unknown'): Parsed => ({ kind: 'unclear', reason, suggestions: suggest(scene, state, holds) });
  const input = normalize(text).replace(/\bdo not\b/g, 'dont');
  if (!input) return unclear('empty');

  const words = input.split(' ');
  const actions = scene.actions.filter((a) => holds(a.when));
  const does = (action: ActionDef): Parsed => ({ kind: 'action', actionId: action.id });

  const labelled = actions.find((a) => normalize(a.label) === input);
  if (labelled) return does(labelled);

  // Longest authored phrase first, unless the player names something else as well.
  const targets = findTargets(words, scene, holds);
  const phrased = actions
    .flatMap((action) => [action.label, ...(action.phrases ?? [])].map((phrase) => {
      const parts = normalize(phrase).split(' ');
      return { action, at: findPhrase(words, parts), length: parts.length };
    }))
    .filter(({ action, at, length }) =>
      at >= 0 && targets.every((t) => t.id === action.target || (t.at < at + length && at < t.at + t.length)))
    .sort((a, b) => b.length - a.length);

  const refusing = words[0] === 'refuse' || input.includes('refuse to');
  if (refusing || words.some((word) => NEGATIONS.has(word))) {
    // The negation itself may be part of the authored phrase, as in "without moving".
    const meant = phrased.find(({ at, length }) => words.slice(at, at + length).some((word) => NEGATIONS.has(word)));
    if (meant) return does(meant.action);
    const intent: Intent | null = STAY_SILENT.test(input) ? 'refuse' : STAY_PUT.test(input) ? 'wait' : null;
    const held = actions.find((a) => intent && a.intents.includes(intent) && (!a.target || targets.some((t) => t.id === a.target)));
    return held ? does(held) : unclear('unknown');
  }

  if (phrased.length > 0) return does(phrased[0].action);

  const intent = findIntent(words);
  if (intent) {
    for (const target of targets) {
      const action = actions.find((a) => a.target === target.id && a.intents.includes(intent));
      if (action) return does(action);
    }
    const untargeted = actions.find((a) => !a.target && a.intents.includes(intent));
    // "Turn to the window" means look at it, but "wait by the window" still means wait.
    if (untargeted && (targets.length === 0 || intent === 'wait' || intent === 'listen')) return does(untargeted);
  }

  const object = targets.find((t) => t.isObject);
  if (object) return { kind: 'object', objectId: object.id };
  return unclear(intent ? 'noTarget' : 'unknown');
}
