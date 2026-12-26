import type { GameState } from '../engine/types';

/** The six ways the story closes. Which one applies is decided by the events in chapter 5; this is what the last page shows. */
export const ENDINGS = [
  { flag: 'endingReconciledRecord', view: 'endReconciled', title: 'Reconciled Record', hook: 'There is another account. It has not been read.' },
  { flag: 'endingOpenRecord', view: 'endOpen', title: 'Open Record', hook: 'ENTRY 05 — READER: STILL PRESENT.' },
  { flag: 'endingUnchosenDoor', view: 'endDoor', title: 'The Unchosen Door', hook: 'THE DOOR WE DID NOT CHOOSE.' },
  { flag: 'endingSealedMemory', view: 'endSealed', title: 'Sealed Memory', hook: 'YOU HAVE NOT REMOVED IT.' },
  { flag: 'endingRefusal', view: 'endRefusal', title: 'Refusal', hook: 'A DESTROYED COPY IS STILL EVIDENCE THAT A COPY EXISTED.' },
  { flag: 'endingUnfinishedPage', view: 'endUnfinished', title: 'The Unfinished Page', hook: null },
] as const;

export type Ending = (typeof ENDINGS)[number];

export const endingOf = (state: GameState): Ending | undefined => ENDINGS.find((ending) => state.flags.includes(ending.flag));
