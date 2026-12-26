import type { Story } from '../engine/types';
import { bedroom, chapter1Clues, chapter1Questions } from './chapter1';
import { chapter2Clues, chapter2Contradictions, chapter2Questions, secondBedroomVisit } from './chapter2';
import { chapter3Clues, chapter3Contradictions, chapter3Questions, corridorVisit } from './chapter3';
import { chapter3Thresholds } from './thresholds';

const byId = <T extends { id: string }>(items: T[]): Record<string, T> =>
  Object.fromEntries(items.map((item) => [item.id, item]));
const ids = (items: { id: string }[]) => items.map((item) => item.id);

export const story: Story = {
  startScene: bedroom.id,
  chapters: [
    { scene: bedroom.id, clues: ids(chapter1Clues) },
    { scene: secondBedroomVisit.id, clues: ids(chapter2Clues) },
    { scene: corridorVisit.id, clues: ids(chapter3Clues) },
  ],
  scenes: byId([bedroom, secondBedroomVisit, corridorVisit]),
  clues: byId([...chapter1Clues, ...chapter2Clues, ...chapter2Contradictions, ...chapter3Clues, ...chapter3Contradictions]),
  questions: byId([...chapter1Questions, ...chapter2Questions, ...chapter3Questions]),
};
