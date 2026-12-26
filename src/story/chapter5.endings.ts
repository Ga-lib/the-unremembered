import type { Condition, EventDef, Line } from '../engine/types';
const line = (by: Line['by'], text: string): Line => ({ by, text });
const ending = (flag: string, when: Condition, lines: Line[]): EventDef => ({
  id: flag, when,
  response: { id: `event.${flag}`, lines, effects: [{ set: flag }, { endChapter: true }] },
});

export const chapter5Endings: EventDef[] = [
  ending('endingReconciledRecord', { all: [{ flag: 'fourthFilePreserved' }, { atLeast: ['timelineIntegrity', 4] }, { atLeast: ['childTrust', 2] }] }, [
    line('narrator', 'The room becomes quiet.'), line('narrator', 'The phone still reads 03:17.'), line('narrator', 'You no longer mistake that for proof.'),
    line('narrator', 'You lay the fourth file beside the drawing.'), line('narrator', 'The photograph.'), line('narrator', 'The calendar with its wrong Thursday.'), line('narrator', 'The page with two columns.'),
    line('narrator', 'You read the first column aloud.'), line('narrator', 'The door stayed closed.'), line('narrator', 'Rumi waited.'), line('narrator', 'Ma came.'),
    line('narrator', 'You do not read the second column, because there is nothing in it you know.'), line('narrator', 'The Child stands in the doorway and listens to the end.'),
    line('narrator', 'She does not say it is all right.'), line('child', 'You got the order right.'), line('narrator', 'The Author puts down the pencil.'),
    line('narrator', 'On the fourth line, where a name should go, you write one word:'), line('wall', 'unknown'), line('wall', 'I heard about it late. I am listening now.'),
  ]),
  ending('endingOpenRecord', { all: [{ flag: 'fourthFileInvestigated' }, { atLeast: ['fourthPresence', 3] }, { atLeast: ['playerAwareness', 3] }] }, [
    line('narrator', 'The room becomes quiet.'), line('narrator', 'The phone still reads 03:17.'), line('narrator', 'You no longer mistake that for proof.'),
    line('narrator', 'You open the fourth file.'), line('narrator', 'It holds no confession.'), line('narrator', 'It holds you.'),
    line('narrator', 'Every drawer you pulled, every time you looked twice, in order, without one reason beside it.'),
    line('narrator', 'The last line is the moment you opened the file.'), line('fourth', 'You wanted a witness.'), line('fourth', 'You have been one since the bedroom.'),
    line('narrator', 'You ask what happened behind the door.'), line('fourth', 'Two sounds. A child who waited. A door that did not open.'),
    line('fourth', 'I have nothing else, and neither do you.'), line('narrator', 'The Author does not argue.'),
    line('narrator', 'You leave the file open on the desk, where anyone can read it.'), line('narrator', 'In the lamp glass, the fourth chair is no longer empty.'),
    line('narrator', 'You recognise the coat on its back.'), line('narrator', 'It is yours.'),
  ]),
  ending('endingUnchosenDoor', { all: [{ flag: 'fourthFileShownToN' }, { atLeast: ['nTrust', 4] }] }, [
    line('narrator', 'The room becomes quiet.'), line('narrator', 'The phone still reads 03:17.'), line('narrator', 'You no longer mistake that for proof.'),
    line('narrator', 'You hand N the file.'), line('narrator', 'He reads it slowly, with one finger under each line, like a boy learning to read.'),
    line('narrator', 'He stops at the source list.'), line('narrator', 'Photograph.'), line('narrator', 'Calendar.'), line('narrator', 'Drawing.'),
    line('narrator', 'A conversation.'), line('narrator', 'An account.'), line('n', "I'm not on it."), line('galib', 'No.'),
    line('narrator', 'He looks at his hand, the one that remembers a handle.'), line('n', 'I got up.'), line('n', 'You wanted me to have got up.'),
    line('narrator', 'He walks to the bedroom door and rests his palm on it.'), line('narrator', 'He does not open it.'),
    line('n', 'She was only on the other side.'), line('n', 'That was all it was.'), line('narrator', 'His coat is the last thing to fade.'),
    line('narrator', 'The door is still closed.'), line('narrator', 'This time you are the one standing at it.'),
  ]),
  ending('endingSealedMemory', { all: [{ flag: 'fourthFileHidden' }, { atLeast: ['memoryDebt', 3] }] }, [
    line('narrator', 'The room becomes quiet.'), line('narrator', 'The phone still reads 03:17.'), line('narrator', 'You no longer mistake that for proof.'),
    line('narrator', 'You put the file in the drawer and push until it clicks.'), line('narrator', 'The room is easier at once.'),
    line('narrator', 'The lamp seems warmer.'), line('narrator', 'The Author squares his papers and does not look at you.'),
    line('narrator', 'You try to remember what the Child wrote.'), line('narrator', 'I waited.'), line('narrator', 'You know there was more.'),
    line('narrator', 'I waited until.'), line('narrator', 'You open your mouth to ask her, but the doorway is empty, and you cannot say how tall she was.'),
    line('n', 'You always stop there.'), line('narrator', 'You go back to the bedroom and lie down.'), line('narrator', 'The phone says 03:17.'),
    line('narrator', 'Rain touches the window.'), line('narrator', 'Outside the door, something small shifts its weight from one foot to the other, and goes on waiting.'),
  ]),
  ending('endingRefusal', { all: [{ flag: 'fourthCopyDestroyed' }, { atLeast: ['identityDrift', 4] }] }, [
    line('narrator', 'The room becomes quiet.'), line('narrator', 'The phone still reads 03:17.'), line('narrator', 'You no longer mistake that for proof.'),
    line('narrator', 'You tear the copy in half, and in half again.'), line('narrator', 'It makes less noise than you wanted.'),
    line('author', 'That was the copy.'), line('galib', 'I know.'), line('author', 'The drawing is still in the drawer.'), line('galib', 'I know.'),
    line('narrator', 'The pieces lie on the floor, and one of them has a cuff on it, with an empty buttonhole.'),
    line('narrator', 'You look at your own left sleeve.'), line('narrator', 'The button is gone.'),
    line('narrator', 'In the next room the sleeper turns over and sighs, like someone who has been let off.'),
    line('narrator', 'Your hand closes around nothing.'), line('narrator', 'You lie down facing the wall, because that is how he was lying.'),
    line('narrator', 'After a while, a tall man in a dark coat opens the door and says your name as if it were a question.'),
  ]),
  ending('endingUnfinishedPage', { any: [{ flag: 'fourthFilePreserved' }, { flag: 'fourthFileInvestigated' }, { flag: 'fourthFileShownToN' }, { flag: 'fourthFileHidden' }, { flag: 'fourthCopyDestroyed' }, { flag: 'fourthFileIgnored' }] }, [
    line('narrator', 'The room becomes quiet.'), line('narrator', 'The phone still reads 03:17.'), line('narrator', 'You no longer mistake that for proof.'),
    line('narrator', 'You step back from the desk.'), line('narrator', 'Nobody stops you.'),
    line('narrator', 'The Author waits with his pencil above the fourth line, then lowers it without writing.'),
    line('author', "Then I'll leave the space."), line('narrator', 'N looks at the door.'), line('narrator', 'The Child looks at you.'),
    line('narrator', 'She has her drawing under one arm, folded in half, the way it was found.'), line('child', 'Are you coming?'),
    line('narrator', 'It is not an accusation.'), line('narrator', 'She asked it the same way the first time.'),
    line('narrator', 'You have an answer.'), line('narrator', 'You can feel the shape of it.'),
    line('narrator', 'The lamp goes out before you find where it starts.'), line('narrator', 'In the dark, the phone lights up.'),
    line('narrator', '03:17.'), line('narrator', 'The record stops here.'), line('narrator', 'The night does not.'),
  ]),
];
