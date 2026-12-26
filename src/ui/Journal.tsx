import { useState } from 'react';
import type { EntryKind, GameState, JournalSection } from '../engine/types';
import { story } from '../story';
import { Sheet } from './Sheet';

const SECTIONS: { id: JournalSection; name: string; empty: string }[] = [
  { id: 'evidence', name: 'Evidence', empty: 'Nothing yet. Things you see for yourself are noted here.' },
  { id: 'statements', name: 'Statements', empty: 'Nobody has told you anything yet. What people claim goes here, true or not.' },
  { id: 'memories', name: 'Memories', empty: 'Nothing you could swear to.' },
  { id: 'contradictions', name: 'Contradictions', empty: 'Nothing disagrees yet. When two accounts can’t both be true, they are set side by side here.' },
  { id: 'questions', name: 'Questions', empty: 'No open questions. That can’t last.' },
  { id: 'history', name: 'What happened', empty: 'You have only just opened your eyes.' },
];
const KIND: Record<EntryKind, string> = { observation: 'You saw this', claim: 'You were told this', theory: 'You suspect this', conflict: 'These don’t agree' };

export function Journal({ state, onClose }: { state: GameState; onClose: () => void }) {
  const [section, setSection] = useState<JournalSection>('evidence');
  const current = SECTIONS.find((s) => s.id === section)!;
  const entries = state.discoveredClues.map((c) => ({ ...story.clues[c.id], seq: c.seq })).filter((c) => c.section === section);
  const events = state.history.filter((h) => h.result !== null && h.kind !== 'event');
  const label = (id: string, sceneId: string) => {
    const scene = story.scenes[sceneId];
    const object = scene?.objects.find((o) => o.id === id);
    return object ? `Looked: ${object.name.toLowerCase()}` : scene?.actions.find((a) => a.id === id)?.label ?? id;
  };

  let content = <p className="empty">{current.empty}</p>;
  if (entries.length > 0) {
    content = (
      <ol className="entries">
        {entries.map((entry) => (
          <li key={entry.id}>
            <h3>{entry.title}</h3>
            <p>{entry.text}</p>
            <dl>
              <div><dt>{KIND[entry.kind]}</dt><dd>{entry.source}</dd></div>
              <div><dt>When</dt><dd>{entry.inWorldTime}</dd></div>
              <div><dt>Noticed</dt><dd>step {entry.seq}</dd></div>
            </dl>
          </li>
        ))}
      </ol>
    );
  } else if (section === 'memories' && (state.memorySeed || state.flags.includes('memoryRefused'))) {
    content = state.memorySeed
      ? <ol className="entries"><li><p className="written">{state.memorySeed}</p><dl><div><dt>You wrote this</dt><dd>on the bedroom wall</dd></div></dl><p>Writing it down doesn’t make it true.</p></li></ol>
      : <p className="empty">You were asked, and gave no memory. The line is still empty.</p>;
  } else if (section === 'questions' && state.openQuestions.length > 0) {
    content = <ul className="entries">{state.openQuestions.map((id) => <li key={id}><p>{story.questions[id].text}</p></li>)}</ul>;
  } else if (section === 'history' && events.length > 0) {
    content = (
      <ol className="entries plain">
        {events.map((h) => (
          <li key={h.seq}>{h.kind === 'memory' ? (h.input ? 'Wrote a memory on the wall' : 'Said nothing') : h.kind === 'typed' ? `“${h.input}”` : label(h.input, h.sceneId)}</li>
        ))}
      </ol>
    );
  }

  return (
    <Sheet title="Journal" onClose={onClose}>
      <nav className="sections" aria-label="Journal sections">
        {SECTIONS.map((s) => <button key={s.id} type="button" aria-current={s.id === section ? 'page' : undefined} onClick={() => setSection(s.id)}>{s.name}</button>)}
      </nav>
      <section aria-label={current.name}>{content}</section>
    </Sheet>
  );
}
