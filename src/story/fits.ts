import type { GameState } from '../engine/types';
import { story } from './index';

/** Whether a save that reads correctly also belongs to this story: a file can name places or clues that do not exist. */
export const fits = (state: GameState): boolean =>
  story.scenes[state.sceneId]?.chapter === state.chapter &&
  state.discoveredClues.every((clue) => story.clues[clue.id]) &&
  state.openQuestions.every((id) => story.questions[id]);
