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
  // Nothing has been done in this scene yet, so the last turn belongs to the scene before.
  if (last < 0 || state.turnsInScene === 0) return story.scenes[state.sceneId].intro;
  return understood.slice(last).flatMap((entry) => findResponse(story, entry)?.lines ?? []);
}

export type View = 'room' | 'door' | 'noDoor' | 'doorOpen' | 'photo' | 'photoBack' | 'calendar' | 'mirrorHeld' | 'mirrorBack' | 'mirrorHand';

/** The last thing the player did in this scene. */
export const lastResult = (state: GameState): string =>
  (state.turnsInScene > 0 && state.history.findLast((h) => h.kind !== 'event' && h.result !== null && h.sceneId === state.sceneId)?.result) || '';

/** Which drawing is on the page. It follows whatever the player did last. */
export function facing(state: GameState): View {
  const last = lastResult(state);
  if (state.chapter === 1) {
    if (state.chapterEnded) return 'noDoor';
    return last !== 'turn.again' && /^(door|turn|leave)\./.test(last) ? 'door' : 'room';
  }
  if (last.startsWith('door.')) return state.flags.includes('doorOpen') || state.chapterEnded ? 'doorOpen' : 'door';
  if (last.startsWith('photoBack.')) return 'photoBack';
  if (last.startsWith('photo.')) return 'photo';
  if (last.startsWith('calendar.')) return 'calendar';
  if (last.startsWith('mirror.holding')) return 'mirrorHeld';
  if (last === 'mirror.turned') return 'mirrorBack';
  if (last === 'mirror.empty' || last === 'mirror.afterCall') return 'mirrorHand';
  return 'room';
}
