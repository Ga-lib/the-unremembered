import type { ActionDef } from '../engine/types';

export const chapter5Actions: ActionDef[] = [
  {
    id: 'askWhy', label: 'Ask why he made it', intents: ['ask'], target: 'author',
    phrases: ['why did you make this', 'why did you make the rehearsal', 'why did you write this account', 'what were you trying to remember', 'what were you trying to find out', 'why did you arrange these events'],
    when: { all: [{ flag: 'authorSpoke' }, { not: { flag: 'whyAsked' } }] },
    responses: [{ id: 'author.why', lines: [
      { by: 'galib', text: 'Why?' },
      { by: 'author', text: 'I wanted to know what I remembered. I also wanted to know what I had invented.' },
    ], effects: [{ set: 'whyAsked' }] }],
  },
  {
    id: 'askGalib', label: 'Ask whether he is Galib', intents: ['ask'], target: 'author',
    phrases: ['are you galib', 'are you the person who lived this', 'are you the one in the account', 'did you write this as galib', 'is this your own story', 'who are you in this account'],
    when: { all: [{ flag: 'authorSpoke' }, { not: { flag: 'galibAsked' } }] }, suggest: false,
    responses: [{ id: 'author.galib', lines: [
      { by: 'galib', text: 'Are you Galib?' },
      { by: 'author', text: 'I am the one who wrote this account.' },
    ], effects: [{ set: 'galibAsked' }] }],
  },
  {
    id: 'askRumi', label: 'Ask whether Rumi remembers', intents: ['ask'], target: 'author',
    phrases: ['does rumi remember', 'does rumi remember what happened', 'what does rumi remember now', 'has rumi told you what she remembers', 'do you know what rumi remembers', 'can rumi confirm the drawing'],
    when: { all: [{ clue: 'C35' }, { flag: 'authorSpoke' }, { not: { flag: 'rumiAsked' } }] },
    responses: [{ id: 'author.rumi', lines: [
      { by: 'galib', text: 'Does Rumi remember?' },
      { by: 'author', text: "I don't have her present account. I have the drawing." },
    ], effects: [{ set: 'rumiAsked' }] }],
  },
  {
    id: 'askPromise', label: 'Ask whether the promise was real', intents: ['ask'], target: 'author',
    phrases: ['was the promise real', 'did you make that promise', 'what was the promise', 'did you promise after the first sound', 'can you prove the promise wording', 'was it really after the first sound'],
    when: { all: [{ flag: 'authorSpoke' }, { not: { clue: 'C36' } }] },
    responses: [{ id: 'author.promise', lines: [
      { by: 'galib', text: 'Was the promise real?' },
      { by: 'author', text: "I remember the promise as ‘after the first sound.’ I cannot prove that wording." },
    ], effects: [{ clue: 'C36' }] }],
  },
  {
    id: 'askChildSource', label: 'Ask the Author for the drawing', intents: ['ask'], target: 'author',
    phrases: ['show me the childs drawing', 'where is the drawing from', 'give me the drawing', 'let me see the other side', 'show me what the child wrote', 'can i see the folded paper'],
    when: { all: [{ clue: 'C32' }, { flag: 'authorSpoke' }, { not: { clue: 'C35' } }] },
    responses: [{ id: 'author.source', lines: [
      { by: 'narrator', text: 'The Author opens the top drawer without turning round. He slides the folded drawing across to you.' },
      { by: 'narrator', text: 'The front shows a closed bedroom door in pencil.' },
      { by: 'wall', text: 'I waited until Ma came.' },
    ], effects: [{ set: 'drawingFound' }, { clue: 'C35' }] }],
  },
  {
    id: 'showDrawing', label: 'Show the drawing to the Author', intents: ['show'], target: 'author',
    phrases: ['show the drawing to the author', 'let the author see the drawing', 'hold up the childs drawing', 'give the drawing to the author', 'show him what rumi wrote', 'ask him to look at the drawing'],
    when: { all: [{ clue: 'C35' }, { flag: 'authorSpoke' }, { not: { flag: 'authorSawDrawing' } }] },
    responses: [{ id: 'author.drawing', lines: [
      { by: 'narrator', text: 'You slide the drawing across the desk. The Author looks at both sides without touching it.' },
      { by: 'author', text: 'I have seen it.' },
    ], effects: [{ set: 'authorSawDrawing' }] }],
  },
  {
    id: 'admitCalendar', label: 'Ask the Author to correct the calendar', intents: ['compare', 'ask'], target: 'calendar',
    phrases: ['compare the calendar with the photograph', 'ask the author about the wrong weekday', 'tell the author the calendar is wrong', 'correct the copied calendar date', 'show the author the date conflict', 'ask him to admit the calendar error'],
    when: { all: [{ flag: 'authorSpoke' }, { not: { flag: 'calendarAdmitted' } }] },
    responses: [{ id: 'calendar.admitted', lines: [
      { by: 'narrator', text: 'The Author takes the pencil. He writes beside the copied date.' },
      { by: 'wall', text: '17 OCT 2012 — WEDNESDAY. COPIED INCORRECTLY.' },
    ], effects: [{ set: 'calendarAdmitted' }] }],
  },
  {
    id: 'readPage', label: 'Read the evidence page aloud', intents: ['read'], target: 'page',
    phrases: ['read the evidence page aloud', 'read both columns to the author', 'read the two column page', 'say what the evidence page says', 'read the known and unknown parts', 'read the page and leave it open'],
    when: { all: [{ flag: 'authorSpoke' }, { not: { flag: 'leftOpen' } }] },
    responses: [{ id: 'page.aloud', lines: [
      { by: 'galib', text: "The door stayed closed. That's what we know." },
      { by: 'author', text: 'Yes.' },
      { by: 'galib', text: 'And the rest?' },
      { by: 'author', text: 'We leave it open.' },
    ], effects: [{ clue: 'C40' }, { set: 'leftOpen' }] }],
  },
  {
    id: 'askForgotten', label: 'Ask N what he has forgotten', intents: ['ask'], target: 'n',
    phrases: ['what have you forgotten', 'what do you remember about getting up', 'did you reach the door', 'do you remember going to the door', 'ask n what happened next', 'what happened after you got up'],
    when: { all: [{ flag: 'nHere' }, { not: { flag: 'forgottenAsked' } }] },
    responses: [{ id: 'n.forgotten', lines: [
      { by: 'galib', text: 'What have you forgotten?' },
      { by: 'n', text: "I remember getting up. I don't remember whether I reached the door." },
    ], effects: [{ set: 'forgottenAsked' }] }],
  },
  {
    id: 'showPhotograph', label: 'Show N the photograph', intents: ['show'], target: 'n',
    phrases: ['show n the photograph', 'show him the bedroom photo', 'hold the photograph up to n', 'let n see the picture', 'point out the missing cuff button', 'show n the old photograph'],
    when: { all: [{ flag: 'nHere' }, { not: { flag: 'nSawPhotograph' } }] },
    responses: [{ id: 'n.photograph', lines: [
      { by: 'narrator', text: 'You show N the photograph. His eyes stop at the left cuff.' },
      { by: 'n', text: 'I got up.' },
      { by: 'n', text: 'No. I was going to.' },
    ], effects: [{ set: 'nSawPhotograph' }] }],
  },
  {
    id: 'askTruth', label: 'Ask the Fourth whether it can choose the truth', intents: ['ask'], target: 'fourth',
    phrases: ['can you choose the truth', 'can the record decide what happened', 'can you make the account true', 'do you choose what is true', 'can you decide the truth for me', 'ask the fourth what it can choose'],
    when: { all: [{ flag: 'fileReady' }, { not: { flag: 'truthAsked' } }] },
    responses: [{ id: 'fourth.truth', lines: [
      { by: 'galib', text: 'Can you choose the truth?' },
      { by: 'fourth', text: 'I can choose what the record keeps. I cannot choose what happened.' },
    ], effects: [{ set: 'truthAsked' }] }],
  },
  {
    id: 'askAngry', label: 'Ask the Child whether she was angry', intents: ['ask'], target: 'child',
    phrases: ['were you angry', 'were you angry with me', 'did you feel angry while waiting', 'were you upset that i did not come', 'what did you want while you waited', 'ask the child how she felt'],
    when: { all: [{ flag: 'deciding' }, { not: { flag: 'angryAsked' } }] },
    responses: [{ id: 'child.angry', lines: [
      { by: 'galib', text: 'Were you angry?' },
      { by: 'child', text: 'I was waiting. I wanted you to come.' },
    ], effects: [{ set: 'angryAsked' }] }],
  },
  {
    id: 'investigate', label: 'Investigate the fourth file', intents: ['open', 'read', 'use'], target: 'file',
    phrases: ['investigate the fourth file', 'open the fourth file', 'compare the file with the source list', 'check the fourth witness entry', 'examine the retained file', 'inspect the fourth record'],
    when: { flag: 'deciding' },
    responses: [{ id: 'final.investigated', lines: [], effects: [
      { set: 'fourthFileInvestigated' },
      { add: ['fourthPresence', 2], id: 'fourthFileInvestigated.fourthPresence' },
      { add: ['playerAwareness', 1], id: 'fourthFileInvestigated.playerAwareness' },
    ] }],
  },
  {
    id: 'hideFile', label: 'Hide the fourth file', intents: ['hide', 'close', 'use'], target: 'file',
    phrases: ['hide the fourth file', 'put the file in the drawer', 'place the file inside the drawer', 'close the drawer over the file', 'keep the fourth file out of sight', 'put the witness file away'],
    when: { flag: 'deciding' },
    responses: [{ id: 'final.hidden', lines: [], effects: [
      { set: 'fourthFileHidden' },
      { add: ['memoryDebt', 2], id: 'fourthFileHidden.memoryDebt' },
      { add: ['fourthPresence', -1], id: 'fourthFileHidden.fourthPresence' },
    ] }],
  },
  {
    id: 'destroyCopy', label: 'Destroy the duplicate file', intents: ['destroy'], target: 'file',
    phrases: ['destroy the duplicate file', 'tear up the copied file', 'rip the fourth file apart', 'destroy the extra copy', 'tear up the duplicate record', 'shred the copy not the original'],
    when: { flag: 'deciding' },
    responses: [{ id: 'final.destroyed', lines: [], effects: [
      { set: 'fourthCopyDestroyed' },
      { add: ['memoryDebt', 1], id: 'fourthCopyDestroyed.memoryDebt' },
      { add: ['identityDrift', 2], id: 'fourthCopyDestroyed.identityDrift' },
    ] }],
  },
  {
    id: 'showFileToN', label: 'Show the file to N', intents: ['show'], target: 'file',
    phrases: ['show the fourth file to n', 'hand the file to n', 'give n the witness file', 'let n read the fourth file', 'pass the file over to n', 'show n the retained record'],
    when: { flag: 'deciding' },
    responses: [{ id: 'final.shown', lines: [], effects: [
      { set: 'fourthFileShownToN' },
      { add: ['nTrust', 2], id: 'fourthFileShownToN.nTrust' },
    ] }],
  },
  {
    id: 'ignoreFile', label: 'Leave the fourth file alone', intents: ['leave', 'refuse'], target: 'file',
    phrases: ['ignore the fourth file', 'leave the file untouched', 'do not open the witness file', 'leave the retained record alone', 'refuse to inspect the file', 'walk away from the fourth file'],
    when: { flag: 'deciding' },
    responses: [{ id: 'final.ignored', lines: [], effects: [
      { set: 'fourthFileIgnored' },
      { add: ['timelineIntegrity', 1], id: 'fourthFileIgnored.timelineIntegrity' },
    ] }],
  },
  {
    id: 'preserveFile', label: 'Preserve the file with its uncertainties', intents: ['preserve', 'keep', 'use'], target: 'file',
    phrases: ['preserve the fourth file', 'keep the file with its uncertainties', 'place the file beside the evidence page', 'keep the unknown parts unknown', 'preserve the record without changing it', 'leave the file beside the two columns'],
    when: { flag: 'deciding' },
    responses: [{ id: 'final.preserved', lines: [], effects: [
      { set: 'fourthFilePreserved' },
      { add: ['timelineIntegrity', 2], id: 'fourthFilePreserved.timelineIntegrity' },
      { add: ['authorAwareness', 1], id: 'fourthFilePreserved.authorAwareness' },
    ] }],
  },
];
