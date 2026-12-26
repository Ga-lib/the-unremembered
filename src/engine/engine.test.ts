import { describe, expect, it } from 'vitest';
import { story } from '../story';
import { answerMemory, availableActions, holds, newGame, takeTurn } from './engine';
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

  it('cannot get stuck: a player who only taps things always reaches the end', () => {
    // A small repeatable generator, so a failure can be replayed from its seed.
    for (let seed = 1; seed <= 300; seed++) {
      let value = seed;
      const pick = (n: number) => { value = (value * 48271) % 2147483647; return value % n; };
      let state = newGame(story);
      let turns = 0;
      while (!state.chapterEnded && turns < 400) {
        turns++;
        if (state.asking) { state = answerMemory(story, state, pick(2) ? 'x' : null).state; continue; }
        const choices = [
          ...story.scenes[state.sceneId].objects.map((o) => ({ kind: 'object' as const, id: o.id })),
          ...availableActions(story, state).filter((a) => a.suggest !== false).map((a) => ({ kind: 'action' as const, id: a.id })),
        ];
        const result = takeTurn(story, state, choices[pick(choices.length)]);
        expect(result.understood).toBe(true);
        state = result.state;
      }
      expect(state.chapterEnded, `seed ${seed}`).toBe(true);
    }
  });

  it('refers only to things that exist', () => {
    const scene = story.scenes['ch1.bedroom'];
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
