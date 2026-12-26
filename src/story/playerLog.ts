import type { GameState, Story } from '../engine/types';
import { findResponse } from './lines';

/** What the log writes down, by the flag an action leaves behind. It never says why. */
const RECORDED: Record<string, string> = {
  turnedImmediately: 'You turned around at once.',
  waitedBeforeTurning: 'You waited before turning around.',
  reflectionInspectedFirst: 'You looked in the mirror before you took the photograph.',
  photoTaken: 'You took the photograph.',
  callAnswered: 'You answered a call from your own number.',
  callMissed: 'You let your own number ring.',
  answeredChildEarly: 'You answered the child before she had finished.',
  letChildFinish: 'You let the child finish.',
  trustedN: 'You asked N what he remembered.',
  challengedN: 'You challenged N.',
  enteredSecondRoom: 'You went into the second bedroom.',
  watchedFromThreshold: 'You watched the sleeper from the doorway.',
  playerLogRefused: 'You left this file closed.',
  playerLogRead: 'You opened this file.',
  trustedFourthWarning: 'You took N’s side.',
  challengedFourth: 'You asked whether the record could be changed.',
  occupiedFourthChair: 'You sat in the fourth chair.',
  leftFourthChairEmpty: 'You left the fourth chair empty.',
};

/** The entries of PLAYER.log: only things done in this save, in the order they were done. */
export function playerLog(story: Story, state: GameState): string[] {
  const entries = ['You began in the bedroom.'];
  for (const entry of state.history) {
    if (entry.kind === 'memory') entries.push(entry.input ? 'You wrote a memory on the wall.' : 'You were asked for a memory. You gave none.');
    else if (entry.kind !== 'event') {
      for (const effect of findResponse(story, entry)?.effects ?? []) {
        const line = 'set' in effect && RECORDED[effect.set];
        if (line && !entries.includes(line)) entries.push(line);
      }
    }
  }
  if (state.flags.includes('fourthSpoke')) entries.push('ACTION RECORDED. REASON UNKNOWN.');
  if (state.vars.playerAwareness >= 3) entries.push('READER: PRESENT');
  return entries;
}
