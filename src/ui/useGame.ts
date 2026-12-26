import { useCallback, useEffect, useMemo, useState } from 'react';
import { answerMemory, newGame, nextChapter, takeTurn, type TurnInput } from '../engine/engine';
import { createSaveStore } from '../engine/saves';
import type { GameState, Line, Suggestion } from '../engine/types';
import { story } from '../story';
import { fits } from '../story/fits';
import { linesFromHistory } from '../story/lines';

type Saved = { status: 'loading' | 'empty' | 'damaged' } | { status: 'ok'; state: GameState };
export interface Page { lines: Line[]; notUnderstood: string | null; suggestions: Suggestion[]; newClues: string[] }

export function useGame() {
  const store = useMemo(() => createSaveStore(), []);
  const [saved, setSaved] = useState<Saved>({ status: 'loading' });
  const [state, setState] = useState<GameState | null>(null);
  const [page, setPage] = useState<Page>({ lines: [], notUnderstood: null, suggestions: [], newClues: [] });
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let current = true;
    void store.load('auto').then((result) => {
      if (!current) return;
      if (result.status !== 'ok') setSaved({ status: result.status });
      else setSaved(fits(result.file.state) ? { status: 'ok', state: result.file.state } : { status: 'damaged' });
    });
    return () => { current = false; };
  }, [store]);

  const keep = useCallback((next: GameState) => {
    setState(next);
    setSaved({ status: 'ok', state: next });
    // With all storage blocked the store keeps saves in memory only, which is lost when the page closes.
    store.save('auto', next).then(() => store.kind()).then((kind) => setSaveFailed(kind === 'memory'), () => setSaveFailed(true));
  }, [store]);

  const begin = useCallback(async () => {
    try { await store.remove('auto'); } catch { setSaveFailed(true); }
    const fresh = newGame(story);
    setPage({ lines: story.scenes[fresh.sceneId].intro, notUnderstood: null, suggestions: [], newClues: [] });
    keep(fresh);
  }, [keep, store]);

  const show = useCallback((next: GameState) => {
    setPage({ lines: linesFromHistory(story, next), notUnderstood: null, suggestions: [], newClues: [] });
    setState(next);
  }, []);
  const resume = useCallback(() => { if (saved.status === 'ok') show(saved.state); }, [saved, show]);

  /** Puts a game from a slot in place of the current one. */
  const load = useCallback(async (next: GameState) => {
    // The store never writes over a save it cannot read, so that one has to be cleared first.
    if (saved.status === 'damaged') { try { await store.remove('auto'); } catch { setSaveFailed(true); } }
    show(next);
    keep(next);
  }, [keep, saved, show, store]);

  const act = useCallback((input: TurnInput) => {
    if (!state) return;
    const result = takeTurn(story, state, input);
    if (result.understood) setPage({ lines: result.lines, notUnderstood: null, suggestions: [], newClues: result.newClues });
    else setPage((now) => ({ ...now, newClues: [], notUnderstood: input.kind === 'typed' ? input.text.trim() : null, suggestions: result.suggestions }));
    if (result.state !== state) keep(result.state);
  }, [keep, state]);

  const remember = useCallback((text: string | null) => {
    if (!state) return;
    const result = answerMemory(story, state, text);
    setPage({ lines: result.lines, notUnderstood: null, suggestions: [], newClues: result.newClues });
    keep(result.state);
  }, [keep, state]);

  const advance = useCallback(() => {
    const next = state && nextChapter(story, state);
    if (!next) return;
    setPage({ lines: story.scenes[next.sceneId].intro, notUnderstood: null, suggestions: [], newClues: [] });
    keep(next);
  }, [keep, state]);

  return { store, state, page, saved, saveFailed, begin, resume, load, act, remember, advance, quit: () => setState(null) };
}
