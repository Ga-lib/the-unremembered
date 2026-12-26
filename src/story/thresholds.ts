import type { Condition, EventDef, VarName } from '../engine/types';

/** One quiet line, once, when something the player never sees has built up. `turns` keeps them from arriving together. */
const threshold = (name: VarName, value: number, turns: number, text: string): EventDef => ({
  id: `threshold.${name}.${value}`,
  when: { all: [{ atLeast: [name, value] }, { turns }] satisfies Condition[] },
  response: { id: `threshold.${name}.${value}`, lines: [{ by: 'narrator', text }] },
});

export const chapter3Thresholds: EventDef[] = [
  threshold('childTrust', 2, 1, 'She lets you hear the rest.'),
  threshold('nTrust', 2, 1, 'N lets you finish.'),
  threshold('observationPressure', 2, 2, 'You hear the room noticing you.'),
  threshold('timelineIntegrity', 2, 3, 'You keep the order. You do not fill the gaps.'),
  threshold('identityDrift', 2, 4, 'The name is familiar in both places.'),
  threshold('memoryDebt', 2, 5, 'Something is missing from the sentence.'),
  threshold('identityDrift', 4, 6, 'You cannot tell which image came first.'),
];
