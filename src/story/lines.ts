import type { GameState, HistoryEntry, Line, Response, Story } from '../engine/types';
import { endingOf } from './endings';

export function findResponse(story: Story, entry: HistoryEntry): Response | undefined {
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

export type View =
  | 'room' | 'door' | 'noDoor' | 'doorOpen' | 'photo' | 'photoBack' | 'calendar' | 'mirrorHeld' | 'mirrorBack' | 'mirrorHand'
  | 'corridor' | 'corridorOpen' | 'corridorTwo' | 'nearDoor' | 'underDoor' | 'envelope' | 'envelopeBack' | 'figure'
  | 'sleeperFar' | 'sleeperNear' | 'sleeperAjar' | 'fist' | 'openHand'
  | 'records' | 'recordsAfter' | 'record' | 'fourthChair' | 'drawer' | 'drawerOpen' | 'log' | 'figureRoom' | 'workroom' | 'workroomLit'
  | 'desk' | 'deskN' | 'deskFinal' | 'notebook' | 'notebookRight' | 'topDrawer' | 'drawing' | 'drawingBack' | 'sourceList' | 'folder' | 'phoneHeld' | 'file' | 'page' | 'author' | 'figureDesk' | 'childDoor'
  | 'endReconciled' | 'endOpen' | 'endDoor' | 'endSealed' | 'endRefusal' | 'endUnfinished';

/** The last thing the player did in this scene. */
export const lastResult = (state: GameState): string =>
  (state.turnsInScene > 0 && state.history.findLast((h) => h.kind !== 'event' && h.result !== null && h.sceneId === state.sceneId)?.result) || '';

/** Chapter 3: what somebody else has just done is drawn before what the player did. */
function facingCorridor(state: GameState): View {
  if (state.chapterEnded) return 'openHand';
  const has = (flag: string) => state.flags.includes(flag);
  const corridor = has('doorMissing') ? 'corridorTwo' : has('roomOpen') ? 'corridorOpen' : 'corridor';
  if (state.turnsInScene === 0) return corridor;
  const since = state.history.slice(state.history.findLastIndex((h) => h.kind !== 'event' && h.result !== null)).map((h) => h.result);
  if (since.some((r) => r?.startsWith('event.nArrives'))) return 'figure';
  if (since.includes('event.roomOpens') || since.includes('event.doorMissing')) return corridor;

  const last = lastResult(state);
  const sleeper = has('enteredSecondRoom') ? 'sleeperNear' : 'sleeperFar';
  switch (last.split('.')[0]) {
    case 'door': case 'child': case 'frame': return 'nearDoor';
    case 'hand': return last === 'hand.gone' ? 'nearDoor' : 'underDoor';
    case 'envelope': return 'envelope';
    case 'envelopeBack': return 'envelopeBack';
    case 'n': return 'figure';
    case 'room': case 'sleeper': return sleeper;
    case 'fist': return 'fist';
    case 'wardrobe': return last === 'wardrobe.ajar' ? 'sleeperAjar' : 'sleeperNear';
    default: return corridor;
  }
}

/** Chapter 4: the record room. */
function facingRecords(state: GameState): View {
  const has = (flag: string) => state.flags.includes(flag);
  if (state.chapterEnded) return 'workroomLit';
  const room = has('nBackedAway') ? 'recordsAfter' : 'records';
  if (state.turnsInScene === 0) return room;
  const since = state.history.slice(state.history.findLastIndex((h) => h.kind !== 'event' && h.result !== null)).map((h) => h.result);
  if (since.includes('event.fourthSpeaks')) return 'recordsAfter';

  const last = lastResult(state);
  switch (last.split('.')[0]) {
    case 'record': return 'record';
    case 'chair': return last === 'chair.sat' ? room : 'fourthChair';
    case 'fourth': return last === 'fourth.recorded' ? 'drawerOpen' : 'fourthChair';
    case 'drawer': return last === 'drawer.first' ? 'drawer' : 'drawerOpen';
    case 'log': return last !== 'log.refused' && has('playerLogRead') ? 'log' : 'drawerOpen';
    case 'n': return 'figureRoom';
    case 'mirror': return last === 'mirror.changed' ? 'workroomLit' : 'workroom';
    default: return room;
  }
}

/** Chapter 5: the workroom, and then the picture that belongs to the ending. */
function facingDesk(state: GameState): View {
  const has = (flag: string) => state.flags.includes(flag);
  if (state.chapterEnded) return endingOf(state)?.view ?? 'endUnfinished';
  const desk = has('deciding') ? 'deskFinal' : has('nHere') ? 'deskN' : 'desk';
  if (state.turnsInScene === 0) return desk;
  const since = state.history.slice(state.history.findLastIndex((h) => h.kind !== 'event' && h.result !== null)).map((h) => h.result);
  if (since.includes('event.decision')) return 'deskFinal';
  if (since.includes('event.nEnters')) return 'figureDesk';
  if (since.includes('event.authorSpeaks')) return 'author';

  const last = lastResult(state);
  switch (last.split('.')[0]) {
    case 'notebook': return last === 'notebook.closed' ? desk : /sources|again/.test(last) ? 'notebook' : 'notebookRight';
    case 'topDrawer': return 'topDrawer';
    case 'drawing': return last === 'drawing.back' || last === 'drawing.changed' ? 'drawingBack' : 'drawing';
    case 'lowerDrawer': return last === 'lowerDrawer.folder' ? 'folder' : 'sourceList';
    case 'phone': return 'phoneHeld';
    case 'photograph': return last === 'photograph.first' ? 'photo' : 'photoBack';
    case 'calendar': return 'calendar';
    case 'file': return 'file';
    case 'page': return 'page';
    case 'author': return has('deciding') ? desk : 'author';
    case 'n': return 'figureDesk';
    case 'child': return 'childDoor';
    default: return desk;
  }
}

/** Which drawing is on the page. It follows whatever the player did last. */
export function facing(state: GameState): View {
  const last = lastResult(state);
  if (state.chapter === 1) {
    if (state.chapterEnded) return 'noDoor';
    return last !== 'turn.again' && /^(door|turn|leave)\./.test(last) ? 'door' : 'room';
  }
  if (state.chapter === 3) return facingCorridor(state);
  if (state.chapter === 4) return facingRecords(state);
  if (state.chapter === 5) return facingDesk(state);
  if (last.startsWith('door.')) return state.flags.includes('doorOpen') || state.chapterEnded ? 'doorOpen' : 'door';
  if (last.startsWith('photoBack.')) return 'photoBack';
  if (last.startsWith('photo.')) return 'photo';
  if (last.startsWith('calendar.')) return 'calendar';
  if (last.startsWith('mirror.holding')) return 'mirrorHeld';
  if (last === 'mirror.turned') return 'mirrorBack';
  if (last === 'mirror.empty' || last === 'mirror.afterCall') return 'mirrorHand';
  return 'room';
}
