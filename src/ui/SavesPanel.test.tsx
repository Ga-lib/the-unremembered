import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSaveStore, exportSave, SLOT_IDS } from '../engine/saves';
import { newGame, takeTurn } from '../engine/engine';
import type { GameState } from '../engine/types';
import { story } from '../story';
import { App } from './App';

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false; };
});
afterEach(cleanup);

const user = userEvent.setup();
const press = async (name: string) => user.click(await screen.findByRole('button', { name }));
const played = (...looks: string[]): GameState => looks.reduce((state, id) => takeTurn(story, state, { kind: 'object', id }).state, newGame(story));
const file = (state: unknown, change = {}) =>
  new File([JSON.stringify({ ...JSON.parse(exportSave({ app: 'the-unremembered', schemaVersion: (state as GameState).schemaVersion, savedAt: 1, state: state as GameState })), ...change })], 'save.json', { type: 'application/json' });
const says = (text: string | RegExp) => waitFor(() => expect(within(screen.getByRole('dialog')).getByRole('status').textContent).toMatch(text));
const add = async (chosen: File) => user.upload(screen.getByLabelText('Backup file'), chosen);

describe('saved games', () => {
  it('saves in a slot, and goes back to it after playing on', async () => {
    await createSaveStore().save('auto', played('phone'));
    render(<App />);
    await press('Continue');
    await press('Saved games');
    await press('Save in slot 2');
    await says('Saved in slot 2.');
    await press('Close');
    await press('Bed');
    await press('Saved games');
    await press('Load slot 2');
    expect(screen.getByText(/isn’t in a slot/)).toBeTruthy();
    await press('Cancel');
    await press('Load slot 2');
    await press('Load it anyway');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await screen.findByText('Don’t turn around.')).toBeTruthy();
    await waitFor(async () => expect(await createSaveStore().load('auto')).toMatchObject({ file: { state: { seq: played('phone').seq } } }));
  });

  it('asks before replacing or erasing a slot', async () => {
    const store = createSaveStore();
    await store.save('auto', played('phone', 'bed'));
    await store.save('slot1', played('phone'));
    render(<App />);
    await screen.findByRole('button', { name: 'Continue' });
    await press('Saved games');
    await press('Save in slot 1');
    await press('Cancel');
    expect(await store.load('slot1')).toMatchObject({ file: { state: played('phone') } });
    await press('Save in slot 1');
    await press('Replace it');
    await says('Saved in slot 1.');
    expect(await store.load('slot1')).toMatchObject({ file: { state: played('phone', 'bed') } });
    await press('Erase slot 1');
    await press('Erase it');
    await says('Slot 1 is empty now.');
    expect((await store.load('slot1')).status).toBe('empty');
    expect((await store.load('auto')).status).toBe('ok');
  });

  it('makes a backup file that can be added again on a new device', async () => {
    const made: Blob[] = [];
    URL.createObjectURL = vi.fn((blob: Blob) => { made.push(blob); return 'blob:test'; });
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await createSaveStore().save('slot3', played('phone', 'bed'));
    const old = render(<App />);
    await press('Saved games');
    await press('Back up slot 3 to a file');
    await says(/Backup file made/);
    expect(click).toHaveBeenCalledOnce();
    old.unmount();

    globalThis.indexedDB = new IDBFactory();
    render(<App />);
    await press('Saved games');
    await screen.findAllByText('Empty');
    await add(new File([made[0]], 'save.json', { type: 'application/json' }));
    await says('Added to slot 1.');
    await press('Load slot 1');
    expect(await screen.findByRole('button', { name: 'Journal' })).toBeTruthy();
    expect(await createSaveStore().load('slot1')).toMatchObject({ file: { state: played('phone', 'bed') } });
    click.mockRestore();
  });

  it('refuses files that are not saves, and never overwrites a full slot with one', async () => {
    const store = createSaveStore();
    render(<App />);
    await press('Saved games');
    await screen.findAllByText('Empty');
    await add(new File(['hello'], 'a.json', { type: 'application/json' }));
    await says(/isn’t a saved game\. Choose/);
    await add(file(played('phone'), { app: 'another-game' }));
    await says(/isn’t a saved game from The Unremembered/);
    await add(file({ ...played('phone'), sceneId: 'nowhere' }));
    await says(/isn’t a saved game from The Unremembered/);
    await add(file({ ...played('phone'), discoveredClues: [{ id: 'C999', seq: 1 }] }));
    await says(/isn’t a saved game from The Unremembered/);
    await add(file(played('phone'), { schemaVersion: 999 }));
    await says(/newer version/);
    for (const slot of SLOT_IDS) expect((await store.load(slot)).status).toBe('empty');

    for (const slot of ['slot1', 'slot2', 'slot3'] as const) await store.save(slot, played('mirror'));
    await add(file(played('phone')));
    await says(/All three slots are full/);
    for (const slot of ['slot1', 'slot2', 'slot3'] as const) expect(await store.load(slot)).toMatchObject({ file: { state: played('mirror') } });
  });

  it('can load a slot when the current game is damaged', async () => {
    const database = await new Promise<IDBDatabase>((resolve) => { const open = indexedDB.open('the-unremembered', 1); open.onupgradeneeded = () => open.result.createObjectStore('saves'); open.onsuccess = () => resolve(open.result); });
    await new Promise<void>((resolve) => { const change = database.transaction('saves', 'readwrite'); change.objectStore('saves').put('{broken', 'auto'); change.oncomplete = () => resolve(); });
    database.close();
    await createSaveStore().save('slot1', played('phone'));
    render(<App />);
    expect(await screen.findByText(/can’t be read/)).toBeTruthy();
    await press('Saved games');
    await press('Load slot 1');
    expect(await screen.findByText('Don’t turn around.')).toBeTruthy();
    await waitFor(async () => expect((await createSaveStore().load('auto')).status).toBe('ok'));
  });

  it('says so when the browser will not keep anything', async () => {
    const real = globalThis.indexedDB;
    globalThis.indexedDB = { open: () => { throw new Error('blocked'); } } as unknown as IDBFactory;
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    try {
      render(<App />);
      await waitFor(() => expect(screen.getByRole('button', { name: 'New game' })).toHaveProperty('disabled', false));
      await press('New game');
      expect((await screen.findByRole('alert')).textContent).toMatch(/progress will be lost/);
      await press('Saved games');
      await press('Save in slot 1');
      await says(/Saved in slot 1\. This browser will lose it/);
    } finally {
      full.mockRestore();
      globalThis.indexedDB = real;
    }
  });

  it('shows the credits', async () => {
    render(<App />);
    await press('Credits');
    await press('Close');
    expect(document.activeElement?.textContent).toBe('Credits');
    await press('Credits');
    expect(screen.getByText(/Kimberly Geswein/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Read the full licences' }).getAttribute('href')).toMatch(/licences\.txt$/);
  });
});
