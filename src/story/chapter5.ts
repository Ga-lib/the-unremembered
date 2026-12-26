import type { ClueDef, Condition, EventDef, Line, QuestionDef, SceneDef } from '../engine/types';
import { chapter5Actions } from './chapter5.actions';
import { chapter5Endings } from './chapter5.endings';
import { chapter5Objects } from './chapter5.objects';
import { chapter5Thresholds } from './thresholds';

const TIME = '17 Oct 2012, 03:17';

const contradiction = (id: string, a: string, b: string): EventDef => ({
  id: `ch5.${id}`,
  when: { all: [{ clue: a }, { clue: b }] },
  response: {
    id: `event.${id}`,
    lines: [],
    effects: [{ clue: id }, { add: ['contradictionIndex', 1], id }, ...(id === 'X11' ? [{ add: ['authorAwareness', 1] as ['authorAwareness', number], id: 'X11.authorAwareness' }] : [])],
  },
});
const event = (id: string, when: Condition, lines: Line[], effects: EventDef['response']['effects']): EventDef => ({ id: `ch5.${id}`, when, response: { id: `event.${id}`, lines, effects } });

export const workroom: SceneDef = {
  id: 'ch5.workroom',
  chapter: 5,
  title: 'The Author’s Room',
  inWorldTime: TIME,
  intro: [
    { by: 'narrator', text: 'You are on the other side of the glass. It is only a room. There is a desk, and a lamp, and paper all over the floor.' },
    { by: 'narrator', text: 'Somebody is sitting at the desk with his back to you. He goes on writing.' },
    { by: 'narrator', text: 'Beside him a notebook lies open. You can read it from here, because the handwriting is yours.' },
  ],
  objects: chapter5Objects,
  characters: [
    { id: 'fourth', name: 'the voice', aliases: ['voice', 'the voice', 'fourth', 'the fourth', 'the fourth person'], when: { flag: 'fileReady' } },
  ],
  actions: chapter5Actions,
  // Each step is listed before the one that leads to it, so that no two of them happen in the same turn.
  events: [
    ...chapter5Endings,
    event('decision', { flag: 'fileRead' }, [
      { by: 'narrator', text: 'The lamp flickers once. The notebook closes. Nobody is near it.' },
      { by: 'narrator', text: 'The Author gets up. It takes him longer than it would take you. N is looking at the file.' },
      { by: 'narrator', text: 'There is a doorway on the right, where there was wall, and a small girl is standing in it with a folded paper in her hand. She comes in as far as the desk, lays the drawing beside the photograph, moves it until it is straight, and goes back to where she was.' },
      { by: 'narrator', text: 'Nobody speaks. Your phone still reads 03:17. They are waiting for you to do something with the file.' },
    ], [{ set: 'deciding' }]),
    event('fileRead', { clue: 'C38' }, [], [{ set: 'fileRead' }]),
    event('fileReady', { flag: 'nHere' }, [
      { by: 'narrator', text: 'The lower drawer slides open. There is a file in it that you would have seen before. The voice from the empty chair is in this room too.' },
      { by: 'fourth', text: 'The record is ready.' },
      { by: 'galib', text: 'Ready for what?' },
      { by: 'fourth', text: 'For you to decide what remains.' },
      { by: 'n', text: 'If you let it choose everything, nothing will remain yours.' },
      { by: 'narrator', text: 'The Author takes the file out and puts it under the lamp, square to the edge. He says the next thing to the desk.' },
      { by: 'author', text: 'I wanted to be forgiven before I knew what I was asking forgiveness for.' },
    ], [{ set: 'fileReady' }, { clue: 'C39' }]),
    event('nEnters', { flag: 'rumiNamed' }, [
      { by: 'narrator', text: 'N is standing at the edge of the light. You didn’t hear him come through. He is looking at the notebook.' },
      { by: 'n', text: 'I got up.' },
      { by: 'narrator', text: 'He stops.' },
      { by: 'n', text: 'No. I was going to.' },
      { by: 'narrator', text: 'He looks at you, the way people look at a clock.' },
      { by: 'n', text: 'Which came first?' },
      { by: 'narrator', text: 'The Author could tell him. He turns a page.' },
    ], [{ set: 'nHere' }, { clue: 'C37' }]),
    event('rumiNamed', { all: [{ clue: 'C35' }, { flag: 'authorSpoke' }] }, [
      { by: 'author', text: 'She drew it the next morning. She was seven.' },
      { by: 'narrator', text: 'He has stopped writing.' },
      { by: 'galib', text: 'Rumi.' },
      { by: 'narrator', text: 'It is the first time tonight that anybody has said her name. She is your sister. You knew that, the way you know which stair creaks.' },
      { by: 'author', text: 'I can tell you that she waited. I can’t tell you what I was doing.' },
    ], [{ set: 'rumiNamed' }]),
    event('authorSpeaks', { clue: 'C32' }, [
      { by: 'author', text: 'You found the sources.' },
      { by: 'narrator', text: 'It is your voice, with more years in it. He doesn’t turn round.' },
      { by: 'galib', text: 'You wrote all this? Who are you?' },
      { by: 'author', text: 'The person who arranged them.' },
      { by: 'narrator', text: 'He turns a page.' },
      { by: 'author', text: 'I wanted an answer. I wrote too much around the gaps.' },
    ], [{ set: 'authorSpoke' }, { resolve: 'Q13' }, { question: 'Q14' }]),
    contradiction('X10', 'C32', 'C33'),
    contradiction('X11', 'C34', 'C16'),
    contradiction('X12', 'C35', 'C39'),
    contradiction('X13', 'C30', 'C38'),
    contradiction('X14', 'C37', 'C21'),
    ...chapter5Thresholds,
  ],
};

const BEFORE = 'Before tonight';
export const chapter5Clues: ClueDef[] = [
  { id: 'C32', section: 'evidence', title: 'The list of sources', text: '“Sources used: photograph; family calendar (copied by me); child’s drawing; one remembered conversation; my own account.” The date on your phone was copied from the same record. “It is not an independent timestamp.”', source: 'The notebook on the desk', kind: 'observation', inWorldTime: BEFORE, related: ['C33'] },
  { id: 'C33', section: 'statements', title: 'What he can’t record', text: '“I can record that the door stayed shut. I cannot record what he believed he heard.”', source: 'The notebook on the desk', kind: 'claim', inWorldTime: BEFORE, related: ['C32'] },
  { id: 'C34', section: 'evidence', title: 'Written beforehand', text: '“Chapter 03: the child speaks before N names himself.” It happened in that order. It was written down first.', source: 'The notebook on the desk', kind: 'observation', inWorldTime: BEFORE, related: ['C16'] },
  { id: 'C35', section: 'evidence', title: 'Rumi’s drawing', text: 'A pencil drawing of a closed bedroom door. On the back: “I waited until Ma came.”', source: 'The top drawer of the desk', kind: 'observation', inWorldTime: 'The morning of 17 Oct 2012', related: ['C21'] },
  { id: 'C36', section: 'statements', title: 'The first sound', text: '“I remember the promise as ‘after the first sound.’ I cannot prove that wording.” The child said it was the second.', source: 'The Author', kind: 'claim', inWorldTime: 'Many years later', related: ['C16', 'C18'] },
  { id: 'C37', section: 'statements', title: 'Which came first', text: '“I got up. No. I was going to. Which came first?”', source: 'N', kind: 'claim', inWorldTime: TIME, related: ['C21', 'C22'] },
  { id: 'C38', section: 'evidence', title: 'The fourth file', text: '“ENTRY 04 — WITNESS. STATUS: UNASSIGNED.” The note inside says that the witness records what remains, and doesn’t determine what happened.', source: 'The file from the lower drawer', kind: 'observation', inWorldTime: BEFORE, related: ['C26', 'C30'] },
  { id: 'C39', section: 'statements', title: 'The unfinished line', text: '“I wanted to be forgiven before I knew what I was asking forgiveness for.”', source: 'The Author', kind: 'claim', inWorldTime: BEFORE, related: ['C35'] },
  { id: 'C40', section: 'evidence', title: 'Two columns', text: '“OBSERVED: The door remained closed. NOT KNOWN: What he thought while it was closed.”', source: 'The ruled page on the desk', kind: 'observation', inWorldTime: BEFORE, related: ['C33'] },
];

export const chapter5Contradictions: ClueDef[] = [
  { id: 'X10', section: 'contradictions', title: 'Five sources and a gap', text: 'He lists everything he used. He also says that none of it can tell him what you thought.', source: 'the list of sources and the page facing it', kind: 'conflict', inWorldTime: TIME, related: ['C32', 'C33'] },
  { id: 'X11', section: 'contradictions', title: 'In the wrong order', text: 'You heard the child speak tonight. The notebook had already said that she would.', source: 'the notebook and the child', kind: 'conflict', inWorldTime: TIME, related: ['C34', 'C16'] },
  { id: 'X12', section: 'contradictions', title: 'What she wrote, what he heard', text: 'She wrote one plain sentence. He has been asking it for forgiveness. Don’t give her a reason that she didn’t give.', source: 'Rumi’s drawing and the Author', kind: 'conflict', inWorldTime: TIME, related: ['C35', 'C39'] },
  { id: 'X13', section: 'contradictions', title: 'It only keeps things', text: 'The voice can’t make anything true. Its file decides what will be left to read.', source: 'the voice and the fourth file', kind: 'conflict', inWorldTime: TIME, related: ['C30', 'C38'] },
  { id: 'X14', section: 'contradictions', title: 'One of them hasn’t changed', text: 'N’s account is different every time he gives it. Hers has been the same since she wrote it down.', source: 'N and the note in the envelope', kind: 'conflict', inWorldTime: TIME, related: ['C37', 'C21'] },
];

export const chapter5Questions: QuestionDef[] = [
  { id: 'Q14', text: 'What were you thinking while the door was closed?' },
];
