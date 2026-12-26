import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { exportSave, importSave, MAX_IMPORT_SIZE, type createSaveStore, type SaveFile, type SlotId } from '../engine/saves';
import type { GameState } from '../engine/types';
import { story } from '../story';
import { endingOf } from '../story/endings';
import { fits } from '../story/fits';
import { Sheet } from './Sheet';

const SLOTS = ['slot1', 'slot2', 'slot3'] as const;
type Slot = (typeof SLOTS)[number];
type Store = ReturnType<typeof createSaveStore>;
type Entry = { status: 'empty' | 'damaged' } | { status: 'ok'; file: SaveFile };
type Question = { slot: Slot; about: 'replace' | 'load' | 'erase' };

const NUMBER: Record<Slot, number> = { slot1: 1, slot2: 2, slot3: 3 };
const REFUSED = {
  notJson: 'That file isn’t a saved game. Choose a file this game made, ending in .json.',
  notASave: 'That file isn’t a saved game from The Unremembered, or it has been changed. Nothing was added.',
  tooNew: 'That file comes from a newer version of the game. Update the game, then add it again.',
};

const place = (state: GameState) => {
  const ending = endingOf(state);
  return ending ? `The end: ${ending.title}` : `Chapter ${state.chapter}: ${story.scenes[state.sceneId].title}`;
};
const sameGame = (a: GameState, b: GameState) =>
  a.sceneId === b.sceneId && a.chapterEnded === b.chapterEnded && JSON.stringify(a.history) === JSON.stringify(b.history);

function download(file: SaveFile) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([exportSave(file)], { type: 'application/json' }));
  link.href = url;
  link.download = `the-unremembered-chapter-${file.state.chapter}-${new Date(file.savedAt).toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

interface Props { store: Store; current: GameState | null; onLoad: (state: GameState) => void; onClose: () => void }

export function SavesPanel({ store, current, onLoad, onClose }: Props) {
  const [entries, setEntries] = useState<Record<SlotId, Entry> | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [message, setMessage] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const said = useRef<HTMLParagraphElement>(null);

  const read = useCallback(async () => {
    const all = await store.list();
    for (const slot of SLOTS) {
      const entry = all[slot];
      if (entry.status === 'ok' && !fits(entry.file.state)) all[slot] = { status: 'damaged' };
    }
    setEntries(all);
    return all;
  }, [store]);
  useEffect(() => { void read(); }, [read]);

  /** Runs a change, shows what is stored now, and says what happened. */
  const change = async (work: () => Promise<unknown>, done: string) => {
    setQuestion(null);
    try {
      await work();
      setMessage(await store.kind() === 'memory' ? `${done} This browser will lose it when you close the game, so back it up to a file.` : done);
    } catch {
      setMessage('This browser wouldn’t store that. Free some space, or leave private browsing, and try again.');
    }
    await read();
    said.current?.focus();
  };

  const save = (slot: Slot) => current && change(() => store.save(slot, current), `Saved in slot ${NUMBER[slot]}.`);
  const erase = (slot: Slot) => change(() => store.remove(slot), `Slot ${NUMBER[slot]} is empty now.`);

  const add = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    const result = chosen.size > MAX_IMPORT_SIZE ? { ok: false as const, reason: 'notJson' as const } : importSave(await chosen.text());
    if (!result.ok) return setMessage(REFUSED[result.reason]);
    if (!fits(result.file.state)) return setMessage(REFUSED.notASave);
    const now = await read();
    const slot = SLOTS.find((id) => now[id].status === 'empty');
    if (!slot) return setMessage('All three slots are full. Erase one, then add the file again.');
    await change(() => store.save(slot, result.file.state), `Added to slot ${NUMBER[slot]}.`);
  };

  const kept = !current || (!!entries && SLOTS.some((slot) => {
    const entry = entries[slot];
    return entry.status === 'ok' && sameGame(entry.file.state, current);
  }));

  const answer = (slot: Slot, file: SaveFile | null) => {
    if (question?.about === 'replace') return save(slot);
    if (question?.about === 'erase') return erase(slot);
    if (file) onLoad(file.state);
  };
  const ASK = {
    replace: ['Your game now will replace what is in this slot.', 'Replace it'],
    erase: ['This can’t be undone.', 'Erase it'],
    load: ['The game you are playing isn’t in a slot. Loading this one replaces it.', 'Load it anyway'],
  } as const;

  return (
    <Sheet title="Saved games" onClose={onClose}>
      <p>{current ? <>Your game now is at <b>{place(current)}</b>. It saves itself as you play. Use a slot to keep a moment you want to come back to.</> : 'Load a game from a slot, or add one from a backup file.'}</p>
      <p role="status" className={message ? 'notice' : ''} tabIndex={-1} ref={said}>{message}</p>
      {entries && (
        <ol className="slots">
          {SLOTS.map((slot) => {
            const entry = entries[slot];
            const file = entry.status === 'ok' ? entry.file : null;
            const name = `slot ${NUMBER[slot]}`;
            return (
              <li key={slot} aria-labelledby={slot}>
                <h3 id={slot}>Slot {NUMBER[slot]}</h3>
                {file ? <p>{place(file.state)}<br /><span className="small">{new Date(file.savedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}, step {file.state.seq}</span></p>
                  : <p>{entry.status === 'empty' ? 'Empty' : 'This save can’t be read by this version of the game.'}</p>}
                {question?.slot === slot ? (
                  <div role="group" aria-label={`${ASK[question.about][1]}: ${name}`}>
                    <p>{ASK[question.about][0]}</p>
                    <div className="row">
                      <button type="button" className="main" onClick={() => void answer(slot, file)}>{ASK[question.about][1]}</button>
                      <button type="button" autoFocus onClick={() => setQuestion(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="row">
                    {file && <button type="button" className="main" aria-label={`Load ${name}`} onClick={() => (kept ? onLoad(file.state) : setQuestion({ slot, about: 'load' }))}>Load</button>}
                    {current && entry.status !== 'damaged' && <button type="button" aria-label={`Save in ${name}`} onClick={() => (file ? setQuestion({ slot, about: 'replace' }) : void save(slot))}>Save here</button>}
                    {file && <button type="button" aria-label={`Back up ${name} to a file`} onClick={() => { download(file); setMessage('Backup file made. Look in your downloads.'); }}>Back up to a file</button>}
                    {entry.status !== 'empty' && <button type="button" aria-label={`Erase ${name}`} onClick={() => setQuestion({ slot, about: 'erase' })}>Erase</button>}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <p><button type="button" onClick={() => picker.current?.click()}>Add a backup file</button></p>
      <input ref={picker} type="file" accept=".json,application/json" hidden aria-label="Backup file" onChange={(event) => void add(event)} />
      <p className="small">Saves stay in this browser, and clearing its data erases them. A backup file keeps a copy, including any memory you wrote on the wall, and moves your game to another device.</p>
    </Sheet>
  );
}
