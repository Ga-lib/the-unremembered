import type { ObjectDef } from '../engine/types';

export const chapter4Objects: ObjectDef[] = [
  {
    id: 'table',
    name: 'Wooden table',
    aliases: ['table', 'wooden table', 'record table', 'tabletop', 'table top', 'four places'],
    look: [
      {
        id: 'table.changed',
        when: { all: [{ flag: 'fourthSpoke' }, { looks: ['table', 1] }] },
        lines: [
          { by: 'narrator', text: 'A narrow pencil line appears around the fourth place setting. It does not form a name.' },
        ],
      },
      {
        id: 'table.second',
        when: { looks: ['table', 1] },
        lines: [
          { by: 'narrator', text: 'Three positions have shallow marks from repeated use. The fourth position is clean.' },
        ],
      },
      {
        id: 'table.first',
        lines: [
          { by: 'narrator', text: 'The table is scratched and uneven. Four chairs surround it.' },
          { by: 'narrator', text: 'A paper record lies in the center.' },
        ],
      },
    ],
  },
  {
    id: 'record',
    name: 'Four-entry record',
    aliases: ['record', 'paper record', 'four-entry record', 'four entry record', 'list', 'paper', 'fourth entry', 'fourth line', 'entries'],
    look: [
      {
        id: 'record.changed',
        when: { all: [{ flag: 'logFound' }, { looks: ['record', 1] }] },
        lines: [
          { by: 'narrator', text: 'A small handwritten note appears beneath the fourth entry. It reads:' },
          { by: 'wall', text: 'WITNESS — UNASSIGNED' },
        ],
      },
      {
        id: 'record.second',
        when: { looks: ['record', 1] },
        lines: [
          { by: 'narrator', text: 'There is no erased name beneath the fourth line. The paper is clean.' },
        ],
      },
      {
        id: 'record.first',
        lines: [
          { by: 'narrator', text: 'The record lists four entries:' },
          { by: 'wall', text: '1. GALIB' },
          { by: 'wall', text: '2. N' },
          { by: 'wall', text: '3. THE CHILD' },
          { by: 'wall', text: '4.' },
        ],
        effects: [{ clue: 'C26' }],
      },
    ],
  },
  {
    id: 'chair',
    name: 'Fourth chair',
    aliases: ['chair', 'fourth chair', 'empty chair', 'fourth seat', 'seat', 'empty seat', 'chair at the table'],
    look: [
      {
        id: 'chair.changed',
        when: { all: [{ flag: 'fourthSpoke' }, { looks: ['chair', 1] }] },
        lines: [
          { by: 'narrator', text: 'The indentation remains, but the seat is no longer warm.' },
        ],
      },
      {
        id: 'chair.second',
        when: { looks: ['chair', 1] },
        lines: [
          { by: 'narrator', text: 'The indentation resembles the weight of someone recently sitting there. The room is otherwise dusty.' },
        ],
      },
      {
        id: 'chair.first',
        lines: [
          { by: 'narrator', text: 'The chair is empty. Its seat is slightly depressed in the center.' },
        ],
        effects: [{ clue: 'C27' }, { set: 'fourthSeat' }],
      },
    ],
  },
  {
    id: 'drawer',
    name: 'Record drawer',
    aliases: ['drawer', 'record drawer', 'table drawer', 'desk drawer', 'handle', 'metal handle'],
    look: [
      {
        id: 'drawer.changed',
        when: { all: [{ flag: 'playerLogRead' }, { looks: ['drawer', 1] }] },
        lines: [
          { by: 'narrator', text: 'The drawer stays open. The file lies where you left it, label facing up.' },
        ],
      },
      {
        id: 'drawer.second',
        when: { looks: ['drawer', 1] },
        lines: [
          { by: 'narrator', text: 'The drawer contains a file labelled PLAYER.log. It sits squarely inside, with its cover closed.' },
        ],
        effects: [{ set: 'logFound' }],
      },
      {
        id: 'drawer.first',
        lines: [
          { by: 'narrator', text: 'The drawer is closed. Its handle is made of dark metal.' },
        ],
      },
    ],
  },
  {
    id: 'log',
    name: 'PLAYER.log',
    aliases: ['player.log', 'player log', 'log', 'file', 'record file', 'session log'],
    when: { flag: 'logFound' },
    look: [
      {
        id: 'log.changed',
        when: { all: [{ flag: 'fourthSpoke' }, { looks: ['log', 1] }] },
        lines: [
          { by: 'narrator', text: 'The file remains closed. Its label still reads PLAYER.log.' },
        ],
      },
      {
        id: 'log.second',
        when: { looks: ['log', 1] },
        lines: [
          { by: 'narrator', text: 'You check the label again. PLAYER.log. The file is still closed.' },
        ],
      },
      {
        id: 'log.first',
        lines: [
          { by: 'narrator', text: 'The label reads PLAYER.log. The file is closed.' },
        ],
      },
    ],
  },
  {
    id: 'n',
    name: 'N',
    aliases: ['n', 'him', 'man beside the table', 'man', 'figure', 'his coat'],
    look: [
      {
        id: 'n.changed',
        when: { all: [{ flag: 'fourthSpoke' }, { looks: ['n', 1] }] },
        lines: [
          { by: 'narrator', text: 'N takes one step backward. He keeps his eyes on the empty chair.' },
          { by: 'n', text: 'I told you not to give it a name.' },
        ],
      },
      {
        id: 'n.second',
        when: { looks: ['n', 1] },
        lines: [
          { by: 'narrator', text: 'He refuses to look directly at the chair. His voice stays level.' },
          { by: 'n', text: 'It replaces things without moving them.' },
        ],
      },
      {
        id: 'n.first',
        lines: [
          { by: 'narrator', text: 'N stands beside the table. He looks toward the empty chair.' },
        ],
      },
    ],
  },
  {
    id: 'mirror',
    name: 'Mirror',
    aliases: ['mirror', 'looking glass', 'reflection', 'glass', 'reflected room'],
    look: [
      {
        id: 'mirror.changed',
        when: { all: [{ flag: 'authorNamed' }, { looks: ['mirror', 1] }] },
        lines: [
          { by: 'narrator', text: 'The reflected lamp turns on. The desk becomes clearer, down to the edges of the papers.' },
        ],
      },
      {
        id: 'mirror.second',
        when: { looks: ['mirror', 1] },
        lines: [
          { by: 'narrator', text: 'A notebook lies open on the reflected desk. Its pages contain handwriting similar to yours.' },
        ],
      },
      {
        id: 'mirror.first',
        lines: [
          { by: 'narrator', text: 'Beyond your reflection is a desk with a lamp. The room has no door.' },
        ],
        effects: [{ clue: 'C31' }],
      },
    ],
  },
];
