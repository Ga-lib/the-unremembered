import { useState } from 'react';
import { availableActions, holds, visibleObjects } from '../engine/engine';
import { VAR_NAMES, type Condition, type GameState } from '../engine/types';
import { story } from '../story';
import { endingOf } from '../story/endings';
import { facing } from '../story/lines';
import './test-panel.css';

/** Writes a condition the way the story files mean it. */
export function describeCondition(condition: Condition): string {
  if ('flag' in condition) return condition.flag;
  if ('clue' in condition) return `clue ${condition.clue}`;
  if ('visited' in condition) return `visited ${condition.visited}`;
  if ('atLeast' in condition) return `${condition.atLeast[0]} ≥ ${condition.atLeast[1]}`;
  if ('looks' in condition) return `${condition.looks[0]} looked at ≥ ${condition.looks[1]}`;
  if ('turns' in condition) return `turns here ≥ ${condition.turns}`;
  if ('not' in condition) return `not (${describeCondition(condition.not)})`;
  if ('all' in condition) return condition.all.map(describeCondition).join(', and ');
  return `any of: ${condition.any.map(describeCondition).join(' / ')}`;
}

function Check({ when, state }: { when?: Condition; state: GameState }) {
  if (!when) return <>always</>;
  const parts = 'all' in when ? when.all : [when];
  return <ul>{parts.map((part, i) => <li key={i}><b>{holds(part, state) ? 'yes' : 'no'}</b> {describeCondition(part)}</li>)}</ul>;
}

const Names = ({ of }: { of: string[] }) => <p>{of.join(', ') || 'none'}</p>;

/**
 * Shows what the game keeps hidden. For development only: App loads it behind `import.meta.env.DEV`,
 * so the published game does not contain it. It only reads the game and never changes it.
 */
export default function TestPanel({ state }: { state: GameState | null }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className="test-toggle" onClick={() => setOpen(true)}>Testing</button>;

  const scene = state && story.scenes[state.sceneId];
  return (
    <aside className="test-panel" aria-label="Testing panel">
      <header><h2>Testing panel</h2><button type="button" onClick={() => setOpen(false)}>Hide</button></header>
      {!state || !scene ? <p>Start or continue a game to see its state.</p> : (
        <>
          <p>Chapter {state.chapter}, {scene.id}. Turn {state.turnsInScene} here, step {state.seq}. Picture: {facing(state)}.{state.asking && ' Waiting for the memory.'}{state.chapterEnded && ' Chapter over.'}{endingOf(state) && ` Ending: ${endingOf(state)!.title}.`}</p>
          <details open><summary>Hidden scores</summary>
            <table><tbody>{VAR_NAMES.map((name) => <tr key={name}><th scope="row">{name}</th><td>{state.vars[name]}</td></tr>)}</tbody></table>
          </details>
          <details open><summary>Flags ({state.flags.length})</summary><Names of={state.flags} /></details>
          <details><summary>Events in this scene ({scene.events.length})</summary>
            <dl>{scene.events.map((event) => (
              <div key={event.id}><dt>{event.id}</dt><dd>{state.firedEvents.includes(event.id) ? 'has happened' : <Check when={event.when} state={state} />}</dd></div>
            ))}</dl>
          </details>
          <details><summary>Available now</summary>
            <h3>Objects</h3><Names of={visibleObjects(story, state).map((o) => `${o.id} (${state.looks[`${scene.id}/${o.id}`] ?? 0})`)} />
            <h3>Actions</h3><Names of={availableActions(story, state).map((a) => a.id)} />
          </details>
          <details><summary>Not available yet</summary>
            <dl>{[...scene.objects, ...scene.actions].filter((item) => !holds(item.when, state)).map((item) => (
              <div key={item.id}><dt>{item.id}</dt><dd><Check when={item.when} state={state} /></dd></div>
            ))}</dl>
          </details>
          <details><summary>Clues and questions</summary>
            <h3>Clues</h3><Names of={state.discoveredClues.map((c) => `${c.id} (step ${c.seq})`)} />
            <h3>Open questions</h3><Names of={state.openQuestions} />
            <h3>Settled questions</h3><Names of={state.resolvedQuestions} />
          </details>
          <details><summary>What characters know</summary>
            <dl>{Object.entries(state.characterKnowledge).map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what.join(', ')}</dd></div>)}</dl>
          </details>
          <details><summary>History ({state.history.length}), newest first</summary>
            <ol>{state.history.toReversed().map((h) => <li key={h.seq}>{h.seq}. {h.kind}: {h.input || '(empty)'} → {h.result ?? 'not understood'}</li>)}</ol>
          </details>
        </>
      )}
    </aside>
  );
}
