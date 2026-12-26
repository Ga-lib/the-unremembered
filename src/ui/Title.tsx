import { useState } from 'react';
import type { GameState } from '../engine/types';
import { endingOf } from '../story/endings';
import { applyUpdate, type Offline } from './offline';

type Saved = { status: 'loading' | 'empty' | 'damaged' } | { status: 'ok'; state: GameState };
interface Props { saved: Saved; onBegin: () => void; onContinue: () => void; onOpen: (panel: 'saves' | 'settings' | 'credits') => void; offline: Offline }

export function Title({ saved, onBegin, onContinue, onOpen, offline }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const hasSave = saved.status === 'ok' || saved.status === 'damaged';
  return (
    <div className="title" tabIndex={-1}>
      <h1><span>The</span> <span className="rubbed">Unremembered</span></h1>
      <p>You wake at 03:17 in a room you do not know. Somebody has your number.</p>
      {saved.status === 'damaged' && <p className="notice">Your saved game can’t be read. Starting a new game or loading a slot will clear it.</p>}
      {confirming ? (
        <div role="group" aria-label="Start a new game?">
          <p>Starting a new game erases your current one. To keep it, cancel and save it in a slot first.</p>
          <div className="row">
            <button type="button" className="main" onClick={onBegin}>Erase it and start again</button>
            <button type="button" autoFocus onClick={() => { setConfirming(false); setCancelled(true); }}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="stack">
          {saved.status === 'ok' && <button type="button" className="main" onClick={onContinue}>{endingOf(saved.state) ? 'Read again' : 'Continue'}</button>}
          <button type="button" autoFocus={cancelled} className={saved.status === 'ok' ? '' : 'main'} disabled={saved.status === 'loading'} onClick={() => (hasSave ? setConfirming(true) : onBegin())}>New game</button>
          <button type="button" onClick={() => onOpen('saves')}>Saved games</button>
          <button type="button" onClick={() => onOpen('settings')}>Settings</button>
          <button type="button" onClick={() => onOpen('credits')}>Credits</button>
        </div>
      )}
      <p className="small">Best with sound, in the dark. Your game is saved on this device only.{offline.status === 'ready' && ' You can play it offline.'}</p>
      {offline.canUpdate && <p className="notice">A new version is ready. Your saves stay. <button type="button" onClick={applyUpdate}>Update now</button></p>}
    </div>
  );
}
