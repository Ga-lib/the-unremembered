import type { ClueDef, QuestionDef, SceneDef } from '../engine/types';
import { chapter5Objects } from './chapter5.objects';
import { chapter5Actions } from './chapter5.actions';
import { chapter5Endings } from './chapter5.endings';

const TIME = '17 Oct 2012, 03:17';

export const workroom: SceneDef = {
  id: 'ch5.workroom',
  chapter: 5,
  title: 'The Author’s Room',
  inWorldTime: TIME,
  intro: [
    { by: 'narrator', text: 'You enter the reflected room.' },
    { by: 'narrator', text: 'A wooden desk stands beneath a lamp.' },
    { by: 'narrator', text: 'Papers cover the floor.' },
    { by: 'narrator', text: 'A notebook lies open.' },
    { by: 'narrator', text: 'The handwriting resembles yours.' },
    { by: 'narrator', text: 'The phone is in your pocket.' },
    { by: 'narrator', text: 'Its screen still reads:' },
    { by: 'wall', text: '03:17' },
    { by: 'wall', text: '17 OCT 2012' },
    { by: 'narrator', text: 'The Author’s room has no visible windows.' },
  ],
  objects: chapter5Objects,
  characters: [{
    id: 'fourth', name: 'the voice',
    aliases: ['voice', 'the voice', 'fourth', 'the fourth', 'the fourth person', 'empty place'],
    when: { flag: 'fileReady' },
  }],
  actions: chapter5Actions,
  events: [
    ...chapter5Endings,
    {
      id: 'ch5.decision', when: { flag: 'decisionNext' },
      response: { id: 'event.decision', lines: [
        { by: 'narrator', text: 'The Author stands.' },
        { by: 'narrator', text: 'N looks at the fourth file.' },
        { by: 'narrator', text: 'The Child appears in the doorway.' },
        { by: 'narrator', text: 'Nobody speaks immediately.' },
      ], effects: [{ set: 'deciding' }] },
    },
    {
      id: 'ch5.decisionNext', when: { clue: 'C38' },
      response: { id: 'event.decisionNext', lines: [], effects: [{ set: 'decisionNext' }] },
    },
    {
      id: 'ch5.fileReady', when: { flag: 'fileNext' },
      response: { id: 'event.fileReady', lines: [
        { by: 'fourth', text: 'The record is ready.' },
        { by: 'galib', text: 'Ready for what?' },
        { by: 'fourth', text: 'For you to decide what remains.' },
        { by: 'n', text: 'If you let it choose everything, nothing will remain yours.' },
        { by: 'author', text: 'I wanted to be forgiven before I knew what I was asking forgiveness for.' },
      ], effects: [{ set: 'fileReady' }, { clue: 'C39' }] },
    },
    {
      id: 'ch5.fileNext', when: { flag: 'nHere' },
      response: { id: 'event.fileNext', lines: [], effects: [{ set: 'fileNext' }] },
    },
    {
      id: 'ch5.nEnters', when: { all: [{ flag: 'authorSpoke' }, { clue: 'C35' }] },
      response: { id: 'event.nEnters', lines: [
        { by: 'narrator', text: 'N enters the room.' },
        { by: 'n', text: 'I got up.' },
        { by: 'n', text: 'No. I was going to.' },
        { by: 'n', text: 'Which came first?' },
      ], effects: [{ set: 'nHere' }, { clue: 'C37' }] },
    },
    {
      id: 'ch5.authorSpeaks', when: { clue: 'C32' },
      response: { id: 'event.authorSpeaks', lines: [
        { by: 'author', text: 'You found the sources.' },
        { by: 'galib', text: 'You wrote all this?' },
        { by: 'author', text: 'I arranged what remained.' },
        { by: 'galib', text: 'Why?' },
        { by: 'author', text: 'I wanted an answer.' },
        { by: 'galib', text: 'Did you find one?' },
        { by: 'author', text: 'Not the one I wanted.' },
        { by: 'author', text: 'I wrote too much around the gaps.' },
      ], effects: [{ set: 'authorSpoke' }] },
    },
    {
      id: 'ch5.X10', when: { all: [{ clue: 'C32' }, { clue: 'C33' }] },
      response: { id: 'event.X10', lines: [], effects: [{ clue: 'X10' }, { add: ['contradictionIndex', 1], id: 'X10' }] },
    },
    {
      id: 'ch5.X11', when: { all: [{ clue: 'C34' }, { clue: 'C16' }] },
      response: { id: 'event.X11', lines: [], effects: [
        { clue: 'X11' }, { add: ['contradictionIndex', 1], id: 'X11' },
        { add: ['authorAwareness', 1], id: 'X11.authorAwareness' },
      ] },
    },
    {
      id: 'ch5.X12', when: { all: [{ clue: 'C35' }, { clue: 'C39' }] },
      response: { id: 'event.X12', lines: [], effects: [{ clue: 'X12' }, { add: ['contradictionIndex', 1], id: 'X12' }] },
    },
    {
      id: 'ch5.X13', when: { all: [{ clue: 'C30' }, { clue: 'C38' }] },
      response: { id: 'event.X13', lines: [], effects: [{ clue: 'X13' }, { add: ['contradictionIndex', 1], id: 'X13' }] },
    },
    {
      id: 'ch5.X14', when: { all: [{ clue: 'C37' }, { clue: 'C21' }] },
      response: { id: 'event.X14', lines: [], effects: [{ clue: 'X14' }, { add: ['contradictionIndex', 1], id: 'X14' }] },
    },
  ],
};

export const chapter5Clues: ClueDef[] = [
  { id: 'C32', section: 'evidence', title: "Author's Source List", text: 'Sources used: photograph; family calendar (copied by me); child's drawing; one remembered conversation; my own account.\n\nPHONE DISPLAY: 17 OCT 2012 — copied from this record. It is not an independent timestamp.', source: 'Notebook', kind: 'observation', inWorldTime: 'Written before the current playthrough' },
  { id: 'C33', section: 'statements', title: 'The Missing Certainty', text: 'I can record that the door stayed shut. I cannot record what he believed he heard.', source: 'Notebook', kind: 'claim', inWorldTime: 'Adult Galib’s preparation' },
  { id: 'C34', section: 'evidence', title: 'Prewritten Scene', text: 'Chapter 03: the child speaks before N names himself.', source: 'Notebook', kind: 'observation', inWorldTime: 'Written before the current playthrough' },
  { id: 'C35', section: 'evidence', title: 'Rumi’s Drawing', text: 'A pencil drawing of a closed bedroom door. On the back: “I waited until Ma came.”', source: 'Desk drawer', kind: 'observation', inWorldTime: 'Morning, 17 October 2012' },
  { id: 'C36', section: 'statements', title: 'The Promise Fragment', text: 'I remember the promise as ‘after the first sound.’ I cannot prove that wording.', source: 'Author', kind: 'claim', inWorldTime: 'Adult Galib’s later recollection' },
  { id: 'C37', section: 'statements', title: 'N’s Lost Sequence', text: 'I got up. No. I was going to. Which came first?', source: 'N', kind: 'claim', inWorldTime: 'Current rehearsal, after the fourth file is opened' },
  { id: 'C38', section: 'evidence', title: 'The Fourth File’s Label', text: 'ENTRY 04 — WITNESS\nSTATUS: UNASSIGNED', source: 'File drawer', kind: 'observation', inWorldTime: 'Adult Galib’s preparation' },
  { id: 'C39', section: 'statements', title: 'Author’s Unfinished Line', text: 'I wanted to be forgiven before I knew what I was asking forgiveness for.', source: 'Notebook', kind: 'claim', inWorldTime: 'Adult Galib’s preparation' },
  { id: 'C40', section: 'evidence', title: 'The Two-Column Page', text: 'OBSERVED: The door remained closed.\n\nNOT KNOWN: What he thought while it was closed.', source: 'Evidence table', kind: 'observation', inWorldTime: 'Adult Galib’s preparation' },
];

export const chapter5Contradictions: ClueDef[] = [
  { id: 'X10', section: 'contradictions', title: 'Author’s Sources vs. Author’s Uncertainty', text: 'The Author lists limited sources and admits he cannot know Galib’s exact thoughts.', source: 'C32 and C33', kind: 'conflict', inWorldTime: TIME, related: ['C32', 'C33'] },
  { id: 'X11', section: 'contradictions', title: 'Prewritten Scene vs. Current Chapter Order', text: 'The notebook describes a scene before the player experiences it.', source: 'C34 and C16', kind: 'conflict', inWorldTime: TIME, related: ['C34', 'C16'] },
  { id: 'X12', section: 'contradictions', title: 'Rumi’s Drawing vs. Author’s Guilt', text: 'Rumi’s note is simple and factual, while the Author’s guilt gives it a larger emotional meaning.', source: 'C35 and C39', kind: 'conflict', inWorldTime: TIME, related: ['C35', 'C39'] },
  { id: 'X13', section: 'contradictions', title: 'Fourth’s Limit vs. Fourth’s Authority', text: 'The Fourth says it cannot make a claim true, yet its file determines what the rehearsal retains.', source: 'C30 and C38', kind: 'conflict', inWorldTime: TIME, related: ['C30', 'C38'] },
  { id: 'X14', section: 'contradictions', title: 'N’s Deterioration vs. Child’s Stable Note', text: 'N’s sequence deteriorates, while the Child’s surviving written note remains stable.', source: 'C37 and C21', kind: 'conflict', inWorldTime: TIME, related: ['C37', 'C21'] },
];

export const chapter5Questions: QuestionDef[] = [];
