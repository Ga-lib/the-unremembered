import type { Condition, EventDef, VarName } from '../engine/types';

/** One quiet line, once, when something the player never sees has built up. `turns` keeps them from arriving together. */
const threshold = (name: VarName, value: number, turns: number, text: string, by: 'narrator' | 'n' = 'narrator'): EventDef => ({
  id: `threshold.${name}.${value}`,
  when: { all: [{ atLeast: [name, value] }, { turns }] satisfies Condition[] },
  response: { id: `threshold.${name}.${value}`, lines: [{ by, text }] },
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

export const chapter4Thresholds: EventDef[] = [
  // Anything from chapter 3 that builds up only now. What the child does belongs to her chapter.
  ...chapter3Thresholds.filter((event) => !event.id.includes('childTrust')),
  threshold('fourthPresence', 2, 1, 'The empty place is no longer easy to overlook.'),
  threshold('playerAwareness', 2, 2, 'The record has noticed who is reading it.'),
  threshold('nTrust', 4, 3, 'I can tell you what I remember. I won’t ask you to call it proof.', 'n'),
  threshold('observationPressure', 4, 4, 'The rooms seem to wait for you to enter.'),
  threshold('identityDrift', 6, 5, 'The difference is becoming difficult to hold.'),
  threshold('contradictionIndex', 6, 6, 'Two accounts can disagree without either becoming a memory.'),
];

/** What the Author has written in the margin is said once he has spoken, and nothing is said over the decision. */
export const chapter5Thresholds: EventDef[] = [
  ...chapter4Thresholds,
  threshold('authorAwareness', 1, 4, 'There is a new line at the foot of the notebook: “A remembered sentence is not a recording.”'),
  threshold('observationPressure', 6, 5, 'Your attention leaves a mark.'),
  threshold('contradictionIndex', 10, 6, 'You have found the limit of what these accounts can settle.'),
].map((event) => ({ ...event, when: { all: [event.when, { flag: 'authorSpoke' }, { not: { flag: 'deciding' } }] } }));
