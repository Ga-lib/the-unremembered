import { useState } from 'react';
import type { GameState } from '../engine/types';
import { endingOf } from '../story/endings';

type Saved = { status: 'loading' | 'empty' | 'damaged' } | { status: 'ok'; state: GameState };
interface Props { saved: Saved; onBegin: () => void; onContinue: () => void; onSettings: () => void }

export function Title({ saved, onBegin, onContinue, onSettings }: Props) {
  const [confirming, setConfirming] = useState(false);
  const hasSave = saved.status === 'ok' || saved.status === 'damaged';
  return (
    <div className="title">
      <h1><span>The</span> <span className="rubbed">Unremembered</span></h1>
      <p>You wake at 03:17 in a room you do not know. Somebody has your number.</p>
      {saved.status === 'damaged' && <p className="notice">Your saved game can’t be read. Starting a new game will clear it.</p>}
      {confirming ? (
        <div role="group" aria-label="Start a new game?">
          <p>Starting a new game erases your current one.</p>
          <div className="row">
            <button type="button" className="main" onClick={onBegin}>Erase it and start again</button>
            <button type="button" onClick={() => setConfirming(false)}>Keep it</button>
          </div>
        </div>
      ) : (
        <div className="stack">
          {saved.status === 'ok' && <button type="button" className="main" onClick={onContinue}>{endingOf(saved.state) ? 'Read again' : 'Continue'}</button>}
          <button type="button" className={saved.status === 'ok' ? '' : 'main'} disabled={saved.status === 'loading'} onClick={() => (hasSave ? setConfirming(true) : onBegin())}>New game</button>
          <button type="button" onClick={onSettings}>Settings</button>
        </div>
      )}
      <p className="small">Best with sound, in the dark. Your game is saved on this device only.</p>
    </div>
  );
}
