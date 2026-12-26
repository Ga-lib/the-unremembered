import type { ClueDef, Condition, Effect, QuestionDef, Response, SceneDef } from '../engine/types';
import { chapter3Thresholds } from './thresholds';

const TIME = '17 Oct 2012, 03:17';

const childSpoke: Condition = { flag: 'childSpoke' };
const childFinished: Condition = { flag: 'letChildFinish' };
const answeredEarly: Condition = { flag: 'answeredChildEarly' };
const undecided: Condition = { all: [{ not: childFinished }, { not: answeredEarly }] };
const nHere: Condition = { flag: 'nArrived' };
const roomOpen: Condition = { flag: 'roomOpen' };
const inside: Condition = { flag: 'enteredSecondRoom' };
const handMoved: Condition = { flag: 'handMoved' };
const seen = (id: string, times = 1): Condition => ({ looks: [id, times] });
const firstLook = (id: string): Condition => ({ not: seen(id) });

const heardPromise: Effect[] = [{ set: 'childSpoke' }, { clue: 'C16' }, { knows: ['galib', 'C16'] }];
const heardSounds: Effect[] = [{ clue: 'C18' }, { question: 'Q09' }, { knows: ['galib', 'C18'] }];

const openEnvelope: Response = {
  id: 'envelope.open',
  lines: [
    { by: 'narrator', text: 'It isn’t sealed. Inside is one sheet, in handwriting that is trying to be calm:' },
    { by: 'wall', text: 'Let her finish. If you answer before she finishes, you will remember the wrong order.' },
    { by: 'narrator', text: 'Something moves behind the door. There is more writing on the back of the envelope. You can feel it with your thumb.' },
  ],
  effects: [{ set: 'envelopeOpened' }, { clue: 'C17' }, { knows: ['galib', 'C17'] }],
};

const introduction = [
  { by: 'galib', text: 'Who are you?' },
  { by: 'n', text: 'I’m N.' },
  { by: 'galib', text: 'What is N?' },
  { by: 'n', text: 'The decision you never made.' },
  { by: 'galib', text: 'You opened the door?' },
  { by: 'n', text: 'I remember doing it. You didn’t.' },
] satisfies SceneDef['intro'];

const handOpens = [
  { by: 'narrator', text: 'Behind you, the sleeper’s hand opens. There is nothing inside.' },
  { by: 'narrator', text: 'You look down at your hand.' },
  { by: 'narrator', text: 'Your fingers are closed.' },
] satisfies SceneDef['intro'];

const readyToLeave: Condition[] = [{ clue: 'C16' }, { clue: 'C17' }, { clue: 'C21' }, { clue: 'C23' }, { flag: 'nIntroduced' }, roomOpen];

export const corridorVisit: SceneDef = {
  id: 'ch3.corridor',
  chapter: 3,
  title: 'The Child Who Remembered Tomorrow',
  inWorldTime: TIME,
  intro: [
    { by: 'narrator', text: 'You step into the corridor. The bedroom door closes behind you, politely.' },
    { by: 'narrator', text: 'There are three doors ahead. You remember there being only one corridor in your house, and nothing in it.' },
    { by: 'narrator', text: 'At the far end a child stands under a weak ceiling light. The light is behind her, and still her shadow reaches almost to your feet. An envelope is lying on the floor.' },
    { by: 'child', text: 'Galib?' },
    { by: 'narrator', text: 'Her mouth doesn’t move. The voice comes from the other side of the nearest door.' },
  ],
  characters: [
    { id: 'child', name: 'the child', aliases: ['child', 'girl', 'little girl', 'her', 'she', 'kid', 'voice', 'voice behind the door'] },
  ],
  objects: [
    {
      id: 'corridorDoor',
      name: 'Nearest door',
      aliases: ['nearest door', 'near door', 'first door', 'new door', 'corridor door', 'door', 'doors', 'pencil mark', 'mark', 'letter r', 'light under the door'],
      look: [
        {
          id: 'door.first',
          when: firstLook('corridorDoor'),
          lines: [
            { by: 'narrator', text: 'A small pencil mark, at the height of a child’s shoulder. It could be a letter R. It could be somebody testing a pencil.' },
          ],
        },
        {
          id: 'door.light',
          when: { all: [childSpoke, { not: { flag: 'lightSeen' } }] },
          lines: [
            { by: 'narrator', text: 'A thin line of light has appeared beneath the door. You hear a quiet breath on the other side, held, and let go.' },
          ],
          effects: [{ set: 'lightSeen' }],
        },
        {
          id: 'door.blank',
          when: { not: { clue: 'C19' } },
          lines: [
            { by: 'narrator', text: 'You look for the handle. There is no handle on this side. The pencil outline of one is still visible, with a small neat shadow drawn under it.' },
          ],
          effects: [{ clue: 'C19' }],
        },
        {
          id: 'door.second',
          lines: [{ by: 'narrator', text: 'The mark isn’t written on the wood. It is scratched into it, and the pencil came afterwards.' }],
        },
      ],
    },
    {
      id: 'envelope',
      name: 'Envelope',
      aliases: ['envelope', 'letter', 'note', 'paper', 'warning', 'front of the envelope'],
      look: [
        {
          id: 'envelope.first',
          when: { all: [firstLook('envelope'), { not: { clue: 'C17' } }] },
          lines: [
            { by: 'narrator', text: 'No name. No address. Only one sentence, across the front, where a name would go:' },
            { by: 'wall', text: 'LET HER FINISH.' },
          ],
        },
        { ...openEnvelope, when: { not: { clue: 'C17' } } },
        {
          id: 'envelope.empty',
          when: childFinished,
          lines: [{ by: 'narrator', text: 'The envelope is empty now. You haven’t taken anything out. The writing still shows through the paper, from the inside.' }],
        },
        {
          id: 'envelope.again',
          lines: [
            { by: 'narrator', text: 'You read it again. It doesn’t say you will forget. It says you will remember.' },
          ],
        },
      ],
    },
    {
      id: 'envelopeBack',
      name: 'Back of the envelope',
      aliases: ['back of the envelope', 'back of envelope', 'envelope back', 'reverse of the envelope', 'reverse', 'other side', 'back of it', 'back of the note', 'back of the letter'],
      // Once it has been read, it makes room for the bedroom.
      when: { all: [{ flag: 'envelopeOpened' }, { not: { all: [roomOpen, { clue: 'C21' }] } }] },
      look: [
        {
          id: 'envelopeBack.first',
          when: firstLook('envelopeBack'),
          lines: [
            { by: 'narrator', text: 'A different hand. Younger. It has gone over the lines it was supposed to stay between:' },
            { by: 'wall', text: 'I waited until Ma came.' },
          ],
          effects: [{ clue: 'C21' }, { knows: ['galib', 'C21'] }],
        },
        {
          id: 'envelopeBack.second',
          lines: [{ by: 'narrator', text: 'You look for the part where it is your fault. It isn’t there. It only says who came.' }],
        },
      ],
    },
    {
      id: 'hand',
      name: 'Hand under the door',
      aliases: ['hand under the door', 'small hand', 'child hand', 'childs hand', 'fingers', 'hand', 'under the door', 'beneath the door'],
      when: { all: [childSpoke, { not: roomOpen }] },
      look: [
        {
          id: 'hand.gone',
          when: { any: [childFinished, answeredEarly, seen('hand', 2)] },
          lines: [{ by: 'narrator', text: 'The hand doesn’t come back. The door stays closed. On the floor there is a faint pencil line where one finger was.' }],
        },
        {
          id: 'hand.first',
          when: firstLook('hand'),
          lines: [{ by: 'narrator', text: 'A small hand has come out under the door. The fingers curl round the edge and hold on, the way you hold the side of a boat.' }],
        },
        {
          id: 'hand.second',
          lines: [
            { by: 'narrator', text: 'You crouch. One of the nails has pencil under it. You are close enough to touch it when it goes back in, without hurry.' },
          ],
        },
      ],
    },
    {
      id: 'floor',
      name: 'Floor',
      aliases: ['floor', 'dust', 'trail', 'footprint', 'footprints', 'stairs', 'floorboards', 'staircase'],
      look: [
        {
          id: 'floor.first',
          when: firstLook('floor'),
          lines: [{ by: 'narrator', text: 'The floor is dusty. A narrow trail runs through it towards the stairs. You don’t remember which way the stairs go.' }],
        },
        {
          id: 'floor.second',
          when: { not: { clue: 'C22' } },
          lines: [
            { by: 'narrator', text: 'The dust is still moving. It shifts towards the stairs, a little at a time, as if after someone. There is no footprint in it. Not even yours.' },
          ],
          effects: [{ clue: 'C22' }],
        },
        {
          id: 'floor.changed',
          when: inside,
          lines: [{ by: 'narrator', text: 'The trail turned back while you weren’t looking. It ends at the threshold of the bedroom, and doesn’t continue inside.' }],
        },
        { id: 'floor.again', lines: [{ by: 'narrator', text: 'You put your foot down hard and lift it. The dust closes over the place, like water.' }] },
      ],
    },
    {
      id: 'doorframe',
      name: 'Doorframe',
      aliases: ['doorframe', 'door frame', 'frame', 'height mark', 'height', '124 cm', '124', 'measurement'],
      look: [
        {
          id: 'frame.first',
          when: firstLook('doorframe'),
          lines: [
            { by: 'narrator', text: 'On the frame, a short line, and a number beside it:' },
            { by: 'wall', text: '124 cm' },
            { by: 'narrator', text: 'Somebody stood here with their back very straight.' },
          ],
          effects: [{ clue: 'C20' }],
        },
        {
          id: 'frame.changed',
          when: nHere,
          lines: [
            { by: 'narrator', text: 'There is a second line above the first. No number. You stand against the frame and feel for it with your hand. It is exactly where you end.' },
          ],
        },
        {
          id: 'frame.second',
          lines: [{ by: 'narrator', text: 'The line is uneven. Whoever drew it had to reach over somebody’s head, and that somebody was laughing, or wouldn’t keep still.' }],
        },
      ],
    },
    {
      id: 'n',
      name: 'N',
      aliases: ['n', 'the tall figure', 'tall figure', 'tall man', 'man in the coat', 'dark coat', 'his coat', 'coat', 'his face', 'man', 'figure behind me'],
      when: nHere,
      look: [
        {
          id: 'n.first',
          when: firstLook('n'),
          lines: [
            { by: 'narrator', text: 'He is taller than you, or stands as if he were. The light should reach his face from there. It doesn’t.' },
          ],
        },
        {
          id: 'n.remembers',
          when: { flag: 'photoShownToN' },
          lines: [{ by: 'narrator', text: 'He has put one hand over his left cuff. He doesn’t seem to know that he is doing it.' }],
        },
        {
          id: 'n.second',
          lines: [{ by: 'narrator', text: 'There is a small tear in the sleeve of his coat. You can’t see what is underneath. You had expected a shirt.' }],
        },
      ],
    },
    {
      id: 'farDoor',
      name: 'Far door',
      aliases: ['far door', 'open door', 'second bedroom door', 'second bedroom', 'second room', 'other bedroom', 'other room', 'bedroom', 'room', 'doorway', 'threshold', 'end door'],
      when: roomOpen,
      look: [
        {
          id: 'room.changed',
          when: handMoved,
          lines: [
            { by: 'narrator', text: 'This frame has no pencil marks. You measure the doorway with your arms, and then your own bedroom from memory. They differ by about the width of a hand.' },
          ],
        },
        {
          id: 'room.first',
          when: firstLook('farDoor'),
          lines: [
            { by: 'narrator', text: 'The bed, the mirror, the wet window. It is your room, seen from the door, at the height the photograph was taken from.' },
            { by: 'narrator', text: 'Somebody is asleep in your bed.' },
          ],
        },
        {
          id: 'room.second',
          lines: [{ by: 'narrator', text: 'The handle feels warm. When you touch it, the corridor behind you goes quieter, like a class when the teacher walks in.' }],
        },
      ],
    },
    {
      id: 'sleeper',
      name: 'Sleeping figure',
      aliases: ['sleeping figure', 'sleeper', 'figure on the bed', 'man on the bed', 'person on the bed', 'person in the bed', 'sleeping man', 'duplicate', 'second galib', 'other me', 'bed', 'myself', 'his shirt', 'shirt', 'cuff', 'buttonhole'],
      when: roomOpen,
      look: [
        {
          id: 'sleeper.first',
          when: { not: { clue: 'C23' } },
          lines: [
            { by: 'narrator', text: 'He is wearing your shirt. His face is turned to the wall. One arm hangs over the edge of the bed, and the left cuff has an empty buttonhole.' },
            { by: 'galib', text: 'That’s me.' },
            { by: 'n', text: 'Which one?' },
          ],
          effects: [{ clue: 'C23' }, { question: 'Q10' }, { knows: ['galib', 'C23'] }],
        },
        {
          id: 'sleeper.whisper',
          when: { not: { clue: 'C24' } },
          lines: [
            { by: 'narrator', text: 'He doesn’t wake. His breathing goes on, in and out, and between two breaths he says, quite clearly:' },
            { by: 'duplicate', text: 'Which one of us did you leave in the room?' },
          ],
          effects: [{ clue: 'C24' }, { set: 'sleeperSpoke' }, { knows: ['galib', 'C24'] }],
        },
        {
          id: 'sleeper.close',
          when: inside,
          lines: [
            { by: 'narrator', text: 'You lean over to see his face. The pillow is in the way, and then the blanket, and then your own shadow. You could swear nothing moved.' },
          ],
        },
        {
          id: 'sleeper.far',
          lines: [{ by: 'narrator', text: 'From the door he stays as he is. You have the feeling that this is a kindness, and that it depends on you standing exactly here.' }],
        },
      ],
    },
    {
      id: 'sleeperHand',
      name: 'Sleeper’s hand',
      aliases: ['sleepers hand', 'sleeper hand', 'closed hand', 'clenched hand', 'his hand', 'his fingers', 'fist', 'hand on the bed'],
      when: roomOpen,
      look: [
        {
          id: 'fist.moved',
          when: { all: [handMoved, { clue: 'C25' }] },
          lines: [
            { by: 'narrator', text: 'Still closed. But the thumb was on the outside before, and now it is tucked in, like a child’s fist round a coin.' },
          ],
        },
        {
          id: 'fist.first',
          when: { not: { clue: 'C25' } },
          lines: [
            { by: 'narrator', text: 'One hand is closed around an empty space. A key would fit it. So would a door handle, or the edge of a sheet.' },
            { by: 'galib', text: 'It isn’t holding anything.' },
          ],
          effects: [{ clue: 'C25' }],
        },
        { id: 'fist.second', lines: [{ by: 'narrator', text: 'The knuckles are white. It is hard work, holding nothing that tightly.' }] },
      ],
    },
    {
      id: 'roomWardrobe',
      name: 'Second wardrobe',
      aliases: ['second wardrobe', 'wardrobe', 'other wardrobe', 'closet', 'cupboard', 'wardrobe door'],
      when: inside,
      look: [
        {
          id: 'wardrobe.first',
          when: firstLook('roomWardrobe'),
          lines: [{ by: 'narrator', text: 'Closed, like the one in the photograph. You had stopped believing that it could.' }],
        },
        {
          id: 'wardrobe.ajar',
          when: { not: seen('roomWardrobe', 2) },
          lines: [{ by: 'narrator', text: 'Now it is ajar, by the width of a hand. You don’t remember opening it. You remember looking away.' }],
        },
        {
          id: 'wardrobe.closed',
          lines: [{ by: 'narrator', text: 'Closed again. In the mirror across the room, it is open.' }],
        },
      ],
    },
  ],
  actions: [
    {
      id: 'listenChild',
      label: 'Listen at the door',
      intents: ['listen'],
      phrases: ['listen', 'listen at the door', 'listen to the child', 'listen to her', 'listen through the door', 'put my ear to the door', 'approach the door', 'go to the door'],
      when: { not: { clue: 'C16' } },
      responses: [
        {
          id: 'child.listen',
          lines: [
            { by: 'narrator', text: 'You put your ear to the wood. It is a child’s voice, low down, close to the crack.' },
            { by: 'child', text: 'You said you’d come after the second sound.' },
            { by: 'narrator', text: 'You don’t remember saying that. She has stopped, but it isn’t the kind of stop that comes at the end.' },
          ],
          effects: heardPromise,
        },
      ],
    },
    {
      id: 'waitChild',
      label: 'Wait without speaking',
      intents: ['wait', 'refuse', 'listen'],
      phrases: ['wait', 'wait without speaking', 'let her finish', 'let the child finish', 'wait for her', 'wait for the child', 'dont answer', 'dont answer her', 'dont answer the child', 'say nothing', 'stay quiet', 'keep quiet'],
      when: { all: [undecided, { any: [childSpoke, seen('corridorDoor'), seen('envelope')] }] },
      responses: [
        {
          id: 'child.finishFromStart',
          when: { not: childSpoke },
          lines: [
            { by: 'narrator', text: 'You keep still, and say nothing, and after a while she trusts it.' },
            { by: 'child', text: 'You said you’d come after the second sound.' },
            { by: 'narrator', text: 'Your answer gets as far as your teeth. You keep it there.' },
            { by: 'child', text: 'I heard it twice. The second one was farther away.' },
          ],
          effects: [...heardPromise, ...heardSounds, { set: 'letChildFinish' }, { add: ['childTrust', 2], id: 'letChildFinish' }],
        },
        {
          id: 'child.finish',
          lines: [
            { by: 'narrator', text: 'You wait. It is much longer than it sounds. Your answer gets as far as your teeth, and you keep it there.' },
            { by: 'child', text: 'I heard it twice. The second one was farther away.' },
            { by: 'narrator', text: 'Then she breathes out. That was the end of it.' },
          ],
          effects: [...heardSounds, { set: 'letChildFinish' }, { add: ['childTrust', 2], id: 'letChildFinish' }],
        },
      ],
    },
    {
      id: 'answerChild',
      label: 'Answer the child',
      intents: ['answer', 'ask'],
      target: 'child',
      phrases: ['answer', 'answer her', 'answer the child', 'i am here', 'im here', 'say im here', 'talk to the child', 'speak to the child', 'hello', 'say hello', 'who are you'],
      when: { all: [undecided, { any: [childSpoke, seen('corridorDoor')] }] },
      responses: [
        {
          id: 'child.answered',
          lines: [
            { by: 'galib', text: 'I’m here. Who are you?' },
            { by: 'narrator', text: 'She was in the middle of something. You hear her lose it.' },
            { by: 'child', text: 'You said you’d come after the second sound.' },
            { by: 'narrator', text: 'She says it as if it were the beginning, and you know that it wasn’t. You will never be sure what came before.' },
          ],
          effects: [
            ...heardPromise, { set: 'answeredChildEarly' },
            { add: ['memoryDebt', 1], id: 'answeredChildEarly.memoryDebt' },
            { add: ['identityDrift', 1], id: 'answeredChildEarly.identityDrift' },
          ],
        },
      ],
    },
    {
      id: 'askSounds',
      label: 'Ask what she heard',
      intents: ['ask', 'answer'],
      target: 'child',
      phrases: ['what did you hear', 'what did she hear', 'ask about the sounds', 'ask about the second sound', 'what sound', 'what was the sound', 'which sound', 'what second sound', 'talk to the child', 'speak to the child'],
      when: { all: [answeredEarly, { not: { clue: 'C18' } }] },
      responses: [
        {
          id: 'child.soundsEarly',
          lines: [
            { by: 'galib', text: 'What did you hear?' },
            { by: 'narrator', text: 'For a while there is nothing. She is deciding whether you will interrupt.' },
            { by: 'child', text: 'I heard it twice. The second one was farther away.' },
          ],
          effects: heardSounds,
        },
      ],
    },
    {
      id: 'askSource',
      label: 'Ask what made the sound',
      intents: ['ask', 'answer'],
      target: 'child',
      phrases: ['what made it', 'what made the sound', 'what was the sound', 'what was it', 'who was it', 'what did you hear', 'ask about the sounds', 'ask about the second sound'],
      when: { clue: 'C18' },
      suggest: false,
      responses: [
        {
          id: 'child.source',
          lines: [
            { by: 'galib', text: 'What made it?' },
            { by: 'child', text: 'I was going to ask you.' },
          ],
        },
      ],
    },
    {
      id: 'askNote',
      label: 'Ask what she wrote',
      intents: [],
      phrases: ['what did you write', 'what did she write', 'ask about the note', 'ask about the envelope', 'ask about the writing', 'ask her what she wrote'],
      when: { all: [{ atLeast: ['childTrust', 2] }, { not: { clue: 'C21' } }] },
      responses: [
        {
          id: 'child.note',
          lines: [
            { by: 'galib', text: 'What did you write?' },
            { by: 'child', text: 'I waited until Ma came.' },
            { by: 'narrator', text: 'She says it carefully and evenly. It has been copied out before.' },
          ],
          effects: [{ clue: 'C21' }, { knows: ['galib', 'C21'] }],
        },
      ],
    },
    {
      id: 'openEnvelope',
      label: 'Open the envelope',
      intents: ['open', 'take', 'read', 'touch', 'use'],
      target: 'envelope',
      phrases: ['pick up the envelope', 'read the note', 'read the warning', 'look inside the envelope'],
      when: { not: { clue: 'C17' } },
      responses: [openEnvelope],
    },
    {
      id: 'turnEnvelope',
      label: 'Turn the envelope over',
      intents: ['turn'],
      target: 'envelope',
      phrases: ['turn it over', 'turn over the envelope', 'flip the envelope'],
      when: { all: [{ flag: 'envelopeOpened' }, { not: { clue: 'C21' } }] },
      suggest: false,
      responses: [
        {
          id: 'envelopeBack.turned',
          lines: [
            { by: 'narrator', text: 'A different hand. Younger. It has gone over the lines it was supposed to stay between:' },
            { by: 'wall', text: 'I waited until Ma came.' },
          ],
          effects: [{ clue: 'C21' }, { knows: ['galib', 'C21'] }],
        },
      ],
    },
    {
      id: 'openNearest',
      label: 'Open the nearest door',
      intents: ['open', 'use', 'touch'],
      target: 'corridorDoor',
      phrases: ['open the door', 'try the door', 'try the handle', 'turn the handle', 'handle', 'door handle', 'knock'],
      when: { not: roomOpen },
      responses: [
        {
          id: 'door.handle',
          when: { not: { clue: 'C19' } },
          lines: [
            { by: 'narrator', text: 'You reach for the handle and your fingers close on nothing. There is no handle on this side. The pencil outline of one is still visible.' },
          ],
          effects: [{ clue: 'C19' }],
        },
        { id: 'door.push', lines: [{ by: 'narrator', text: 'You push. It is like pushing a wall that has been told about doors.' }] },
      ],
    },
    {
      id: 'trustN',
      label: 'Trust N',
      intents: ['answer'],
      target: 'n',
      phrases: ['trust n', 'trust him', 'believe n', 'believe him', 'i trust you', 'i believe you'],
      when: { all: [nHere, { not: { flag: 'trustedN' } }, { not: { flag: 'challengedN' } }] },
      responses: [
        {
          id: 'n.trust',
          lines: [
            { by: 'galib', text: 'Tell me what you remember, then.' },
            { by: 'n', text: 'My feet on the floor. Four steps. The handle was cold, and I turned it.' },
            { by: 'narrator', text: 'He tells it well. You can almost feel the cold. You notice that he doesn’t say what was on the other side.' },
          ],
          effects: [{ set: 'trustedN' }, { add: ['nTrust', 2], id: 'trustedN' }],
        },
      ],
    },
    {
      id: 'challengeN',
      label: 'Challenge N',
      intents: ['refuse'],
      target: 'n',
      phrases: ['challenge n', 'challenge him', 'doubt n', 'dont trust n', 'dont trust him', 'dont believe him', 'dont believe n', 'you are lying', 'he is lying'],
      when: { all: [nHere, { not: { flag: 'trustedN' } }, { not: { flag: 'challengedN' } }] },
      responses: [
        {
          id: 'n.challenge',
          lines: [
            { by: 'galib', text: 'If you opened it, what was behind it?' },
            { by: 'narrator', text: 'He takes a moment to straighten his sleeve.' },
            { by: 'n', text: 'You’re asking the one of us who got up.' },
          ],
          effects: [{ set: 'challengedN' }, { add: ['nTrust', -1], id: 'challengedN' }],
        },
      ],
    },
    {
      id: 'enterRoom',
      label: 'Go into the second bedroom',
      intents: ['open', 'leave', 'use', 'touch'],
      target: 'farDoor',
      phrases: ['enter', 'enter the room', 'enter the second bedroom', 'go in', 'go inside', 'go into the room', 'step inside', 'walk in', 'approach the bed', 'go to the bed'],
      when: { all: [roomOpen, { not: inside }] },
      responses: [
        {
          id: 'room.enter',
          lines: [
            { by: 'narrator', text: 'You step over the threshold. The air is warmer in here, and smells of sleep. It has been breathed already.' },
            { by: 'narrator', text: 'N stays beside the door. He says nothing. He looks like someone counting.' },
          ],
          effects: [
            { set: 'enteredSecondRoom' },
            { add: ['identityDrift', 1], id: 'enteredSecondRoom.identityDrift' },
            { add: ['observationPressure', 1], id: 'enteredSecondRoom.observationPressure' },
          ],
        },
      ],
    },
    {
      id: 'watchThreshold',
      label: 'Watch from the doorway',
      intents: ['wait'],
      target: 'farDoor',
      phrases: ['watch from the doorway', 'watch from the threshold', 'stay at the threshold', 'stay in the doorway', 'stay outside', 'look from the doorway', 'dont go in', 'dont enter'],
      when: { all: [roomOpen, { not: inside }, { not: { flag: 'watchedFromThreshold' } }] },
      responses: [
        {
          id: 'room.threshold',
          lines: [
            { by: 'narrator', text: 'You stay where you are, with your toes against the line where the corridor stops.' },
            { by: 'narrator', text: 'Nothing in the room changes. You see now that you had been expecting it to.' },
          ],
          effects: [{ set: 'watchedFromThreshold' }, { add: ['playerAwareness', 1], id: 'watchedFromThreshold' }],
        },
      ],
    },
    {
      id: 'askSleeperWho',
      label: 'Ask the sleeper who he is',
      intents: ['ask', 'answer'],
      target: 'sleeper',
      phrases: ['ask who he is', 'ask him who he is', 'talk to the sleeper', 'wake him', 'wake him up', 'wake up'],
      when: { all: [{ clue: 'C23' }, { not: { flag: 'sleeperAsked' } }] },
      responses: [
        {
          id: 'sleeper.who',
          lines: [
            { by: 'galib', text: 'Who are you?' },
            { by: 'narrator', text: 'He answers without opening his eyes.' },
            { by: 'duplicate', text: 'I’m Galib. You’re the copy.' },
          ],
          effects: [{ set: 'sleeperAsked' }, { set: 'sleeperSpoke' }],
        },
      ],
    },
    {
      id: 'askSleeperMaker',
      label: 'Ask the sleeper who made him',
      intents: ['ask', 'answer'],
      target: 'sleeper',
      phrases: ['who made you', 'who created you', 'who made him', 'who created him', 'ask who created him', 'ask who made him'],
      when: { all: [{ flag: 'sleeperAsked' }, { not: { flag: 'sleeperExplained' } }] },
      responses: [
        {
          id: 'sleeper.maker',
          lines: [
            { by: 'duplicate', text: 'You did. You made me so you wouldn’t have to remember.' },
            { by: 'n', text: 'He isn’t the original. And neither of us can prove what that word means.' },
          ],
          effects: [{ set: 'sleeperExplained' }],
        },
      ],
    },
    {
      id: 'askOriginal',
      label: 'Ask N if the sleeper is the original',
      intents: [],
      phrases: ['which one is the original', 'is he the original', 'is the sleeper the original', 'ask about the sleeper', 'ask n about the sleeper', 'which one is real'],
      when: { all: [{ clue: 'C23' }, { not: { flag: 'originalAsked' } }] },
      suggest: false,
      responses: [{ id: 'n.original', lines: [{ by: 'n', text: 'I don’t know which version you mean.' }], effects: [{ set: 'originalAsked' }] }],
    },
    {
      id: 'askNReal',
      label: 'Ask N if he is real',
      intents: ['ask'],
      target: 'n',
      phrases: ['are you real', 'is he real', 'is n real', 'ask n who he is', 'talk to n', 'who are you'],
      when: { all: [nHere, { not: roomOpen }] },
      responses: [{ id: 'n.real', lines: [{ by: 'n', text: 'I remember getting up. You remember staying down.' }, { by: 'narrator', text: 'It takes you a moment to notice that this isn’t an answer.' }] }],
    },
    {
      id: 'showPhoto',
      label: 'Show N the photograph',
      intents: ['show'],
      target: 'n',
      phrases: ['show him the photograph', 'show the photograph', 'show the photo', 'show n the photo', 'give n the photograph'],
      when: { all: [nHere, { flag: 'photoTaken' }, { not: { flag: 'photoShownToN' } }] },
      responses: [
        {
          id: 'n.photo',
          lines: [
            { by: 'narrator', text: 'He doesn’t look at the face, or where the face would be. He looks at the left cuff.' },
            { by: 'n', text: 'I remember this.' },
            { by: 'narrator', text: 'You wait. He doesn’t explain what he means.' },
          ],
          effects: [{ set: 'photoShownToN' }],
        },
      ],
    },
    {
      id: 'askPhoto',
      label: 'Ask N about the photograph',
      intents: [],
      phrases: ['ask about the photograph', 'ask about the photo', 'ask n about the photo', 'what about the photograph'],
      when: nHere,
      suggest: false,
      responses: [{ id: 'n.aboutPhoto', lines: [{ by: 'n', text: 'You found it before you found me.' }] }],
    },
    {
      id: 'askCuff',
      label: 'Ask N about the missing button',
      intents: ['compare'],
      target: 'sleeper',
      phrases: ['ask about the button', 'ask about the cuff', 'compare the cuffs', 'compare the shirts', 'compare the photograph', 'compare the sleeper with the photograph', 'missing button', 'button'],
      when: { all: [{ clue: 'X06' }, { not: { flag: 'cuffAsked' } }] },
      responses: [
        {
          id: 'n.cuff',
          lines: [
            { by: 'galib', text: 'He’s missing the same button as the man in the photograph.' },
            { by: 'n', text: 'Then whoever made one of them had the other to look at.' },
            { by: 'galib', text: 'Which came first?' },
            { by: 'n', text: 'Yours is still attached. Start there.' },
          ],
          effects: [{ set: 'cuffAsked' }],
        },
      ],
    },
    {
      id: 'touchSleeper',
      label: 'Touch the sleeper',
      intents: ['touch', 'take', 'open'],
      target: 'sleeperHand',
      phrases: ['touch him', 'open his hand', 'touch the sleeping figure', 'shake him'],
      when: inside,
      suggest: false,
      responses: [{ id: 'fist.touch', lines: [{ by: 'narrator', text: 'You put a finger to the closed hand. It is warm. It closes a little tighter, as a sleeping baby’s does, and on your own wrist you feel somebody’s fingertip.' }] }],
    },
    {
      id: 'moveWardrobe',
      label: 'Open the second wardrobe',
      intents: ['open', 'close', 'touch', 'use'],
      target: 'roomWardrobe',
      when: inside,
      suggest: false,
      responses: [{ id: 'room.wardrobeHeld', lines: [{ by: 'narrator', text: 'You keep your eyes on it all the way across the room, and it stays exactly as it is. It seems you can look at it or walk to it, and not both.' }] }],
    },
    {
      id: 'touchFloor',
      label: 'Follow the trail',
      intents: ['leave', 'touch'],
      target: 'floor',
      phrases: ['follow the trail', 'follow the dust', 'go to the stairs', 'go down the stairs', 'go downstairs', 'take the stairs'],
      suggest: false,
      responses: [{ id: 'floor.follow', lines: [{ by: 'narrator', text: 'You follow the trail towards the stairs. After ten steps you pass the envelope, or one like it. After twenty you pass it again.' }] }],
    },
    {
      id: 'standStill',
      label: 'Stand still',
      intents: ['wait', 'listen'],
      phrases: ['do nothing', 'stay still', 'keep still', 'stand still'],
      suggest: false,
      responses: [
        { id: 'wait.n', when: nHere, lines: [{ by: 'narrator', text: 'You stand still. N stands still too, and is better at it.' }] },
        { id: 'wait.alone', lines: [{ by: 'narrator', text: 'You stand still. The ceiling light hums one note, and now and then forgets it.' }] },
      ],
    },
    {
      id: 'turnAround',
      label: 'Turn around',
      intents: ['turn'],
      phrases: ['turn around', 'look behind', 'look behind me', 'look back'],
      suggest: false,
      responses: [
        { id: 'wait.behindN', when: nHere, lines: [{ by: 'narrator', text: 'You turn around. N is behind you. You turn back. N is behind you.' }] },
        { id: 'wait.behind', lines: [{ by: 'narrator', text: 'You turn around. The door you came through is shut, and has no number, and no mark on it at all.' }] },
      ],
    },
    {
      id: 'leave',
      label: 'Walk away',
      intents: ['leave', 'hide'],
      phrases: ['leave', 'walk away', 'go back', 'leave the room', 'leave the second bedroom', 'leave the bedroom', 'go back to the corridor', 'exit', 'get out', 'escape', 'run', 'run away', 'go home'],
      responses: [
        {
          id: 'leave.lastDoor',
          when: { all: [...readyToLeave, { flag: 'doorMissing' }] },
          lines: [{ by: 'narrator', text: 'You turn towards the corridor and its two doors.' }, ...handOpens],
          effects: [{ endChapter: true }],
        },
        {
          id: 'leave.doorGone',
          when: { all: readyToLeave },
          lines: [{ by: 'narrator', text: 'You look back towards the corridor. One of the three doors is missing. The wall there has never had a door in it.' }, ...handOpens],
          effects: [{ set: 'doorMissing' }, { endChapter: true }],
        },
        {
          id: 'leave.needChild',
          when: { not: { clue: 'C16' } },
          lines: [{ by: 'narrator', text: 'You walk for some time, and arrive at the nearest door. Someone is breathing behind it, down low, waiting for you to listen.' }],
        },
        {
          id: 'leave.needEnvelope',
          when: { not: { clue: 'C17' } },
          lines: [{ by: 'narrator', text: 'You step over the envelope. A few steps on, you step over it again. It seems prepared to go on like this until it is opened.' }],
        },
        {
          id: 'leave.needN',
          when: { not: roomOpen },
          lines: [{ by: 'narrator', text: 'You walk towards the light, and it stays the same distance away. The far door is closed. You have the sense of being a moment too early.' }],
        },
        {
          id: 'leave.needNote',
          when: { not: { clue: 'C21' } },
          lines: [{ by: 'narrator', text: 'The envelope is in your hand. You don’t remember bringing it. Your thumb is on the writing on the back.' }],
        },
        {
          id: 'leave.needSleeper',
          lines: [
            { by: 'narrator', text: 'You get as far as the light. Then you think of the person asleep in your bed, and that you didn’t look at him properly, and you find that you are back at the door.' },
          ],
        },
      ],
    },
  ],
  // Markers sit after the events they lead to, so each step waits one more turn.
  events: [
    {
      id: 'ch3.doorMissing',
      when: handMoved,
      response: {
        id: 'event.doorMissing',
        lines: [{ by: 'narrator', text: 'You look back towards the corridor. One of the three doors is missing.' }],
        effects: [{ set: 'doorMissing' }],
      },
    },
    {
      id: 'ch3.handMoves',
      when: { flag: 'sleeperSettled' },
      response: {
        id: 'event.handMoves',
        lines: [{ by: 'narrator', text: 'At the edge of your eye, the sleeper’s closed hand moves. Once. When you look straight at it, it is a hand that has never moved.' }],
        effects: [{ set: 'handMoved' }],
      },
    },
    { id: 'ch3.sleeperSettled', when: { clue: 'C23' }, response: { id: 'event.sleeperSettled', lines: [], effects: [{ set: 'sleeperSettled' }] } },
    {
      id: 'ch3.roomOpens',
      when: nHere,
      response: {
        id: 'event.roomOpens',
        lines: [
          { by: 'narrator', text: 'Nobody asks N to open the far door. He walks to the end of the corridor and opens it. The child isn’t under the light any more.' },
          { by: 'narrator', text: 'Beyond the door is a bedroom. It is yours. Somebody is asleep in the bed.' },
        ],
        effects: [{ set: 'roomOpen' }],
      },
    },
    {
      id: 'ch3.nArrivesLate',
      when: { all: [{ flag: 'nComing' }, answeredEarly, { not: nHere }] },
      response: {
        id: 'event.nArrivesLate',
        lines: [
          { by: 'narrator', text: 'Someone tall is standing behind you, in a dark coat. You didn’t hear footsteps.' },
          { by: 'n', text: 'You shouldn’t answer yet.' },
          { by: 'narrator', text: 'You already have. He seems to be reading it from somewhere.' },
          ...introduction,
        ],
        effects: [{ set: 'nArrived' }, { set: 'nIntroduced' }, { question: 'Q11' }],
      },
    },
    {
      id: 'ch3.nArrives',
      when: { all: [{ flag: 'nComing' }, { not: nHere }] },
      response: {
        id: 'event.nArrives',
        lines: [
          { by: 'narrator', text: 'Someone tall is standing behind you, in a dark coat. You didn’t hear footsteps.' },
          { by: 'n', text: 'You shouldn’t answer yet.' },
          ...introduction,
        ],
        effects: [{ set: 'nArrived' }, { set: 'nIntroduced' }, { question: 'Q11' }],
      },
    },
    { id: 'ch3.nComing', when: { all: [{ clue: 'C16' }, { clue: 'C17' }] }, response: { id: 'event.nComing', lines: [], effects: [{ set: 'nComing' }] } },
    { id: 'ch3.X05', when: { all: [{ clue: 'C18' }, { clue: 'C22' }] }, response: { id: 'event.X05', lines: [], effects: [{ clue: 'X05' }, { add: ['contradictionIndex', 1], id: 'X05' }] } },
    { id: 'ch3.X06', when: { all: [{ clue: 'C10' }, { clue: 'C23' }] }, response: { id: 'event.X06', lines: [], effects: [{ clue: 'X06' }, { add: ['contradictionIndex', 1], id: 'X06' }] } },
    ...chapter3Thresholds,
  ],
};

export const chapter3Clues: ClueDef[] = [
  { id: 'C16', section: 'statements', title: 'The child behind the door', text: '“Galib? You said you’d come after the second sound.” She remembers a promise. You don’t.', source: 'A voice behind the nearest door', kind: 'claim', inWorldTime: 'Not known', related: ['C18'] },
  { id: 'C17', section: 'statements', title: 'The envelope’s warning', text: '“Let her finish. If you answer before she finishes, you will remember the wrong order.” It isn’t signed.', source: 'The envelope in the corridor', kind: 'claim', inWorldTime: 'Not known' },
  { id: 'C18', section: 'statements', title: 'Two sounds', text: '“I heard it twice. The second one was farther away.” She didn’t say what it was.', source: 'The child', kind: 'claim', inWorldTime: '17 Oct 2012, as she remembers it', related: ['C16', 'C22'] },
  { id: 'C19', section: 'evidence', title: 'The door without a handle', text: 'There is no handle on this side. The pencil outline of one is still visible.', source: 'The nearest door', kind: 'observation', inWorldTime: TIME },
  { id: 'C20', section: 'evidence', title: 'The height mark', text: '“124 cm”, in pencil, on the doorframe. A child stood there. It doesn’t say which child, or when.', source: 'The doorframe', kind: 'observation', inWorldTime: 'Date uncertain' },
  { id: 'C21', section: 'evidence', title: 'The sentence on the back', text: '“I waited until Ma came.” It is in a younger hand than the warning.', source: 'The note on the back of the envelope', kind: 'observation', inWorldTime: '17 Oct 2012, in the morning', related: ['C17'] },
  { id: 'C22', section: 'evidence', title: 'The moving dust', text: 'The dust shifts towards the stairs. There is no matching footprint.', source: 'The corridor floor', kind: 'observation', inWorldTime: TIME, related: ['C18'] },
  { id: 'C23', section: 'evidence', title: 'The sleeping figure', text: 'He wears your shirt. The left cuff is missing a button. You haven’t seen his face.', source: 'The second bedroom', kind: 'observation', inWorldTime: TIME, related: ['C10'] },
  { id: 'C24', section: 'statements', title: 'The sleeper’s question', text: '“Which one of us did you leave in the room?” He said it without waking.', source: 'The sleeping figure', kind: 'claim', inWorldTime: TIME, related: ['C23'] },
  { id: 'C25', section: 'evidence', title: 'The closed hand', text: 'One hand is closed around an empty space. Nothing shows what it held, or whether it held anything.', source: 'The sleeping figure', kind: 'observation', inWorldTime: TIME, related: ['C23'] },
];

export const chapter3Contradictions: ClueDef[] = [
  { id: 'X05', section: 'contradictions', title: 'The second sound', text: 'The child heard something move away. The dust moves the same way, and nobody has walked in it. Source unknown.', source: 'the child and the corridor floor', kind: 'conflict', inWorldTime: TIME, related: ['C18', 'C22'] },
  { id: 'X06', section: 'contradictions', title: 'The same missing button', text: 'The man in the photograph and the man in the bed have the same empty buttonhole. Yours is still attached. All three shirts are yours.', source: 'the photograph and the sleeping figure', kind: 'conflict', inWorldTime: TIME, related: ['C10', 'C23'] },
];

export const chapter3Questions: QuestionDef[] = [
  { id: 'Q09', text: 'What made the second sound?' },
  { id: 'Q10', text: 'Who is asleep in the second bedroom?' },
  { id: 'Q11', text: 'If N opened the door, what was behind it?' },
];
