import type { EventDef } from '../engine/types';

/** Threshold feedback that can be reached by the end of Chapter 03. */
export const chapter3Thresholds: EventDef[] = [
  { id: 'threshold.observationPressure.2', when: { atLeast: ['observationPressure', 2] }, response: { id: 'threshold.observationPressure.2', lines: [{ by: 'narrator', text: 'You hear the room noticing you.' }] } },
  { id: 'threshold.memoryDebt.2', when: { atLeast: ['memoryDebt', 2] }, response: { id: 'threshold.memoryDebt.2', lines: [{ by: 'narrator', text: 'Something is missing from the sentence.' }] } },
  { id: 'threshold.playerAwareness.2', when: { atLeast: ['playerAwareness', 2] }, response: { id: 'threshold.playerAwareness.2', lines: [{ by: 'narrator', text: 'The record has noticed who is reading it.' }] } },
  { id: 'threshold.playerAwareness.3', when: { atLeast: ['playerAwareness', 3] }, response: { id: 'threshold.playerAwareness.3', lines: [{ by: 'narrator', text: 'READER: PRESENT' }] } },
  { id: 'threshold.identityDrift.2', when: { atLeast: ['identityDrift', 2] }, response: { id: 'threshold.identityDrift.2', lines: [{ by: 'narrator', text: 'The name is familiar in both places.' }] } },
  { id: 'threshold.identityDrift.4', when: { atLeast: ['identityDrift', 4] }, response: { id: 'threshold.identityDrift.4', lines: [{ by: 'narrator', text: 'You cannot tell which image came first.' }] } },
  { id: 'threshold.timelineIntegrity.2', when: { atLeast: ['timelineIntegrity', 2] }, response: { id: 'threshold.timelineIntegrity.2', lines: [{ by: 'narrator', text: 'You keep the order. You do not fill the gaps.' }] } },
  { id: 'threshold.childTrust.2', when: { atLeast: ['childTrust', 2] }, response: { id: 'threshold.childTrust.2', lines: [{ by: 'narrator', text: 'She lets you hear the rest.' }] } },
  { id: 'threshold.nTrust.2', when: { atLeast: ['nTrust', 2] }, response: { id: 'threshold.nTrust.2', lines: [{ by: 'narrator', text: 'N lets you finish.' }] } },
  { id: 'threshold.contradictionIndex.2', when: { atLeast: ['contradictionIndex', 2] }, response: { id: 'threshold.contradictionIndex.2', lines: [{ by: 'narrator', text: 'UNRESOLVED PAIRS' }] } },
  { id: 'threshold.contradictionIndex.4', when: { atLeast: ['contradictionIndex', 4] }, response: { id: 'threshold.contradictionIndex.4', lines: [{ by: 'narrator', text: 'The Chapter 05 source list places conflicting sources beside each other instead of in chronological order.' }] } },
];
