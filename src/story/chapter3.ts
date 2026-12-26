import type { ClueDef, Condition, EventDef, QuestionDef, Response, SceneDef } from '../engine/types';
import { chapter3Thresholds } from './thresholds';

const TIME = '17 Oct 2012, 03:17';
const childFinished: Condition = { flag: 'letChildFinish' };
const envelopeFound: Condition = { clue: 'C17' };
const duplicateVisible: Condition = { flag: 'roomOpen' };
const childTrustEnough: Condition = { atLeast: ['childTrust', 2] };

const childStatement: Response = {
  id: 'child.statement',
  lines: [
    { by: 'child', text: "You said you'd come after the second sound." },
    { by: 'child', text: 'I heard it twice. The second one was farther away.' },
  ],
  effects: [{ set: 'letChildFinish' }, { clue: 'C16' }, { clue: 'C18' }, { set: 'childSpoke' }, { add: ['childTrust', 2], id: 'letChildFinish' }],
};

export const corridorVisit: SceneDef = {
  id: 'ch3.corridor',
  chapter: 3,
  title: 'The Child Who Remembered Tomorrow',
  inWorldTime: TIME,
  intro: [
    { by: 'narrator', text: 'You step into the corridor. The bedroom door closes behind you.' },
    { by: 'narrator', text: 'There are three doors ahead. You remember there being only one corridor in your house.' },
    { by: 'narrator', text: 'A small pencil mark appears on the nearest door. At the far end, a child stands beneath a weak ceiling light. Her shadow points towards you.' },
    { by: 'child', text: 'Galib?' },
  ],
  characters: [
    { id: 'child', name: 'the Child', aliases: ['child', 'girl', 'little girl', 'the girl', 'voice behind the door'] },
    { id: 'n', name: 'N', aliases: ['n', 'the tall figure', 'man in the coat', 'tall man'], when: { flag: 'nArrived' } },
    { id: 'sleeper', name: 'the sleeping duplicate', aliases: ['sleeping duplicate', 'duplicate', 'sleeping figure', 'second galib', 'sleeping galib'], when: duplicateVisible },
  ],
  objects: [
    {
      id: 'corridorDoor', name: 'Nearest corridor door',
      aliases: ['nearest door', 'first door', 'new door', 'corridor door', 'door with the pencil mark', 'door', 'pencil mark'],
      look: [
        { id: 'door.first', when: { looks: ['corridorDoor', 0] }, lines: [{ by: 'narrator', text: 'The door has a small pencil mark at child height. It resembles a letter R.' }, { by: 'child', text: 'Galib?' }], effects: [{ set: 'childSpoke' }] },
        { id: 'door.second', when: { looks: ['corridorDoor', 1] }, lines: [{ by: 'narrator', text: 'There is no handle on this side. The pencil outline of one is still visible.' }], effects: [{ clue: 'C19' }] },
        { id: 'door.changed', when: { all: [{ looks: ['corridorDoor', 2] }, { flag: 'childSpoke' }] }, lines: [{ by: 'narrator', text: 'A thin line of light appears beneath the door. You hear a quiet breath on the other side.' }] },
      ],
    },
    {
      id: 'hand', name: 'Small hand beneath the door',
      aliases: ['small hand', 'child hand', 'hand under the door', 'fingers beneath the door', 'hand'],
      when: { flag: 'childSpoke' },
      look: [
        { id: 'hand.first', when: { looks: ['hand', 0] }, lines: [{ by: 'narrator', text: 'A small hand appears beneath the door. The fingers curl around the edge.' }] },
        { id: 'hand.second', when: { looks: ['hand', 1] }, lines: [{ by: 'narrator', text: 'The hand withdraws. A faint pencil mark remains on the floor.' }] },
        { id: 'hand.changed', when: { all: [{ looks: ['hand', 2] }, childFinished] }, lines: [{ by: 'narrator', text: 'The hand does not return. The door remains closed.' }] },
      ],
    },
    {
      id: 'envelope', name: 'Envelope',
      aliases: ['envelope', 'letter', 'paper envelope', 'sealed envelope', 'the note'],
      look: [
        { id: 'envelope.first', when: { looks: ['envelope', 0] }, lines: [{ by: 'narrator', text: 'The envelope lies on the floor. It has no name or address.' }] },
        { id: 'envelope.second', when: { looks: ['envelope', 1] }, lines: [{ by: 'wall', text: 'LET HER FINISH.' }, { by: 'narrator', text: 'Inside, in a smaller hand: “Let her finish. If you answer before she finishes, you will remember the wrong order.”' }], effects: [{ clue: 'C17' }, { set: 'envelopeOpened' }] },
        { id: 'envelope.changed', when: { all: [{ looks: ['envelope', 2] }, childFinished] }, lines: [{ by: 'narrator', text: 'The envelope is empty. The writing remains visible through the paper.' }] },
      ],
    },
    {
      id: 'envelopeBack', name: 'Back of the envelope',
      aliases: ['envelope back', 'back of envelope', 'reverse of the envelope', 'reverse side', 'back of the note'],
      when: { flag: 'envelopeOpened' },
      look: [
        { id: 'envelopeBack.first', when: { looks: ['envelopeBack', 0] }, lines: [{ by: 'wall', text: 'I waited until Ma came.' }, { by: 'narrator', text: 'The sentence is written in a different, younger hand.' }], effects: [{ clue: 'C21' }, { set: 'childNoteKnown' }] },
        { id: 'envelopeBack.second', when: { looks: ['envelopeBack', 1] }, lines: [{ by: 'narrator', text: 'The paper is thin. The writing on the other side shows through, backwards and faint.' }] },
        { id: 'envelopeBack.changed', when: { all: [{ looks: ['envelopeBack', 2] }, { flag: 'childNoteKnown' }] }, lines: [{ by: 'narrator', text: 'The sentence is still there. It does not say who was to blame.' }] },
      ],
    },
    {
      id: 'floor', name: 'Corridor floor',
      aliases: ['floor', 'dust', 'trail', 'dust trail', 'footprint', 'footprints', 'stairs'],
      look: [
        { id: 'floor.first', when: { looks: ['floor', 0] }, lines: [{ by: 'narrator', text: 'The floor is dusty. A narrow trail runs towards the stairs.' }] },
        { id: 'floor.second', when: { looks: ['floor', 1] }, lines: [{ by: 'narrator', text: 'The dust shifts towards the stairs, but there is no matching footprint.' }], effects: [{ clue: 'C22' }] },
        { id: 'floor.changed', when: { all: [{ looks: ['floor', 2] }, { flag: 'enteredSecondRoom' }] }, lines: [{ by: 'narrator', text: 'The trail ends at the bedroom threshold. It does not continue inside.' }] },
      ],
    },
    {
      id: 'doorframe', name: 'Doorframe',
      aliases: ['door frame', 'frame', 'doorframe', 'height mark', 'pencil height mark', '124 cm'],
      look: [
        { id: 'frame.first', when: { looks: ['doorframe', 0] }, lines: [{ by: 'wall', text: '124 cm' }, { by: 'narrator', text: 'A pencil mark on the frame.' }], effects: [{ clue: 'C20' }] },
        { id: 'frame.second', when: { looks: ['doorframe', 1] }, lines: [{ by: 'narrator', text: 'The mark is drawn at a child’s height. The pencil line is uneven.' }] },
        { id: 'frame.changed', when: { all: [{ looks: ['doorframe', 2] }, { flag: 'nArrived' }] }, lines: [{ by: 'narrator', text: 'A second line appears above it. It has no measurement.' }] },
      ],
    },
    {
      id: 'n', name: 'N',
      aliases: ['n coat', 'his coat', 'tall figure', 'the man in the dark coat'],
      when: { flag: 'nArrived' },
      look: [
        { id: 'n.first', when: { looks: ['n', 0] }, lines: [{ by: 'narrator', text: 'N stands in the corridor. His face is obscured by shadow.' }] },
        { id: 'n.second', when: { looks: ['n', 1] }, lines: [{ by: 'narrator', text: 'His coat sleeve has a small tear. You cannot see what lies beneath it.' }] },
        { id: 'n.changed', when: { all: [{ looks: ['n', 2] }, { flag: 'photoShownToN' }] }, lines: [{ by: 'n', text: 'I remember this.' }, { by: 'narrator', text: 'He looks at the left cuff. He does not explain what he means.' }] },
      ],
    },
    {
      id: 'farDoor', name: 'Second bedroom door',
      aliases: ['far door', 'second door', 'bedroom door', 'second bedroom door', 'open door at the end'],
      when: { flag: 'roomOpen' },
      look: [
        { id: 'room.doorFirst', when: { looks: ['farDoor', 0] }, lines: [{ by: 'narrator', text: 'N has opened the door. The room beyond looks identical to yours.' }] },
        { id: 'room.doorSecond', when: { looks: ['farDoor', 1] }, lines: [{ by: 'narrator', text: 'The handle feels warm. The corridor behind you becomes quieter.' }] },
        { id: 'room.doorChanged', when: { all: [{ looks: ['farDoor', 2] }, { flag: 'handMoved' }] }, lines: [{ by: 'narrator', text: 'The doorframe has no pencil marks. The room’s measurements appear slightly different.' }] },
      ],
    },
    {
      id: 'sleeper', name: 'Sleeping figure',
      aliases: ['sleeping figure', 'sleeping duplicate', 'duplicate', 'second galib', 'man on the bed', 'figure on the bed'],
      when: duplicateVisible,
      look: [
        { id: 'sleeper.first', when: { looks: ['sleeper', 0] }, lines: [{ by: 'narrator', text: 'A figure lies on the bed wearing your shirt. Its face is turned towards the wall.' }, { by: 'galib', text: 'That’s me.' }, { by: 'n', text: 'Which one?' }], effects: [{ clue: 'C23' }] },
        { id: 'sleeper.second', when: { looks: ['sleeper', 1] }, lines: [{ by: 'narrator', text: 'The left cuff has an empty buttonhole. The same detail appears in the photograph.' }, { by: 'narrator', text: 'The figure does not wake.' }, { by: 'voice', text: 'Which one of us did you leave in the room?' }], effects: [{ clue: 'C24' }] },
        { id: 'sleeper.changed', when: { all: [{ looks: ['sleeper', 2] }, { flag: 'handMoved' }] }, lines: [{ by: 'narrator', text: 'One hand is closed around an empty space. The fingers have moved once.' }, { by: 'narrator', text: 'You cannot see what the hand might have held.' }] },
      ],
    },
    {
      id: 'sleeperHand', name: 'Sleeping figure’s hand',
      aliases: ['sleeper hand', 'duplicate hand', 'closed hand', 'his hand', 'hand on the bed', 'fist'],
      when: duplicateVisible,
      look: [
        { id: 'sleeper.handFirst', when: { looks: ['sleeperHand', 0] }, lines: [{ by: 'narrator', text: 'One hand is closed around an empty space.' }, { by: 'galib', text: 'It isn’t holding anything.' }], effects: [{ clue: 'C25' }] },
        { id: 'sleeper.handSecond', when: { looks: ['sleeperHand', 1] }, lines: [{ by: 'narrator', text: 'The fingers are pressed together. There is no mark in the palm.' }] },
        { id: 'sleeper.handChanged', when: { all: [{ looks: ['sleeperHand', 2] }, { flag: 'handMoved' }] }, lines: [{ by: 'narrator', text: 'The hand has opened. There is nothing inside.' }] },
      ],
    },
    {
      id: 'roomWardrobe', name: 'Second bedroom wardrobe',
      aliases: ['second wardrobe', 'room wardrobe', 'wardrobe in the second room', 'wardrobe'],
      when: { flag: 'enteredSecondRoom' },
      look: [
        { id: 'wardrobe.first', when: { looks: ['roomWardrobe', 0] }, lines: [{ by: 'narrator', text: 'The wardrobe door is closed. It resembles the one in your bedroom.' }] },
        { id: 'wardrobe.second', when: { looks: ['roomWardrobe', 1] }, lines: [{ by: 'narrator', text: 'The door is now ajar. You do not remember opening it.' }] },
        { id: 'wardrobe.changed', when: { looks: ['roomWardrobe', 2] }, lines: [{ by: 'narrator', text: 'The wardrobe is closed again. The reflection shows it open.' }] },
      ],
    },
  ],
  actions: [
    {
      id: 'listenChild', label: 'Listen at the door', intents: ['listen'], target: 'corridorDoor',
      phrases: ['listen at the door', 'listen to the child', 'hear the child', 'listen through the door'],
      when: { all: [{ not: { flag: 'answeredChildEarly' } }, { not: { flag: 'letChildFinish' } }] },
      responses: [{ ...childStatement, id: 'child.listen' }],
    },
    {
      id: 'answerChild', label: 'Answer the child', intents: ['answer'], target: 'child',
      phrases: ['answer the child', 'answer her', 'speak to the child', 'tell her', 'reply to the girl'],
      when: { not: childFinished },
      responses: [{
        id: 'child.answerEarly',
        lines: [{ by: 'galib', text: 'I’m here.' }, { by: 'child', text: "You said you'd come after the second sound." }],
        effects: [
          { set: 'answeredChildEarly' }, { clue: 'C16' }, { set: 'childSpoke' },
          { add: ['memoryDebt', 1], id: 'answeredChildEarly.memoryDebt' },
          { add: ['identityDrift', 1], id: 'answeredChildEarly.identityDrift' },
        ],
      }],
    },
    {
      id: 'waitChild', label: 'Wait without speaking', intents: ['wait', 'listen'], target: 'corridorDoor',
      phrases: ['wait without speaking', 'let her finish', 'wait for the child', 'stay quiet at the door'],
      when: { not: { flag: 'answeredChildEarly' } },
      responses: [{
        id: 'child.finish',
        lines: [
          { by: 'child', text: "You said you'd come after the second sound." },
          { by: 'child', text: 'I heard it twice. The second one was farther away.' },
        ],
        effects: [
          { set: 'letChildFinish' }, { clue: 'C16' }, { clue: 'C18' },
          { add: ['childTrust', 2], id: 'letChildFinish' },
        ],
      }],
    },
    {
      id: 'pickEnvelope', label: 'Pick up the envelope', intents: ['take', 'touch'], target: 'envelope',
      phrases: ['pick up the envelope', 'take the envelope', 'open the envelope', 'read the envelope', 'inspect the envelope'],
      responses: [{ id: 'envelope.pickUp', lines: [{ by: 'narrator', text: 'You lift the envelope. The flap is already open.' }, { by: 'wall', text: 'LET HER FINISH.' }, { by: 'narrator', text: 'Inside: “Let her finish. If you answer before she finishes, you will remember the wrong order.”' }], effects: [{ clue: 'C17' }, { set: 'envelopeOpened' }] }],
    },
    {
      id: 'askChildSounds', label: 'Ask what she heard', intents: ['ask'], target: 'child',
      phrases: ['what did you hear', 'ask what she heard', 'ask about the sounds', 'what were the sounds'],
      responses: [{ id: 'child.sounds', lines: [{ by: 'child', text: 'I heard it twice. The second one was farther away.' }], effects: [{ clue: 'C18' }] }],
    },
    {
      id: 'askChildNote', label: 'Ask what she wrote', intents: ['ask'], target: 'child',
      phrases: ['what did you write', 'what did she write', 'ask about the note', 'what was on the back'],
      when: childTrustEnough,
      responses: [{ id: 'child.note', lines: [{ by: 'child', text: 'I waited until Ma came.' }], effects: [{ clue: 'C21' }, { set: 'childNoteKnown' }] }],
    },
    {
      id: 'trustN', label: 'Trust N', intents: ['answer'], target: 'n',
      phrases: ['trust n', 'believe n', 'take n at his word', 'trust him'],
      when: { all: [{ flag: 'nArrived' }, { not: { flag: 'challengedN' } }, { not: { flag: 'trustedN' } }] },
      responses: [{ id: 'n.trust', lines: [{ by: 'galib', text: 'I’ll hear you out.' }, { by: 'n', text: 'Good. I remember opening it. You do not have to call that proof.' }], effects: [{ set: 'trustedN' }, { add: ['nTrust', 2], id: 'trustedN' }] }],
    },
    {
      id: 'challengeN', label: 'Challenge N', intents: ['refuse', 'compare'], target: 'n',
      phrases: ['challenge n', 'doubt n', 'do not trust n', 'you are not real', 'you cannot know that'],
      when: { all: [{ flag: 'nArrived' }, { not: { flag: 'trustedN' } }, { not: { flag: 'challengedN' } }] },
      responses: [{ id: 'n.challenge', lines: [{ by: 'galib', text: 'You remember a route someone wrote for you.' }, { by: 'n', text: 'You can call it that. The door stayed closed.' }], effects: [{ set: 'challengedN' }, { add: ['nTrust', -1], id: 'challengedN' }] }],
    },
    {
      id: 'askNPhoto', label: 'Ask N about the photograph', intents: ['ask'], target: 'n',
      phrases: ['ask n about the photograph', 'what about the photograph', 'where did the photograph come from'],
      when: { flag: 'nArrived' },
      responses: [{ id: 'n.photograph', lines: [{ by: 'n', text: 'You found it before you found me.' }] }],
    },
    {
      id: 'askNReal', label: 'Ask N whether he is real', intents: ['ask'], target: 'n',
      phrases: ['are you real', 'ask if n is real', 'are you the original', 'who are you'],
      when: { flag: 'nArrived' },
      responses: [{ id: 'n.real', lines: [{ by: 'n', text: 'I remember getting up. You remember staying down.' }] }],
    },
    {
      id: 'askNIdentity', label: 'Ask N which one is original', intents: ['ask'], target: 'n',
      phrases: ['which one is original', 'are you the original', 'which version are you'],
      when: { flag: 'roomOpen' },
      responses: [{ id: 'n.which', lines: [{ by: 'n', text: 'I don’t know which version you mean.' }] }],
    },
    {
      id: 'enterRoom', label: 'Enter the second bedroom', intents: ['open', 'leave'], target: 'farDoor',
      phrases: ['enter the second bedroom', 'go into the second room', 'step inside', 'enter the room'],
      when: { all: [{ flag: 'roomOpen' }, { not: { flag: 'watchedFromThreshold' } }, { not: { flag: 'enteredSecondRoom' } }] },
      responses: [{ id: 'room.enter', lines: [{ by: 'narrator', text: 'You step into the second bedroom. The air is warmer than the corridor.' }], effects: [{ set: 'enteredSecondRoom' }, { add: ['identityDrift', 1], id: 'enteredSecondRoom.identityDrift' }, { add: ['observationPressure', 1], id: 'enteredSecondRoom.observationPressure' }] }],
    },
    {
      id: 'watchThreshold', label: 'Watch from the threshold', intents: ['look'], target: 'farDoor',
      phrases: ['watch from the threshold', 'stay at the threshold', 'look from the doorway', 'observe from outside', 'do not enter'],
      when: { all: [{ flag: 'roomOpen' }, { not: { flag: 'enteredSecondRoom' } }, { not: { flag: 'watchedFromThreshold' } }] },
      responses: [{ id: 'room.threshold', lines: [{ by: 'narrator', text: 'You stay in the corridor. From here, you can see the bed and the figure on it.' }], effects: [{ set: 'watchedFromThreshold' }, { add: ['playerAwareness', 1], id: 'watchedFromThreshold' }] }],
    },
    {
      id: 'showPhotoN', label: 'Show N the photograph', intents: ['show', 'give'], target: 'n',
      phrases: ['show n the photograph', 'show him the photograph', 'show the photo to n'],
      when: { flag: 'nArrived' },
      responses: [{ id: 'n.photoShown', lines: [{ by: 'n', text: 'I remember this.' }], effects: [{ set: 'photoShownToN' }] }],
    },
    {
      id: 'askSleeperWho', label: 'Ask the sleeper who he is', intents: ['ask'], target: 'sleeper',
      phrases: ['who are you', 'ask who the sleeper is', 'who is the sleeping figure'],
      when: duplicateVisible,
      responses: [{ id: 'sleeper.who', lines: [{ by: 'voice', text: 'I’m Galib. You’re the copy.' }, { by: 'n', text: 'He isn’t the original. And neither of us can prove what that word means.' }] }],
    },
    {
      id: 'askSleeperCreator', label: 'Ask who made him', intents: ['ask'], target: 'sleeper',
      phrases: ['who created you', 'who made you', 'who put you here'],
      when: duplicateVisible,
      responses: [{ id: 'sleeper.creator', lines: [{ by: 'voice', text: 'You did. You made me so you wouldn’t have to remember.' }, { by: 'n', text: 'He isn’t the original. And neither of us can prove what that word means.' }] }],
    },
    {
      id: 'inspectSleeperHand', label: 'Inspect the closed hand', intents: ['look'], target: 'sleeperHand',
      phrases: ['inspect the hand', 'look at the closed hand', 'what is he holding', 'look at his hand'],
      when: duplicateVisible,
      responses: [{ id: 'sleeper.handAction', lines: [{ by: 'galib', text: 'It isn’t holding anything.' }], effects: [{ clue: 'C25' }] }],
    },
    {
      id: 'leave', label: 'Leave the second bedroom', intents: ['leave', 'open'], target: 'farDoor',
      phrases: ['leave the second bedroom', 'leave the room', 'leave', 'go back to the corridor', 'exit the bedroom'],
      responses: [
        { id: 'leave.needC16', when: { all: [{ not: { clue: 'C16' } }, { not: { flag: 'leaveHintC16' } }] }, effects: [{ set: 'leaveHintC16' }], lines: [{ by: 'narrator', text: 'The corridor holds you here. You have not listened at the nearest door.' }] },
        { id: 'leave.needC17', when: { all: [{ not: { clue: 'C17' } }, { not: { flag: 'leaveHintC17' } }] }, effects: [{ set: 'leaveHintC17' }], lines: [{ by: 'narrator', text: 'The envelope is still on the floor. Its warning has not been read.' }] },
        { id: 'leave.needC21', when: { all: [{ not: { clue: 'C21' } }, { not: { flag: 'leaveHintC21' } }] }, effects: [{ set: 'leaveHintC21' }], lines: [{ by: 'narrator', text: 'There is writing on the reverse of the envelope. You have not turned it over.' }] },
        { id: 'leave.needN', when: { all: [{ not: { flag: 'nIntroduced' } }, { not: { flag: 'leaveHintN' } }] }, effects: [{ set: 'leaveHintN' }], lines: [{ by: 'narrator', text: 'Someone is due to speak in this corridor. You have not heard his name.' }] },
        { id: 'leave.needRoom', when: { all: [{ not: { flag: 'roomOpen' } }, { not: { flag: 'leaveHintRoom' } }] }, effects: [{ set: 'leaveHintRoom' }], lines: [{ by: 'narrator', text: 'The far door is still closed. You cannot leave through a room you have not seen.' }] },
        { id: 'leave.needC23', when: { all: [{ not: { clue: 'C23' } }, { not: { flag: 'leaveHintC23' } }] }, effects: [{ set: 'leaveHintC23' }], lines: [{ by: 'narrator', text: 'The figure on the bed is visible. You have not looked closely enough to know what it wears.' }] },
        {
          id: 'leave.complete',
          when: { all: [{ clue: 'C16' }, { clue: 'C17' }, { clue: 'C21' }, { clue: 'C23' }, { flag: 'nIntroduced' }, { flag: 'roomOpen' }] },
          lines: [
            { by: 'narrator', text: 'His hand opens. There is nothing inside.' },
            { by: 'narrator', text: 'You look down at your hand.' },
            { by: 'narrator', text: 'Your fingers are closed.' },
          ],
          effects: [{ endChapter: true }],
        },
      ],
    },
  ],
  events: [
    { id: 'ch3.openFarDoor', when: { all: [{ flag: 'nArrived' }, { not: { flag: 'roomOpen' } }] }, response: { id: 'room.nOpens', lines: [{ by: 'narrator', text: 'N reaches past you and opens the far door. Beyond it is another bedroom.' }, { by: 'n', text: 'I got out of bed.' }], effects: [{ set: 'roomOpen' }] } },
    { id: 'ch3.nArrives', when: { flag: 'nQueued' }, response: { id: 'n.arrives', lines: [{ by: 'narrator', text: 'A tall figure stands behind you. You did not hear footsteps. He wears a dark coat.' }, { by: 'n', text: 'You shouldn’t answer yet.' }, { by: 'galib', text: 'Who are you?' }, { by: 'n', text: 'I’m N.' }, { by: 'galib', text: 'What is N?' }, { by: 'n', text: 'The decision you never made.' }, { by: 'galib', text: 'You opened the door?' }, { by: 'n', text: 'I remember doing it.' }], effects: [{ set: 'nArrived' }, { set: 'nIntroduced' }] } },
    { id: 'ch3.queueN', when: { all: [{ clue: 'C16' }, { clue: 'C17' }, { not: { flag: 'nQueued' } }] }, response: { id: 'n.queued', lines: [], effects: [{ set: 'nQueued' }] } },
    { id: 'ch3.sleeperMoves', when: { all: [{ clue: 'C23' }, { turns: 10 }, { not: { flag: 'handMoved' } }] }, response: { id: 'sleeper.moves', lines: [{ by: 'narrator', text: 'While you look at the bed, the sleeping figure moves one closed hand. Once. Then it is still.' }], effects: [{ set: 'handMoved' }] } },
    { id: 'ch3.doorMissing', when: { all: [{ flag: 'handMoved' }, { not: { flag: 'doorMissing' } }] }, response: { id: 'room.doorMissing', lines: [{ by: 'narrator', text: 'You look back towards the corridor. One of the three doors is missing.' }], effects: [{ set: 'doorMissing' }] } },
    { id: 'ch3.X05', when: { all: [{ clue: 'C18' }, { clue: 'C22' }] }, response: { id: 'n.X05', lines: [{ by: 'narrator', text: 'The Child remembers a second sound farther away. The dust points towards the stairs, but leaves no footprint. Neither account identifies what made the sound.' }], effects: [{ clue: 'X05' }, { add: ['contradictionIndex', 1], id: 'X05' }, { question: 'Q09' }] } },
    { id: 'ch3.X06', when: { all: [{ clue: 'C10' }, { clue: 'C23' }] }, response: { id: 'n.X06', lines: [{ by: 'narrator', text: 'The photograph and the sleeping figure show the same empty buttonhole. The match connects the images. It does not tell you which account came first.' }], effects: [{ clue: 'X06' }, { add: ['contradictionIndex', 1], id: 'X06' }, { question: 'Q10' }] } },
    ...chapter3Thresholds,
  ],
};

export const chapter3Clues: ClueDef[] = [
  { id: 'C16', section: 'statements', title: 'Child Behind the Door', text: '“Galib? You said you’d come after the second sound.” The Child remembers a promise and expects Galib to answer.', source: 'The nearest corridor door', kind: 'claim', inWorldTime: 'Original memory fragment, reordered in the rehearsal' },
  { id: 'C17', section: 'statements', title: 'The Envelope Warning', text: '“Let her finish. If you answer before she finishes, you will remember the wrong order.”', source: 'The envelope', kind: 'claim', inWorldTime: 'Author’s rehearsal note' },
  { id: 'C18', section: 'statements', title: 'Two Sounds', text: '“I heard it twice. The second one was farther away.” The Child does not identify either sound.', source: 'The Child', kind: 'claim', inWorldTime: '17 Oct 2012, remembered' },
  { id: 'C19', section: 'evidence', title: 'The New Door’s Blank Side', text: 'There is no handle on this side. The pencil outline of one is still visible.', source: 'The nearest corridor door', kind: 'observation', inWorldTime: 'Current rehearsal' },
  { id: 'C20', section: 'evidence', title: 'The Height Mark', text: '“124 cm — a child’s pencil mark.” The line is uneven and does not establish an exact age.', source: 'The doorframe', kind: 'observation', inWorldTime: 'Original room, date uncertain' },
  { id: 'C21', section: 'evidence', title: 'The Sentence on the Reverse', text: '“I waited until Ma came.” The sentence is written in a younger hand on the reverse of the envelope.', source: 'The envelope containing a copied note', kind: 'observation', inWorldTime: 'Morning, 17 Oct 2012; copied into the rehearsal' },
  { id: 'C22', section: 'evidence', title: 'The Second Sound’s Direction', text: 'The dust shifts towards the stairs. There is no matching footprint.', source: 'The corridor floor', kind: 'observation', inWorldTime: 'Current rehearsal' },
  { id: 'C23', section: 'evidence', title: 'Sleeping Duplicate', text: 'The sleeping figure wears your shirt. The left cuff is missing a button.', source: 'The second bedroom and open threshold', kind: 'observation', inWorldTime: 'Current rehearsal' },
  { id: 'C24', section: 'statements', title: 'Duplicate’s Question', text: '“Which one of us did you leave in the room?” The sleeping figure speaks without opening his eyes.', source: 'The sleeping duplicate', kind: 'claim', inWorldTime: 'Current rehearsal' },
  { id: 'C25', section: 'evidence', title: 'The Clenched Hand', text: 'One hand is closed around an empty space. Nothing establishes what, if anything, it held.', source: 'The sleeping duplicate', kind: 'observation', inWorldTime: 'Current rehearsal' },
];

export const chapter3Contradictions: ClueDef[] = [
  { id: 'X05', section: 'contradictions', title: 'Two Sounds and Their Direction', text: 'The Child remembers the second sound farther away. The dust shifts towards the stairs, but there is no footprint. Neither source identifies what made the sound.', source: 'The Child and the corridor floor', kind: 'conflict', inWorldTime: TIME, related: ['C18', 'C22'] },
  { id: 'X06', section: 'contradictions', title: 'The Matching Cuff', text: 'The photograph and the sleeping figure show the same empty buttonhole. The match links the images but does not establish which one is the source.', source: 'The photograph and the sleeping duplicate', kind: 'conflict', inWorldTime: TIME, related: ['C10', 'C23'] },
];

export const chapter3Questions: QuestionDef[] = [
  { id: 'Q09', text: 'What made the second sound, and why does the dust point towards the stairs?' },
  { id: 'Q10', text: 'Does the matching cuff identify the figure, or only connect two records?' },
];
