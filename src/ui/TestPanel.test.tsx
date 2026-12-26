import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { newGame, takeTurn } from '../engine/engine';
import type { Condition } from '../engine/types';
import { story } from '../story';
import TestPanel, { describeCondition } from './TestPanel';

afterEach(cleanup);

it('shows the hidden state, and changes nothing', async () => {
  const user = userEvent.setup();
  const { state } = takeTurn(story, newGame(story), { kind: 'object', id: 'phone' });
  const before = structuredClone(state);
  render(<TestPanel state={state} />);
  expect(screen.queryByRole('table')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Testing' }));
  expect(screen.getAllByRole('row')).toHaveLength(10);
  expect(screen.getByText(/object: phone → /)).toBeTruthy();
  expect(state).toEqual(before);
  await user.click(screen.getByRole('button', { name: 'Hide' }));
  expect(screen.queryByRole('table')).toBeNull();
});

it('says every kind of condition in words', () => {
  const condition: Condition = { all: [{ flag: 'a' }, { clue: 'C01' }, { visited: 'room' }, { atLeast: ['nTrust', 2] }, { looks: ['bed', 1] }, { turns: 3 }, { not: { flag: 'b' } }, { any: [{ flag: 'c' }, { flag: 'd' }] }] };
  expect(describeCondition(condition)).toBe('a, and clue C01, and visited room, and nTrust ≥ 2, and bed looked at ≥ 1, and turns here ≥ 3, and not (b), and any of: c / d');
});
