import type { Condition, EventDef, Line } from '../engine/types';

const ending = (flag: string, needs: Condition[], lines: Line[]): EventDef => ({
  id: `ch5.${flag}`,
  when: { all: needs },
  response: {
    id: `event.${flag}`,
    lines: [{ by: 'narrator', text: 'The room becomes quiet. The phone still reads 03:17. You no longer mistake that for proof.' }, ...lines],
    effects: [{ set: flag }, { endChapter: true }],
  },
});
const CHOICES = ['fourthFilePreserved', 'fourthFileInvestigated', 'fourthFileShownToN', 'fourthFileHidden', 'fourthCopyDestroyed', 'fourthFileIgnored'];

/** In order of priority. The first that applies closes the story, and the last applies after any decision. */
export const chapter5Endings: EventDef[] = [
  ending('endingReconciledRecord', [{ flag: 'fourthFilePreserved' }, { atLeast: ['timelineIntegrity', 4] }, { atLeast: ['childTrust', 2] }], [
    { by: 'narrator', text: 'You lay the fourth file beside the drawing. The photograph. The calendar with its wrong Thursday. The page with two columns.' },
    { by: 'narrator', text: 'You read the first column aloud. The door stayed closed. Rumi waited. Ma came. You do not read the second column, because there is nothing in it you know.' },
    { by: 'narrator', text: 'The child stands in the doorway and listens to the end. She does not say it is all right. She says:' },
    { by: 'child', text: 'You got the order right.' },
    { by: 'narrator', text: 'The Author puts down the pencil. On the fourth line, where a name should go, you write one word: unknown.' },
    { by: 'narrator', text: 'Under it, in your own hand, you write:' },
    { by: 'wall', text: 'I heard about it late. I am listening now.' },
  ]),
  ending('endingOpenRecord', [{ flag: 'fourthFileInvestigated' }, { atLeast: ['fourthPresence', 3] }, { atLeast: ['playerAwareness', 3] }], [
    { by: 'narrator', text: 'You open the fourth file. It holds no confession. It holds you. Every drawer you pulled, every time you looked twice, in order, without one reason beside it. The last line is the moment you opened the file.' },
    { by: 'fourth', text: 'You wanted a witness. You have been one since the bedroom.' },
    { by: 'narrator', text: 'You ask what happened behind the door.' },
    { by: 'fourth', text: 'Two sounds. A child who waited. A door that did not open. I have nothing else, and neither do you.' },
    { by: 'narrator', text: 'The Author does not argue. You leave the file open on the desk, where anyone can read it.' },
    { by: 'narrator', text: 'In the lamp glass, the fourth chair is no longer empty. You recognise the coat on its back. It is yours.' },
  ]),
  ending('endingUnchosenDoor', [{ flag: 'fourthFileShownToN' }, { atLeast: ['nTrust', 4] }], [
    { by: 'narrator', text: 'You hand N the file. He reads it slowly, with one finger under each line, like a boy learning to read. He stops at the source list. Photograph. Calendar. Drawing. A conversation. An account.' },
    { by: 'n', text: 'I’m not on it.' },
    { by: 'galib', text: 'No.' },
    { by: 'narrator', text: 'He looks at his hand, the one that remembers a handle.' },
    { by: 'n', text: 'I got up.' },
    { by: 'narrator', text: 'Then:' },
    { by: 'n', text: 'You wanted me to have got up.' },
    { by: 'narrator', text: 'He walks to the bedroom door and rests his palm on it. He does not open it.' },
    { by: 'n', text: 'She was only on the other side. That was all it was.' },
    { by: 'narrator', text: 'His coat is the last thing to fade. The door is still closed. This time you are the one standing at it.' },
  ]),
  ending('endingSealedMemory', [{ flag: 'fourthFileHidden' }, { atLeast: ['memoryDebt', 3] }], [
    { by: 'narrator', text: 'You put the file in the drawer and push until it clicks. The room is easier at once. The lamp seems warmer. The Author squares his papers and does not look at you.' },
    { by: 'narrator', text: 'You try to remember what the child wrote. I waited. You know there was more. I waited until. You open your mouth to ask her, but the doorway is empty, and you cannot say how tall she was.' },
    { by: 'n', text: 'You always stop there.' },
    { by: 'narrator', text: 'You go back to the bedroom and lie down. The phone says 03:17. Rain touches the window.' },
    { by: 'narrator', text: 'Outside the door, something small shifts its weight from one foot to the other, and goes on waiting.' },
  ]),
  ending('endingRefusal', [{ flag: 'fourthCopyDestroyed' }, { atLeast: ['identityDrift', 4] }], [
    { by: 'narrator', text: 'You tear the copy in half, and in half again. It makes less noise than you wanted.' },
    { by: 'author', text: 'That was the copy.' },
    { by: 'galib', text: 'I know.' },
    { by: 'author', text: 'The drawing is still on the desk.' },
    { by: 'galib', text: 'I know.' },
    { by: 'narrator', text: 'The pieces lie on the floor, and one of them has a cuff on it, with an empty buttonhole. You look at your own left sleeve. The button is gone.' },
    { by: 'narrator', text: 'In the next room the sleeper turns over and sighs, like someone who has been let off. Your hand closes around nothing. You lie down facing the wall, because that is how he was lying.' },
    { by: 'narrator', text: 'After a while, a tall man in a dark coat opens the door and says your name as if it were a question.' },
  ]),
  ending('endingUnfinishedPage', [{ any: CHOICES.map((flag) => ({ flag })) }], [
    { by: 'narrator', text: 'You step back from the desk. Nobody stops you. The Author waits with his pencil above the fourth line, then lowers it without writing.' },
    { by: 'author', text: 'Then I’ll leave the space.' },
    { by: 'narrator', text: 'N looks at the door. The child looks at you. She has her drawing under one arm again, folded in half, the way it was found.' },
    { by: 'child', text: 'Are you coming?' },
    { by: 'narrator', text: 'It is not an accusation. She asked it the same way the first time.' },
    { by: 'narrator', text: 'You have an answer. You can feel the shape of it. The lamp goes out before you find where it starts.' },
    { by: 'narrator', text: 'In the dark, the phone lights up. 03:17. The record stops here. The night does not.' },
  ]),
];
