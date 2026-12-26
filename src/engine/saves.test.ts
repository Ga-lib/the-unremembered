import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { story } from '../story';
import { newGame, takeTurn } from './engine';
import { createSaveStore, exportSave, importSave, migrate, validateSave, SLOT_IDS } from './saves';
import type { GameState } from './types';

const fakeStorage = (): Storage => {
  const items = new Map<string, string>();
  return {
    get length() { return items.size; }, clear: () => items.clear(), key: (i) => [...items.keys()][i] ?? null,
    getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v), removeItem: (k) => void items.delete(k),
  };
};
const played = (turns = 1): GameState => {
  let state = newGame(story);
  for (let i = 0; i < turns; i++) state = takeTurn(story, state, { kind: 'object', id: ['phone', 'bed', 'mirror'][i % 3] }).state;
  return state;
};

describe('save store', () => {
  it.each([
    ['indexedDB', { indexedDB: new IDBFactory(), localStorage: null }],
    ['localStorage', { indexedDB: null, localStorage: fakeStorage() }],
    ['memory', { indexedDB: null, localStorage: null }],
  ] as const)('keeps separate slots in %s', async (kind, options) => {
    const store = createSaveStore(options);
    expect(await store.kind()).toBe(kind);
    for (const [i, slot] of SLOT_IDS.entries()) await store.save(slot, played(i + 1));
    await store.remove('slot2');
    const all = await store.list();
    expect(all.slot2.status).toBe('empty');
    expect(all.slot3).toMatchObject({ status: 'ok', file: { state: played(4) } });
    expect(all.auto).toMatchObject({ status: 'ok', file: { state: played(1) } });
  });

  it('survives a reload', async () => {
    const indexedDB = new IDBFactory();
    await createSaveStore({ indexedDB }).save('auto', played(3));
    expect(await createSaveStore({ indexedDB }).load('auto')).toMatchObject({ status: 'ok', file: { state: played(3) } });
  });

  it('keeps the newest of several quick saves', async () => {
    const store = createSaveStore({ indexedDB: new IDBFactory() });
    await Promise.all([1, 2, 3, 4, 5].map((n) => store.save('auto', played(n))));
    expect(await store.load('auto')).toMatchObject({ file: { state: { seq: played(5).seq } } });
  });

  it('falls back when the browser blocks storage', async () => {
    const blocked = { open: () => { throw new Error('blocked'); } } as unknown as IDBFactory;
    const full = { ...fakeStorage(), setItem: () => { throw new Error('full'); } } as Storage;
    expect(await createSaveStore({ indexedDB: blocked, localStorage: fakeStorage() }).kind()).toBe('localStorage');
    expect(await createSaveStore({ indexedDB: blocked, localStorage: full }).kind()).toBe('memory');
  });

  it('reports a damaged save, leaves it alone, and lets the player clear it', async () => {
    const localStorage = fakeStorage();
    localStorage.setItem('the-unremembered:save:auto', '{broken');
    const store = createSaveStore({ indexedDB: null, localStorage });
    expect((await store.load('auto')).status).toBe('damaged');
    await expect(store.save('auto', played())).rejects.toThrow();
    expect(localStorage.getItem('the-unremembered:save:auto')).toBe('{broken');
    await store.remove('auto');
    await store.save('auto', played());
    expect((await store.load('auto')).status).toBe('ok');
  });
});

describe('save files', () => {
  const file = () => ({ app: 'the-unremembered' as const, schemaVersion: 1, savedAt: 1, state: played(4) });

  it('exports and imports without losing anything', () => {
    expect(importSave(exportSave(file()))).toEqual({ ok: true, file: file() });
  });

  it('rejects files that are not saves', () => {
    expect(importSave('hello')).toEqual({ ok: false, reason: 'notJson' });
    expect(importSave('{"a":1}')).toEqual({ ok: false, reason: 'notASave' });
    expect(importSave(JSON.stringify({ ...file(), schemaVersion: 99 }))).toEqual({ ok: false, reason: 'tooNew' });
  });

  it.each(Object.keys(played()) as (keyof GameState)[])('rejects a save whose %s is wrong', (field) => {
    expect(validateSave({ ...file(), state: { ...file().state, [field]: { nope: Number.NaN } } })).toBeNull();
  });

  it('drops anything it does not know', () => {
    const save = validateSave({ ...file(), extra: 1, state: { ...file().state, extra: 1 } });
    expect(save).toEqual(file());
  });

  it('upgrades older saves', () => {
    const { resolvedQuestions: _r, asking: _a, ...old } = file().state;
    expect(validateSave(migrate({ ...file(), schemaVersion: 0, state: { ...old, schemaVersion: 0 } }))).toEqual(file());
  });
});
