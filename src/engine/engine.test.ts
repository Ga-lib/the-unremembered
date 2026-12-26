import { describe, expect, it } from 'vitest';
import { story } from '../story';
import { ENDINGS, endingOf } from '../story/endings';
import { facing, linesFromHistory } from '../story/lines';
import { playerLog } from '../story/playerLog';
import { answerMemory, availableActions, offeredActions, holds, newGame, nextChapter, takeTurn, offeredObjects } from './engine';
import { normalize, parse } from './parser';
import type { GameState, Story, TurnResult } from './types';

const type = (state: GameState, text: string) => takeTurn(story, state, { kind: 'typed', text });
const play = (texts: string[], from = newGame(story)): TurnResult =>
  texts.reduce<TurnResult>((result, text) => {
    const next = type(result.state, text);
    expect(next.understood, `"${text}" was not understood`).toBe(true);
    return next;
  }, { state: from, lines: [], newClues: [], understood: true, suggestions: [] });
const read = (text: string, state = newGame(story)) =>
  parse(text, story.scenes[state.sceneId], state, (c) => holds(c, state));
const clues = (state: GameState) => state.discoveredClues.map((c) => c.id);
const results = (state: GameState) => state.history.map((h) => h.result);

describe('parser', () => {
  it('normalizes case, punctuation, curly quotes and accents', () => {
    expect(normalize('  I DON’T  “Lóok”!! ')).toBe('i dont look');
  });

  it.each([
    ['phone', 'phone'], ['I inspect the mirror.', 'mirror'], ['look out of the window', 'window'],
    ['what is in the wardrobe', 'wardrobe'], ['look at the phone in the mirror', 'mirror'],
    ['check the wardrobe door', 'wardrobe'], ['look behind the wardrobe', 'wardrobe'],
    ['examine the wardorbe', 'wardrobe'], ['look at the mirrir', 'mirror'], ['read the writing on the wall', 'wall'],
    ['turn to the window', 'window'], ['look at the door', 'door'],
  ])('reads "%s" as looking at %s', (text, objectId) => {
    expect(read(text)).toEqual({ kind: 'object', objectId });
  });

  it.each([
    ['turn around', 'turnAround'], ['I turn around slowly', 'turnAround'], ['Look behind me', 'turnAround'],
    ['I wait without moving.', 'wait'], ['stay still', 'wait'], ['wait by the window', 'wait'],
    ['I don’t turn around', 'wait'], ['do not move', 'wait'], ['go back to sleep', 'lieDown'], ['hello?', 'callOut'],
  ])('reads "%s" as %s', (text, actionId) => {
    expect(read(text)).toEqual({ kind: 'action', actionId });
  });

  it('never does the thing the player says they will not do', () => {
    const { state } = play(['phone', 'turn around']);
    for (const text of ['don’t open the door', 'I do not open the door', 'never open the door', 'I refuse to open the door']) {
      expect(read(text, state), text).not.toEqual({ kind: 'action', actionId: 'openDoor' });
    }
  });

  it('does not mistake one short word for another', () => {
    expect(read('bad').kind).toBe('unclear');
  });

  it('offers things to do when it does not understand', () => {
    const result = type(newGame(story), 'sing the national anthem');
    expect(result.understood).toBe(false);
    expect(result.suggestions.length).toBeGreaterThanOrEqual(3);
    expect(result.state.turnsInScene).toBe(0);
    expect(result.state.history.at(-1)).toMatchObject({ input: 'sing the national anthem', result: null });
  });
});

describe('engine', () => {
  it('leaves the state it was given untouched and is deterministic', () => {
    const start = newGame(story);
    const copy = structuredClone(start);
    expect(type(start, 'phone')).toEqual(type(start, 'phone'));
    expect(start).toEqual(copy);
  });

  it('stamps clues and events with the turn they happened on', () => {
    const { state } = play(['phone', 'bed']);
    expect(state.discoveredClues[0]).toEqual({ id: 'C01', seq: 1 });
    expect(state.history.map((h) => h.seq)).toEqual(state.history.map((_, i) => i + 1));
    expect(results(state)).toContain('event.secondMessage');
    expect(state.history.every((h) => h.inWorldTime)).toBe(true);
  });

  it('refuses actions that are not available', () => {
    const state = newGame(story);
    expect(takeTurn(story, state, { kind: 'action', id: 'openDoor' })).toMatchObject({ understood: false, state });
    expect(availableActions(story, state).map((a) => a.id)).not.toContain('wave');
  });

  it('applies one-time changes once and keeps values between 0 and 10', () => {
    const toy: Story = {
      ...story, startScene: 'toy',
      scenes: { toy: { id: 'toy', chapter: 1, title: '', inWorldTime: 't', intro: [], characters: [], events: [], actions: [], objects: [
        { id: 'a', name: 'Apple', aliases: [], look: [{ id: 'a', lines: [], effects: [{ add: ['nTrust', 25], id: 'once' }, { add: ['childTrust', -3], id: 'low' }] }] },
      ] } },
    };
    let state = newGame(toy);
    for (let i = 0; i < 3; i++) state = takeTurn(toy, state, { kind: 'object', id: 'a' }).state;
    expect(state.vars).toMatchObject({ nTrust: 10, childTrust: 0 });
  });
});

describe('chapter 1', () => {
  const toPrompt = ['phone', 'wall', 'phone', 'bed'];

  it('sends the second message by itself, one turn after the first is read', () => {
    const first = play(['phone']);
    expect(first.state.flags).not.toContain('secondMessage');
    expect(play(['look at the bed'], first.state).state.flags).toContain('secondMessage');
  });

  it('records exactly one way of facing the warning', () => {
    expect(play(['turn around']).state.vars).toMatchObject({ observationPressure: 1, timelineIntegrity: 0 });
    expect(play(['wait', 'turn around', 'wait']).state.vars).toMatchObject({ observationPressure: 0, timelineIntegrity: 1 });
    expect(play(['phone', 'bed', 'wall', 'door']).state.vars).toMatchObject({ observationPressure: 0, timelineIntegrity: 1 });
  });

  it('still shows the door the first time after waiting', () => {
    expect(play(['wait', 'turn around']).state.history.at(-1)?.result).toBe('turn.afterWaiting');
  });

  it('keeps the player’s memory and never invents one', () => {
    const { state } = play(toPrompt);
    expect(state.asking).toBe('memory');
    expect(type(state, 'phone').understood).toBe(false);
    const given = answerMemory(story, state, '  my sister laughing  ');
    expect(given.state).toMatchObject({ memorySeed: 'my sister laughing', asking: null });
    expect(given.state.vars.memoryDebt).toBe(0);
    const refused = answerMemory(story, state, '   ');
    expect(refused.state.memorySeed).toBeNull();
    expect(refused.state.vars.memoryDebt).toBe(1);
  });

  it.each([['a memory', 'rain on a tin roof'], ['silence', null]])('can be finished after %s', (_, memory) => {
    const asked = play(toPrompt);
    const { state } = play(['turn around', 'open the door'], answerMemory(story, asked.state, memory).state);
    expect(state.chapterEnded).toBe(true);
    expect(clues(state)).toEqual(expect.arrayContaining(['C01', 'C03', 'C04']));
    expect(type(state, 'phone').understood).toBe(false);
  });

  it('will not open the door early, and says why', () => {
    expect(play(['door', 'open the door']).state.history.at(-1)?.result).toBe('door.phoneFirst');
    expect(play(['phone', 'door', 'open the door']).state.chapterEnded).toBe(false);
  });

  it('finds C01 in the mirror without touching the phone', () => {
    expect(clues(play(['mirror']).state)).toEqual(['C01']);
  });
});

describe('chapter 2', () => {
  const chapter1End = () => {
    const asked = play(['wait', 'mirror', 'mirror', 'mirror', 'phone', 'wall', 'phone', 'bed']);
    return play(['turn around', 'open the door'], answerMemory(story, asked.state, 'rain on a tin roof').state).state;
  };
  const begin = () => nextChapter(story, chapter1End())!;
  const last = (state: GameState) => state.history.findLast((h) => h.kind !== 'event')?.result;

  it('starts from a finished chapter 1 and keeps what was found there', () => {
    const before = chapter1End();
    const state = nextChapter(story, before)!;
    expect(state).toMatchObject({ sceneId: 'ch2.bedroom', chapter: 2, chapterEnded: false, turnsInScene: 0, memorySeed: 'rain on a tin roof' });
    expect(clues(state)).toEqual(clues(before));
    expect(linesFromHistory(story, state)).toEqual(story.scenes['ch2.bedroom'].intro);
    expect(facing(state)).toBe('room');
    expect(nextChapter(story, newGame(story))).toBeNull();
  });

  it('counts taking the photograph first and seeing the reflection first as different choices', () => {
    const taken = play(['wardrobe', 'take the photograph', 'mirror'], begin()).state;
    const seen = play(['mirror', 'wardrobe', 'take the photograph'], begin()).state;
    expect(taken.vars).toMatchObject({ observationPressure: begin().vars.observationPressure + 1, playerAwareness: 0 });
    expect(seen.vars).toMatchObject({ observationPressure: begin().vars.observationPressure, playerAwareness: 1 });
  });

  it('finds the date in the mirror without the photograph', () => {
    const { state } = play(['mirror', 'mirror'], begin());
    expect(clues(state)).toContain('C09');
    expect(state.flags).not.toContain('photoTaken');
  });

  it('can be answered and accepted', () => {
    const { state } = play(['wardrobe', 'take the photograph', 'mirror', 'answer the phone', 'who is him', 'it could be true', 'leave the room'], begin());
    expect(state).toMatchObject({ chapterEnded: true, vars: { identityDrift: 2 } });
    expect(facing(state)).toBe('doorOpen');
    expect(nextChapter(story, state)?.sceneId).toBe('ch3.corridor');
  });

  it('can be ignored, heard later and rejected', () => {
    const start = begin();
    const rung = play(['mirror', 'mirror', 'window', 'let it ring', 'leave'], start).state;
    expect(last(rung)).toBe('door.recording');
    expect(clues(rung)).not.toContain('C13');
    const { state } = play(['play the recording', 'it is not true', 'leave'], rung);
    expect(state.chapterEnded).toBe(true);
    expect(state.vars).toMatchObject({ identityDrift: 0, timelineIntegrity: start.vars.timelineIntegrity + 1 });
  });

  it('stops ringing by itself', () => {
    const { state } = play(['mirror', 'mirror', 'window', 'bed', 'wall', 'window', 'bed', 'wall'], begin());
    expect(state.flags).toEqual(expect.arrayContaining(['callMissed', 'callOver']));
  });

  it('records each contradiction once', () => {
    const { state } = play(['wardrobe', 'look at the photograph', 'take the photograph', 'calendar', 'mirror', 'calendar', 'wall'], begin());
    expect(clues(state)).toEqual(expect.arrayContaining(['X01', 'X02', 'X03']));
    expect(state.vars.contradictionIndex).toBe(3);
  });

  it.each([
    ['look at the back of the photograph', 'photoBack.first'], ['turn the photo over', 'photoBack.first'],
    ['who took the photograph', 'photo.ask'], ['shut the wardrobe', 'wardrobe.close'],
    ['tear up the photograph', 'photo.tear'], ['look at the calendar', 'calendar.first'],
    ['look at the page on the wardrobe', 'calendar.first'], ['turn around', 'door.turn'],
  ])('understands "%s"', (text, result) => {
    const from = play(['wardrobe', 'photo', 'take the photograph'], begin()).state;
    expect(last(play([text], from).state)).toBe(result);
  });

  it('saves and loads in the middle of the call', () => {
    const { state } = play(['wardrobe', 'take the photograph', 'mirror', 'answer it'], begin());
    expect(last(state)).toBe('call.answer');
    expect(linesFromHistory(story, JSON.parse(JSON.stringify(state))).some((l) => l.by === 'voice')).toBe(true);
  });
});

describe('chapter 3', () => {
  const begin = () => {
    const first = play(['wait', 'mirror', 'mirror', 'mirror', 'phone', 'wall', 'phone', 'bed']);
    const one = play(['turn around', 'open the door'], answerMemory(story, first.state, 'rain on a tin roof').state).state;
    const two = play(['wardrobe', 'take the photograph', 'photograph', 'photograph', 'mirror', 'answer the phone', 'who is him', 'leave the room'], nextChapter(story, one)!).state;
    return nextChapter(story, two)!;
  };
  const met = ['listen at the door', 'wait', 'open the envelope', 'back of the envelope'];

  it('continues from chapter 2 with everything the player had', () => {
    const state = begin();
    expect(state).toMatchObject({ sceneId: 'ch3.corridor', chapter: 3, chapterEnded: false, turnsInScene: 0, memorySeed: 'rain on a tin roof' });
    expect(clues(state)).toEqual(expect.arrayContaining(['C05', 'C10', 'C13']));
    expect(linesFromHistory(story, state)).toEqual(story.scenes['ch3.corridor'].intro);
    expect(facing(state)).toBe('corridor');
  });

  it('lets the child finish, or loses the start of her sentence, but never both', () => {
    const from = begin();
    const patient = play(['listen at the door', 'don\u2019t answer'], from).state;
    expect(clues(patient)).toEqual(expect.arrayContaining(['C16', 'C18']));
    expect(patient.vars.childTrust).toBe(2);
    expect(availableActions(story, patient).map((a) => a.id)).not.toContain('answerChild');

    const early = play(['look at the nearest door', 'answer the child'], from).state;
    expect(early.vars).toMatchObject({ childTrust: 0, memoryDebt: from.vars.memoryDebt + 1, identityDrift: from.vars.identityDrift + 1 });
    expect(clues(early)).toContain('C16');
    expect(clues(early)).not.toContain('C18');
    expect(availableActions(story, early).map((a) => a.id)).not.toContain('waitChild');
    expect(clues(play(['what did you hear'], early).state)).toContain('C18');
  });

  it('gives the sentence on the back by both routes', () => {
    expect(clues(play(['wait', 'what did you write'], play(['nearest door'], begin()).state).state)).toContain('C21');
    expect(clues(play(['open the envelope', 'turn it over'], begin()).state)).toContain('C21');
  });

  it('brings N, then the open room, one turn at a time and without being asked', () => {
    const turns = [...met, 'floor'].reduce<GameState[]>((all, text) => [...all, play([text], all.at(-1)!).state], [begin()]);
    expect(turns.map((s) => facing(s))).toEqual(['corridor', 'nearDoor', 'nearDoor', 'envelope', 'figure', 'corridorOpen']);
    expect(results(play(['listen at the door', 'open the envelope', 'answer her'], begin()).state)).toContain('event.nArrivesLate');
  });

  it('allows trusting or challenging N, not both', () => {
    const from = play(met, begin()).state;
    for (const [text, trust] of [['trust N', 2], ['don\u2019t trust him', 0]] as const) {
      const { state } = play([text], from);
      expect(state.vars.nTrust).toBe(trust);
      expect(availableActions(story, state).map((a) => a.id)).not.toEqual(expect.arrayContaining(['trustN']));
      expect(availableActions(story, state).map((a) => a.id)).not.toEqual(expect.arrayContaining(['challengeN']));
    }
  });

  it('shows the sleeper from the doorway or from inside, and changes after being looked at', () => {
    const from = play([...met, 'floor'], begin()).state;
    const outside = play(['watch from the doorway', 'sleeping figure'], from);
    expect(facing(outside.state)).toBe('sleeperFar');
    expect(clues(outside.state)).toEqual(expect.arrayContaining(['C23', 'X06']));
    const near = play(['go in', 'sleeping figure', 'sleeping figure', 'wardrobe', 'wardrobe'], from).state;
    expect(clues(near)).toContain('C24');
    expect(near.flags).toEqual(expect.arrayContaining(['handMoved', 'doorMissing']));
    expect(near.vars.identityDrift).toBe(from.vars.identityDrift + 1);
    expect(facing(near)).toBe('sleeperAjar');
    expect(facing(play(['floor'], near).state)).toBe('corridorTwo');
  });

  it.each([
    ['leave.needChild', []],
    ['leave.needEnvelope', ['listen at the door']],
    ['leave.needN', ['listen at the door', 'open the envelope']],
    ['leave.needNote', ['listen at the door', 'open the envelope', 'floor', 'floor']],
    ['leave.needSleeper', [...met, 'floor']],
  ])('says what is missing when the player walks away: %s', (id, texts) => {
    const { state } = play([...texts, 'walk away'], begin());
    expect(results(state)).toContain(id);
    expect(state.chapterEnded).toBe(false);
  });

  it('ends with the closed hand, always after a door has gone', () => {
    const quick = play([...met, 'floor', 'sleeping figure', 'walk away'], begin());
    expect(quick.state).toMatchObject({ chapterEnded: true });
    expect(quick.state.flags).toContain('doorMissing');
    expect(quick.lines.at(-1)!.text).toBe('Your fingers are closed.');
    expect(facing(quick.state)).toBe('openHand');
    const slow = play([...met, 'floor', 'sleeping figure', 'n', 'n', 'walk away'], begin());
    expect(results(slow.state)).toContain('leave.lastDoor');
    expect(nextChapter(story, slow.state)).toMatchObject({ sceneId: 'ch4.records', chapter: 4 });
  });

  it('can show every clue it counts, and shows no line meant for later chapters', () => {
    const { state } = play([
      'nearest door', 'nearest door', 'listen', 'wait', 'envelope', 'open the envelope', 'back of the envelope', 'floor', 'floor', 'floor', 'doorframe',
      'sleeping figure', 'sleeping figure', 'closed hand', 'show N the photograph', 'ask about the button', 'ask the sleeper who he is', 'who made you',
    ], begin());
    expect(clues(state)).toEqual(expect.arrayContaining([...story.chapters[2].clues, 'X05', 'X06']));
    const said = JSON.stringify(story.scenes['ch3.corridor']) + JSON.stringify(story.chapters[2].clues.map((id) => story.clues[id]));
    expect(said).not.toMatch(/rumi|rehears|author|source list|chapter 0/i);
  });

  it('has no response that can never be reached', () => {
    // Each look has at most one response without a condition, and it comes last.
    for (const scene of Object.values(story.scenes)) {
      for (const list of [...scene.objects.map((o) => o.look), ...scene.actions.map((a) => a.responses)]) {
        expect(list.slice(0, -1).filter((r) => !r.when).map((r) => r.id)).toEqual([]);
      }
    }
  });
});

describe('chapter 4', () => {
  const begin = () => {
    const first = play(['wait', 'mirror', 'mirror', 'mirror', 'phone', 'wall', 'phone', 'bed']);
    const one = play(['turn around', 'open the door'], answerMemory(story, first.state, 'rain on a tin roof').state).state;
    const two = play(['wardrobe', 'take the photograph', 'photograph', 'photograph', 'mirror', 'answer the phone', 'who is him', 'leave the room'], nextChapter(story, one)!).state;
    const three = play(['listen at the door', 'wait', 'open the envelope', 'back of the envelope', 'trust N', 'go in', 'sleeping figure', 'sleeping figure', 'walk away'], nextChapter(story, two)!).state;
    return nextChapter(story, three)!;
  };

  it('starts in the record room, with three shadows and N standing', () => {
    const state = begin();
    expect(state).toMatchObject({ sceneId: 'ch4.records', chapter: 4, chapterEnded: false });
    expect(facing(state)).toBe('records');
  });

  it('writes down only what was done in this save, in order', () => {
    const { state } = play(['chair', 'leave the chair empty', 'drawer', 'drawer', 'read the log'], begin());
    const log = playerLog(story, state);
    expect(log.slice(0, 3)).toEqual(['You began in the bedroom.', 'You waited before turning around.', 'You wrote a memory on the wall.']);
    expect(log).toEqual(expect.arrayContaining(['You answered a call from your own number.', 'You let the child finish.', 'You left the fourth chair empty.']));
    expect(log.indexOf('You left the fourth chair empty.')).toBeLessThan(log.indexOf('You opened this file.'));
    expect(log.join()).not.toMatch(/sat in|before she had finished|challenged/);
    expect(log.join()).not.toContain('rain on a tin roof');
    expect(facing(state)).toBe('log');
    expect(state.vars).toMatchObject({ fourthPresence: 1, playerAwareness: begin().vars.playerAwareness + 2 });
  });

  it('lets the chair speak a turn after the log is read, or refused', () => {
    for (const decision of ['read the log', 'leave the log closed']) {
      const before = play(['drawer', 'drawer', decision], begin()).state;
      expect(before.flags).not.toContain('fourthSpoke');
      const after = play(['table'], before).state;
      expect(after.flags).toEqual(expect.arrayContaining(['fourthSpoke', 'nBackedAway']));
      expect(clues(after)).toContain('C29');
      expect(facing(after)).toBe('recordsAfter');
      expect(availableActions(story, after).some((a) => a.id === 'readLog')).toBe(decision !== 'read the log');
    }
  });

  it('gives the list and the log by their second routes', () => {
    expect(clues(play(['who is the fourth'], begin()).state)).toContain('C26');
    expect(clues(play(['chair', 'what have you recorded'], begin()).state)).toContain('C28');
  });

  it('offers the questions for the voice one after another, though any can be typed', () => {
    const offered = (state: GameState) => offeredActions(story, state).map((a) => a.id);
    const spoken = play(['chair', 'drawer', 'open the drawer', 'read the log', 'table'], begin()).state;
    expect(offered(spoken)).toContain('askWhat');
    for (const id of ['askWatching', 'askWrong', 'challengeFourth']) expect(offered(spoken)).not.toContain(id);
    expect(offered(play(['what are you'], spoken).state)).toEqual(expect.arrayContaining(['askWatching', 'challengeFourth']));
    expect(results(play(['can the log be wrong'], spoken).state)).toContain('fourth.wrong');
  });

  it('allows sitting in the chair or leaving it empty, not both', () => {
    const from = play(['chair'], begin()).state;
    for (const text of ['sit down', 'leave the chair empty']) {
      const left = availableActions(story, play([text], from).state).map((a) => a.id);
      expect(left).not.toContain('sitChair');
      expect(left).not.toContain('leaveChair');
    }
  });

  it.each([
    ['leave.needRecord', ['mirror']],
    ['leave.needChair', ['paper', 'mirror']],
    ['leave.needLog', ['paper', 'chair', 'mirror']],
    ['leave.needVoice', ['mirror', 'paper', 'chair', 'drawer', 'read the log']],
  ])('says what is missing at the mirror: %s', (id, texts) => {
    const { state } = play([...texts, 'step through the mirror'], begin());
    expect(results(state)).toContain(id);
    expect(state.chapterEnded).toBe(false);
  });

  it('ends by stepping through the mirror', () => {
    const { state, lines } = play(['paper', 'chair', 'drawer', 'read the log', 'mirror', 'step through the mirror'], begin());
    expect(state).toMatchObject({ chapterEnded: true });
    expect(state.flags).toEqual(expect.arrayContaining(['authorRoomSeen', 'authorNamed', 'nWarned']));
    expect(lines.at(-1)!.text).toBe('You step through.');
    expect(facing(state)).toBe('workroomLit');
  });

  it('can show every clue it counts, and gives nothing away', () => {
    const { state } = play(['paper', 'chair', 'drawer', 'read the log', 'table', 'can you change it', 'mirror', 'mirror', 'mirror'], begin());
    expect(clues(state)).toEqual(expect.arrayContaining([...story.chapters[3].clues, 'X07', 'X08', 'X09']));
    expect(facing(state)).toBe('workroomLit');
    const shown = JSON.stringify(story.scenes['ch4.records']) + JSON.stringify([...story.chapters[3].clues, 'X07', 'X08', 'X09'].map((c) => story.clues[c]));
    expect(shown).not.toMatch(/rumi|rehears|chapter 0|playthrough/i);
  });
});

describe('chapter 5', () => {
  /** `@id` does an action; anything else is looked at. */
  const act = (steps: string[], from: GameState): GameState => steps.reduce((state, step) => {
    const result = takeTurn(story, state, step.startsWith('@') ? { kind: 'action', id: step.slice(1) } : { kind: 'object', id: step });
    expect(result.understood, `"${step}" was not possible`).toBe(true);
    return result.state;
  }, from);
  type Choices = { first: 'turn' | 'wait'; memory: string | null; two: string[]; three: string[]; four: string[] };
  const upTo5 = ({ first, memory, two, three, four }: Choices) => {
    let state = act(first === 'turn' ? ['phone', '@turnAround'] : ['phone', '@wait'], newGame(story));
    for (const step of ['mirror', 'wall', 'phone', 'bed', 'window', 'mirror', 'phone', 'bed']) if (!state.asking) state = act([step], state);
    expect(state.asking).toBe('memory');
    state = act(['door'], answerMemory(story, state, memory).state);
    if (first === 'wait') state = act(['wall', '@turnAgain'].filter((s) => s === 'wall' || availableActions(story, state).some((a) => a.id === 'turnAgain')), state);
    state = act(['@openDoor'], state);
    expect(state.chapterEnded, 'chapter 1').toBe(true);
    state = act(two, nextChapter(story, state)!);
    expect(state.chapterEnded, 'chapter 2').toBe(true);
    state = act(three, nextChapter(story, state)!);
    expect(state.chapterEnded, 'chapter 3').toBe(true);
    state = act(four, nextChapter(story, state)!);
    expect(state.chapterEnded, 'chapter 4').toBe(true);
    return nextChapter(story, state)!;
  };
  const reflection = ['wardrobe', 'mirror', '@takePhoto', 'photoBack', 'calendar', '@letRing', '@playRecording', '@rejectClaim', '@openDoor'];
  const taken = ['wardrobe', '@takePhoto', 'photoBack', 'mirror', '@answerCall', '@askHim', 'mirror', '@acceptClaim', '@openDoor'];
  const three = (child: string[], n: string, room: string) => [...child, '@openEnvelope', 'envelopeBack', 'floor', n, 'sleeper', room, '@leave'];
  const finish = ['@listenChild', '@waitChild'];
  const early = ['@listenChild', '@answerChild'];
  const four = (log: string, seat: string, ...rest: string[]) => ['record', 'chair', 'drawer', log, 'table', ...rest, seat, 'mirror', '@stepThrough'];
  const decide = ['notebook', 'topDrawer', 'drawing', 'drawing', 'desk', 'desk', 'desk', 'file', 'desk'];

  const careful: Choices = { first: 'wait', memory: 'rain', two: reflection, three: three(finish, '@trustN', '@watchThreshold'), four: four('@readLog', '@leaveChair', '@trustWarning') };
  const paths: [string, Choices, string][] = [
    ['endingReconciledRecord', careful, '@preserveFile'],
    ['endingOpenRecord', { first: 'turn', memory: null, two: taken, three: three(early, '@challengeN', '@enterRoom'), four: four('@readLog', '@sitChair', '@challengeFourth') }, '@investigate'],
    ['endingUnchosenDoor', { ...careful, four: four('@refuseLog', '@leaveChair', '@trustWarning') }, '@showFileToN'],
    ['endingSealedMemory', { first: 'turn', memory: null, two: reflection, three: three(early, '@challengeN', '@watchThreshold'), four: four('@refuseLog', '@leaveChair', '@challengeFourth') }, '@hideFile'],
    ['endingRefusal', { first: 'turn', memory: 'rain', two: taken, three: three(finish, '@challengeN', '@enterRoom'), four: four('@refuseLog', '@sitChair', '@challengeFourth') }, '@destroyCopy'],
    ['endingUnfinishedPage', { first: 'turn', memory: 'rain', two: reflection, three: three(finish, '@challengeN', '@watchThreshold'), four: four('@refuseLog', '@sitChair', '@challengeFourth') }, '@ignoreFile'],
  ];

  it.each(paths)('reaches %s by the path in the script', (flag, choices, last) => {
    const deciding = act(decide, upTo5(choices));
    expect(deciding.flags).toContain('deciding');
    expect(facing(deciding)).toBe('deskFinal');
    const state = act([last], deciding);
    expect(state.chapterEnded).toBe(true);
    expect(endingOf(state)?.flag).toBe(flag);
    expect(ENDINGS.filter((e) => state.flags.includes(e.flag))).toHaveLength(1);
    expect(facing(state)).toBe(endingOf(state)!.view);
    expect(linesFromHistory(story, state).map((l) => l.text)).toContain('The room becomes quiet. The phone still reads 03:17. You no longer mistake that for proof.');
    expect(nextChapter(story, state)).toBeNull();
  });

  it('falls back to the unfinished page when a choice has not been earned', () => {
    const [, hurried] = paths[5];
    for (const last of ['@preserveFile', '@showFileToN', '@hideFile']) {
      expect(endingOf(act([...decide, last], upTo5(hurried)))?.flag, last).toBe('endingUnfinishedPage');
    }
  });

  it('offers the six decisions together, only at the end, and takes one', () => {
    const six = ['investigate', 'hideFile', 'destroyCopy', 'showFileToN', 'ignoreFile', 'preserveFile'];
    const start = upTo5(careful);
    const ready = act(decide.slice(0, -1), start);
    for (const state of [start, ready]) expect(availableActions(story, state).filter((a) => six.includes(a.id))).toEqual([]);
    const deciding = act(['desk'], ready);
    expect(offeredActions(story, deciding).map((a) => a.id)).toEqual(expect.arrayContaining(six));
    for (const [text, id] of [
      ['open the fourth file', 'investigate'], ['hide the file in the drawer', 'hideFile'], ['tear up the copy', 'destroyCopy'],
      ['give the file to N', 'showFileToN'], ['leave the file alone', 'ignoreFile'], ['put the file beside the page', 'preserveFile'],
      ['I hide it', 'hideFile'], ['destroy the copy', 'destroyCopy'], ['show N the file', 'showFileToN'],
    ]) expect(read(text, deciding), text).toEqual({ kind: 'action', actionId: id });
  });

  it('gives the sources and the drawing by their second routes', () => {
    expect(clues(act(['lowerDrawer'], upTo5(careful)))).toContain('C32');
    const { state } = play(['notebook', 'where did the child’s words come from'], upTo5(careful));
    expect(clues(state)).toContain('C35');
  });

  it('brings N in, then the file, then the decision, one turn at a time', () => {
    let state = act(['notebook'], upTo5(careful));
    expect(state.flags).toContain('authorSpoke');
    expect(facing(state)).toBe('author');
    const order = ['nHere', 'fileReady', 'deciding'];
    let before = 0;
    for (const step of decide.slice(1)) {
      state = act([step], state);
      const now = order.filter((flag) => state.flags.includes(flag)).length;
      expect(now - before).toBeLessThanOrEqual(1);
      before = now;
    }
    expect(before).toBe(3);
  });

  it('can show every clue it counts and settles only what it can', () => {
    const state = act(['notebook', 'notebook', 'notebook', 'notebook', 'topDrawer', 'drawing', 'drawing', 'page', '@askPromise', 'desk', 'desk', 'file', 'desk'], upTo5(careful));
    expect(clues(state)).toEqual(expect.arrayContaining([...story.chapters[4].clues, 'X10', 'X11', 'X12', 'X13', 'X14'].filter((c) => c !== 'X13' || clues(state).includes('C30'))));
    expect(state.openQuestions).toContain('Q09');
    expect(state.resolvedQuestions).toEqual(expect.arrayContaining(['Q01', 'Q12', 'Q13']));
  });
});

describe('the whole story', () => {
  it('cannot get stuck: a player who only taps things always reaches the end', () => {
    const reached = new Set<string>();
    // A small repeatable generator, so a failure can be replayed from its seed.
    for (let seed = 1; seed <= 300; seed++) {
      let value = seed;
      const pick = (n: number) => { value = (value * 48271) % 2147483647; return value % n; };
      let state = newGame(story);
      let turns = 0;
      while (turns < 800) {
        turns++;
        if (state.chapterEnded) {
          const next = nextChapter(story, state);
          if (!next) break;
          state = next;
          continue;
        }
        if (state.asking) { state = answerMemory(story, state, pick(2) ? 'x' : null).state; continue; }
        const choices = [
          ...offeredObjects(story, state).map((o) => ({ kind: 'object' as const, id: o.id })),
          ...offeredActions(story, state).map((a) => ({ kind: 'action' as const, id: a.id })),
        ];
        const result = takeTurn(story, state, choices[pick(choices.length)]);
        expect(result.understood).toBe(true);
        state = result.state;
      }
      expect(state, `seed ${seed}`).toMatchObject({ chapter: story.chapters.length, chapterEnded: true });
      reached.add(endingOf(state)!.title);
    }
    expect(reached.size).toBeGreaterThanOrEqual(4);
  });

  it.each(Object.values(story.scenes))('refers only to things that exist in $id', (scene) => {
    const ids = new Set([...scene.objects, ...scene.characters].map((x) => x.id));
    for (const action of scene.actions) if (action.target) expect(ids).toContain(action.target);
    const responses = [...scene.objects.flatMap((o) => o.look), ...scene.actions.flatMap((a) => a.responses), ...scene.events.map((e) => e.response)];
    for (const effect of responses.flatMap((r) => r.effects ?? [])) {
      if ('clue' in effect) expect(story.clues).toHaveProperty(effect.clue);
      if ('question' in effect) expect(story.questions).toHaveProperty(effect.question);
    }
    for (const label of scene.actions.map((a) => a.label)) {
      const matches = scene.actions.filter((a) => normalize(a.label) === normalize(label));
      expect(matches).toHaveLength(1);
    }
  });
});
