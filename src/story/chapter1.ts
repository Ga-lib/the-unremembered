import type { ClueDef, Condition, Effect, QuestionDef, Response, SceneDef } from '../engine/types';

const TIME = '17 Oct 2012, 03:17';

const turned: Condition = { any: [{ flag: 'turnedImmediately' }, { flag: 'waitedBeforeTurning' }] };
const doorSeen: Condition = { flag: 'doorSeen' };
const memoryAnswered: Condition = { any: [{ flag: 'memoryGiven' }, { flag: 'memoryRefused' }] };
const phoneRead: Condition = { all: [{ clue: 'C01' }, { clue: 'C03' }, { clue: 'C04' }] };

const turnNow: Effect[] = [
  { set: 'turnedImmediately' }, { set: 'doorSeen' },
  { add: ['observationPressure', 1], id: 'turnedImmediately' },
];
const turnLate: Effect[] = [
  { set: 'waitedBeforeTurning' }, { set: 'doorSeen' },
  { add: ['timelineIntegrity', 1], id: 'waitedBeforeTurning' },
];

/** Turning around and looking at the door are the same act the first time. */
const firstTurn = (prefix: string): Response[] => [
  {
    id: `${prefix}.immediately`,
    when: { all: [{ not: doorSeen }, { not: turned }, { not: { turns: 3 } }] },
    lines: [
      { by: 'narrator', text: 'You turn around.' },
      { by: 'narrator', text: 'Nobody. A closed door, and a coat hook with no coat. The dark in the corner takes a second longer than it should to look like a corner.' },
      { by: 'narrator', text: 'Behind you now, the mirror makes a small sound, like glass being breathed on.' },
    ],
    effects: turnNow,
  },
  {
    id: `${prefix}.afterWaiting`,
    when: { not: doorSeen },
    lines: [
      { by: 'narrator', text: 'You count to three, and then you turn around.' },
      { by: 'narrator', text: 'Nobody. A closed door, and a coat hook with no coat.' },
      { by: 'galib', text: 'It’s only a door.' },
      { by: 'narrator', text: 'You notice you are whispering.' },
    ],
    effects: turnLate,
  },
];

const readSecond: Response = {
  id: 'phone.secondMessage',
  lines: [
    { by: 'narrator', text: 'Same number. No name.' },
    { by: 'phone', text: 'This has happened before.' },
    { by: 'galib', text: 'Who keeps sending these?' },
    { by: 'narrator', text: 'The time above the message has not moved.' },
  ],
  effects: [{ clue: 'C01' }, { clue: 'C03' }, { clue: 'C04' }, { question: 'Q02' }, { knows: ['galib', 'C04'] }],
};

export const bedroom: SceneDef = {
  id: 'ch1.bedroom',
  chapter: 1,
  title: 'The First Memory',
  inWorldTime: TIME,
  intro: [
    { by: 'narrator', text: 'You open your eyes. The ceiling is not yours.' },
    { by: 'narrator', text: 'A narrow bed. Rain on the window. The clothes are your own, though you don’t remember lying down in them.' },
    { by: 'narrator', text: 'On the sheet beside you, an old keypad phone lights up and begins to buzz.' },
  ],
  characters: [
    { id: 'unknown', name: 'the sender', aliases: ['sender', 'unknown number', 'number', 'caller', 'stranger'], when: { clue: 'C03' } },
  ],
  objects: [
    {
      id: 'phone',
      name: 'Phone',
      aliases: ['phone', 'mobile', 'cell', 'cellphone', 'keypad', 'screen', 'message', 'messages', 'text', 'texts', 'clock', 'time', 'date'],
      look: [
        { ...readSecond, when: { all: [{ flag: 'secondMessage' }, { not: { clue: 'C04' } }] } },
        {
          id: 'phone.first',
          when: { not: { clue: 'C03' } },
          lines: [
            { by: 'narrator', text: 'A cheap old phone with worn number keys. You have never owned one like it. Your thumb knows where the buttons are.' },
            { by: 'narrator', text: '03:17. 17 OCT 2012. One message, from an unknown number.' },
            { by: 'phone', text: 'Don’t turn around.' },
          ],
          effects: [{ clue: 'C01' }, { clue: 'C03' }, { question: 'Q01' }, { question: 'Q02' }, { knows: ['galib', 'C03'] }],
        },
        {
          id: 'phone.waiting',
          when: { not: { flag: 'secondMessage' } },
          lines: [
            { by: 'narrator', text: 'The screen has not dimmed. It is still 03:17. You press a key, then hold it down. Nothing on the display changes.' },
          ],
        },
        {
          id: 'phone.both',
          lines: [
            { by: 'narrator', text: 'Two messages, one above the other. No name. No reply button that does anything.' },
            { by: 'narrator', text: '03:17. You have been awake for longer than a minute. You are sure of it.' },
          ],
        },
      ],
    },
    {
      id: 'bed',
      name: 'Bed',
      aliases: ['bed', 'bedsheet', 'sheet', 'sheets', 'blanket', 'pillow', 'pillows', 'mattress', 'covers', 'headboard'],
      look: [
        {
          id: 'bed.marked',
          when: { all: [memoryAnswered, { looks: ['bed', 1] }] },
          lines: [
            { by: 'narrator', text: 'There is a pencil mark on the sheet, where your hand was. The first stroke of a letter, begun and given up.' },
          ],
        },
        {
          id: 'bed.first',
          when: { not: { looks: ['bed', 1] } },
          lines: [
            { by: 'narrator', text: 'Your side is warm. The edge of the mattress beside you has a shallow dip in it, about the width of a child.' },
            { by: 'narrator', text: 'Somebody sat there. The sheet is cold.' },
          ],
          effects: [{ set: 'dipSeen' }],
        },
        {
          id: 'bed.second',
          lines: [
            { by: 'narrator', text: 'You press your palm into the dip and lift it. The fabric takes its time coming back, as if it would rather keep the shape.' },
          ],
        },
      ],
    },
    {
      id: 'mirror',
      name: 'Mirror',
      aliases: ['mirror', 'reflection', 'glass', 'my reflection', 'myself'],
      look: [
        {
          id: 'mirror.first',
          when: { not: { looks: ['mirror', 1] } },
          lines: [
            { by: 'narrator', text: 'An oval mirror in a carved frame. You, the bed, and the door behind you.' },
            { by: 'narrator', text: 'The phone is in there too, small and bright. 03:17. It takes you a moment to see what is wrong with that. The numbers are the right way round.' },
          ],
          effects: [{ clue: 'C01' }, { question: 'Q03' }],
        },
        {
          id: 'mirror.ordinary',
          when: { all: [{ flag: 'waitedBeforeTurning' }, { not: { looks: ['mirror', 2] } }] },
          lines: [
            { by: 'narrator', text: 'You lift a hand. So does he. You lower it. So does he.' },
            { by: 'narrator', text: 'You are nearly sure you went first.' },
          ],
        },
        {
          id: 'mirror.late',
          when: { not: { clue: 'C06' } },
          lines: [
            { by: 'narrator', text: 'You lift a hand and lower it.' },
            { by: 'narrator', text: 'Your reflection lowers its hand a moment after yours has stopped.' },
          ],
          effects: [{ clue: 'C06' }, { knows: ['galib', 'C06'] }],
        },
        {
          id: 'mirror.waiting',
          lines: [
            { by: 'narrator', text: 'This time you come at it from the side, quickly, before it can be ready.' },
            { by: 'narrator', text: 'Your reflection is already facing you.' },
          ],
          effects: [{ set: 'mirrorWaiting' }],
        },
      ],
    },
    {
      id: 'wardrobe',
      name: 'Wardrobe',
      aliases: ['wardrobe', 'closet', 'cupboard', 'cabinet', 'armoire', 'wardrobe door'],
      look: [
        {
          id: 'wardrobe.after',
          when: { all: [memoryAnswered, { clue: 'C07' }] },
          lines: [
            { by: 'narrator', text: 'The door has not moved. The dark inside looks deeper than the wardrobe is.' },
          ],
        },
        {
          id: 'wardrobe.first',
          when: { not: { looks: ['wardrobe', 1] } },
          lines: [
            { by: 'narrator', text: 'The door hangs open by the width of a hand. Beyond it there is nothing at all, not even the shapes of clothes.' },
            { by: 'narrator', text: 'On the wood, at the height of your chest, a pale rectangle is cleaner than the rest. Something hung there for years.' },
          ],
          effects: [{ clue: 'C07' }, { question: 'Q04' }],
        },
        {
          id: 'wardrobe.second',
          lines: [
            { by: 'narrator', text: 'You go closer. Something at the back catches a little of the phone’s light, flat and square. You can’t make it out, and you find you have stopped walking.' },
          ],
        },
      ],
    },
    {
      id: 'window',
      name: 'Window',
      aliases: ['window', 'rain', 'outside', 'pane', 'windowpane', 'weather', 'storm', 'raindrops'],
      look: [
        {
          id: 'window.stopped',
          when: { flag: 'rainStopped' },
          lines: [
            { by: 'narrator', text: 'The rain has stopped. You can hear that it has stopped.' },
            { by: 'narrator', text: 'On the glass, the water is still running.' },
          ],
          effects: [{ clue: 'C02' }],
        },
        {
          id: 'window.first',
          when: { not: { looks: ['window', 1] } },
          lines: [
            { by: 'narrator', text: 'Rain, and behind it trees, or the idea of trees. No street light. No other house.' },
          ],
        },
        {
          id: 'window.second',
          lines: [
            { by: 'narrator', text: 'You follow one drop with your finger. It runs up the glass for about the length of a pencil, seems to remember itself, and comes down.' },
          ],
          effects: [{ clue: 'C02' }],
        },
      ],
    },
    {
      id: 'wall',
      name: 'Writing on the wall',
      aliases: ['wall', 'writing', 'sentence', 'scratches', 'words', 'handwriting', 'marks', 'letters', 'plaster'],
      look: [
        {
          id: 'wall.given',
          when: { flag: 'memoryGiven' },
          lines: [
            { by: 'narrator', text: 'Your words are still on the wall, under the other sentence:' },
            { by: 'wall', text: '{memory}' },
            { by: 'narrator', text: 'They look older than the room.' },
          ],
        },
        {
          id: 'wall.refused',
          when: { flag: 'memoryRefused' },
          lines: [
            { by: 'narrator', text: 'Under the sentence, the question is still waiting. Someone has ruled a line beneath it for the answer, and left the line empty.' },
          ],
        },
        {
          id: 'wall.first',
          when: { not: { clue: 'C08' } },
          lines: [
            { by: 'narrator', text: 'What you took for cracks are letters, in pencil, uneven, pressed in hard:' },
            { by: 'wall', text: 'DO NOT WRITE THE SILENCE AS AN ANSWER.' },
            { by: 'galib', text: 'Silence isn’t an answer. Then what is it?' },
          ],
          effects: [{ clue: 'C08' }, { question: 'Q05' }],
        },
        {
          id: 'wall.second',
          lines: [
            { by: 'narrator', text: 'You run a thumb along it. The strokes go deep enough to feel. Whoever wrote this leaned their whole weight on the pencil.' },
          ],
        },
      ],
    },
    {
      id: 'door',
      name: 'Door behind you',
      aliases: ['door', 'bedroom door', 'doorway', 'handle', 'door handle', 'coat hook', 'hook', 'behind me'],
      look: [
        ...firstTurn('door'),
        {
          id: 'door.ready',
          when: { all: [phoneRead, memoryAnswered] },
          lines: [
            { by: 'narrator', text: 'The door is not quite shut now. A line of darkness stands along the frame, a slightly different darkness from this one.' },
          ],
        },
        {
          id: 'door.closed',
          lines: [
            { by: 'narrator', text: 'A plain door, painted many times. The paint around the handle is worn down to the wood, low, where a small hand would reach.' },
          ],
        },
      ],
    },
  ],
  actions: [
    {
      id: 'turnAround',
      label: 'Turn around',
      intents: ['turn'],
      phrases: ['turn around', 'look behind', 'look behind me', 'look back', 'face the door'],
      when: { not: doorSeen },
      responses: firstTurn('turn'),
    },
    {
      id: 'turnAgain',
      label: 'Turn around again',
      intents: ['turn'],
      phrases: ['turn around', 'look behind', 'look behind me', 'look back'],
      when: doorSeen,
      suggest: false,
      responses: [{ id: 'turn.again', lines: [{ by: 'narrator', text: 'You turn. The door. You turn back. The bed. It gets easier, and you don’t like that it gets easier.' }] }],
    },
    {
      id: 'turnFromMirror',
      label: 'Turn away from the mirror',
      intents: ['turnAway'],
      target: 'mirror',
      when: { looks: ['mirror', 1] },
      suggest: false,
      responses: [{ id: 'mirror.turnAway', lines: [{ by: 'narrator', text: 'You turn away. At the edge of your eye, he takes a little longer about it.' }] }],
    },
    {
      id: 'wait',
      label: 'Stay still',
      intents: ['wait', 'listen'],
      phrases: ['stay still', 'keep still', 'hold still', 'without moving', 'do nothing', 'hold my breath'],
      responses: [
        {
          id: 'wait.first',
          when: { not: turned },
          lines: [
            { by: 'narrator', text: 'You stay exactly as you are and listen.' },
            { by: 'narrator', text: 'Rain. The phone’s small electric hum. Behind you, nothing, for as long as you can stand it.' },
          ],
          effects: [{ set: 'waitedBeforeTurning' }, { add: ['timelineIntegrity', 1], id: 'waitedBeforeTurning' }],
        },
        {
          id: 'wait.quiet',
          when: { flag: 'rainStopped' },
          lines: [{ by: 'narrator', text: 'You wait. Without the rain the house has a sound of its own, like someone on the other side of a wall being careful.' }],
        },
        {
          id: 'wait.again',
          lines: [{ by: 'narrator', text: 'You wait. The minute does not end.' }],
        },
      ],
    },
    {
      id: 'readSecond',
      label: 'Read the second message',
      intents: ['read'],
      target: 'phone',
      phrases: ['second message', 'new message', 'next message', 'other message'],
      when: { all: [{ flag: 'secondMessage' }, { not: { clue: 'C04' } }] },
      responses: [readSecond],
    },
    {
      id: 'reply',
      label: 'Reply to the message',
      intents: ['answer', 'ask', 'use'],
      target: 'phone',
      phrases: ['reply', 'text back', 'call back', 'write back', 'who is this', 'who are you'],
      when: { clue: 'C03' },
      suggest: false,
      responses: [
        {
          id: 'phone.reply',
          lines: [
            { by: 'narrator', text: 'You type: who is this. The keys click. The letters do not appear.' },
            { by: 'narrator', text: 'You try again, more slowly, and the phone lets you finish, the way you let a child finish.' },
          ],
        },
      ],
    },
    {
      id: 'askSender',
      label: 'Ask who is sending the messages',
      intents: ['ask', 'answer'],
      target: 'unknown',
      phrases: ['who sent', 'who is sending', 'who is texting'],
      when: { clue: 'C03' },
      suggest: false,
      responses: [{ id: 'sender.ask', lines: [{ by: 'galib', text: 'Who is this?' }, { by: 'narrator', text: 'You say it out loud, to a phone that is not connected to anyone. It feels less foolish than it should.' }] }],
    },
    {
      id: 'takePhone',
      label: 'Pick up the phone',
      intents: ['take', 'touch'],
      target: 'phone',
      when: { clue: 'C03' },
      suggest: false,
      responses: [{ id: 'phone.take', lines: [{ by: 'narrator', text: 'It is warm, as though someone has only just put it down. You put it back exactly where it was. You couldn’t say why.' }] }],
    },
    {
      id: 'wave',
      label: 'Wave at your reflection',
      intents: ['wave'],
      target: 'mirror',
      phrases: ['wave', 'raise my hand', 'lift my hand'],
      when: { looks: ['mirror', 2] },
      responses: [
        {
          id: 'mirror.wave',
          when: { not: { flag: 'waved' } },
          lines: [
            { by: 'narrator', text: 'You wave.' },
            { by: 'narrator', text: 'Your reflection watches your hand with polite interest, and does not wave back.' },
          ],
          effects: [{ set: 'waved' }, { clue: 'C06' }],
        },
        { id: 'mirror.waveAgain', lines: [{ by: 'narrator', text: 'You raise your hand halfway and think better of it. So does he. You choose to believe that was a reflection.' }] },
      ],
    },
    {
      id: 'touchMirror',
      label: 'Touch the mirror',
      intents: ['touch', 'take'],
      target: 'mirror',
      suggest: false,
      responses: [{ id: 'mirror.touch', lines: [{ by: 'narrator', text: 'Cold glass. Your fingertips meet his. For a moment you would swear his were there first.' }] }],
    },
    {
      id: 'openWardrobe',
      label: 'Open the wardrobe',
      intents: ['open', 'touch', 'use', 'take'],
      target: 'wardrobe',
      phrases: ['reach into the wardrobe', 'reach inside', 'look inside the wardrobe', 'look in the wardrobe', 'inside the wardrobe'],
      when: { looks: ['wardrobe', 1] },
      suggest: false,
      responses: [
        {
          id: 'wardrobe.open',
          lines: [
            { by: 'narrator', text: 'You take hold of the door and pull. It gives a little, like a door with someone leaning on the other side, and settles back.' },
            { by: 'galib', text: 'Later.' },
            { by: 'narrator', text: 'You don’t know who you are promising.' },
          ],
        },
      ],
    },
    {
      id: 'askWardrobe',
      label: 'Ask what was in the wardrobe',
      intents: ['ask'],
      target: 'wardrobe',
      phrases: ['what was inside', 'what was in the wardrobe', 'what is in the wardrobe'],
      when: { clue: 'C07' },
      suggest: false,
      responses: [{ id: 'wardrobe.ask', lines: [{ by: 'galib', text: 'What was in there? I don’t know. I haven’t opened it.' }, { by: 'narrator', text: 'You had not said that you had.' }] }],
    },
    {
      id: 'askWall',
      label: 'Ask who wrote on the wall',
      intents: ['ask', 'compare'],
      target: 'wall',
      phrases: ['who wrote', 'who wrote this', 'whose handwriting', 'compare the handwriting'],
      when: { clue: 'C08' },
      responses: [
        {
          id: 'wall.ask',
          lines: [
            { by: 'galib', text: 'Someone who knew this room.' },
            { by: 'narrator', text: 'The capital R has a kick in its leg. You have seen that R somewhere. You have probably written it.' },
          ],
        },
      ],
    },
    {
      id: 'openWindow',
      label: 'Open the window',
      intents: ['open', 'touch', 'use'],
      target: 'window',
      suggest: false,
      responses: [{ id: 'window.open', lines: [{ by: 'narrator', text: 'It has been painted shut. The glass is cold, and wet on the inside.' }] }],
    },
    {
      id: 'lieDown',
      label: 'Lie back down',
      intents: ['use', 'hide'],
      target: 'bed',
      phrases: ['lie down', 'go back to sleep', 'sleep', 'lie back down', 'get in bed', 'go to sleep', 'sit down'],
      suggest: false,
      responses: [{ id: 'bed.lie', lines: [{ by: 'narrator', text: 'You lie down and close your eyes. The pillow already knows your head. You get up again before you can think about that.' }] }],
    },
    {
      id: 'callOut',
      label: 'Call out',
      intents: [],
      phrases: ['call out', 'shout', 'scream', 'hello', 'say hello', 'yell', 'is anyone there', 'call for help'],
      suggest: false,
      responses: [{ id: 'callOut', lines: [{ by: 'galib', text: 'Hello?' }, { by: 'narrator', text: 'It comes out much too quietly. You realise you did not want to wake anyone.' }] }],
    },
    {
      id: 'openDoor',
      label: 'Open the door',
      intents: ['open', 'leave', 'use', 'touch'],
      target: 'door',
      phrases: ['leave', 'leave the room', 'go out', 'go outside', 'get out', 'escape', 'walk out', 'exit', 'run away', 'knock'],
      when: doorSeen,
      responses: [
        {
          id: 'door.leave',
          when: { all: [phoneRead, memoryAnswered] },
          lines: [
            { by: 'narrator', text: 'The handle is cold, and turns before you turn it.' },
            { by: 'narrator', text: 'You step out. The corridor runs the wrong way for a house with that window in it.' },
            { by: 'narrator', text: 'When you look back, the wall behind you has no door.' },
          ],
          effects: [{ endChapter: true }],
        },
        {
          id: 'door.phoneFirst',
          when: { not: phoneRead },
          lines: [
            { by: 'narrator', text: 'Your hand is on the handle when the phone lights the wall in front of you.' },
            { by: 'narrator', text: 'You can’t leave it there, lit, with something on it you haven’t read.' },
          ],
        },
        {
          id: 'door.wallFirst',
          lines: [
            { by: 'narrator', text: 'The handle turns and the door does not. Behind you, very faintly, there is the sound of a pencil.' },
            { by: 'narrator', text: 'It is coming from the wall above the bed.' },
          ],
        },
      ],
    },
    {
      id: 'leaveEarly',
      label: 'Leave the room',
      intents: ['leave'],
      phrases: ['leave', 'leave the room', 'go out', 'go outside', 'get out', 'escape', 'open the door', 'exit', 'run away'],
      when: { not: doorSeen },
      suggest: false,
      responses: firstTurn('leave'),
    },
  ],
  events: [
    {
      // Listed before the marker below, so it always arrives one turn after the first message is read.
      id: 'ch1.secondMessage',
      when: { flag: 'firstMessageSettled' },
      response: {
        id: 'event.secondMessage',
        lines: [{ by: 'narrator', text: 'On the bed, the phone buzzes again. You have not touched it.' }],
        effects: [{ set: 'secondMessage' }],
      },
    },
    {
      id: 'ch1.firstMessageSettled',
      when: { clue: 'C03' },
      response: { id: 'event.firstMessageSettled', lines: [], effects: [{ set: 'firstMessageSettled' }] },
    },
    {
      id: 'ch1.rainStops',
      when: { clue: 'C04' },
      response: {
        id: 'event.rainStops',
        lines: [{ by: 'narrator', text: 'The rain stops, all at once, like a held breath.' }],
        effects: [{ set: 'rainStopped' }],
      },
    },
    {
      id: 'ch1.memoryPrompt',
      when: { all: [{ clue: 'C04' }, { any: [{ looks: ['wall', 1] }, { turns: 6 }] }, { flag: 'promptReady' }] },
      response: {
        id: 'event.memoryPrompt',
        lines: [
          { by: 'narrator', text: 'On the wall above the bed, a line of pencil is writing itself, slowly, in a hand that stops to think:' },
          { by: 'wall', text: 'What do you remember before falling asleep?' },
        ],
        effects: [{ clue: 'C05' }, { clue: 'C08' }, { ask: 'memory' }],
      },
    },
    {
      id: 'ch1.promptReady',
      when: { clue: 'C04' },
      response: { id: 'event.promptReady', lines: [], effects: [{ set: 'promptReady' }] },
    },
    {
      id: 'ch1.memoryKept',
      when: { flag: 'memoryGiven' },
      response: {
        id: 'event.memoryKept',
        lines: [
          { by: 'narrator', text: 'Your words come up through the plaster in the same grey pencil, a little behind your thinking them.' },
          { by: 'galib', text: 'I wrote it down. That doesn’t make it true.' },
          { by: 'narrator', text: 'Behind you, a latch clicks.' },
        ],
      },
    },
    {
      id: 'ch1.memoryKeptBack',
      when: { flag: 'memoryRefused' },
      response: {
        id: 'event.memoryKeptBack',
        lines: [
          { by: 'narrator', text: 'You say nothing. The pencil waits, politely, for longer than a pencil should. Then it rules a line under the question and leaves it empty.' },
          { by: 'narrator', text: 'Behind you, a latch clicks.' },
        ],
      },
    },
  ],
};

export const chapter1Clues: ClueDef[] = [
  { id: 'C01', section: 'evidence', title: 'The stopped clock', text: 'The phone says 03:17. It has gone on saying it. In the mirror the digits read the right way round.', source: 'The old keypad phone', kind: 'observation', inWorldTime: TIME, related: ['C03'] },
  { id: 'C02', section: 'evidence', title: 'The wet window', text: 'Water on the glass runs upward for a pencil’s length before it falls.', source: 'The bedroom window', kind: 'observation', inWorldTime: TIME },
  { id: 'C03', section: 'evidence', title: 'First warning', text: 'A message from an unknown number, dated 17 OCT 2012: “Don’t turn around.”', source: 'The old keypad phone', kind: 'observation', inWorldTime: TIME, related: ['C01', 'C04'] },
  { id: 'C04', section: 'statements', title: 'The repeat claim', text: 'The unknown number says: “This has happened before.” Nothing here proves it.', source: 'Unknown number', kind: 'claim', inWorldTime: TIME, related: ['C03'] },
  { id: 'C05', section: 'evidence', title: 'The question on the wall', text: 'A line of pencil wrote itself: “What do you remember before falling asleep?”', source: 'The bedroom wall', kind: 'observation', inWorldTime: TIME, related: ['C08'] },
  { id: 'C06', section: 'evidence', title: 'The late reflection', text: 'Your reflection does not keep time with you.', source: 'The oval mirror', kind: 'observation', inWorldTime: TIME },
  { id: 'C07', section: 'evidence', title: 'The mark on the wardrobe', text: 'A pale rectangle is cleaner than the surrounding wood. Something hung there, or was kept there, and is gone.', source: 'The wardrobe', kind: 'observation', inWorldTime: TIME },
  { id: 'C08', section: 'evidence', title: 'The sentence on the wall', text: '“DO NOT WRITE THE SILENCE AS AN ANSWER.” Pencil, pressed hard.', source: 'The bedroom wall', kind: 'observation', inWorldTime: 'Written before you woke', related: ['C05'] },
];

export const chapter1Questions: QuestionDef[] = [
  { id: 'Q01', text: 'Why is the phone still at 03:17?' },
  { id: 'Q02', text: 'Who is sending the messages, and how do they know which way you are facing?' },
  { id: 'Q03', text: 'Why does the mirror show the numbers the right way round?' },
  { id: 'Q04', text: 'What used to be on the wardrobe?' },
  { id: 'Q05', text: 'Whose silence is the wall talking about?' },
];
