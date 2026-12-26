import type { Story } from '../engine/types';
import { bedroom, chapter1Clues, chapter1Questions } from './chapter1';

const byId = <T extends { id: string }>(items: T[]): Record<string, T> =>
  Object.fromEntries(items.map((item) => [item.id, item]));

export const story: Story = {
  startScene: bedroom.id,
  scenes: byId([bedroom]),
  clues: byId(chapter1Clues),
  questions: byId(chapter1Questions),
};
