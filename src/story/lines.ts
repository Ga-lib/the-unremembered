import type { GameState, HistoryEntry, Line, Response, Story } from '../engine/types';

function findResponse(story: Story, entry: HistoryEntry): Response | undefined {
  const scene = story.scenes[entry.sceneId];
  return scene && [
    ...scene.objects.flatMap((o) => o.look), ...scene.actions.flatMap((a) => a.responses), ...scene.events.map((e) => e.response),
  ].find((r) => r.id === entry.result);
}

/** Rebuilds what was on the page when the game was saved: the last turn and the events it set off. */
export function linesFromHistory(story: Story, state: GameState): Line[] {
  const understood = state.history.filter((h) => h.result !== null);
  const last = understood.findLastIndex((h) => h.kind !== 'event');
  if (last < 0) return story.scenes[state.sceneId].intro;
  return understood.slice(last).flatMap((entry) => findResponse(story, entry)?.lines ?? []);
}

/** In Chapter 1 the player faces either the room or the door behind them. */
export function facing(state: GameState): 'room' | 'door' {
  const last = state.history.findLast((h) => h.kind !== 'event' && h.result !== null)?.result ?? '';
  if (last === 'turn.again') return 'room';
  return /^(door|turn|leave)\./.test(last) ? 'door' : 'room';
}
