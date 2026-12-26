import type { ClueDef, Condition, QuestionDef, SceneDef } from '../engine/types';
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
    { by: 'narrator', text: 'The corridor door opens into a room with a wooden table.' },
    { by: 'narrator', text: 'Four chairs surround it. Three are occupied by shadows. The fourth is empty.' },
    { by: 'narrator', text: 'A paper record lies in the middle of the table.' },
    { by: 'narrator', text: 'N stands beside the table. He does not sit.' },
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
          { by: 'narrator', text: 'A voice comes from the empty chair. You do not see anyone.' },
          { by: 'fourth', text: 'The log records an inspection. It does not record a reason.' },
          { by: 'narrator', text: 'N steps away from the table without being asked.' },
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
          { by: 'n', text: 'Don’t give it a name.' },
          { by: 'galib', text: 'Why?' },
          { by: 'n', text: 'It doesn’t need one.' },
          { by: 'n', text: 'I am the decision you never made.' },
          { by: 'galib', text: 'And the fourth?' },
          { by: 'n', text: 'It keeps the things we leave behind.' },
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
        lines: [{ by: 'narrator', text: 'The drawer in the table has come open by the width of a finger.' }],
        effects: [{ set: 'drawerAjar' }],
      },
    },
    {
      id: 'ch4.authorNamed',
      when: { clue: 'C31' },
      response: {
        id: 'event.authorNamed',
        lines: [
          { by: 'narrator', text: 'N looks at the reflection.' },
          { by: 'n', text: 'The Author.' },
          { by: 'galib', text: 'Who is that?' },
          { by: 'narrator', text: 'He does not answer. The reflection remains visible after you turn away from the mirror.' },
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
  {
    id: 'C26',
    section: 'evidence',
    title: 'Four entries',
    text: '“1. GALIB\\n2. N\\n3. THE CHILD\\n4.” The fourth line is blank. There is no erased name beneath it.',
    source: 'The original record on the table',
    kind: 'observation',
    inWorldTime: 'Author’s record, written before the current playthrough',
    related: ['C27', 'C28'],
  },
  {
    id: 'C27',
    section: 'evidence',
    title: 'The fourth chair',
    text: 'A fresh indentation remains in the seat. The room is otherwise dusty.',
    source: 'The empty chair',
    kind: 'observation',
    inWorldTime: 'Current playthrough',
    related: ['C26'],
  },
  {
    id: 'C28',
    section: 'evidence',
    title: 'PLAYER.log',
    text: '“SESSION NOTES: You began in the bedroom. Additional lines appear only for actions actually recorded in this save.”',
    source: 'The file in the record drawer',
    kind: 'observation',
    inWorldTime: 'Current playthrough',
    related: ['C29'],
  },
  {
    id: 'C29',
    section: 'statements',
    title: 'The Fourth’s limit',
    text: '“The log records an inspection. It does not record a reason.”',
    source: 'The Fourth',
    kind: 'claim',
    inWorldTime: 'Current playthrough',
    related: ['C28', 'C30'],
  },
  {
    id: 'C30',
    section: 'statements',
    title: 'The Fourth’s authority',
    text: '“I can preserve a claim. I cannot make it true.”',
    source: 'The Fourth and the empty chair',
    kind: 'claim',
    inWorldTime: 'Current playthrough',
    related: ['C29'],
  },
  {
    id: 'C31',
    section: 'evidence',
    title: 'The workroom mirror',
    text: '“Beyond your reflection is a desk with a lamp. The room has no door.”',
    source: 'The bedroom/corridor mirror',
    kind: 'observation',
    inWorldTime: 'Current playthrough',
    related: ['C30'],
  },
];

export const chapter4Contradictions: ClueDef[] = [
  {
    id: 'X07',
    section: 'contradictions',
    title: 'The duplicate and the record',
    text: 'The duplicate asks which one was left behind. The record lists roles, not two historical Galibs.',
    source: 'The sleeping duplicate and the original record',
    kind: 'conflict',
    inWorldTime: TIME,
    related: ['C24', 'C26'],
  },
  {
    id: 'X08',
    section: 'contradictions',
    title: 'The blank entry and the chair',
    text: 'The record leaves the fourth entry blank. The chair has a fresh indentation.',
    source: 'The original record and the empty chair',
    kind: 'conflict',
    inWorldTime: TIME,
    related: ['C26', 'C27'],
  },
  {
    id: 'X09',
    section: 'contradictions',
    title: 'The log and its limit',
    text: 'PLAYER.log records the actions taken here. The Fourth says it cannot record the reasons behind them.',
    source: 'PLAYER.log and the Fourth',
    kind: 'conflict',
    inWorldTime: TIME,
    related: ['C28', 'C29'],
  },
];

export const chapter4Questions: QuestionDef[] = [
  { id: 'Q12', text: 'Who is the fourth place for?' },
  { id: 'Q13', text: 'Whose desk is in the mirror?' },
];
