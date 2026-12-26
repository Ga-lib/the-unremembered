import type { ActionDef, Condition, Effect } from '../engine/types';
import { drawingBack, foundDrawing } from './chapter5.objects';

const deciding: Condition = { flag: 'deciding' };
/** Offered while the talking is still going on. Everything can still be typed once the file has to be decided. */
const talking: Condition = { not: deciding };
const once = (flag: string, ...needs: Condition[]): Condition => ({ all: [...needs, { not: { flag } }] });
/** One of the six things that can be done with the fourth file. The ending supplies the words. */
const final = (id: string, label: string, intents: ActionDef['intents'], flag: string, changes: Extract<Effect, { add: unknown }>['add'][], phrases: string[]): ActionDef => ({
  id, label, intents, target: 'file', phrases, when: deciding,
  responses: [{ id: `final.${flag}`, lines: [], effects: [{ set: flag }, ...changes.map((add) => ({ add, id: `${flag}.${add[0]}` }))] }],
});

export const chapter5Actions: ActionDef[] = [
  {
    id: 'turnDrawing',
    label: 'Turn the drawing over',
    intents: ['turn', 'read'],
    target: 'drawing',
    phrases: ['turn it over', 'turn the drawing over', 'turn the paper over', 'read the back', 'read the writing on the back', 'back of the drawing', 'other side of the drawing', 'unfold it'],
    when: { all: [{ looks: ['drawing', 1] }, { not: { clue: 'C35' } }] },
    suggest: true,
    responses: [
      {
        id: 'drawing.back',
        lines: drawingBack,
        effects: foundDrawing,
      },
    ],
  },
  {
    id: 'askWhy',
    label: 'Ask why he made this',
    intents: ['ask'],
    target: 'author',
    phrases: ['why', 'why did you make this', 'why did you make the rehearsal', 'why did you write this', 'why did you do this', 'what is this for', 'what is the rehearsal', 'what were you trying to remember', 'did you find an answer', 'did you find one'],
    when: once('whyAsked', { flag: 'authorSpoke' }),
    suggest: talking,
    responses: [
      {
        id: 'author.why',
        lines: [
          { by: 'galib', text: 'Why would you do this?' },
          { by: 'author', text: 'I wanted to know what I remembered. I also wanted to know what I had invented.' },
          { by: 'narrator', text: 'He says it like someone reading back a shopping list.' },
          { by: 'author', text: 'So I put it in order, and went through it. The room, the phone, the door. A rehearsal.' },
          { by: 'galib', text: 'Did you find an answer?' },
          { by: 'author', text: 'Not the one I wanted.' },
        ],
        effects: [{ set: 'whyAsked' }],
      },
    ],
  },
  {
    id: 'askGalib',
    label: 'Ask whether he is you',
    intents: ['ask'],
    target: 'author',
    phrases: ['are you galib', 'are you me', 'am i you', 'is that me', 'is he me', 'are we the same person', 'who am i', 'what is your name'],
    when: once('galibAsked', { flag: 'authorSpoke' }),
    suggest: { all: [talking, { flag: 'whyAsked' }] },
    responses: [
      {
        id: 'author.galib',
        lines: [
          { by: 'galib', text: 'Are you me?' },
          { by: 'author', text: 'I am the one who wrote this account.' },
          { by: 'narrator', text: 'You wait for the rest of the sentence. He has gone back to his page.' },
        ],
        effects: [{ set: 'galibAsked' }],
      },
    ],
  },
  {
    id: 'askChildSource',
    label: 'Ask where the child’s words came from',
    intents: ['ask'],
    target: 'author',
    phrases: ['where did the childs words come from', 'where did her words come from', 'where did you get what she says', 'what is the source for the child', 'how do you know what she said', 'did she really say that', 'where is the drawing', 'show me the drawing'],
    when: { all: [{ clue: 'C32' }, { flag: 'authorSpoke' }, { not: { clue: 'C35' } }] },
    suggest: { all: [talking, { not: { flag: 'drawingFound' } }] },
    responses: [
      {
        id: 'author.source',
        lines: [
          { by: 'galib', text: 'The child behind the door. Where did you get what she says?' },
          { by: 'narrator', text: 'He pulls open the top drawer without looking down, and puts a folded paper where the light can reach it. On one side is a pencil drawing of a door, shut. He turns it over for you.' },
          { by: 'wall', text: 'I waited until Ma came.' },
          { by: 'author', text: 'That one is hers. The rest I had to remember.' },
        ],
        effects: [{ set: 'drawingFound' }, ...foundDrawing],
      },
    ],
  },
  {
    id: 'askRumi',
    label: 'Ask whether Rumi remembers',
    intents: ['ask'],
    target: 'author',
    phrases: ['does rumi remember', 'does she remember', 'what does rumi remember', 'have you asked her', 'did you ask rumi', 'where is rumi now', 'does your sister remember', 'has she forgiven you'],
    when: once('rumiAsked', { flag: 'rumiNamed' }),
    suggest: talking,
    responses: [
      {
        id: 'author.rumi',
        lines: [
          { by: 'galib', text: 'Does she remember it?' },
          { by: 'author', text: 'I don’t have her present account. I have the drawing.' },
          { by: 'galib', text: 'You could ask her.' },
          { by: 'narrator', text: 'The pencil stops for a moment. Then it goes on.' },
        ],
        effects: [{ set: 'rumiAsked' }],
      },
    ],
  },
  {
    id: 'askPromise',
    label: 'Ask what was promised',
    intents: ['ask'],
    target: 'author',
    phrases: ['what was promised', 'what did i promise', 'what did you promise', 'was the promise real', 'ask about the promise', 'first sound or second sound', 'after the second sound', 'after the first sound', 'which sound was it'],
    when: { all: [{ flag: 'authorSpoke' }, { not: { clue: 'C36' } }] },
    suggest: { all: [talking, { flag: 'rumiAsked' }] },
    responses: [
      {
        id: 'author.promise',
        lines: [
          { by: 'galib', text: 'She said I promised to come after the second sound.' },
          { by: 'author', text: 'I remember the promise as ‘after the first sound.’ I cannot prove that wording.' },
          { by: 'narrator', text: 'One of you has it wrong, and only one of you was seven.' },
        ],
        effects: [{ clue: 'C36' }],
      },
    ],
  },
  {
    id: 'showDrawing',
    label: 'Show the Author the drawing',
    intents: ['show'],
    target: 'author',
    phrases: ['show him the drawing', 'show the author the drawing', 'show the drawing to the author', 'give him the drawing', 'give the author the drawing', 'hold up the drawing', 'ask him about the drawing'],
    when: once('authorSawDrawing', { flag: 'rumiNamed' }),
    suggest: talking,
    responses: [
      {
        id: 'author.drawing',
        lines: [
          { by: 'narrator', text: 'You hold the back of it in the light. He reads the one sentence for a long time. Then he takes the pencil and writes under it, small.' },
          { by: 'wall', text: 'This is what she wrote. Nothing more.' },
          { by: 'narrator', text: 'He seems to be saying it to the pencil.' },
        ],
        effects: [{ set: 'authorSawDrawing' }],
      },
    ],
  },
  {
    id: 'admitCalendar',
    label: 'Compare the calendar with the photograph',
    intents: ['compare'],
    target: 'calendar',
    phrases: ['compare the calendar with the photograph', 'compare the calendar and the photograph', 'compare the photograph with the calendar', 'compare the dates', 'the calendar is wrong', 'it was a wednesday', 'tell him the calendar is wrong', 'ask about the calendar', 'correct the calendar', 'why is the calendar wrong'],
    when: once('calendarAdmitted', { looks: ['calendar', 1] }, { flag: 'authorSpoke' }),
    suggest: talking,
    responses: [
      {
        id: 'calendar.admitted',
        lines: [
          { by: 'galib', text: 'Your calendar says Thursday. It was a Wednesday.' },
          { by: 'narrator', text: 'He looks up at it. You see him count.' },
          { by: 'author', text: 'I copied it at night.' },
          { by: 'narrator', text: 'He reaches across, draws a line through the Thursday, and writes underneath.' },
          { by: 'wall', text: '17 OCT 2012 — WEDNESDAY. COPIED INCORRECTLY.' },
        ],
        effects: [{ set: 'calendarAdmitted' }, { resolve: 'Q08' }],
      },
    ],
  },
  {
    id: 'readPage',
    label: 'Read the page aloud',
    intents: ['read'],
    target: 'page',
    phrases: ['read the page aloud', 'read it aloud', 'read the page to him', 'read both columns', 'read the columns aloud', 'read the first column', 'say what the page says', 'leave it open'],
    when: once('leftOpen', { clue: 'C40' }, { flag: 'authorSpoke' }),
    suggest: talking,
    responses: [
      {
        id: 'page.aloud',
        lines: [
          { by: 'galib', text: 'The door stayed closed. That’s what we know.' },
          { by: 'author', text: 'Yes.' },
          { by: 'galib', text: 'And the rest?' },
          { by: 'author', text: 'We leave it open.' },
        ],
        effects: [{ set: 'leftOpen' }],
      },
    ],
  },
  {
    id: 'askForgotten',
    label: 'Ask N what he has forgotten',
    intents: ['ask'],
    target: 'n',
    phrases: ['what have you forgotten', 'what do you remember', 'did you reach the door', 'did you get up', 'did you open the door', 'what is happening to you', 'what happened to you', 'are you all right'],
    when: once('forgottenAsked', { flag: 'nHere' }),
    suggest: talking,
    responses: [
      {
        id: 'n.forgotten',
        lines: [
          { by: 'galib', text: 'What have you lost?' },
          { by: 'n', text: 'I remember getting up. I don’t remember whether I reached the door.' },
          { by: 'narrator', text: 'He told you once that he had opened it. You don’t remind him.' },
        ],
        effects: [{ set: 'forgottenAsked' }],
      },
    ],
  },
  {
    id: 'showPhotograph',
    label: 'Show N the photograph',
    intents: ['show'],
    target: 'n',
    phrases: ['show n the photograph', 'show him the photograph', 'show the photograph to n', 'give n the photograph', 'let n see the picture', 'show n the picture', 'ask n about the photograph'],
    when: once('nSawPhotograph', { flag: 'nHere' }),
    suggest: { all: [talking, { flag: 'forgottenAsked' }] },
    responses: [
      {
        id: 'n.photograph',
        lines: [
          { by: 'narrator', text: 'N holds it close, and then further away. He puts one finger on the cuff, where the button isn’t.' },
          { by: 'n', text: 'I remember the shirt. Not the door.' },
        ],
        effects: [{ set: 'nSawPhotograph' }],
      },
    ],
  },
  {
    id: 'showDrawingToN',
    label: 'Show N the drawing',
    intents: ['show'],
    target: 'n',
    phrases: ['show n the drawing', 'show him rumis drawing', 'show the drawing to n', 'give n the drawing', 'let n see the drawing'],
    when: once('nSawDrawing', { flag: 'nHere' }),
    suggest: { all: [talking, { flag: 'nSawPhotograph' }] },
    responses: [
      {
        id: 'n.drawing',
        lines: [
          { by: 'narrator', text: 'He looks at the pencil door for a while. He puts his hand flat over it, and it covers the whole thing.' },
          { by: 'n', text: 'She drew it shut.' },
        ],
        effects: [{ set: 'nSawDrawing' }],
      },
    ],
  },
  {
    id: 'askTruth',
    label: 'Ask the voice whether it can choose the truth',
    intents: ['ask'],
    target: 'fourth',
    phrases: ['can you choose the truth', 'can you choose what is true', 'can you change what happened', 'do you decide what is true', 'who decides', 'what does the record keep', 'what happens to the file'],
    when: once('truthAsked', { flag: 'fileReady' }),
    suggest: talking,
    responses: [
      {
        id: 'fourth.truth',
        lines: [
          { by: 'galib', text: 'Can you choose what’s true?' },
          { by: 'fourth', text: 'I can choose what the record keeps. I cannot choose what happened.' },
        ],
        effects: [{ set: 'truthAsked' }],
      },
    ],
  },
  {
    id: 'askAngry',
    label: 'Ask her whether she was angry',
    intents: ['ask'],
    target: 'child',
    phrases: ['were you angry', 'were you angry with me', 'are you angry', 'was she angry', 'do you forgive me', 'i am sorry', 'im sorry', 'say sorry', 'why did you wait'],
    when: once('angryAsked', deciding),
    suggest: true,
    responses: [
      {
        id: 'child.angry',
        lines: [
          { by: 'galib', text: 'Were you angry with me?' },
          { by: 'child', text: 'I was waiting. I wanted you to come.' },
          { by: 'narrator', text: 'You wait for her to say that it’s all right. She has already answered the question.' },
        ],
        effects: [{ set: 'angryAsked' }],
      },
    ],
  },
  {
    id: 'wait',
    label: 'Wait',
    intents: ['wait', 'listen'],
    phrases: ['wait', 'stand still', 'do nothing', 'say nothing', 'listen'],
    suggest: false,
    responses: [
      {
        id: 'wait.room',
        lines: [
          { by: 'narrator', text: 'The lamp hums. A pencil moves, and stops. Whatever happens next in this room, it isn’t going to be the time.' },
        ],
      },
    ],
  },
  {
    id: 'leaveRoom',
    label: 'Go back',
    intents: ['leave'],
    phrases: ['go back', 'leave the room', 'leave', 'get out', 'find the door', 'go home', 'wake up'],
    suggest: false,
    responses: [
      {
        id: 'leave.room',
        lines: [
          { by: 'narrator', text: 'You look for the door you came in by. There is wall there, and it has been wall for some time.' },
        ],
      },
    ],
  },
  final('investigate', 'Open the file and read all of it', ['open', 'read', 'use'], 'fourthFileInvestigated', [['fourthPresence', 2], ['playerAwareness', 1]], [
    'open it', 'read it', 'open the file', 'open the fourth file', 'read the fourth file', 'read all of it', 'investigate the file', 'investigate it', 'compare the file with the source list',
  ]),
  final('hideFile', 'Hide it in the drawer', ['hide', 'close'], 'fourthFileHidden', [['memoryDebt', 2], ['fourthPresence', -1]], [
    'hide it', 'hide the file', 'hide the file in the drawer', 'put it in the drawer', 'put the file in the drawer', 'put it away', 'put the file away', 'lock it away',
  ]),
  final('destroyCopy', 'Tear up the copy', ['destroy'], 'fourthCopyDestroyed', [['memoryDebt', 1], ['identityDrift', 2]], [
    'tear it up', 'tear up the copy', 'tear the copy', 'destroy it', 'destroy the copy', 'destroy the file', 'rip it up', 'burn it',
  ]),
  final('showFileToN', 'Give the file to N', ['show'], 'fourthFileShownToN', [['nTrust', 2]], [
    'give it to n', 'show it to n', 'give the file to n', 'give n the file', 'show the file to n', 'show n the file', 'hand the file to n', 'hand it to n', 'hand n the file', 'let n read it', 'let n read the file',
  ]),
  final('ignoreFile', 'Leave it where it is', ['leave', 'refuse'], 'fourthFileIgnored', [['timelineIntegrity', 1]], [
    'leave it', 'leave it alone', 'leave it where it is', 'leave the file', 'leave the file alone', 'leave the file where it is', 'ignore it', 'ignore the file', 'dont touch it', 'dont touch the file', 'step back', 'step away from the desk',
  ]),
  final('preserveFile', 'Keep it, with the blanks left blank', ['take'], 'fourthFilePreserved', [['timelineIntegrity', 2], ['authorAwareness', 1]], [
    'keep it', 'keep the file', 'keep it with the blanks left blank', 'preserve it', 'preserve the file', 'put it beside the page', 'put the file beside the page', 'put the file beside the drawing', 'put it with the others', 'leave the blanks blank',
  ]),
];
