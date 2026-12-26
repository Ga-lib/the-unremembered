import { describe, expect, it } from 'vitest';
import { story } from '../story';
import { facing, linesFromHistory } from '../story/lines';
import { answerMemory, availableActions, holds, newGame, nextChapter, takeTurn, visibleObjects } from './engine';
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
  const chapter1End = () => {
    const asked = play(['wait', 'mirror', 'mirror', 'mirror', 'phone', 'wall', 'phone', 'bed']);
    return play(['turn around', 'open the door'], answerMemory(story, asked.state, 'rain on a tin roof').state).state;
  };
  const chapter2Start = () => nextChapter(story, chapter1End())!;
  const chapter2End = () => {
    const from = chapter2Start();
    const { state } = play(['wardrobe', 'take the photograph', 'mirror', 'answer the phone', 'who is him', 'it could be true', 'leave the room'], from);
    return state;
  };
  const begin = () => nextChapter(story, chapter2End())!;
  const play3 = (texts: string[], from = begin()) => play(texts, from);

  it('continues from Chapter 2 without losing earlier clues', () => {
    const before = chapter2End();
    const state = nextChapter(story, before)!;
    expect(state).toMatchObject({ sceneId: 'ch3.corridor', chapter: 3, chapterEnded: false, turnsInScene: 0 });
    expect(clues(state)).toEqual(clues(before));
    expect(linesFromHistory(story, state)).toEqual(story.scenes['ch3.corridor'].intro);
  });

  it('records an early answer and excludes the patient choice', () => {
    const { state } = play3(['answer the child', 'pick up the envelope', 'back of the envelope']);
    expect(state.flags).toEqual(expect.arrayContaining(['answeredChildEarly', 'childSpoke']));
    expect(state.flags).not.toContain('letChildFinish');
    expect(state.vars).toMatchObject({ memoryDebt: 1, identityDrift: 1, childTrust: 0 });
    expect(clues(state)).toEqual(expect.arrayContaining(['C16', 'C17', 'C21']));
  });

  it('lets the Child finish and preserves the original order', () => {
    const { state } = play3(['wait without speaking', 'pick up the envelope', 'back of the envelope']);
    expect(state.flags).toContain('letChildFinish');
    expect(state.flags).not.toContain('answeredChildEarly');
    expect(state.vars.childTrust).toBe(2);
    expect(clues(state)).toContain('C18');
  });

  it('makes trust and challenge mutually exclusive', () => {
    const trusted = play3(['listen at the door', 'pick up the envelope', 'back of the envelope', 'look at the floor', 'look at the doorframe', 'look at the door', 'trust n']);
    expect(trusted.state.flags).toContain('trustedN');
    expect(trusted.state.flags).not.toContain('challengedN');
    const challenged = play3(['listen at the door', 'pick up the envelope', 'back of the envelope', 'look at the floor', 'look at the doorframe', 'look at the door', 'challenge n']);
    expect(challenged.state.flags).toContain('challengedN');
    expect(challenged.state.flags).not.toContain('trustedN');
  });

  it('discovers C21 through the Child dialogue at childTrust two', () => {
    const { state } = play3(['wait without speaking', 'pick up the envelope', 'ask what you wrote']);
    expect(clues(state)).toContain('C21');
  });

  it('discovers C21 independently on the envelope reverse', () => {
    const { state } = play3(['answer the child', 'pick up the envelope', 'look at the back of the envelope']);
    expect(clues(state)).toContain('C21');
  });

  it('opens the room autonomously and counts threshold and entry as distinct choices', () => {
    const base = play3(['listen at the door', 'pick up the envelope', 'back of the envelope', 'look at the floor', 'look at the doorframe', 'look at the nearest door']).state;
    const threshold = play(['wait', 'wait', 'watch from the threshold'], base).state;
    expect(threshold.flags).toContain('watchedFromThreshold');
    expect(threshold.vars.playerAwareness).toBeGreaterThan(0);
    const entering = play(['wait', 'wait', 'enter the second bedroom'], base).state;
    expect(entering.flags).toContain('enteredSecondRoom');
    expect(entering.vars.identityDrift).toBeGreaterThan(0);
    expect(entering.vars.observationPressure).toBeGreaterThan(0);
    expect(entering.flags).not.toContain('watchedFromThreshold');
  });

  it('finds C23 from either the threshold or inside the room', () => {
    const base = play3(['listen at the door', 'pick up the envelope', 'back of the envelope', 'look at the floor', 'look at the doorframe', 'look at the nearest door']).state;
    const threshold = play(['wait', 'wait', 'watch from the threshold', 'sleeping figure'], base).state;
    const inside = play(['wait', 'wait', 'enter the second bedroom', 'sleeping figure'], base).state;
    expect(clues(threshold)).toContain('C23');
    expect(clues(inside)).toContain('C23');
  });

  it.each([
    ['C16', ['pick up the envelope', 'back of the envelope', 'wait', 'wait', 'look at the sleeper', 'leave']],
    ['C17', ['listen at the door', 'wait', 'wait', 'look at the sleeper', 'leave']],
    ['C21', ['listen at the door', 'pick up the envelope', 'wait', 'wait', 'look at the sleeper', 'leave']],
    ['N', ['listen at the door', 'pick up the envelope', 'back of the envelope', 'leave']],
    ['room', ['listen at the door', 'pick up the envelope', 'back of the envelope', 'leave']],
    ['C23', ['listen at the door', 'pick up the envelope', 'back of the envelope', 'wait', 'wait', 'leave']],
  ])('gives a specific hint when exit is blocked by missing %s', (missing, actions) => {
    const { state } = play3(actions);
    expect(state.chapterEnded).toBe(false);
    expect(state.history.some((h) => h.result === ({
      C16: 'leave.needC16', C17: 'leave.needC17', C21: 'leave.needC21',
      N: 'leave.needN', room: 'leave.needRoom', C23: 'leave.needC23',
    } as Record<string, string>)[missing])).toBe(true);
  });

  it('ends only after the required evidence, introduction, and open room', () => {
    const { state } = play3(['listen at the door', 'pick up the envelope', 'back of the envelope', 'wait', 'wait', 'watch from the threshold', 'sleeping figure', 'leave']);
    expect(state.chapterEnded).toBe(true);
    expect(state.history.at(-1)?.result).toBe('leave.complete');
    expect(state.lines).toBeUndefined();
    expect(state.history.some((h) => h.result === 'event.doorMissing')).toBe(true);
  });
});

describe('the whole story so far', () => {
  it('cannot get stuck: a player who only taps things always reaches the end', () => {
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
          ...visibleObjects(story, state).map((o) => ({ kind: 'object' as const, id: o.id })),
          ...availableActions(story, state).filter((a) => a.suggest !== false).map((a) => ({ kind: 'action' as const, id: a.id })),
        ];
        const result = takeTurn(story, state, choices[pick(choices.length)]);
        expect(result.understood).toBe(true);
        state = result.state;
      }
      expect(state, `seed ${seed}`).toMatchObject({ chapter: story.chapters.length, chapterEnded: true });
    }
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
