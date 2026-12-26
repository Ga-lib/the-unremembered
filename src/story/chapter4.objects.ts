import type { Condition, Line, ObjectDef } from '../engine/types';

const seen = (id: string, times = 1): Condition => ({ looks: [id, times] });
const firstLook = (id: string): Condition => ({ not: seen(id) });
const fourthSpoke: Condition = { flag: 'fourthSpoke' };
const logRead: Condition = { flag: 'playerLogRead' };

export const drawerOpens: Line[] = [
  { by: 'narrator', text: 'It slides out without a sound. There is one file inside. The label says:' },
  { by: 'wall', text: 'PLAYER.log' },
];

export const chapter4Objects: ObjectDef[] = [
  {
    id: 'table',
    name: 'Table',
    aliases: ['table', 'wooden table', 'record table', 'tabletop', 'table top', 'four places', 'shadows', 'shadow', 'chairs', 'four chairs'],
    look: [
      {
        id: 'table.first',
        when: firstLook('table'),
        lines: [
          { by: 'narrator', text: 'The table is scratched and uneven. A paper lies in the middle of it, squared to the edges by somebody who cared.' },
          { by: 'narrator', text: 'The three shadows don’t move when you walk round them. Nobody is there to cast them.' },
        ],
      },
      {
        id: 'table.changed',
        when: fourthSpoke,
        lines: [
          { by: 'narrator', text: 'There is a narrow pencil line around the fourth place now, where a plate would go. You follow it with your finger. It doesn’t form a name.' },
        ],
      },
      {
        id: 'table.second',
        lines: [
          { by: 'narrator', text: 'Three places have shallow marks, worn in by elbows. The fourth is clean. Nobody has ever leaned there to think.' },
        ],
      },
    ],
  },
  {
    id: 'record',
    name: 'Paper on the table',
    aliases: ['record', 'paper record', 'paper', 'paper on the table', 'four entry record', 'list', 'names', 'fourth entry', 'fourth line', 'entries', 'sheet'],
    look: [
      {
        id: 'record.first',
        when: { not: { clue: 'C26' } },
        lines: [
          { by: 'narrator', text: 'It is a list, in careful capitals:' },
          { by: 'wall', text: '1. GALIB' },
          { by: 'wall', text: '2. N' },
          { by: 'wall', text: '3. THE CHILD' },
          { by: 'wall', text: '4.' },
          { by: 'narrator', text: 'Somebody wrote the number, and then stopped.' },
        ],
        effects: [{ clue: 'C26' }, { knows: ['galib', 'C26'] }],
      },
      {
        id: 'record.changed',
        when: { flag: 'logFound' },
        lines: [
          { by: 'narrator', text: 'There is a small note beneath the fourth number. The ink is dry. It wasn’t there before.' },
          { by: 'wall', text: 'WITNESS — UNASSIGNED' },
        ],
      },
      {
        id: 'record.second',
        lines: [
          { by: 'narrator', text: 'You tilt it to the lamp and look for a name that has been rubbed out. There isn’t one. The paper is clean. The space was always a space.' },
        ],
      },
    ],
  },
  {
    id: 'chair',
    name: 'Fourth chair',
    aliases: ['chair', 'fourth chair', 'empty chair', 'fourth seat', 'seat', 'empty seat', 'indentation', 'dent', 'hollow'],
    look: [
      {
        id: 'chair.first',
        when: { not: { clue: 'C27' } },
        lines: [
          { by: 'narrator', text: 'A fresh indentation remains in the seat. The rest of the room is dusty.' },
          { by: 'narrator', text: 'You put your palm flat on the wood. It is warm.' },
        ],
        effects: [{ clue: 'C27' }, { knows: ['galib', 'C27'] }],
      },
      {
        id: 'chair.changed',
        when: { all: [fourthSpoke, { not: { flag: 'seatCold' } }] },
        lines: [{ by: 'narrator', text: 'The indentation is still there. The seat is no longer warm.' }],
        effects: [{ set: 'seatCold' }],
      },
      {
        id: 'chair.shifted',
        when: fourthSpoke,
        lines: [{ by: 'narrator', text: 'The hollow is a little deeper on the left than it was. You have done nothing but look at it. Perhaps that counts.' }],
      },
      {
        id: 'chair.second',
        lines: [{ by: 'narrator', text: 'It is about the size of a person who had been sitting there, and had just got up to let you in.' }],
      },
    ],
  },
  {
    id: 'drawer',
    name: 'Drawer',
    aliases: ['drawer', 'record drawer', 'table drawer', 'desk drawer', 'handle', 'metal handle'],
    when: { not: { flag: 'logFound' } },
    look: [
      {
        id: 'drawer.first',
        when: { all: [firstLook('drawer'), { not: { flag: 'drawerAjar' } }] },
        lines: [{ by: 'narrator', text: 'There is a drawer in the table, shut. Its handle is dark metal, and polished in the middle by use.' }],
      },
      {
        id: 'drawer.second',
        lines: drawerOpens,
        effects: [{ set: 'logFound' }],
      },
    ],
  },
  {
    id: 'log',
    name: 'PLAYER.log',
    aliases: ['player log', 'log', 'file', 'record file', 'session log', 'session notes', 'label', 'drawer'],
    when: { flag: 'logFound' },
    look: [
      {
        id: 'log.closed',
        when: { not: logRead },
        lines: [{ by: 'narrator', text: 'PLAYER.log. The file is closed, and thicker than you would like.' }],
      },
      {
        id: 'log.changed',
        when: fourthSpoke,
        lines: [
          { by: 'narrator', text: 'It has gone on without you. The end of it isn’t where you left it:' },
          { by: 'wall', text: '{log}' },
        ],
      },
      {
        id: 'log.again',
        lines: [
          { by: 'wall', text: '{log}' },
          { by: 'narrator', text: 'Everything in it is something you did. Nowhere does it say why.' },
        ],
      },
    ],
  },
  {
    id: 'n',
    name: 'N',
    aliases: ['n', 'him', 'he', 'man', 'tall man', 'figure', 'coat', 'his coat'],
    look: [
      {
        id: 'n.first',
        when: firstLook('n'),
        lines: [{ by: 'narrator', text: 'N stands beside the table with his hands in his coat. He is looking at the empty chair the way you look at a dog you don’t know.' }],
      },
      {
        id: 'n.changed',
        when: fourthSpoke,
        lines: [
          { by: 'narrator', text: 'He takes one step backward.' },
          { by: 'n', text: 'I told you not to give it a name.' },
          { by: 'narrator', text: 'You haven’t.' },
        ],
      },
      {
        id: 'n.second',
        lines: [
          { by: 'narrator', text: 'Now he won’t look straight at it.' },
          { by: 'n', text: 'It replaces things without moving them.' },
        ],
      },
    ],
  },
  {
    id: 'mirror',
    name: 'Mirror',
    aliases: ['mirror', 'looking glass', 'reflection', 'glass', 'reflected room', 'desk', 'lamp', 'notebook'],
    look: [
      {
        id: 'mirror.first',
        when: firstLook('mirror'),
        lines: [
          { by: 'narrator', text: 'The mirror shows a different room. Beyond your reflection is a desk with a lamp, and stacks of paper. The room has no door.' },
        ],
        effects: [{ clue: 'C31' }, { knows: ['galib', 'C31'] }],
      },
      {
        id: 'mirror.second',
        when: { not: seen('mirror', 2) },
        lines: [
          { by: 'narrator', text: 'A notebook lies open on the desk. You know the handwriting. It leans the way yours leans when you are tired.' },
        ],
      },
      {
        id: 'mirror.changed',
        lines: [{ by: 'narrator', text: 'The lamp on the desk is on. Nobody has reached for it. You can make out the edges of the paper now, and an empty chair pushed back.' }],
      },
    ],
  },
];
