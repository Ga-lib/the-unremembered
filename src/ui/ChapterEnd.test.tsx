import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { newGame } from '../engine/engine';
import { story } from '../story';
import { ChapterEnd } from './ChapterEnd';

afterEach(cleanup);

it('never says that more was noticed than there was to notice', () => {
  const everything = Object.keys(story.clues).map((id, i) => ({ id, seq: i + 1 }));
  const state = { ...newGame(story), chapter: 5, chapterEnded: true, flags: ['endingUnfinishedPage'], discoveredClues: everything };
  render(<ChapterEnd state={state} lines={[]} onJournal={() => {}} onTitle={() => {}} />);
  expect(screen.getByText('You noticed 40 of the 40 things there were to notice.')).toBeTruthy();
});
