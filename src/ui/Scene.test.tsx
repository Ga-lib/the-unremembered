import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { newGame } from '../engine/engine';
import { story } from '../story';
import { Scene } from './Scene';

let resized: () => void;
const scrollTo = vi.fn(function (this: Element, to: { left: number; behavior: string }) { this.scrollLeft = to.left; });
beforeEach(() => {
  scrollTo.mockClear();
  vi.stubGlobal('ResizeObserver', class { constructor(report: () => void) { resized = report; } observe() {} disconnect() {} });
  Element.prototype.scrollTo = scrollTo as never;
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const size = (element: Element, width: number, height: number, drawing: number) =>
  Object.entries({ clientWidth: width, clientHeight: height, scrollWidth: drawing }).forEach(([name, value]) => Object.defineProperty(element, name, { value, configurable: true }));

it('stays centred when the window changes size, and keeps a view chosen by hand', () => {
  const state = newGame(story);
  render(<Scene scene={story.scenes[state.sceneId]} state={state} view="room" still={false} onLook={() => {}} />);
  const view = screen.getByRole('group', { name: /The drawing/ });
  size(view, 400, 300, 1000);
  resized();
  scrollTo.mockClear();
  resized();
  expect(scrollTo).not.toHaveBeenCalled();

  size(view, 400, 200, 600);
  resized();
  const phone = scrollTo.mock.lastCall![0];
  expect(phone.behavior).toBe('instant');
  // The phone lies a little right of the middle.
  expect((phone.left + 200) / 600).toBeCloseTo(0.55, 1);

  fireEvent.touchMove(view);
  view.scrollLeft = 0;
  fireEvent.scroll(view);
  size(view, 400, 300, 1000);
  resized();
  expect(scrollTo.mock.lastCall![0].left).toBeCloseTo((200 / 600) * 1000 - 200);

  // A phone keyboard opens and leaves no room to show that part, then closes again.
  size(view, 400, 100, 400);
  view.scrollLeft = 0;
  fireEvent.scroll(view);
  resized();
  fireEvent.scroll(view);
  size(view, 400, 300, 1000);
  resized();
  expect(scrollTo.mock.lastCall![0].left).toBeCloseTo((200 / 600) * 1000 - 200);
});
