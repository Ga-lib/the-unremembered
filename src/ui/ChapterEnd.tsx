import type { ReactNode } from 'react';
import type { GameState, Line } from '../engine/types';
import { story } from '../story';
import { Lines } from './Lines';

function recap(state: GameState): ReactNode[] {
  const did = (flag: string) => state.flags.includes(flag);
  if (state.chapter === 1) {
    return [
      did('turnedImmediately') ? 'You were told not to turn around, and turned around.' : 'You made it wait before you turned around.',
      state.memorySeed ? <>You wrote on the wall: <span className="written">{state.memorySeed}</span></> : 'You were asked what you remembered, and said nothing.',
    ];
  }
  if (state.chapter === 3) {
    return [
      did('answeredChildEarly') ? 'You answered the child before she had finished.' : did('letChildFinish') ? 'You let the child finish.' : 'You left the child in the middle of her sentence.',
      did('trustedN') ? 'You asked N to tell you what he remembered.' : did('challengedN') ? 'You asked N a question he didn’t answer.' : 'You didn’t say whether you believed N.',
      did('enteredSecondRoom') ? 'You went into the second bedroom.' : did('watchedFromThreshold') ? 'You watched the sleeper from the doorway.' : 'You looked at the sleeper and went no closer.',
    ];
  }
  return [
    did('reflectionInspectedFirst') ? 'You let the mirror show you the photograph before you touched it.' : 'You took the photograph before you looked in the mirror.',
    did('callAnswered') ? 'You answered a call from your own number.' : 'You let your own number ring, and listened to what it left.',
    did('copyingClaimAccepted') ? 'You said that the voice could be right.' : did('copyingClaimRejected') ? 'You said that the voice was only a voice.' : 'You gave the voice no answer.',
  ];
}

interface Props { state: GameState; lines: Line[]; onNext?: () => void; onJournal: () => void; onTitle: () => void }

export function ChapterEnd({ state, lines, onNext, onJournal, onTitle }: Props) {
  const clues = story.chapters[state.chapter - 1].clues;
  const found = state.discoveredClues.filter((c) => clues.includes(c.id)).length;
  return (
    <div className="telling">
      <div aria-live="polite"><Lines lines={lines} memory={state.memorySeed} /></div>
      <h1 className="chapter"><span>End of chapter {state.chapter}</span> {story.scenes[state.sceneId].title}</h1>
      <ul className="recap">
        {recap(state).map((item, i) => <li key={i}>{item}</li>)}
        <li>You noticed {found} of the {clues.length} things there were to notice.</li>
      </ul>
      <div className="stack">
        {onNext && <button type="button" className="main" onClick={onNext}>Go on to chapter {state.chapter + 1}</button>}
        <button type="button" className={onNext ? '' : 'main'} onClick={onJournal}>Read your journal</button>
        <button type="button" onClick={onTitle}>Back to the title</button>
      </div>
      {!onNext && <p className="small">This is as far as the story goes in this version.</p>}
    </div>
  );
}
