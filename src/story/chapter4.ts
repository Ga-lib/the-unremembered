import type { ClueDef, QuestionDef, SceneDef } from '../engine/types';
import { chapter4Objects } from './chapter4.objects';
import { chapter4Actions } from './chapter4.actions';
import { chapter4Thresholds } from './thresholds';

const TIME = '17 Oct 2012, 03:17';

export const recordRoom: SceneDef = {
  id: 'ch4.records',
  chapter: 4,
  title: 'The Fourth Person',
  inWorldTime: TIME,
  intro: [
    { by: 'narrator', text: 'The corridor has one door left, and it opens before you touch it.' },
    { by: 'narrator', text: 'Inside there is a table with four chairs. Three of them are occupied by shadows. There is a lamp above them, and nobody between it and the wall.' },
    { by: 'narrator', text: 'The fourth chair is empty. A paper lies in the middle of the table, turned to face it.' },
    { by: 'narrator', text: 'N is here already. He does not sit.' },
  ],
  objects: chapter4Objects,
  characters: [
    {
      id: 'fourth',
      name: 'the voice',
      aliases: ['voice', 'the voice', 'fourth', 'the fourth', 'the fourth person', 'empty place'],
      when: { any: [{ flag: 'fourthSpoke' }, { clue: 'C27' }] },
    },
  ],
  actions: chapter4Actions,
  events: [
    {
      id: 'ch4.fourthSpeaks',
      when: { flag: 'voiceReady' },
      response: {
        id: 'event.fourthSpeaks',
        lines: [
          { by: 'narrator', text: 'A voice comes from the empty chair. You don’t see anyone. It sounds like something being read out.' },
          { by: 'fourth', text: 'The log records an inspection. It does not record a reason.' },
          { by: 'narrator', text: 'N has moved away from the table. Nobody asked him to.' },
          { by: 'n', text: 'You see?' },
          { by: 'n', text: 'Don’t let it replace the room.' },
        ],
        effects: [{ set: 'fourthSpoke' }, { set: 'nBackedAway' }, { clue: 'C29' }],
      },
    },
    {
      id: 'ch4.voiceReady',
      when: { any: [{ flag: 'playerLogRead' }, { flag: 'playerLogRefused' }] },
      response: { id: 'event.voiceReady', lines: [], effects: [{ set: 'voiceReady' }] },
    },
    {
      id: 'ch4.nWarns',
      when: { any: [{ clue: 'C26' }, { clue: 'C27' }] },
      response: {
        id: 'event.nWarns',
        lines: [
          { by: 'narrator', text: 'N is looking at the fourth chair.' },
          { by: 'n', text: 'Don’t give it a name.' },
          { by: 'galib', text: 'Why?' },
          { by: 'n', text: 'It doesn’t need one.' },
          { by: 'narrator', text: 'He walks once round the table, and stops where he started.' },
          { by: 'n', text: 'I am the decision you never made.' },
          { by: 'galib', text: 'And the fourth?' },
          { by: 'n', text: 'It keeps the things we leave behind. That one decides what stays.' },
        ],
        effects: [{ set: 'nWarned' }, { question: 'Q12' }],
      },
    },
    {
      id: 'ch4.X07',
      when: { all: [{ clue: 'C24' }, { clue: 'C26' }] },
      response: {
        id: 'event.X07',
        lines: [],
        effects: [{ clue: 'X07' }, { add: ['contradictionIndex', 1], id: 'X07' }],
      },
    },
    {
      id: 'ch4.X08',
      when: { all: [{ clue: 'C26' }, { clue: 'C27' }] },
      response: {
        id: 'event.X08',
        lines: [],
        effects: [{ clue: 'X08' }, { add: ['contradictionIndex', 1], id: 'X08' }],
      },
    },
    {
      id: 'ch4.drawerOpens',
      when: { all: [{ clue: 'X08' }, { not: { flag: 'logFound' } }] },
      response: {
        id: 'event.drawerOpens',
        lines: [{ by: 'narrator', text: 'The drawer in the table has come open by the width of a finger. Nobody is near it.' }],
        effects: [{ set: 'drawerAjar' }],
      },
    },
    {
      id: 'ch4.authorNamed',
      when: { clue: 'C31' },
      response: {
        id: 'event.authorNamed',
        lines: [
          { by: 'narrator', text: 'N has come to look over your shoulder. He isn’t in the reflection.' },
          { by: 'n', text: 'The Author.' },
          { by: 'galib', text: 'Who is that?' },
          { by: 'narrator', text: 'He doesn’t answer. You turn away from the mirror, and for a moment the desk is still there, in the ordinary room, where you are looking.' },
        ],
        effects: [{ set: 'authorNamed' }, { question: 'Q13' }],
      },
    },
    {
      id: 'ch4.X09',
      when: { all: [{ clue: 'C28' }, { clue: 'C29' }] },
      response: {
        id: 'event.X09',
        lines: [],
        effects: [
          { clue: 'X09' },
          { add: ['contradictionIndex', 1], id: 'X09' },
          { add: ['playerAwareness', 1], id: 'X09.playerAwareness' },
        ],
      },
    },
    ...chapter4Thresholds,
  ],
};

export const chapter4Clues: ClueDef[] = [
  { id: 'C26', section: 'evidence', title: 'Four entries', text: '“1. GALIB. 2. N. 3. THE CHILD. 4.” The fourth line is blank. Nothing has been rubbed out.', source: 'The paper on the table', kind: 'observation', inWorldTime: 'Not known', related: ['C27'] },
  { id: 'C27', section: 'evidence', title: 'The fourth chair', text: 'A fresh indentation remains in the seat. The room is otherwise dusty.', source: 'The empty chair', kind: 'observation', inWorldTime: TIME, related: ['C26'] },
  { id: 'C28', section: 'evidence', title: 'PLAYER.log', text: '“SESSION NOTES: You began in the bedroom.” After that there are only things you have done here. There is nothing about anywhere else.', source: 'The file in the table drawer', kind: 'observation', inWorldTime: TIME, related: ['C29'] },
  { id: 'C29', section: 'statements', title: 'What the log leaves out', text: '“The log records an inspection. It does not record a reason.”', source: 'A voice from the empty chair', kind: 'claim', inWorldTime: TIME, related: ['C28', 'C30'] },
  { id: 'C30', section: 'statements', title: 'What the voice can’t do', text: '“I can preserve a claim. I cannot make it true.”', source: 'A voice from the empty chair', kind: 'claim', inWorldTime: TIME, related: ['C29'] },
  { id: 'C31', section: 'evidence', title: 'The desk in the mirror', text: 'Beyond your reflection is a desk with a lamp. The room has no door.', source: 'The mirror in the record room', kind: 'observation', inWorldTime: TIME },
];

export const chapter4Contradictions: ClueDef[] = [
  { id: 'X07', section: 'contradictions', title: 'Which one of us', text: 'The sleeper asked which one of you was left in the room. The list has your name on it once.', source: 'the sleeping figure and the paper on the table', kind: 'conflict', inWorldTime: TIME, related: ['C24', 'C26'] },
  { id: 'X08', section: 'contradictions', title: 'Nobody’s place', text: 'The fourth line is blank. The fourth chair has been sat in.', source: 'the paper on the table and the empty chair', kind: 'conflict', inWorldTime: TIME, related: ['C26', 'C27'] },
  { id: 'X09', section: 'contradictions', title: 'Everything but why', text: 'The log has what you did. The voice that keeps it says it doesn’t have the reasons.', source: 'PLAYER.log and the voice', kind: 'conflict', inWorldTime: TIME, related: ['C28', 'C29'] },
];

export const chapter4Questions: QuestionDef[] = [
  { id: 'Q12', text: 'Who is the fourth place for?' },
  { id: 'Q13', text: 'Whose desk is in the mirror?' },
];
