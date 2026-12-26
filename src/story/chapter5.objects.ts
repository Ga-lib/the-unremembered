import type { Condition, ObjectDef } from '../engine/types';

const seen = (id: string, times = 1): Condition => ({ looks: [id, times] });
const firstLook = (id: string): Condition => ({ not: seen(id) });

export const chapter5Objects: ObjectDef[] = [
  {
    id: 'desk', name: "Author's desk",
    aliases: ['desk', 'wooden desk', 'writing desk', 'desk lamp', 'work surface', 'papers', 'paper groups'],
    look: [
      { id: 'desk.first', when: firstLook('desk'), lines: [
        { by: 'narrator', text: "The desk is covered in papers. A lamp illuminates a photograph, a calendar, and a child's drawing." },
        { by: 'narrator', text: 'The rest of the room falls away beyond the light.' },
      ] },
      { id: 'desk.changed', when: { flag: 'authorSpoke' }, lines: [
        { by: 'narrator', text: 'The papers have been rearranged. A sixth space is empty.' },
        { by: 'narrator', text: 'You cannot tell what was meant to go there.' },
      ] },
      { id: 'desk.second', lines: [
        { by: 'narrator', text: 'The papers are arranged into five groups. Each group has a handwritten source label.' },
        { by: 'narrator', text: 'The lamp leaves the edges of the desk in darkness.' },
      ] },
    ],
  },
  {
    id: 'notebook', name: 'Notebook',
    aliases: ['notebook', 'open notebook', 'black notebook', 'source notes', 'handwritten notes', 'final page', 'notebook pages'],
    look: [
      { id: 'notebook.closed', when: { flag: 'deciding' }, lines: [
        { by: 'narrator', text: 'The notebook closes beneath your hand. The last page stays hidden.' },
        { by: 'narrator', text: 'You have reached the point where the record must be decided.' },
      ] },
      { id: 'notebook.sources', when: { not: { clue: 'C32' } }, lines: [
        { by: 'narrator', text: 'The notebook lists five sources:' },
        { by: 'wall', text: "Sources used: photograph; family calendar (copied by me); child's drawing; one remembered conversation; my own account." },
        { by: 'wall', text: 'PHONE DISPLAY: 17 OCT 2012 — COPIED FROM THIS RECORD. IT IS NOT AN INDEPENDENT TIMESTAMP.' },
      ], effects: [{ clue: 'C32' }] },
      { id: 'notebook.certainty', when: { not: { clue: 'C33' } }, lines: [
        { by: 'wall', text: 'I can record that the door stayed shut. I cannot record what he believed he heard.' },
        { by: 'narrator', text: 'The sentence stops where the evidence stops.' },
      ], effects: [{ clue: 'C33' }] },
      { id: 'notebook.outline', when: { not: { clue: 'C34' } }, lines: [
        { by: 'narrator', text: 'The final page contains a scene outline, written before you experienced it.' },
        { by: 'wall', text: 'Chapter 03: the child speaks before N names himself.' },
      ], effects: [{ clue: 'C34' }] },
      { id: 'notebook.unfinished', when: { not: { clue: 'C39' } }, lines: [
        { by: 'wall', text: 'I wanted to be forgiven before I knew what I was asking forgiveness for.' },
        { by: 'narrator', text: 'The handwriting is yours. The sentence has no answer beneath it.' },
      ], effects: [{ clue: 'C39' }] },
      { id: 'notebook.again', lines: [
        { by: 'narrator', text: 'The notebook holds the same five sources and the same careful gaps.' },
        { by: 'narrator', text: 'Nothing on the page can tell you what he believed.' },
      ] },
    ],
  },
  {
    id: 'topDrawer', name: 'Top drawer',
    aliases: ['top drawer', 'upper drawer', 'desk drawer', 'small drawer', 'top compartment', 'upper compartment'],
    when: { not: { flag: 'drawingFound' } },
    look: [{ id: 'topDrawer.opened', lines: [
      { by: 'narrator', text: 'The drawer slides open. A sheet of paper folded in half lies inside.' },
      { by: 'narrator', text: 'You take it out carefully.' },
    ], effects: [{ set: 'drawingFound' }] }],
  },
  {
    id: 'drawing', name: "Child's drawing",
    aliases: ['drawing', 'child drawing', 'folded drawing', 'pencil drawing', 'bedroom door picture', "Rumi's picture"],
    when: { flag: 'drawingFound' },
    look: [
      { id: 'drawing.front', when: firstLook('drawing'), lines: [
        { by: 'narrator', text: 'A closed bedroom door is drawn in pencil. The paper is folded in half.' },
        { by: 'narrator', text: 'Something is written on the other side.' },
      ] },
      { id: 'drawing.back', when: { not: { clue: 'C35' } }, lines: [
        { by: 'wall', text: 'I waited until Ma came.' },
        { by: 'narrator', text: 'The words are small and plain. You recognise the handwriting.' },
      ], effects: [{ clue: 'C35' }] },
      { id: 'drawing.changed', when: { flag: 'authorSawDrawing' }, lines: [
        { by: 'narrator', text: 'The Author has seen the drawing. Nothing has been added to it.' },
        { by: 'narrator', text: 'The words remain exactly as they were.' },
      ] },
      { id: 'drawing.again', lines: [
        { by: 'narrator', text: 'The pencil door is still closed. The paper keeps its fold.' },
        { by: 'narrator', text: 'It says nothing about what Galib heard.' },
      ] },
    ],
  },
  {
    id: 'lowerDrawer', name: 'Lower drawer',
    aliases: ['lower drawer', 'bottom drawer', 'source drawer', 'file drawer', 'wide drawer', 'lower compartment'],
    look: [
      { id: 'lowerDrawer.folder', when: { clue: 'C38' }, lines: [
        { by: 'narrator', text: 'An empty folder lies inside. Its label is clean and carefully centred.' },
        { by: 'wall', text: 'RETAINED RECORD' },
      ] },
      { id: 'lowerDrawer.sources', when: { not: { clue: 'C32' } }, lines: [
        { by: 'narrator', text: 'A list lies flat in the drawer. The phone date has been marked as copied.' },
        { by: 'wall', text: "Photograph; family calendar (copied by me); child's drawing; one remembered conversation; my own account." },
        { by: 'wall', text: 'PHONE DISPLAY: 17 OCT 2012 — COPIED FROM THIS RECORD. IT IS NOT AN INDEPENDENT TIMESTAMP.' },
      ], effects: [{ clue: 'C32' }] },
      { id: 'lowerDrawer.again', lines: [
        { by: 'narrator', text: 'The drawer is nearly empty. The folder has no papers inside.' },
        { by: 'narrator', text: 'The label is the only thing it keeps.' },
      ] },
    ],
  },
  {
    id: 'phone', name: 'Phone',
    aliases: ['phone', 'mobile phone', 'handset', 'screen', 'phone screen', 'date display', 'mobile'],
    look: [
      { id: 'phone.copied', when: { clue: 'C32' }, lines: [
        { by: 'narrator', text: 'The phone still displays 03:17 and 17 OCT 2012. You now know the date was copied from the Author’s record.' },
        { by: 'narrator', text: 'It is not an independent timestamp.' },
      ] },
      { id: 'phone.first', when: firstLook('phone'), lines: [
        { by: 'narrator', text: 'The phone displays 03:17 and 17 OCT 2012. Its screen is scratched.' },
        { by: 'narrator', text: 'The date looks certain. The glass does not.' },
      ] },
      { id: 'phone.second', lines: [
        { by: 'narrator', text: 'The display does not change. There are no active messages or calls.' },
        { by: 'narrator', text: 'The phone gives you no other time to trust.' },
      ] },
    ],
  },
  {
    id: 'photograph', name: 'Photograph',
    aliases: ['photograph', 'photo', 'picture', 'bedroom photo', 'printed photograph', 'old photograph'],
    look: [
      { id: 'photograph.first', when: firstLook('photograph'), lines: [
        { by: 'narrator', text: 'The photograph shows the original bedroom and a figure wearing Galib’s clothes.' },
        { by: 'narrator', text: 'The image is clear enough to recognise the room, but not to explain it.' },
      ] },
      { id: 'photograph.second', lines: [
        { by: 'narrator', text: 'The date reads 17 OCT 2012 — WEDNESDAY. The left cuff is missing a button.' },
        { by: 'narrator', text: 'The photograph remains silent about everything outside its frame.' },
      ] },
    ],
  },
  {
    id: 'calendar', name: 'Family calendar',
    aliases: ['calendar', 'family calendar', 'wall calendar', 'october calendar', 'date sheet', 'calendar page'],
    look: [
      { id: 'calendar.corrected', when: { flag: 'calendarAdmitted' }, lines: [
        { by: 'wall', text: '17 OCT 2012 — WEDNESDAY. COPIED INCORRECTLY.' },
        { by: 'narrator', text: 'A pencil correction sits beside the original entry.' },
      ] },
      { id: 'calendar.first', when: firstLook('calendar'), lines: [
        { by: 'narrator', text: 'The copied calendar has one date circled. The weekday is written beside it.' },
        { by: 'wall', text: '17 OCT — THURSDAY' },
      ] },
      { id: 'calendar.second', lines: [
        { by: 'narrator', text: 'The date conflicts with the photograph. The paper has not changed.' },
        { by: 'narrator', text: 'You cannot make the two records agree by looking again.' },
      ] },
    ],
  },
  {
    id: 'author', name: 'Person in the chair',
    aliases: ['author', 'person in chair', 'seated person', 'older voice', 'man at desk', 'person behind desk'],
    when: { not: { flag: 'deciding' } },
    look: [
      { id: 'author.first', when: firstLook('author'), lines: [
        { by: 'narrator', text: 'The Author sits with his back to you. His face is hidden.' },
        { by: 'author', text: 'You found the sources.' },
      ] },
      { id: 'author.second', lines: [
        { by: 'narrator', text: 'He turns a page without turning around. The voice sounds like yours, but older.' },
        { by: 'author', text: 'I wanted an answer. I wrote too much around the gaps.' },
      ] },
    ],
  },
  {
    id: 'chair', name: 'Empty chair',
    aliases: ['empty chair', 'author chair', 'leather chair', 'desk chair', 'worn chair', 'seat behind desk'],
    when: { flag: 'deciding' },
    look: [{ id: 'chair.empty', lines: [
      { by: 'narrator', text: 'The chair is empty. The leather is worn at the edges.' },
      { by: 'narrator', text: 'A faint impression remains in the seat.' },
    ] }],
  },
  {
    id: 'page', name: 'Page with two columns',
    aliases: ['two column page', 'evidence page', 'two columns', 'evidence sheet', 'observed page', 'unknown column'],
    look: [
      { id: 'page.first', when: { not: { clue: 'C40' } }, lines: [
        { by: 'wall', text: 'OBSERVED: The door remained closed.' },
        { by: 'wall', text: 'NOT KNOWN: What he thought while it was closed.' },
      ], effects: [{ clue: 'C40' }] },
      { id: 'page.changed', when: { flag: 'leftOpen' }, lines: [
        { by: 'narrator', text: 'A handwritten mark has appeared beside the second column.' },
        { by: 'wall', text: 'UNKNOWN IS NOT THE SAME AS FALSE.' },
      ] },
      { id: 'page.second', lines: [
        { by: 'narrator', text: 'The page keeps observed events apart from unknown thoughts.' },
        { by: 'narrator', text: 'The columns do not fill the gap between them.' },
      ] },
    ],
  },
  {
    id: 'n', name: 'N',
    aliases: ['n', 'him', 'man beside desk', 'torn sleeve', 'figure by desk', 'coat sleeve'],
    when: { flag: 'nHere' },
    look: [
      { id: 'n.first', when: firstLook('n'), lines: [
        { by: 'narrator', text: 'N stands beside the desk. His left sleeve is torn.' },
        { by: 'narrator', text: 'He looks at the notebook as if it might correct him.' },
      ] },
      { id: 'n.changed', when: { flag: 'nSawPhotograph' }, lines: [
        { by: 'narrator', text: 'He looks at the missing cuff button in the photograph.' },
        { by: 'n', text: 'I remember the shirt. Not the door.' },
      ] },
      { id: 'n.second', lines: [
        { by: 'n', text: 'I got up.' },
        { by: 'n', text: 'I was going to.' },
      ] },
    ],
  },
  {
    id: 'file', name: 'Fourth file',
    aliases: ['fourth file', 'entry four', 'entry 04', 'witness file', 'unassigned file', 'fourth entry'],
    when: { flag: 'fileReady' },
    look: [
      { id: 'file.first', when: { not: { clue: 'C38' } }, lines: [
        { by: 'wall', text: 'ENTRY 04 — WITNESS' },
        { by: 'wall', text: 'STATUS: UNASSIGNED' },
      ], effects: [{ clue: 'C38' }] },
      { id: 'file.second', lines: [
        { by: 'narrator', text: 'A small note sits inside the file. It is written in a hand you cannot place.' },
        { by: 'wall', text: 'The witness records what remains. The witness does not determine what happened.' },
      ] },
    ],
  },
  {
    id: 'child', name: 'Child',
    aliases: ['child', 'girl in doorway', 'small figure', 'girl with drawing', 'child at doorway', 'rumi'],
    when: { flag: 'deciding' },
    look: [
      { id: 'child.first', when: firstLook('child'), lines: [
        { by: 'narrator', text: 'She stands in the doorway with the drawing held in both hands.' },
        { by: 'child', text: 'I waited until Ma came.' },
      ] },
      { id: 'child.second', lines: [
        { by: 'narrator', text: 'She stays in the doorway. The drawing is still folded in half.' },
        { by: 'child', text: 'This is what I wrote.' },
      ] },
    ],
  },
];
