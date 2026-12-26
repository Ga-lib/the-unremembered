import type { GameState, Line } from '../engine/types';
import { story } from '../story';
import { Lines } from './Lines';

export function ChapterEnd({ state, lines, onJournal, onTitle }: { state: GameState; lines: Line[]; onJournal: () => void; onTitle: () => void }) {
  const total = Object.keys(story.clues).length;
  const found = state.discoveredClues.length;
  return (
    <div className="telling">
      <div aria-live="polite"><Lines lines={lines} memory={state.memorySeed} /></div>
      <h1 className="chapter"><span>End of chapter {state.chapter}</span> {story.scenes[state.sceneId].title}</h1>
      <ul className="recap">
        <li>{state.flags.includes('turnedImmediately') ? 'You were told not to turn around, and turned around.' : 'You made it wait before you turned around.'}</li>
        <li>{state.memorySeed ? <>You wrote on the wall: <span className="written">{state.memorySeed}</span></> : 'You were asked what you remembered, and said nothing.'}</li>
        <li>You noticed {found} of the {total} things there were to notice.</li>
      </ul>
      <div className="stack">
        <button type="button" className="main" onClick={onJournal}>Read your journal</button>
        <button type="button" onClick={onTitle}>Back to the title</button>
      </div>
      <p className="small">This is as far as the story goes in this version.</p>
    </div>
  );
}
