import type { Condition, Effect, Line, ObjectDef } from '../engine/types';

const seen = (id: string, times = 1): Condition => ({ looks: [id, times] });
const firstLook = (id: string): Condition => ({ not: seen(id) });
const deciding: Condition = { flag: 'deciding' };
const notSeen = (id: string, times = 1): Condition => ({ not: seen(id, times) });
/** Listed while there is still something in it, and until the file has to be decided. */
const open = (condition: Condition): Condition => ({ all: [condition, { not: deciding }] });

export const drawingBack: Line[] = [
  { by: 'narrator', text: 'You turn it over. There is one sentence on the back, and it leans the way a child’s writing leans when nobody is holding the paper still.' },
  { by: 'wall', text: 'I waited until Ma came.' },
  { by: 'narrator', text: 'You have read these words before, on an envelope that somebody else put on the floor. This is where they came from.' },
];
export const foundDrawing: Effect[] = [{ clue: 'C35' }, { knows: ['galib', 'C35'] }];
export const foundSources: Effect[] = [{ clue: 'C32' }, { resolve: 'Q01' }, { knows: ['galib', 'C32'] }];

export const chapter5Objects: ObjectDef[] = [
  {
    id: 'desk',
    name: 'Desk',
    aliases: ['desk', 'the desk', 'authors desk', 'wooden desk', 'lamp', 'desk lamp', 'papers', 'papers on the floor', 'floor', 'room', 'around', 'workroom'],
    suggest: open(notSeen('desk', 2)),
    look: [
      {
        id: 'desk.final',
        when: deciding,
        lines: [{ by: 'narrator', text: 'The drawing lies beside the photograph. The page with two columns lies beside them both. There is exactly enough room left for one file.' }],
      },
      {
        id: 'desk.first',
        when: firstLook('desk'),
        lines: [
          { by: 'narrator', text: 'The lamp lights a photograph, a notebook and a page ruled down the middle. A calendar hangs just inside the edge of the light. There are two drawers.' },
          { by: 'narrator', text: 'Everything past that is dark. You look for a window, and then for the door you came in by.' },
        ],
      },
      {
        id: 'desk.changed',
        when: { flag: 'authorSpoke' },
        lines: [{ by: 'narrator', text: 'The papers have been moved since you last looked. There were five piles. There are still five, and a space beside them the size of a sixth.' }],
      },
      {
        id: 'desk.second',
        lines: [{ by: 'narrator', text: 'The papers are in five piles, and every pile has a label. You know the handwriting. You have never been this tidy.' }],
      },
    ],
  },
  {
    id: 'notebook',
    name: 'Notebook',
    aliases: ['notebook', 'the notebook', 'open notebook', 'notes', 'source notes', 'sources', 'source list', 'handwriting', 'last page', 'next page', 'pages', 'book'],
    suggest: open({ not: { all: ['C32', 'C33', 'C34', 'C39'].map((clue) => ({ clue })) } }),
    look: [
      {
        id: 'notebook.closed',
        when: deciding,
        lines: [{ by: 'narrator', text: 'It is closed. You try the cover. It is only a cover, but you find you have read enough.' }],
      },
      {
        id: 'notebook.sources',
        when: { not: { clue: 'C32' } },
        lines: [
          { by: 'narrator', text: 'It is open at a list. The writing could be yours.' },
          { by: 'wall', text: 'Sources used: photograph; family calendar (copied by me); child’s drawing; one remembered conversation; my own account.' },
          { by: 'narrator', text: 'And under that, smaller:' },
          { by: 'wall', text: 'PHONE DISPLAY: 17 OCT 2012 — copied from this record. It is not an independent timestamp.' },
          { by: 'narrator', text: 'You take out your phone. 03:17. It has been telling you the time all night, and somebody told it what to say.' },
        ],
        effects: foundSources,
      },
      {
        id: 'notebook.certainty',
        when: { not: { clue: 'C33' } },
        lines: [
          { by: 'narrator', text: 'On the facing page, one entry has been started many times and finished once.' },
          { by: 'wall', text: 'I can record that the door stayed shut. I cannot record what he believed he heard.' },
        ],
        effects: [{ clue: 'C33' }],
      },
      {
        id: 'notebook.outline',
        when: { not: { clue: 'C34' } },
        lines: [
          { by: 'narrator', text: 'Further on there is a plan, in order, with ticks beside it.' },
          { by: 'wall', text: 'Chapter 03: the child speaks before N names himself.' },
          { by: 'narrator', text: 'You remember it happening. The ink is older than that.' },
        ],
        effects: [{ clue: 'C34' }],
      },
      {
        id: 'notebook.unfinished',
        when: { not: { clue: 'C39' } },
        lines: [
          { by: 'narrator', text: 'The last written page has a single line on it, and then nothing.' },
          { by: 'wall', text: 'I wanted to be forgiven before I knew what I was asking forgiveness for.' },
        ],
        effects: [{ clue: 'C39' }],
      },
      {
        id: 'notebook.again',
        lines: [{ by: 'narrator', text: 'Five sources, a plan, and one line he couldn’t get past. The rest of the pages are clean.' }],
      },
    ],
  },
  {
    id: 'topDrawer',
    name: 'Top drawer',
    aliases: ['top drawer', 'upper drawer', 'first drawer', 'drawer', 'drawers', 'desk drawer'],
    when: { not: { flag: 'drawingFound' } },
    look: [
      {
        id: 'topDrawer.opened',
        lines: [
          { by: 'narrator', text: 'It sticks, and then it doesn’t. Inside is one sheet of paper, folded in half, gone soft along the fold.' },
          { by: 'narrator', text: 'It has been taken out and put back more often than anything else in this room.' },
        ],
        effects: [{ set: 'drawingFound' }],
      },
    ],
  },
  {
    id: 'drawing',
    name: 'Child’s drawing',
    aliases: ['drawing', 'childs drawing', 'child drawing', 'rumis drawing', 'folded paper', 'folded drawing', 'drawing of the door', 'pencil drawing'],
    when: { flag: 'drawingFound' },
    suggest: open({ not: { clue: 'C35' } }),
    look: [
      {
        id: 'drawing.changed',
        when: { flag: 'authorSawDrawing' },
        lines: [
          { by: 'wall', text: 'I waited until Ma came.' },
          { by: 'narrator', text: 'Under it, small, in the Author’s hand:' },
          { by: 'wall', text: 'This is what she wrote. Nothing more.' },
        ],
      },
      {
        id: 'drawing.front',
        when: firstLook('drawing'),
        lines: [
          { by: 'narrator', text: 'A door, in pencil. It is shut. She has pressed hard on the handle and gone round it twice.' },
          { by: 'narrator', text: 'There is no person in the picture. There is writing on the back. You can feel it through the paper.' },
        ],
      },
      { id: 'drawing.back', when: { not: { clue: 'C35' } }, lines: drawingBack, effects: foundDrawing },
      {
        id: 'drawing.again',
        lines: [{ by: 'narrator', text: 'A shut door, and one sentence. It doesn’t say whether anybody heard her. It doesn’t say she was angry. You had been about to add both.' }],
      },
    ],
  },
  {
    id: 'lowerDrawer',
    name: 'Lower drawer',
    aliases: ['lower drawer', 'bottom drawer', 'second drawer', 'source drawer', 'file drawer', 'folder', 'empty folder'],
    suggest: open({ any: [{ not: { clue: 'C32' } }, { all: [{ clue: 'C38' }, notSeen('lowerDrawer', 2)] }] }),
    look: [
      {
        id: 'lowerDrawer.folder',
        when: { clue: 'C38' },
        lines: [
          { by: 'narrator', text: 'There is an empty folder where the file was. The label is new.' },
          { by: 'wall', text: 'RETAINED RECORD' },
        ],
      },
      {
        id: 'lowerDrawer.sources',
        when: { not: { clue: 'C32' } },
        lines: [
          { by: 'narrator', text: 'A list of everything you have been shown tonight.' },
          { by: 'wall', text: 'Photograph. Family calendar (copied by me). Child’s drawing. One remembered conversation. My own account.' },
          { by: 'wall', text: 'PHONE DISPLAY: 17 OCT 2012 — copied from this record. It is not an independent timestamp.' },
          { by: 'narrator', text: 'You take out your phone. 03:17. It has been telling you the time all night, and somebody told it what to say.' },
        ],
        effects: foundSources,
      },
      {
        id: 'lowerDrawer.again',
        lines: [{ by: 'narrator', text: 'The list again. Five sources, and your phone, which doesn’t count.' }],
      },
    ],
  },
  {
    id: 'phone',
    name: 'Phone',
    aliases: ['phone', 'my phone', 'mobile', 'screen', 'time', 'clock', 'date'],
    suggest: open(notSeen('phone')),
    look: [
      {
        id: 'phone.copied',
        when: { clue: 'C32' },
        lines: [{ by: 'narrator', text: '03:17. 17 OCT 2012. It is a line copied out of a notebook. You put it away, and notice that you still believe it a little.' }],
      },
      {
        id: 'phone.first',
        when: firstLook('phone'),
        lines: [{ by: 'narrator', text: '03:17. 17 OCT 2012. The glass has a scratch across the corner, and the scratch is the only thing about it that has changed all night.' }],
      },
      { id: 'phone.second', lines: [{ by: 'narrator', text: 'No calls. No messages. You wait for the seven to become an eight.' }] },
    ],
  },
  {
    id: 'photograph',
    name: 'Photograph',
    aliases: ['photograph', 'photo', 'picture', 'the man at the window', 'back of the photograph', 'snapshot'],
    suggest: open(notSeen('photograph', 2)),
    look: [
      {
        id: 'photograph.first',
        when: firstLook('photograph'),
        lines: [{ by: 'narrator', text: 'The bedroom, and the man at the window in your clothes. It is the same print. Here it has a label under it, like something in a museum.' }],
      },
      {
        id: 'photograph.second',
        lines: [
          { by: 'narrator', text: 'You turn it over.' },
          { by: 'wall', text: '17 OCT 2012 — WEDNESDAY' },
          { by: 'narrator', text: 'His left cuff has no button. The photograph is quite sure of that, and of nothing else.' },
        ],
      },
    ],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    aliases: ['calendar', 'family calendar', 'copied calendar', 'thursday', 'weekday', 'circled date'],
    suggest: open({ all: [notSeen('calendar', 2), { not: { flag: 'calendarAdmitted' } }] }),
    look: [
      {
        id: 'calendar.corrected',
        when: { flag: 'calendarAdmitted' },
        lines: [
          { by: 'narrator', text: 'The Thursday has a line through it. There is new pencil underneath.' },
          { by: 'wall', text: '17 OCT 2012 — WEDNESDAY. COPIED INCORRECTLY.' },
        ],
      },
      {
        id: 'calendar.first',
        when: firstLook('calendar'),
        lines: [
          { by: 'narrator', text: 'October, ruled by hand. It is the one from the bedroom wall, or that one was this.' },
          { by: 'wall', text: '17 OCT — THURSDAY' },
        ],
      },
      { id: 'calendar.second', lines: [{ by: 'narrator', text: 'Thursday. The photograph says Wednesday. Only one of them was written by somebody who was copying.' }] },
    ],
  },
  {
    id: 'page',
    name: 'Page with two columns',
    aliases: ['page', 'page with two columns', 'two columns', 'columns', 'two column page', 'evidence page', 'ruled page', 'second column', 'first column'],
    suggest: open(notSeen('page', 2)),
    look: [
      {
        id: 'page.changed',
        when: { flag: 'leftOpen' },
        lines: [
          { by: 'narrator', text: 'Something has been written beside the second column. The pencil is still warm from somebody’s hand.' },
          { by: 'wall', text: 'UNKNOWN IS NOT THE SAME AS FALSE.' },
        ],
      },
      {
        id: 'page.first',
        when: { not: { clue: 'C40' } },
        lines: [
          { by: 'narrator', text: 'Somebody has ruled a line down the middle of it and put one thing on each side.' },
          { by: 'wall', text: 'OBSERVED: The door remained closed.' },
          { by: 'wall', text: 'NOT KNOWN: What he thought while it was closed.' },
        ],
        effects: [{ clue: 'C40' }],
      },
      { id: 'page.second', lines: [{ by: 'narrator', text: 'One line on each side. The right-hand column has been given much more room.' }] },
    ],
  },
  {
    id: 'author',
    name: 'The person at the desk',
    aliases: ['author', 'the author', 'person at the desk', 'man at the desk', 'person', 'man', 'somebody', 'seated person', 'his face', 'writer'],
    look: [
      { id: 'author.standing', when: deciding, lines: [{ by: 'narrator', text: 'Standing, he is exactly as tall as you are. He is looking at the file. He has kept hold of the pencil.' }] },
      {
        id: 'author.first',
        when: firstLook('author'),
        lines: [
          { by: 'narrator', text: 'He has his back to you. There is grey in his hair, above the collar. The leather of the chair has worn to the shape of him.' },
          { by: 'narrator', text: 'You move to one side to see his face. He is already bending to look at something in the light.' },
        ],
      },
      {
        id: 'author.second',
        when: { flag: 'authorSpoke' },
        lines: [{ by: 'narrator', text: 'He turns a page, and waits, and turns it back. He holds the pencil the way you do, too near the point.' }],
      },
      { id: 'author.waiting', lines: [{ by: 'narrator', text: 'He knows you are there. He seems to be waiting for you to read something first.' }] },
    ],
  },
  {
    id: 'n',
    name: 'N',
    aliases: ['n', 'tall man', 'coat', 'dark coat', 'his sleeve', 'torn sleeve'],
    when: { flag: 'nHere' },
    look: [
      {
        id: 'n.changed',
        when: { flag: 'nSawPhotograph' },
        lines: [{ by: 'narrator', text: 'He is turning his own left cuff round and round, looking for the place where a button would go.' }],
      },
      {
        id: 'n.first',
        when: firstLook('n'),
        lines: [{ by: 'narrator', text: 'He stands where the light stops. You could count the threads in his torn sleeve before. Now you have to look for the tear.' }],
      },
      {
        id: 'n.second',
        lines: [
          { by: 'n', text: 'I got up.' },
          { by: 'narrator', text: 'He seems to listen to how that sounds.' },
          { by: 'n', text: 'I was going to.' },
        ],
      },
    ],
  },
  {
    id: 'file',
    name: 'The fourth file',
    aliases: ['file', 'fourth file', 'the fourth file', 'entry 04', 'fourth entry', 'witness file', 'witness', 'label', 'copy', 'note in the file'],
    when: { flag: 'fileReady' },
    look: [
      {
        id: 'file.first',
        when: { not: { clue: 'C38' } },
        lines: [
          { by: 'narrator', text: 'It is thin. There are two of them, the file and a copy, one on top of the other.' },
          { by: 'wall', text: 'ENTRY 04 — WITNESS' },
          { by: 'wall', text: 'STATUS: UNASSIGNED' },
          { by: 'narrator', text: 'A slip of paper has been pinned inside the cover.' },
          { by: 'wall', text: 'The witness records what remains. The witness does not determine what happened.' },
        ],
        effects: [{ clue: 'C38' }, { resolve: 'Q12' }],
      },
      { id: 'file.second', lines: [{ by: 'narrator', text: 'Unassigned. There is a line for a name. It has been left for you, or it has been left.' }] },
    ],
  },
  {
    id: 'child',
    name: 'The child',
    aliases: ['child', 'the child', 'girl', 'little girl', 'rumi', 'sister', 'my sister', 'doorway'],
    when: deciding,
    look: [
      {
        id: 'child.first',
        when: firstLook('child'),
        lines: [
          { by: 'narrator', text: 'She is smaller than her voice was. She has come as far as the doorway and stopped there, because nobody has said she can come in.' },
          { by: 'child', text: 'I waited until Ma came.' },
          { by: 'narrator', text: 'She isn’t complaining. She is telling you how it went.' },
        ],
      },
      { id: 'child.second', lines: [{ by: 'narrator', text: 'She shifts her weight from one foot to the other. She is very good at waiting.' }] },
    ],
  },
  {
    id: 'chair',
    name: 'Empty chair',
    aliases: ['chair', 'empty chair', 'authors chair', 'leather chair', 'seat'],
    when: deciding,
    suggest: notSeen('chair'),
    look: [{ id: 'chair.empty', lines: [{ by: 'narrator', text: 'The seat is still pressed down where he was sitting. The lamp is on. Anybody could sit there and go on with it.' }] }],
  },
];
