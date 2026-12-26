import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
  // jsdom does not open dialogs by itself.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false; };
});
afterEach(cleanup);

const user = userEvent.setup();
const press = async (name: string) => user.click(await screen.findByRole('button', { name }));
const say = async (text: string) => user.type(await screen.findByLabelText('What do you do?'), `${text}{Enter}`);
const begin = async () => {
  await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'New game' }).disabled).toBe(false));
  await press('New game');
};

describe('playing chapter 1', () => {
  it('can be finished by typing, with a memory that comes back', async () => {
    render(<App />);
    await begin();
    for (const text of ['pick up the phone', 'look at the phone', 'I look at the wall', 'read the second message', 'look at the bed']) await say(text);
    await user.type(await screen.findByLabelText('Your answer'), 'my sister humming');
    await press('Write it on the wall');
    await say('read the writing on the wall');
    expect(screen.getByText('my sister humming', { selector: 'p' })).toBeTruthy();
    await say('turn around');
    await say('open the door');
    expect(await screen.findByText('End of chapter 1')).toBeTruthy();

    await press('Go on to chapter 2');
    expect(await screen.findByText(/The corridor has one door in it/)).toBeTruthy();
    for (const text of ['wardrobe', 'take the photograph', 'mirror']) await say(text);
    expect(await screen.findByText('Incoming call')).toBeTruthy();
    for (const text of ['answer it', 'say nothing', 'leave the room']) await say(text);
    expect(await screen.findByText('End of chapter 2')).toBeTruthy();
    expect(screen.getByText('You gave the voice no answer.')).toBeTruthy();

    await press('Go on to chapter 3');
    expect(await screen.findByText(/There are three doors ahead/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Look at: Envelope' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Look at: Far door' })).toBeNull();
    for (const text of ['listen at the door', 'wait', 'open the envelope', 'back of the envelope', 'floor']) await say(text);
    expect(screen.getByRole('button', { name: 'Look at: Far door' })).toBeTruthy();
    for (const text of ['sleeping figure', 'walk away']) await say(text);
    expect(await screen.findByText('End of chapter 3')).toBeTruthy();
    expect(screen.getByText('You let the child finish.')).toBeTruthy();

    await press('Go on to chapter 4');
    for (const text of ['chair', 'sit down', 'drawer', 'open the drawer', 'read the log']) await say(text);
    expect(screen.getByText('You sat in the fourth chair.', { selector: 'li' })).toBeTruthy();
    for (const text of ['paper', 'mirror', 'step through the mirror']) await say(text);
    expect(await screen.findByText('End of chapter 4')).toBeTruthy();

    await press('Go on to chapter 5');
    for (const text of ['notebook', 'top drawer', 'drawing', 'turn it over', 'desk', 'desk', 'desk', 'fourth file', 'desk']) await say(text);
    expect(screen.getByRole('button', { name: 'Look at: The child' })).toBeTruthy();
    await say('leave the file alone');
    expect(await screen.findByText('The Unfinished Page')).toBeTruthy();
    expect(screen.getByText('You left the fourth file where it was.')).toBeTruthy();
    expect(screen.getByText('You sat in the fourth chair.', { selector: 'li' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Go on/ })).toBeNull();
    await press('Back to the title');
    await press('Read again');
    expect(await screen.findByText('The Unfinished Page')).toBeTruthy();
  }, 30_000);

  it('continues where the player stopped, and asks before erasing', async () => {
    const first = render(<App />);
    await begin();
    await press('Phone');
    await screen.findByText('Don’t turn around.');
    first.unmount();

    render(<App />);
    await press('Continue');
    expect(await screen.findByText('Don’t turn around.')).toBeTruthy();
    await press('Settings');
    await press('Save and go to the title');
    await press('New game');
    expect(document.activeElement?.textContent).toBe('Cancel');
    await press('Cancel');
    expect(document.activeElement?.textContent).toBe('New game');
    await press('Continue');
    expect(await screen.findByText('Don’t turn around.')).toBeTruthy();
  });

  it('keeps the reader’s place when the choice they pressed disappears', async () => {
    const place = () => document.activeElement?.className;
    render(<App />);
    await begin();
    await waitFor(() => expect(place()).toBe('telling'));
    const announced = document.querySelector('[aria-live]');
    await press('Phone');
    expect(document.activeElement?.textContent).toBe('Phone');
    for (const text of ['wall', 'read the second message', 'bed', 'window']) if (!screen.queryByLabelText('Your answer')) await say(text);
    expect(document.activeElement?.id).toBe('memory');
    await press('Say nothing');
    expect(place()).toBe('telling');
    expect(document.querySelector('[aria-live]')).toBe(announced);
    await press('Settings');
    await press('Save and go to the title');
    expect(place()).toBe('title');
  });

  it('offers choices that work when it does not understand', async () => {
    render(<App />);
    await begin();
    await say('sing the national anthem');
    const status = screen.getAllByRole('status').find((s) => s.textContent?.includes('sing the national anthem'))!;
    await user.click(within(status).getAllByRole('button')[0]);
    expect(screen.queryByText(/can’t see how to begin/)).toBeNull();
  });

  it('separates what was seen from what was said in the journal', async () => {
    render(<App />);
    await begin();
    for (const name of ['Phone', 'Bed', 'Phone']) await press(name);
    await press('Journal');
    const journal = screen.getByRole('dialog');
    expect(within(journal).getByText('First warning')).toBeTruthy();
    expect(within(journal).queryByText('The repeat claim')).toBeNull();
    await user.click(within(journal).getByRole('button', { name: 'Statements' }));
    expect(within(journal).getByText('The repeat claim')).toBeTruthy();
    expect(within(journal).getByText('You were told this')).toBeTruthy();
  });

  it('names every place in the drawing for screen readers', async () => {
    render(<App />);
    await begin();
    for (const name of ['Wardrobe', 'Bed', 'Writing on the wall', 'Mirror', 'Window', 'Phone']) {
      expect(await screen.findByRole('button', { name: `Look at: ${name}` })).toBeTruthy();
    }
  });
});
