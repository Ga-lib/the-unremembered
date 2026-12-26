import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MEMORY_LIMIT, offeredActions, offeredObjects, type TurnInput } from '../engine/engine';
import type { GameState, SceneDef } from '../engine/types';
import { story } from '../story';
import { playerLog } from '../story/playerLog';
import { Lines } from './Lines';
import type { Page } from './useGame';

interface Props { scene: SceneDef; state: GameState; page: Page; onAct: (input: TurnInput) => void; onRemember: (text: string | null) => void }

export function StoryPage({ scene, state, page, onAct, onRemember }: Props) {
  const [text, setText] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { scroller.current?.scrollTo?.({ top: 0 }); }, [page.lines]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    onAct({ kind: 'typed', text });
    setText('');
  };
  const asking = state.asking === 'memory';
  const actions = offeredActions(story, state);

  return (
    <>
      <div className="telling" ref={scroller} tabIndex={-1}>
        {state.turnsInScene === 0 && <h1 className="chapter"><span>Chapter {scene.chapter}</span> {scene.title}</h1>}
        {/* The outer element stays, because screen readers only announce changes inside one they already know. */}
        <div aria-live="polite">
          <div key={`${state.sceneId}/${state.turnsInScene}`}>
            <Lines lines={page.lines} memory={state.memorySeed} log={playerLog(story, state)} />
            {page.newClues.length > 0 && <p className="noted">Noted in your journal: {page.newClues.map((id) => story.clues[id].title).join('; ')}.</p>}
          </div>
        </div>
        <div role="status">
          {page.notUnderstood !== null && (
            <div className="unclear">
              <p>You think about it (“{page.notUnderstood}”) and can’t see how to begin. You could try:</p>
              <ul className="choices">
                {page.suggestions.map((s) => (
                  <li key={s.kind + s.id}><button type="button" onClick={() => onAct({ kind: s.kind, id: s.id })}>{s.label}</button></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      {asking ? <MemoryForm onRemember={onRemember} /> : (
        <div className="doing">
          <form onSubmit={submit}>
            <label htmlFor="action" className="unseen">What do you do?</label>
            <div className="ruled">
              <input id="action" placeholder="What do you do?" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} autoComplete="off" autoCapitalize="none" enterKeyHint="go" />
              <button type="submit">Do it</button>
            </div>
          </form>
          <section aria-label="Things you can look at">
            <ul className="choices">
              {offeredObjects(story, state).map((o) => (
                <li key={o.id}><button type="button" className={state.looks[`${scene.id}/${o.id}`] ? 'seen' : ''} onClick={() => onAct({ kind: 'object', id: o.id })}>{o.name}</button></li>
              ))}
            </ul>
          </section>
          <section aria-label="Things you can do">
            <ul className="choices acts">
              {actions.map((a) => <li key={a.id}><button type="button" onClick={() => onAct({ kind: 'action', id: a.id })}>{a.label}</button></li>)}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

function MemoryForm({ onRemember }: { onRemember: Props['onRemember'] }) {
  const [text, setText] = useState('');
  return (
    <form className="doing" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onRemember(text); }}>
      <label htmlFor="memory">Your answer</label>
      <textarea id="memory" className="written" rows={3} maxLength={MEMORY_LIMIT} value={text} onChange={(e) => setText(e.target.value)} aria-describedby="memory-note" autoFocus />
      <p id="memory-note" className="small">Anything you like, true or not. It stays on this device, and the story may come back to it.</p>
      <div className="row">
        <button type="submit" className="main" disabled={!text.trim()}>Write it on the wall</button>
        <button type="button" onClick={() => onRemember(null)}>Say nothing</button>
      </div>
    </form>
  );
}
