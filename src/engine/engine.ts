import { isOffered, parse, suggest } from './parser';
import {
  VAR_NAMES,
  type ActionDef, type Condition, type Effect, type GameState, type HistoryEntry, type Line,
  type ObjectDef, type Response, type Story, type TurnResult, type VarName,
} from './types';

export const SCHEMA_VERSION = 1;
export const MEMORY_LIMIT = 280;

const withItem = <T>(items: T[], item: T): T[] => (items.includes(item) ? items : [...items, item]);
const clamp = (value: number): number => Math.min(10, Math.max(0, value));

export function holds(condition: Condition | undefined, state: GameState): boolean {
  if (!condition) return true;
  if ('flag' in condition) return state.flags.includes(condition.flag);
  if ('clue' in condition) return state.discoveredClues.some((c) => c.id === condition.clue);
  if ('visited' in condition) return state.visitedScenes.includes(condition.visited);
  if ('atLeast' in condition) return state.vars[condition.atLeast[0]] >= condition.atLeast[1];
  if ('looks' in condition) return (state.looks[`${state.sceneId}/${condition.looks[0]}`] ?? 0) >= condition.looks[1];
  if ('turns' in condition) return state.turnsInScene >= condition.turns;
  if ('not' in condition) return !holds(condition.not, state);
  if ('all' in condition) return condition.all.every((c) => holds(c, state));
  return condition.any.some((c) => holds(c, state));
}

export function newGame(story: Story): GameState {
  return {
    schemaVersion: SCHEMA_VERSION,
    sceneId: story.startScene,
    chapter: story.scenes[story.startScene].chapter,
    chapterEnded: false,
    vars: Object.fromEntries(VAR_NAMES.map((name) => [name, 0])) as Record<VarName, number>,
    flags: [], applied: [], discoveredClues: [], openQuestions: [], resolvedQuestions: [],
    visitedScenes: [story.startScene],
    characterKnowledge: {}, looks: {}, firedEvents: [],
    turnsInScene: 0, seq: 0, memorySeed: null, asking: null, history: [],
  };
}

export const visibleObjects = (story: Story, state: GameState): ObjectDef[] =>
  story.scenes[state.sceneId].objects.filter((o) => holds(o.when, state));

/** The objects listed as choices. */
export const offeredObjects = (story: Story, state: GameState): ObjectDef[] =>
  visibleObjects(story, state).filter((o) => holds(o.suggest, state));

export const availableActions = (story: Story, state: GameState): ActionDef[] =>
  story.scenes[state.sceneId].actions.filter((a) => holds(a.when, state));

/** The actions shown as choices. */
export const offeredActions = (story: Story, state: GameState): ActionDef[] =>
  availableActions(story, state).filter((a) => isOffered(a, (condition) => holds(condition, state)));

/** Moves to a scene and starts its turn count again. The caller shows the scene's intro. */
export function enterScene(story: Story, state: GameState, sceneId: string): GameState {
  const scene = story.scenes[sceneId];
  if (!scene) throw new Error(`Unknown scene: ${sceneId}`);
  return {
    ...state, sceneId, chapter: scene.chapter, chapterEnded: false, turnsInScene: 0,
    visitedScenes: withItem(state.visitedScenes, sceneId),
  };
}

interface Progress { state: GameState; lines: Line[] }

function applyEffect(story: Story, { state, lines }: Progress, effect: Effect): Progress {
  if ('set' in effect) return { state: { ...state, flags: withItem(state.flags, effect.set) }, lines };
  if ('add' in effect) {
    if (state.applied.includes(effect.id)) return { state, lines };
    const [name, amount] = effect.add;
    return { state: { ...state, vars: { ...state.vars, [name]: clamp(state.vars[name] + amount) }, applied: [...state.applied, effect.id] }, lines };
  }
  if ('clue' in effect) {
    if (state.discoveredClues.some((c) => c.id === effect.clue)) return { state, lines };
    return { state: { ...state, discoveredClues: [...state.discoveredClues, { id: effect.clue, seq: state.seq }] }, lines };
  }
  if ('question' in effect) {
    if (state.resolvedQuestions.includes(effect.question)) return { state, lines };
    return { state: { ...state, openQuestions: withItem(state.openQuestions, effect.question) }, lines };
  }
  if ('resolve' in effect) {
    return { state: { ...state, openQuestions: state.openQuestions.filter((q) => q !== effect.resolve), resolvedQuestions: withItem(state.resolvedQuestions, effect.resolve) }, lines };
  }
  if ('knows' in effect) {
    const [who, what] = effect.knows;
    return { state: { ...state, characterKnowledge: { ...state.characterKnowledge, [who]: withItem(state.characterKnowledge[who] ?? [], what) } }, lines };
  }
  if ('ask' in effect) return { state: { ...state, asking: effect.ask }, lines };
  if ('goto' in effect) return { state: enterScene(story, state, effect.goto), lines: [...lines, ...story.scenes[effect.goto].intro] };
  return { state: { ...state, chapterEnded: true }, lines };
}

/** Records the response in history, then applies its effects in order. */
function run(story: Story, state: GameState, input: string, kind: HistoryEntry['kind'], response: Response): Progress {
  const seq = state.seq + 1;
  const entry: HistoryEntry = { seq, sceneId: state.sceneId, input, kind, result: response.id, inWorldTime: story.scenes[state.sceneId].inWorldTime };
  const started: Progress = { state: { ...state, seq, history: [...state.history, entry] }, lines: [...response.lines] };
  return (response.effects ?? []).reduce((progress, effect) => applyEffect(story, progress, effect), started);
}

const nothing = (state: GameState): TurnResult => ({ state, lines: [], newClues: [], understood: false, suggestions: [] });

function playTurn(story: Story, before: GameState, state: GameState, input: string, kind: HistoryEntry['kind'], response: Response): TurnResult {
  let progress = run(story, { ...state, turnsInScene: state.turnsInScene + 1 }, input, kind, response);
  const sceneId = before.sceneId;
  for (const event of story.scenes[sceneId].events) {
    // Once the scene or chapter is over, its remaining events no longer apply.
    if (progress.state.sceneId !== sceneId || progress.state.chapterEnded) break;
    if (progress.state.firedEvents.includes(event.id) || !holds(event.when, progress.state)) continue;
    const fired = { ...progress.state, firedEvents: [...progress.state.firedEvents, event.id] };
    const result = run(story, fired, event.id, 'event', event.response);
    progress = { state: result.state, lines: [...progress.lines, ...result.lines] };
  }
  return {
    state: progress.state,
    lines: progress.lines,
    newClues: progress.state.discoveredClues.slice(before.discoveredClues.length).map((c) => c.id),
    understood: true,
    suggestions: [],
  };
}

export type TurnInput = { kind: 'typed'; text: string } | { kind: 'object'; id: string } | { kind: 'action'; id: string };

export function takeTurn(story: Story, state: GameState, input: TurnInput): TurnResult {
  if (state.asking || state.chapterEnded) return nothing(state);
  const scene = story.scenes[state.sceneId];
  const check = (condition: Condition | undefined) => holds(condition, state);

  let objectId = input.kind === 'object' ? input.id : null;
  let actionId = input.kind === 'action' ? input.id : null;
  if (input.kind === 'typed') {
    const parsed = parse(input.text, scene, state, check);
    if (parsed.kind === 'unclear') {
      if (parsed.reason === 'empty') return { ...nothing(state), suggestions: parsed.suggestions };
      const seq = state.seq + 1;
      const entry: HistoryEntry = { seq, sceneId: scene.id, input: input.text, kind: 'typed', result: null, inWorldTime: scene.inWorldTime };
      return { ...nothing({ ...state, seq, history: [...state.history, entry] }), suggestions: parsed.suggestions };
    }
    if (parsed.kind === 'object') objectId = parsed.objectId;
    else actionId = parsed.actionId;
  }

  const said = input.kind === 'typed' ? input.text : input.id;
  const object = scene.objects.find((o) => o.id === objectId && check(o.when));
  if (object) {
    const response = object.look.find((r) => check(r.when));
    if (!response) return nothing(state);
    const key = `${scene.id}/${object.id}`;
    const looked = { ...state, looks: { ...state.looks, [key]: (state.looks[key] ?? 0) + 1 } };
    return playTurn(story, state, looked, said, input.kind, response);
  }
  const action = scene.actions.find((a) => a.id === actionId && check(a.when));
  const response = action?.responses.find((r) => check(r.when));
  return response ? playTurn(story, state, state, said, input.kind, response) : nothing(state);
}

export function answerMemory(story: Story, state: GameState, text: string | null): TurnResult {
  if (state.asking !== 'memory') return nothing(state);
  const memory = (text ?? '').trim().slice(0, MEMORY_LIMIT);
  const response: Response = memory
    ? { id: 'memoryGiven', lines: [], effects: [{ set: 'memoryGiven' }] }
    : { id: 'memoryRefused', lines: [], effects: [{ set: 'memoryRefused' }, { add: ['memoryDebt', 1], id: 'memoryRefused' }] };
  return playTurn(story, state, { ...state, asking: null, memorySeed: memory || null }, memory, 'memory', response);
}

/** Moves a finished game to the next chapter, or returns null when there is none yet. */
export function nextChapter(story: Story, state: GameState): GameState | null {
  const next = story.chapters[state.chapter];
  return state.chapterEnded && next ? enterScene(story, state, next.scene) : null;
}

export const suggestions = (story: Story, state: GameState) =>
  suggest(story.scenes[state.sceneId], state, (condition) => holds(condition, state));
