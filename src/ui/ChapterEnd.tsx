import type { ReactNode } from 'react';
import type { GameState, Line } from '../engine/types';
import { story } from '../story';
import { endingOf } from '../story/endings';
import { playerLog } from '../story/playerLog';
import { Lines } from './Lines';

const CHOSEN: Record<string, string> = {
  fourthFilePreserved: 'You kept the fourth file, with everything nobody knows left blank.',
  fourthFileInvestigated: 'You opened the fourth file to find out who had been keeping it.',
  fourthFileShownToN: 'You gave the fourth file to N to read.',
  fourthFileHidden: 'You hid the fourth file in the drawer.',
  fourthCopyDestroyed: 'You tore up the copy of the fourth file.',
  fourthFileIgnored: 'You left the fourth file where it was.',
};

/** The night from its first minute, one line for each thing that was up to the player. */
function wholeStory(state: GameState): ReactNode[] {
  const chosen = Object.keys(CHOSEN).find((flag) => state.flags.includes(flag));
  return [...[1, 2, 3, 4].flatMap((chapter) => recap({ ...state, chapter })), ...(chosen ? [CHOSEN[chosen]] : [])];
}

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
  if (state.chapter === 4) {
    return [
      did('playerLogRead') ? 'You read the record of what you had done.' : 'You left the record of what you had done closed.',
      did('occupiedFourthChair') ? 'You sat in the fourth chair.' : did('leftFourthChairEmpty') ? 'You left the fourth chair empty.' : 'You looked at the fourth chair and made no decision about it.',
      did('trustedFourthWarning')
        ? did('challengedFourth') ? 'You believed N’s warning, and questioned the voice all the same.' : 'You believed N’s warning about the voice.'
        : did('challengedFourth') ? 'You questioned the voice from the empty chair.' : 'You took nobody’s side.',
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
  const ending = endingOf(state);
  if (ending) {
    // Contradictions are worked out rather than noticed, so they are left out of both numbers.
    const all = story.chapters.flatMap((chapter) => chapter.clues);
    return (
      <div className="telling" tabIndex={-1}>
        <div aria-live="polite"><Lines lines={lines} memory={state.memorySeed} log={playerLog(story, state)} /></div>
        {ending.hook && <p className="hook">{ending.hook}</p>}
        <h1 className="chapter"><span>The end</span> {ending.title}</h1>
        <ul className="recap">
          {wholeStory(state).map((item, i) => <li key={i}>{item}</li>)}
          <li>You noticed {state.discoveredClues.filter((c) => all.includes(c.id)).length} of the {all.length} things there were to notice.</li>
        </ul>
        <div className="stack">
          <button type="button" className="main" onClick={onTitle}>Back to the title</button>
          <button type="button" onClick={onJournal}>Read your journal</button>
        </div>
        <p className="small">There are other ways for this night to end.</p>
      </div>
    );
  }
  return (
    <div className="telling" tabIndex={-1}>
      <div aria-live="polite"><Lines lines={lines} memory={state.memorySeed} log={playerLog(story, state)} /></div>
      <h1 className="chapter"><span>End of chapter {state.chapter}</span> {story.scenes[state.sceneId].title}</h1>
      <ul className="recap">
        {recap(state).map((item, i) => <li key={i}>{item}</li>)}
        <li>You noticed {found} of the {clues.length} things there were to notice.</li>
      </ul>
      <div className="stack">
        {onNext && <button type="button" className="main" onClick={onNext}>Go on to chapter {state.chapter + 1}</button>}
        <button type="button" onClick={onJournal}>Read your journal</button>
        <button type="button" onClick={onTitle}>Back to the title</button>
      </div>
    </div>
  );
}
