import type { ClueDef, Condition, Effect, QuestionDef, Response, SceneDef } from '../engine/types';

const TIME = '17 Oct 2012, 03:17';

const photoFound: Condition = { flag: 'photoFound' };
const photoTaken: Condition = { flag: 'photoTaken' };
const ringing: Condition = { all: [{ flag: 'callRinging' }, { not: { flag: 'callAnswered' } }, { not: { flag: 'callOver' } }] };
const onCall: Condition = { all: [{ flag: 'callAnswered' }, { not: { flag: 'callOver' } }] };
const callOver: Condition = { flag: 'callOver' };
const recordingWaiting: Condition = { all: [{ flag: 'callMissed' }, { not: { clue: 'C13' } }] };
const canJudge: Condition = { all: [callOver, { clue: 'C13' }, { not: { flag: 'copyingClaimAccepted' } }, { not: { flag: 'copyingClaimRejected' } }] };

/** Which came first, the photograph or its reflection, is counted once. */
const mirrorFirst: Effect[] = [
  { clue: 'C11' }, { question: 'Q06' }, { set: 'reflectionInspectedFirst' },
  { add: ['playerAwareness', 1], id: 'reflectionInspectedFirst' }, { knows: ['galib', 'C11'] },
];
const reflectionHolding: Response[] = [
  {
    id: 'mirror.holdingFirst',
    when: { not: photoTaken },
    lines: [
      { by: 'narrator', text: 'Your hands are empty. The reflection is holding a photograph.' },
      { by: 'narrator', text: 'He holds it against his chest, facing out, the way you hold something up for a person who is shy of asking.' },
      { by: 'galib', text: 'I haven’t picked it up yet.' },
      { by: 'narrator', text: 'You had not known, until you said it, that there was something to pick up.' },
    ],
    effects: mirrorFirst,
  },
  {
    id: 'mirror.holdingTaken',
    lines: [
      { by: 'narrator', text: 'The photograph is in your pocket. You can feel the corner of it. Your hands are empty.' },
      { by: 'narrator', text: 'The reflection is holding the photograph.' },
    ],
    effects: [{ clue: 'C11' }, { knows: ['galib', 'C11'] }],
  },
];

const takeIt: Response[] = [
  {
    id: 'photoBack.takenFirst',
    when: { not: { flag: 'reflectionInspectedFirst' } },
    lines: [
      { by: 'narrator', text: 'You reach in and take it. It comes away from the wood with a small dry sound, like a stamp from an envelope.' },
      { by: 'narrator', text: 'There is something on the back, in pencil:' },
      { by: 'wall', text: '17 OCT 2012 — WEDNESDAY' },
      { by: 'narrator', text: 'You put it in your pocket, quickly. You feel like someone who has been seen taking something.' },
    ],
    effects: [{ set: 'photoTaken' }, { add: ['observationPressure', 1], id: 'photoTaken' }, { clue: 'C09' }, { question: 'Q06' }, { knows: ['galib', 'C09'] }],
  },
  {
    id: 'photoBack.taken',
    lines: [
      { by: 'narrator', text: 'You take it. It is exactly as heavy as you expected, which bothers you, because he was the one holding it.' },
      { by: 'narrator', text: 'On the back, in pencil:' },
      { by: 'wall', text: '17 OCT 2012 — WEDNESDAY' },
      { by: 'narrator', text: 'You put it in your pocket.' },
    ],
    effects: [{ set: 'photoTaken' }, { clue: 'C09' }, { knows: ['galib', 'C09'] }],
  },
];

const readBack: Response[] = [
  {
    id: 'photoBack.compare',
    when: { clue: 'C15' },
    lines: [
      { by: 'narrator', text: 'Wednesday, says the photograph. Thursday, says the calendar. The same seventeen, made with the same two strokes.' },
      { by: 'galib', text: 'The handwriting looks familiar. The date doesn’t.' },
    ],
  },
  {
    id: 'photoBack.first',
    when: { not: { looks: ['photoBack', 1] } },
    lines: [
      { by: 'narrator', text: 'The pencil is faint at the end, where a thumb has been over it many times:' },
      { by: 'wall', text: '17 OCT 2012 — WEDNESDAY' },
      { by: 'galib', text: 'The date says today. That doesn’t explain who took it.' },
    ],
  },
  {
    id: 'photoBack.second',
    lines: [
      { by: 'narrator', text: 'No name. No photographer’s stamp. Only the date, and under it a dent in the paper where someone began to press and then didn’t write.' },
    ],
  },
];

const answerIt: Response = {
  id: 'call.answer',
  lines: [
    { by: 'narrator', text: 'You press the green key. Breathing. Whoever it is has been waiting with the phone close to their mouth.' },
    { by: 'voice', text: 'You’re the one copying him.' },
    { by: 'narrator', text: 'You know the voice. You have only ever heard it from the inside.' },
  ],
  effects: [
    { set: 'callAnswered' }, { add: ['identityDrift', 1], id: 'ownNumberCallAnswered' },
    { clue: 'C13' }, { question: 'Q07' }, { knows: ['galib', 'C13'] },
  ],
};

const hearRecording: Response = {
  id: 'call.recording',
  lines: [
    { by: 'phone', from: 'Missed call', text: 'GALIB. One recording, 00:17.' },
    { by: 'narrator', text: 'You hold it to your ear. Eleven seconds of breathing. Then:' },
    { by: 'voice', text: 'You’re the one copying him.' },
    { by: 'galib', text: 'I know that voice.' },
    { by: 'narrator', text: 'So does everyone who has ever spoken to you.' },
  ],
  effects: [{ clue: 'C13' }, { clue: 'C14' }, { question: 'Q07' }, { knows: ['galib', 'C13'] }],
};

export const secondBedroomVisit: SceneDef = {
  id: 'ch2.bedroom',
  chapter: 2,
  title: 'The Person Who Wasn’t There',
  inWorldTime: TIME,
  intro: [
    { by: 'narrator', text: 'The corridor has one door in it. You open it, because it is the only one, and you are in the bedroom.' },
    { by: 'narrator', text: 'The bed. The phone. 03:17. Your own warmth is still in the room.' },
    { by: 'narrator', text: 'Two things are different. There is a page pinned to the side of the wardrobe. And inside, where it was too dark to see, something pale is leaning against the back.' },
  ],
  characters: [
    { id: 'voice', name: 'the voice', aliases: ['voice', 'caller', 'speaker', 'him', 'whoever it is'], when: { any: [onCall, { clue: 'C13' }] } },
  ],
  objects: [
    {
      id: 'wardrobe',
      name: 'Wardrobe',
      aliases: ['wardrobe', 'closet', 'cupboard', 'cabinet', 'wardrobe door', 'something pale', 'pale thing', 'back panel'],
      look: [
        {
          id: 'wardrobe.first',
          when: { not: photoFound },
          lines: [
            { by: 'narrator', text: 'The door is where you left it, open by the width of a hand. You don’t remember it being you who opened it.' },
            { by: 'narrator', text: 'Inside there are no clothes. A photograph rests against the back panel, facing out, as if it had been put there to watch the room.' },
          ],
          effects: [{ set: 'photoFound' }],
        },
        {
          id: 'wardrobe.closedInPhoto',
          when: { clue: 'X03' },
          lines: [
            { by: 'narrator', text: 'You hold the photograph up beside the wardrobe, to compare. Closed in the picture. Closed in the room.' },
            { by: 'narrator', text: 'You lower the photograph. The wardrobe is open by the width of a hand.' },
          ],
        },
        {
          id: 'wardrobe.empty',
          when: photoTaken,
          lines: [
            { by: 'narrator', text: 'The photograph is gone, because you have it. Where it stood there is a clean pale rectangle in the dust, as though it had stood there for years. It wasn’t there an hour ago. It is still 03:17.' },
          ],
        },
        {
          id: 'wardrobe.second',
          lines: [
            { by: 'narrator', text: 'It is deeper than it ought to be. You put your arm in to the shoulder and your fingers find the back, and in the back, a narrow gap, and behind the gap, nothing. A wall.' },
          ],
        },
      ],
    },
    {
      id: 'photo',
      name: 'Photograph',
      aliases: ['photograph', 'photo', 'picture', 'snapshot', 'figure', 'man in the photograph', 'person in the photograph', 'front of the photograph'],
      when: photoFound,
      look: [
        {
          id: 'photo.first',
          when: { not: { looks: ['photo', 1] } },
          lines: [
            { by: 'narrator', text: 'This room, in grey. The bed, the phone, the wall with its marks. The wardrobe is shut.' },
            { by: 'galib', text: 'That’s my room.' },
            { by: 'narrator', text: 'Someone is standing at the window with his face turned away from the camera.' },
            { by: 'galib', text: 'Those are my clothes.' },
          ],
          effects: [{ clue: 'C12' }, { question: 'Q06' }],
        },
        {
          id: 'photo.cuff',
          when: { not: { clue: 'C10' } },
          lines: [
            { by: 'narrator', text: 'You bring it closer to the phone’s light. Somebody has scratched at the surface around the figure’s shoulder, carefully, with a pin or a nail. Not to remove him. To loosen him.' },
            { by: 'narrator', text: 'He wears your shirt. His left cuff has one empty buttonhole.' },
          ],
          effects: [{ clue: 'C10' }],
        },
        {
          id: 'photo.changed',
          when: { clue: 'C11' },
          lines: [
            { by: 'narrator', text: 'The bed, the window, the figure. You would have said he was looking out at the rain.' },
            { by: 'narrator', text: 'He is looking at the mirror. You still can’t see his face.' },
          ],
        },
        {
          id: 'photo.again',
          lines: [{ by: 'narrator', text: 'You look for the person holding the camera: a shadow, a shape in the mirror, a thumb. There is only the room, seen from the door.' }],
        },
      ],
    },
    {
      id: 'photoBack',
      name: 'Back of the photograph',
      aliases: ['back of the photograph', 'back of the photo', 'back of the picture', 'back of it', 'reverse', 'other side', 'date on the photograph'],
      when: photoTaken,
      look: readBack,
    },
    {
      id: 'mirror',
      name: 'Mirror',
      aliases: ['mirror', 'reflection', 'my reflection', 'glass', 'myself', 'photograph in the mirror', 'photo in the mirror'],
      look: [
        ...reflectionHolding.map((r): Response => ({ ...r, when: r.when ? { all: [r.when, { not: { clue: 'C11' } }] } : { not: { clue: 'C11' } } })),
        {
          id: 'mirror.afterCall',
          when: { all: [callOver, { flag: 'reflectionTurned' }] },
          lines: [
            { by: 'narrator', text: 'His right hand is still up, with nothing in it. His mouth moves, once. No sound comes.' },
            { by: 'narrator', text: 'It was a short word. It might have been a name.' },
          ],
        },
        {
          id: 'mirror.turned',
          when: { not: { flag: 'reflectionTurned' } },
          lines: [
            { by: 'narrator', text: 'He sees you looking, and turns the photograph over for you. On the back, the right way round:' },
            { by: 'wall', text: '17 OCT 2012 — WEDNESDAY' },
            { by: 'narrator', text: 'You look down at your own hands. Empty.' },
          ],
          effects: [{ set: 'reflectionTurned' }, { clue: 'C09' }, { knows: ['galib', 'C09'] }],
        },
        {
          id: 'mirror.empty',
          lines: [
            { by: 'narrator', text: 'The photograph has gone from the mirror. His right hand is still raised, the fingers a little apart, holding the place where it was.' },
            { by: 'narrator', text: 'Yours are at your sides.' },
          ],
        },
      ],
    },
    {
      id: 'phone',
      name: 'Phone',
      aliases: ['phone', 'mobile', 'cell', 'cellphone', 'screen', 'message', 'messages', 'call', 'call record', 'recording', 'missed call', 'clock', 'time'],
      look: [
        {
          id: 'phone.ringing',
          when: ringing,
          lines: [
            { by: 'phone', from: 'Incoming call', text: 'GALIB' },
            { by: 'narrator', text: 'Your name, in the plain square letters it gives to everyone. The number underneath is yours. You could recite it.' },
          ],
        },
        { ...hearRecording, when: recordingWaiting },
        {
          id: 'phone.record',
          when: { all: [callOver, { not: { clue: 'C14' } }] },
          lines: [
            { by: 'phone', from: 'Last call', text: 'GALIB, 00:17' },
            { by: 'galib', text: 'Seventeen seconds. I heard myself.' },
            { by: 'narrator', text: 'It felt longer. There is no second entry, no earlier call, nothing it might have been cut from.' },
          ],
          effects: [{ clue: 'C14' }],
        },
        {
          id: 'phone.dark',
          when: callOver,
          lines: [{ by: 'narrator', text: 'The light behind the screen has gone out. If you tilt it you can still read the grey on grey: 03:17. 17 OCT 2012. It has nothing else to say to you.' }],
        },
        {
          id: 'phone.dateToday',
          when: { clue: 'C09' },
          lines: [
            { by: 'narrator', text: '17 OCT 2012. The same as the photograph.' },
            { by: 'galib', text: 'So it was taken today.' },
            { by: 'narrator', text: 'Today has been going on for one minute.' },
          ],
        },
        {
          id: 'phone.first',
          lines: [
            { by: 'narrator', text: '03:17. 17 OCT 2012.' },
            { by: 'narrator', text: 'The two messages are gone. Not deleted: the list has no space where they were.' },
          ],
        },
      ],
    },
    {
      id: 'calendar',
      name: 'Page on the wardrobe',
      aliases: ['page', 'calendar', 'calendar page', 'page on the wardrobe', 'paper', 'copy', 'side of the wardrobe'],
      look: [
        {
          id: 'calendar.first',
          when: { not: { clue: 'C15' } },
          lines: [
            { by: 'narrator', text: 'A calendar month, ruled by hand, pinned over the pale patch on the wood. It fits the patch exactly. One square is ringed, and written out again underneath:' },
            { by: 'wall', text: '17 OCT — THURSDAY' },
            { by: 'narrator', text: 'In the corner, very small, the word “copy”.' },
          ],
          effects: [{ clue: 'C15' }, { resolve: 'Q04' }],
        },
        {
          id: 'calendar.compare',
          when: { clue: 'C09' },
          lines: [
            { by: 'narrator', text: 'Thursday, here. On the photograph, Wednesday. You count along the row with your finger. Whoever copied this began the month one square too late, and then was very careful.' },
          ],
        },
        {
          id: 'calendar.second',
          lines: [{ by: 'narrator', text: 'The lines were drawn with a ruler and the numbers by someone trying not to make a mistake. You find that you are looking for the mistake.' }],
        },
      ],
    },
    {
      id: 'cuff',
      name: 'Your shirt cuff',
      aliases: ['cuff', 'my cuff', 'sleeve', 'shirt', 'my shirt', 'button', 'buttonhole', 'clothes', 'left cuff', 'shirt cuff'],
      when: { clue: 'C10' },
      look: [
        {
          id: 'cuff.first',
          when: { not: { looks: ['cuff', 1] } },
          lines: [
            { by: 'narrator', text: 'You turn your left wrist to the light.' },
            { by: 'galib', text: 'Mine is still attached.' },
            { by: 'narrator', text: 'You are relieved, and then you notice the word “still”.' },
          ],
        },
        { id: 'cuff.second', lines: [{ by: 'narrator', text: 'One button, four holes, white thread. You twist it, gently, to see how much it would take. Not much.' }] },
      ],
    },
    {
      id: 'bed',
      name: 'Bed',
      aliases: ['bed', 'sheet', 'sheets', 'blanket', 'pillow', 'mattress', 'covers', 'headboard'],
      look: [
        {
          id: 'bed.first',
          when: { not: { looks: ['bed', 1] } },
          lines: [
            { by: 'narrator', text: 'The dip at the edge of the mattress has come back, and there is a second one next to it, larger. Two people have been sitting here, side by side, facing the door.' },
          ],
        },
        { id: 'bed.second', lines: [{ by: 'narrator', text: 'You sit in the larger dip. It fits. You get up.' }] },
      ],
    },
    {
      id: 'window',
      name: 'Window',
      aliases: ['window', 'rain', 'outside', 'pane', 'weather', 'trees'],
      look: [
        {
          id: 'window.posed',
          when: { looks: ['photo', 1] },
          lines: [
            { by: 'narrator', text: 'No rain. The water goes on running down the glass without it.' },
            { by: 'narrator', text: 'It takes you a moment to notice how you are standing: at the window, hands at your sides, your face turned away from the room.' },
            { by: 'narrator', text: 'You step back out of the picture.' },
          ],
        },
        { id: 'window.first', lines: [{ by: 'narrator', text: 'No rain. The water goes on running down the glass without it. In the dark pane you can see the room behind you, and the shape of whoever is looking.' }] },
      ],
    },
    {
      id: 'wall',
      name: 'Writing on the wall',
      aliases: ['wall', 'writing', 'sentence', 'words', 'handwriting', 'marks', 'my words'],
      look: [
        {
          id: 'wall.copied',
          when: { flag: 'memoryGiven' },
          lines: [
            { by: 'narrator', text: 'Someone has gone over your words while you were out of the room, stroke by stroke, pressing harder:' },
            { by: 'wall', text: '{memory}' },
            { by: 'narrator', text: 'It is neater than when you wrote it. If you had to say which was the original, you would point to this one.' },
          ],
        },
        {
          id: 'wall.empty',
          lines: [
            { by: 'narrator', text: 'The question, and under it the line ruled for your answer. The line is still empty.' },
            { by: 'narrator', text: 'Someone has gone over the line.' },
          ],
        },
      ],
    },
    {
      id: 'door',
      name: 'Door',
      aliases: ['door', 'bedroom door', 'doorway', 'handle', 'door handle', 'behind me', 'light under the door', 'corridor'],
      look: [
        {
          id: 'door.open',
          when: { flag: 'doorOpen' },
          lines: [{ by: 'narrator', text: 'The door has opened by itself, about as far as you would open it for someone you knew. The corridor behind it is darker than it was.' }],
        },
        {
          id: 'door.first',
          when: { not: { looks: ['door', 1] } },
          lines: [{ by: 'narrator', text: 'Closed. The handle is cold, though you only just let go of it.' }],
        },
        { id: 'door.second', lines: [{ by: 'narrator', text: 'A narrow strip of light has appeared along the floor beneath it. You listen for footsteps. There aren’t any, and the light moves.' }] },
      ],
    },
  ],
  actions: [
    {
      id: 'answerCall',
      label: 'Answer the call',
      intents: ['answer', 'take', 'use', 'open', 'touch'],
      target: 'phone',
      phrases: ['answer', 'answer it', 'answer the phone', 'pick up', 'pick it up', 'accept the call', 'take the call'],
      when: ringing,
      responses: [answerIt],
    },
    {
      id: 'letRing',
      label: 'Let it ring',
      intents: ['refuse'],
      phrases: ['let it ring', 'let the phone ring', 'let the call ring', 'ignore the call', 'ignore the phone', 'ignore it', 'reject the call', 'decline the call', 'hang up', 'dont answer', 'dont pick up'],
      when: ringing,
      responses: [
        {
          id: 'call.letRing',
          lines: [
            { by: 'narrator', text: 'You stand over it with your arms folded and let it ring. It is astonishing how hard it is to let your own name ring.' },
            { by: 'narrator', text: 'It stops. After a while the screen says that you have left yourself a recording.' },
          ],
          effects: [{ set: 'callMissed' }, { set: 'callOver' }],
        },
      ],
    },
    {
      id: 'askHim',
      label: 'Ask who “him” is',
      intents: ['ask'],
      target: 'voice',
      phrases: ['who is him', 'who is he', 'who do you mean', 'who him', 'copying who', 'copying whom'],
      when: onCall,
      responses: [{ id: 'call.who', lines: [{ by: 'galib', text: 'Who is him?' }, { by: 'voice', text: 'You know.' }], effects: [{ set: 'askedWho' }] }],
    },
    {
      id: 'askCopying',
      label: 'Ask who you are copying',
      intents: [],
      phrases: ['who am i copying', 'what am i copying', 'who are you', 'who is this', 'what do you want', 'ask the voice who i am'],
      when: onCall,
      responses: [{ id: 'call.copying', lines: [{ by: 'galib', text: 'Who am I copying?' }, { by: 'narrator', text: 'The breathing stops, the way it does when someone has decided not to say a thing.' }] }],
    },
    {
      id: 'saySilent',
      label: 'Say nothing',
      intents: ['refuse', 'wait', 'listen'],
      phrases: ['say nothing', 'stay silent', 'keep quiet', 'keep listening', 'listen', 'hang up', 'end the call', 'just breathe'],
      when: onCall,
      responses: [{ id: 'call.silent', lines: [{ by: 'narrator', text: 'You say nothing. You breathe. He breathes. After a few seconds you can’t tell which of you is keeping time.' }] }],
    },
    {
      id: 'playRecording',
      label: 'Play the recording',
      intents: ['listen', 'open', 'use', 'answer', 'take'],
      target: 'phone',
      phrases: ['play the recording', 'play it', 'play the message', 'listen to it', 'listen to the message', 'hear the recording'],
      when: recordingWaiting,
      responses: [hearRecording],
    },
    {
      id: 'acceptClaim',
      label: 'Say that it could be true',
      intents: [],
      phrases: ['it could be true', 'it might be true', 'he is right', 'the voice is right', 'believe the voice', 'accept the claim', 'accept it', 'i am the copy', 'i am a copy', 'agree'],
      when: canJudge,
      responses: [
        {
          id: 'claim.accept',
          lines: [
            { by: 'galib', text: 'It could be true.' },
            { by: 'narrator', text: 'You wait for that to feel terrible. It feels like putting down a bag.' },
          ],
          effects: [{ set: 'copyingClaimAccepted' }, { add: ['identityDrift', 1], id: 'copyingClaimAccepted' }],
        },
      ],
    },
    {
      id: 'rejectClaim',
      label: 'Say that it isn’t true',
      intents: [],
      phrases: ['it is not true', 'its not true', 'that is a lie', 'he is wrong', 'the voice is wrong', 'reject the claim', 'reject it', 'i am not a copy', 'im not a copy', 'not copying', 'disagree', 'dont believe it', 'dont believe the voice'],
      when: canJudge,
      responses: [
        {
          id: 'claim.reject',
          lines: [
            { by: 'galib', text: 'A voice said it. That’s all that happened.' },
            { by: 'narrator', text: 'It sounds sensible. You notice you have said it in his voice.' },
          ],
          effects: [{ set: 'copyingClaimRejected' }, { add: ['timelineIntegrity', 1], id: 'copyingClaimRejected' }],
        },
      ],
    },
    {
      id: 'takePhoto',
      label: 'Take the photograph',
      intents: ['take', 'touch', 'read'],
      target: 'photo',
      phrases: ['take the photograph', 'turn over the photograph', 'turn the photograph over', 'turn the photo over', 'turn over the photo', 'turn it over', 'look at the back', 'back of the photograph', 'back of the photo'],
      when: { all: [photoFound, { not: photoTaken }] },
      responses: takeIt,
    },
    {
      id: 'turnPhotoOver',
      label: 'Turn the photograph over',
      intents: ['read'],
      target: 'photo',
      phrases: ['turn over the photograph', 'turn the photo over', 'turn over the photo', 'turn it over', 'look at the back'],
      when: photoTaken,
      suggest: false,
      responses: readBack,
    },
    {
      id: 'describeReflection',
      label: 'Look at what the reflection is holding',
      intents: ['ask'],
      target: 'mirror',
      phrases: ['what is the reflection holding', 'what is he holding', 'describe the reflection', 'what is it holding'],
      when: { all: [{ flag: 'reflectionRaised' }, { not: { clue: 'C11' } }] },
      responses: reflectionHolding,
    },
    {
      id: 'askRecent',
      label: 'Ask who took the photograph',
      intents: ['ask'],
      target: 'photo',
      phrases: ['who took the photograph', 'who took it', 'who took the photo', 'who took this', 'is the photograph recent', 'is it recent', 'when was it taken'],
      when: { looks: ['photo', 1] },
      suggest: false,
      responses: [{ id: 'photo.ask', lines: [{ by: 'galib', text: 'Somebody stood at the door and took this.' }, { by: 'narrator', text: 'From that angle, at that height. You bend your knees until the room looks right. Whoever held the camera was not tall.' }] }],
    },
    {
      id: 'compareHands',
      label: 'Compare the handwriting',
      intents: ['compare'],
      target: 'calendar',
      phrases: ['compare the handwriting', 'compare the dates', 'compare the calendar and the photograph', 'compare the calendar with the photograph', 'compare the photograph with the calendar', 'whose handwriting'],
      when: { all: [{ clue: 'C09' }, { clue: 'C15' }, { not: { flag: 'handsCompared' } }] },
      responses: [
        {
          id: 'calendar.hands',
          lines: [
            { by: 'narrator', text: 'The sevens have the same small bar across them. One hand wrote both. It was surer of itself on the photograph.' },
            { by: 'galib', text: 'The handwriting looks familiar. The date doesn’t.' },
          ],
          effects: [{ set: 'handsCompared' }],
        },
      ],
    },
    {
      id: 'compareShirt',
      label: 'Compare your shirt with the photograph',
      intents: ['compare'],
      target: 'photo',
      phrases: ['compare the shirts', 'compare my shirt', 'compare the shirt', 'compare my cuff', 'compare the cuff', 'compare the cuffs', 'compare the photograph'],
      when: { clue: 'C10' },
      suggest: false,
      responses: [{ id: 'photo.shirts', lines: [{ by: 'narrator', text: 'The same collar. The same crease at the elbow. One of you is missing a button.' }, { by: 'galib', text: 'Mine is still attached.' }] }],
    },
    {
      id: 'closeWardrobe',
      label: 'Close the wardrobe',
      intents: ['close'],
      target: 'wardrobe',
      phrases: ['shut the wardrobe', 'close the wardrobe door'],
      suggest: false,
      responses: [{ id: 'wardrobe.close', lines: [{ by: 'narrator', text: 'You push the door shut and hold it there, and count to five. When you take your hand away it comes open again, by the width of a hand.' }] }],
    },
    {
      id: 'openWardrobe',
      label: 'Open the wardrobe',
      intents: ['open', 'use', 'touch', 'take'],
      target: 'wardrobe',
      phrases: ['look inside the wardrobe', 'look in the wardrobe', 'reach into the wardrobe', 'reach inside', 'open the wardrobe door'],
      when: photoFound,
      suggest: false,
      responses: [{ id: 'wardrobe.wide', lines: [{ by: 'narrator', text: 'It opens all the way this time, without a sound, like a door that has made its point. No clothes. No hangers. A smell of pencil shavings.' }] }],
    },
    {
      id: 'tearPhoto',
      label: 'Tear up the photograph',
      intents: ['destroy', 'hide'],
      target: 'photo',
      when: photoTaken,
      suggest: false,
      responses: [{ id: 'photo.tear', lines: [{ by: 'narrator', text: 'You take it by two corners. In the picture, the figure’s shoulders go up a little. You put it back in your pocket.' }] }],
    },
    {
      id: 'takePage',
      label: 'Take down the page',
      intents: ['take', 'touch', 'destroy'],
      target: 'calendar',
      suggest: false,
      responses: [{ id: 'calendar.take', lines: [{ by: 'narrator', text: 'The pin goes in a long way. You leave it. It seems important that something in this room should stay where it was put.' }] }],
    },
    {
      id: 'touchMirror',
      label: 'Touch the mirror',
      intents: ['touch', 'take', 'wave', 'show'],
      target: 'mirror',
      phrases: ['wave', 'wave at my reflection'],
      suggest: false,
      responses: [{ id: 'mirror.touch', lines: [{ by: 'narrator', text: 'You put your palm to the glass. He is busy with something, and lets you wait.' }] }],
    },
    {
      id: 'callBack',
      label: 'Call the number back',
      intents: ['use', 'answer', 'ask'],
      target: 'phone',
      phrases: ['call back', 'call him back', 'call the number back', 'redial', 'ring back', 'call myself', 'reply'],
      when: callOver,
      suggest: false,
      responses: [{ id: 'phone.callBack', lines: [{ by: 'narrator', text: 'You dial your own number, one worn key at a time. It is engaged.' }] }],
    },
    {
      id: 'takePhone',
      label: 'Pick up the phone',
      intents: ['take', 'touch', 'use'],
      target: 'phone',
      when: { not: { flag: 'callRinging' } },
      suggest: false,
      responses: [{ id: 'phone.take', lines: [{ by: 'narrator', text: 'It is warm. You put it down again, face up, where you can see it.' }] }],
    },
    {
      id: 'wait',
      label: 'Stay still',
      intents: ['wait', 'listen'],
      phrases: ['stay still', 'keep still', 'hold still', 'without moving', 'do nothing'],
      when: { not: onCall },
      responses: [
        { id: 'wait.ringing', when: ringing, lines: [{ by: 'narrator', text: 'You stay where you are. The phone walks a little way across the sheet with each ring, towards you.' }] },
        { id: 'wait.first', when: { not: { flag: 'waitedAgain' } }, lines: [{ by: 'narrator', text: 'You stand still and listen. The house listens back.' }], effects: [{ set: 'waitedAgain' }] },
        { id: 'wait.again', lines: [{ by: 'narrator', text: 'You wait. In the mirror, someone gets tired of it first.' }] },
      ],
    },
    {
      id: 'turnAround',
      label: 'Turn around',
      intents: ['turn'],
      phrases: ['turn around', 'look behind', 'look behind me', 'look back', 'face the door'],
      suggest: false,
      responses: [{ id: 'door.turn', lines: [{ by: 'narrator', text: 'You turn around. Nobody has told you not to. The door is there.' }] }],
    },
    {
      id: 'openWindow',
      label: 'Open the window',
      intents: ['open', 'touch', 'use'],
      target: 'window',
      suggest: false,
      responses: [{ id: 'window.open', lines: [{ by: 'narrator', text: 'Still painted shut. There is a print on the inside of the glass, at the height of your hand. You don’t try your hand against it.' }] }],
    },
    {
      id: 'lieDown',
      label: 'Lie down',
      intents: ['use', 'hide'],
      target: 'bed',
      phrases: ['lie down', 'sit down', 'sleep', 'go to sleep', 'go back to sleep', 'get in bed'],
      suggest: false,
      responses: [{ id: 'bed.lie', lines: [{ by: 'narrator', text: 'You lie down. From here you can see the door, and only the door. Somebody chose where this bed would go. You get up.' }] }],
    },
    {
      id: 'callOut',
      label: 'Call out',
      intents: [],
      phrases: ['call out', 'shout', 'scream', 'hello', 'say hello', 'yell', 'is anyone there', 'call for help'],
      when: { not: onCall },
      suggest: false,
      responses: [{ id: 'callOut', lines: [{ by: 'galib', text: 'Hello?' }, { by: 'narrator', text: 'The word goes out under the door and doesn’t come back.' }] }],
    },
    {
      id: 'openDoor',
      label: 'Leave the room',
      intents: ['open', 'leave', 'use', 'touch'],
      target: 'door',
      phrases: ['leave', 'leave the room', 'open the door', 'go out', 'go outside', 'get out', 'escape', 'walk out', 'exit', 'go into the corridor', 'go through the door'],
      responses: [
        {
          id: 'door.leave',
          when: { all: [{ clue: 'C09' }, { clue: 'C11' }, { clue: 'C13' }, callOver] },
          lines: [
            { by: 'narrator', text: 'You open the door the rest of the way.' },
            { by: 'narrator', text: 'The corridor is longer than the house should allow. A long way down it, somebody has left a light on.' },
            { by: 'narrator', text: 'In your pocket, or in your mind’s eye, the man at the window has begun to turn round.' },
          ],
          effects: [{ endChapter: true }],
        },
        {
          id: 'door.ringing',
          when: { any: [ringing, onCall] },
          lines: [{ by: 'narrator', text: 'You get as far as the handle. You can’t walk out on a call from yourself.' }],
        },
        {
          id: 'door.recording',
          when: recordingWaiting,
          lines: [{ by: 'narrator', text: 'The handle turns. You don’t go. There is a recording on the bed with your name on it, and you would hear it in the corridor whether you played it or not.' }],
        },
        {
          id: 'door.photoFirst',
          when: { not: { any: [photoFound, { clue: 'C11' }] } },
          lines: [{ by: 'narrator', text: 'The handle won’t turn. Behind you the wardrobe door creaks, once, like someone clearing their throat.' }],
        },
        {
          id: 'door.mirrorFirst',
          when: { not: { clue: 'C11' } },
          lines: [{ by: 'narrator', text: 'The handle won’t turn. You have the feeling of being waved at. It is coming from the mirror.' }],
        },
        {
          id: 'door.dateFirst',
          when: { not: { clue: 'C09' } },
          lines: [{ by: 'narrator', text: 'The handle won’t turn. There is something written on the back of that photograph. You don’t know how you know that.' }],
        },
        {
          id: 'door.notYet',
          lines: [{ by: 'narrator', text: 'The handle turns a little and stops. On the bed, the phone has started to hum, as it does just before.' }],
        },
      ],
    },
  ],
  // Markers sit before the events that set them, so each step waits one more turn.
  events: [
    {
      id: 'ch2.doorOpens',
      when: callOver,
      response: {
        id: 'event.doorOpens',
        lines: [{ by: 'narrator', text: 'Behind you, the door opens by itself.' }],
        effects: [{ set: 'doorOpen' }],
      },
    },
    {
      id: 'ch2.callEnds',
      when: { all: [{ flag: 'callSettled' }, onCall] },
      response: {
        id: 'event.callEnds',
        lines: [{ by: 'narrator', text: 'The line closes. The light behind the screen goes out, and leaves the time on it: 03:17.' }],
        effects: [{ set: 'callOver' }],
      },
    },
    { id: 'ch2.callSettled', when: { flag: 'callAnswered' }, response: { id: 'event.callSettled', lines: [], effects: [{ set: 'callSettled' }] } },
    {
      id: 'ch2.ringStops',
      when: { all: [{ flag: 'rang3' }, ringing] },
      response: {
        id: 'event.ringStops',
        lines: [{ by: 'narrator', text: 'The phone stops ringing. After a while the screen says that you have left yourself a recording.' }],
        effects: [{ set: 'callMissed' }, { set: 'callOver' }],
      },
    },
    { id: 'ch2.rang3', when: { flag: 'rang2' }, response: { id: 'event.rang3', lines: [], effects: [{ set: 'rang3' }] } },
    { id: 'ch2.rang2', when: { flag: 'rang1' }, response: { id: 'event.rang2', lines: [], effects: [{ set: 'rang2' }] } },
    { id: 'ch2.rang1', when: { flag: 'callRinging' }, response: { id: 'event.rang1', lines: [], effects: [{ set: 'rang1' }] } },
    {
      id: 'ch2.call',
      when: { flag: 'dateSettled' },
      response: {
        id: 'event.call',
        lines: [
          { by: 'narrator', text: 'The phone rings. Not a buzz, this time. It rings like a phone in a hallway, in a house where people are asleep.' },
          { by: 'phone', from: 'Incoming call', text: 'GALIB' },
        ],
        effects: [{ set: 'callRinging' }],
      },
    },
    { id: 'ch2.dateSettled', when: { clue: 'C09' }, response: { id: 'event.dateSettled', lines: [], effects: [{ set: 'dateSettled' }] } },
    {
      id: 'ch2.reflectionRaises',
      when: { all: [{ turns: 2 }, { not: { clue: 'C11' } }] },
      response: {
        id: 'event.reflectionRaises',
        lines: [{ by: 'narrator', text: 'At the edge of your eye, in the mirror, somebody lifts something up to show you. You haven’t moved.' }],
        effects: [{ set: 'reflectionRaised' }],
      },
    },
    { id: 'ch2.X01', when: { all: [{ clue: 'C09' }, { clue: 'C15' }] }, response: { id: 'event.X01', lines: [], effects: [{ clue: 'X01' }, { add: ['contradictionIndex', 1], id: 'X01' }, { question: 'Q08' }] } },
    { id: 'ch2.X02', when: { all: [{ clue: 'C06' }, { clue: 'C11' }] }, response: { id: 'event.X02', lines: [], effects: [{ clue: 'X02' }, { add: ['contradictionIndex', 1], id: 'X02' }] } },
    { id: 'ch2.X03', when: { all: [{ clue: 'C12' }, { clue: 'C09' }] }, response: { id: 'event.X03', lines: [], effects: [{ clue: 'X03' }, { add: ['contradictionIndex', 1], id: 'X03' }] } },
  ],
};

export const chapter2Clues: ClueDef[] = [
  { id: 'C09', section: 'evidence', title: 'The date on the photograph', text: '“17 OCT 2012 — WEDNESDAY”, in pencil, on the back. The phone says the same day.', source: 'The back of the photograph', kind: 'observation', inWorldTime: '17 Oct 2012', related: ['C15'] },
  { id: 'C10', section: 'evidence', title: 'The missing cuff button', text: 'The figure wears your shirt. Its left cuff has one empty buttonhole.', source: 'The photograph', kind: 'observation', inWorldTime: '17 Oct 2012' },
  { id: 'C11', section: 'evidence', title: 'The photograph in the mirror', text: 'Your hands were empty. The reflection was holding the photograph.', source: 'The oval mirror', kind: 'observation', inWorldTime: TIME, related: ['C06'] },
  { id: 'C12', section: 'evidence', title: 'The closed wardrobe', text: 'The wardrobe is shut in the photograph. In the room it stands open.', source: 'The photograph', kind: 'observation', inWorldTime: '17 Oct 2012' },
  { id: 'C13', section: 'statements', title: 'The call from your number', text: 'A caller named GALIB said, in your voice: “You’re the one copying him.” A voice said it. Nothing shows that it is so.', source: 'A call from your own number', kind: 'claim', inWorldTime: TIME, related: ['C14'] },
  { id: 'C14', section: 'evidence', title: 'Seventeen seconds', text: 'The call lasted 00:17. There was no room in it for anything you didn’t hear.', source: 'The phone’s call record', kind: 'observation', inWorldTime: TIME, related: ['C13'] },
  { id: 'C15', section: 'evidence', title: 'The copied calendar', text: '“17 OCT — THURSDAY”, on a page ruled by hand and marked as a copy. It hangs on the pale patch on the wardrobe.', source: 'The page on the wardrobe', kind: 'observation', inWorldTime: 'Copied later', related: ['C09'] },
];

export const chapter2Contradictions: ClueDef[] = [
  { id: 'X01', section: 'contradictions', title: 'The day of the week', text: 'The photograph says the 17th was a Wednesday. The calendar says Thursday, and calls itself a copy. A copy can be wrong.', source: 'the photograph and the page on the wardrobe', kind: 'conflict', inWorldTime: '17 Oct 2012', related: ['C09', 'C15'] },
  { id: 'X02', section: 'contradictions', title: 'The mirror’s timing', text: 'The reflection moved after you did. Then it held the photograph before you had touched it. It can’t be both slow and ahead.', source: 'the mirror and the mirror', kind: 'conflict', inWorldTime: TIME, related: ['C06', 'C11'] },
  { id: 'X03', section: 'contradictions', title: 'The wardrobe in the picture', text: 'The photograph has today’s date and shows this room, with the wardrobe closed. The wardrobe has been open since you woke.', source: 'the photograph and the room', kind: 'conflict', inWorldTime: '17 Oct 2012', related: ['C09', 'C12'] },
];

export const chapter2Questions: QuestionDef[] = [
  { id: 'Q06', text: 'Who is the man at the window, and who took his photograph?' },
  { id: 'Q07', text: 'If the voice on the phone was yours, who is “him”?' },
  { id: 'Q08', text: 'Who copied the calendar, and why is it a day out?' },
];
