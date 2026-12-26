import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { story } from '../story';
import { facing } from '../story/lines';
import { ChapterEnd } from './ChapterEnd';
import { Credits } from './Credits';
import { Journal } from './Journal';
import { SavesPanel } from './SavesPanel';
import { Scene } from './Scene';
import { SettingsPanel } from './SettingsPanel';
import { StoryPage } from './StoryPage';
import { Title } from './Title';
import { useOffline } from './offline';
import { useSettings } from './settings';
import { buzz, ring, scratch, setRain, setSoundOn, startSound } from './sound';
import { useGame } from './useGame';

// The build removes this, file and all, from the published game. scripts/build-sw.mjs checks that it has.
const TestPanel = import.meta.env.DEV && import.meta.env.MODE !== 'test' ? lazy(() => import('./TestPanel')) : null;

export function App() {
  const game = useGame();
  const [settings, change] = useSettings();
  const offline = useOffline();
  const [open, setOpen] = useState<'journal' | 'saves' | 'settings' | 'credits' | null>(null);
  const { state, page } = game;
  const lastEvents = useRef(0);

  const raining = !!state && !state.flags.includes('rainStopped') && !state.chapterEnded;
  useEffect(() => setRain(raining), [raining]);
  useEffect(() => setSoundOn(settings.sound), [settings.sound]);
  useEffect(() => {
    if (!state) return;
    const fresh = state.history.slice(lastEvents.current).map((h) => h.result);
    lastEvents.current = state.history.length;
    if (state.seq === 0 || fresh.includes('event.secondMessage')) buzz();
    if (fresh.includes('event.call')) ring();
    if (fresh.includes('event.memoryPrompt')) scratch(9);
    if (fresh.includes('event.memoryKept')) scratch(5);
  }, [state]);

  // When the button that was pressed is gone, move to the page it changed. Otherwise a screen reader starts again from the top.
  const focused = useRef<Element | null>(null);
  useEffect(() => {
    if (!focused.current || focused.current.isConnected || document.activeElement !== document.body) return;
    document.querySelector<HTMLElement>('.telling, .title')?.focus({ preventScroll: true });
  });

  const wake = (go: () => void, from = game.saved.status === 'ok' ? game.saved.state : null) => () => {
    startSound();
    setSoundOn(settings.sound);
    lastEvents.current = from?.history.length ?? 0;
    go();
  };

  const view = state ? facing(state) : 'room';
  const scene = state && story.scenes[state.sceneId];
  return (
    <div className="book" onFocus={(event) => { focused.current = event.target; }}>
      <Scene scene={scene} state={state} view={view} still={settings.motion === 'reduced'} onLook={(id) => game.act({ kind: 'object', id })} />
      <main className="paper">
        {!state || !scene ? (
          <Title saved={game.saved} onBegin={wake(() => void game.begin())} onContinue={wake(game.resume)} onOpen={setOpen} offline={offline} />
        ) : (
          <>
            <nav className="tabs" aria-label="Game">
              <button type="button" onClick={() => setOpen('journal')}>Journal</button>
              <button type="button" onClick={() => setOpen('saves')}>Saved games</button>
              <button type="button" onClick={() => setOpen('settings')}>Settings</button>
            </nav>
            {game.saveFailed && <p className="notice" role="alert">This browser isn’t letting the game save. You can keep playing, but your progress will be lost when you close it.</p>}
            {state.chapterEnded
              ? <ChapterEnd state={state} lines={page.lines} onNext={state.chapter < story.chapters.length ? game.advance : undefined} onJournal={() => setOpen('journal')} onTitle={game.quit} />
              : <StoryPage scene={scene} state={state} page={page} onAct={game.act} onRemember={game.remember} />}
          </>
        )}
      </main>
      {TestPanel && <Suspense><TestPanel state={state} /></Suspense>}
      {open === 'journal' && state && <Journal state={state} onClose={() => setOpen(null)} />}
      {open === 'saves' && (
        <SavesPanel store={game.store} current={state ?? (game.saved.status === 'ok' ? game.saved.state : null)} onClose={() => setOpen(null)}
          onLoad={(next) => { setOpen(null); wake(() => void game.load(next), next)(); }} />
      )}
      {open === 'credits' && <Credits onClose={() => setOpen(null)} />}
      {open === 'settings' && <SettingsPanel offline={offline} settings={settings} onChange={change} onClose={() => setOpen(null)} onQuit={state ? () => { setOpen(null); game.quit(); } : undefined} />}
    </div>
  );
}
