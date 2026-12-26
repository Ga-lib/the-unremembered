import type { ActionDef } from '../engine/types';

export const chapter4Actions: ActionDef[] = [
  {
    id: 'readLog',
    label: 'Read PLAYER.log',
    intents: ['read'],
    target: 'log',
    phrases: [
      'read player log',
      'open player log',
      'read the file',
      'inspect the log entries',
      'show me the session notes',
      'what does the log say',
      'check the player record',
    ],
    when: { all: [{ flag: 'logFound' }, { not: { flag: 'playerLogRead' } }] },
    responses: [
      {
        id: 'log.read',
        lines: [
          { by: 'narrator', text: 'You open the file. The pages are filled with entries from this room.' },
          { by: 'wall', text: 'SESSION NOTES:' },
          { by: 'wall', text: '{log}' },
          { by: 'narrator', text: 'The last entry is about you opening the file. It was written as you did it.' },
        ],
        effects: [
          { set: 'playerLogRead' },
          { clue: 'C28' },
          { add: ['playerAwareness', 2], id: 'playerLogRead.playerAwareness' },
          { add: ['fourthPresence', 1], id: 'playerLogRead.fourthPresence' },
        ],
      },
    ],
  },
  {
    id: 'refuseLog',
    label: 'Leave the log closed',
    intents: ['refuse'],
    target: 'log',
    phrases: [
      'leave player log closed',
      'do not read the log',
      'keep the file shut',
      'refuse the file',
      'leave the record alone',
      'avoid opening player log',
      'decline to inspect the file',
    ],
    when: {
      all: [
        { flag: 'logFound' },
        { not: { flag: 'playerLogRead' } },
        { not: { flag: 'playerLogRefused' } },
      ],
    },
    responses: [
      {
        id: 'log.refused',
        lines: [
          { by: 'narrator', text: 'You leave the cover shut. The drawer remains open, and the label is still readable.' },
        ],
        effects: [
          { set: 'playerLogRefused' },
          { add: ['identityDrift', 1], id: 'playerLogRefused.identityDrift' },
        ],
      },
    ],
  },
  {
    id: 'askRecorded',
    label: 'Ask what it has recorded',
    intents: ['ask'],
    target: 'fourth',
    phrases: [
      'what have you recorded',
      'what is in your record',
      'tell me what you logged',
      'what did you write down',
      'what have you kept',
      'ask what the fourth recorded',
      'what does your record contain',
    ],
    when: { all: [{ clue: 'C27' }, { not: { clue: 'C28' } }] },
    suggest: false,
    responses: [
      {
        id: 'fourth.recorded',
        lines: [
          { by: 'galib', text: 'What have you recorded?' },
          { by: 'fourth', text: 'I record what happens here.' },
        ],
        effects: [{ set: 'logFound' }, { clue: 'C28' }],
      },
    ],
  },
  {
    id: 'askChair',
    label: 'Ask N who sits there',
    intents: ['ask'],
    target: 'n',
    phrases: [
      'who sits in that chair',
      'who is sitting there',
      'who belongs in that seat',
      'who occupies the fourth chair',
      'ask n about the empty chair',
      'is someone meant to sit there',
      'who is the empty place for',
    ],
    when: { all: [{ clue: 'C27' }, { not: { flag: 'chairAsked' } }] },
    responses: [
      {
        id: 'n.nobody',
        lines: [
          { by: 'galib', text: 'Who sits there?' },
          { by: 'n', text: 'Nobody. That’s why it has room.' },
        ],
        effects: [{ set: 'chairAsked' }],
      },
    ],
  },
  {
    id: 'trustWarning',
    label: 'Trust N’s warning',
    intents: ['answer'],
    target: 'n',
    phrases: [
      'trust n about the chair',
      'believe his warning',
      'i trust your warning',
      'do what n says',
      'take n seriously',
      'accept n warning',
      'listen to n this time',
    ],
    when: { all: [{ flag: 'nWarned' }, { not: { flag: 'trustedFourthWarning' } }] },
    responses: [
      {
        id: 'n.trusted',
        lines: [
          { by: 'galib', text: 'I trust your warning.' },
          { by: 'n', text: 'Don’t let it replace the room.' },
        ],
        effects: [
          { set: 'trustedFourthWarning' },
          { add: ['nTrust', 1], id: 'trustedFourthWarning.nTrust' },
        ],
      },
    ],
  },
  {
    id: 'askWhat',
    label: 'Ask the voice what it is',
    intents: ['ask'],
    target: 'fourth',
    phrases: [
      'what are you',
      'what is your purpose',
      'what does the fourth mean',
      'tell me what you are',
      'what is the voice',
      'identify yourself',
      'what is your place here',
    ],
    when: { all: [{ flag: 'fourthSpoke' }, { not: { flag: 'whatAsked' } }] },
    responses: [
      {
        id: 'fourth.what',
        lines: [
          { by: 'galib', text: 'What are you?' },
          { by: 'fourth', text: 'I am the entry that records what remains.' },
        ],
        effects: [{ set: 'whatAsked' }],
      },
    ],
  },
  {
    id: 'askWatching',
    label: 'Ask if it is watching you',
    intents: ['ask'],
    target: 'fourth',
    phrases: [
      'are you watching me',
      'can you see me',
      'have you been watching',
      'are you observing this',
      'do you watch everything',
      'is someone watching',
      'are you keeping an eye on me',
    ],
    when: { all: [{ flag: 'fourthSpoke' }, { not: { flag: 'watchAsked' } }] },
    responses: [
      {
        id: 'fourth.watching',
        lines: [
          { by: 'galib', text: 'Are you watching me?' },
          { by: 'fourth', text: 'I record what happens here.' },
        ],
        effects: [{ set: 'watchAsked' }],
      },
    ],
  },
  {
    id: 'askWrong',
    label: 'Ask if the log can be wrong',
    intents: ['ask'],
    target: 'fourth',
    phrases: [
      'can the log be wrong',
      'is the record accurate',
      'could you have made a mistake',
      'does the file ever lie',
      'can your entries be false',
      'is anything missing from the log',
      'how reliable is the record',
    ],
    when: {
      all: [
        { flag: 'fourthSpoke' },
        { flag: 'playerLogRead' },
        { not: { flag: 'wrongAsked' } },
      ],
    },
    responses: [
      {
        id: 'fourth.wrong',
        lines: [
          { by: 'galib', text: 'Can the log be wrong?' },
          { by: 'fourth', text: 'It can be incomplete. It cannot explain what it does not contain.' },
        ],
        effects: [{ set: 'wrongAsked' }],
      },
    ],
  },
  {
    id: 'challengeFourth',
    label: 'Challenge the voice',
    intents: ['refuse'],
    target: 'fourth',
    phrases: [
      'can you change it',
      'challenge the fourth',
      'prove you cannot change the record',
      'you cannot make that true',
      'stop preserving claims',
      'i challenge your authority',
      'question the voice',
    ],
    when: { all: [{ flag: 'fourthSpoke' }, { not: { flag: 'challengedFourth' } }] },
    responses: [
      {
        id: 'fourth.challenged',
        lines: [
          { by: 'galib', text: 'Can you change it?' },
          { by: 'fourth', text: 'I can preserve a claim. I cannot make it true.' },
        ],
        effects: [
          { set: 'challengedFourth' },
          { clue: 'C30' },
          { add: ['fourthPresence', 1], id: 'challengedFourth.fourthPresence' },
        ],
      },
    ],
  },
  {
    id: 'sitChair',
    label: 'Sit in the fourth chair',
    intents: ['use'],
    target: 'chair',
    phrases: [
      'sit in the fourth chair',
      'take the empty seat',
      'sit at the table',
      'lower myself into the chair',
      'occupy the fourth place',
      'try the empty chair',
      'take a seat beside n',
    ],
    when: {
      all: [
        { clue: 'C27' },
        { not: { flag: 'occupiedFourthChair' } },
        { not: { flag: 'leftFourthChairEmpty' } },
      ],
    },
    responses: [
      {
        id: 'chair.sat',
        lines: [
          { by: 'narrator', text: 'You sit. The indentation disappears beneath your weight.' },
          { by: 'narrator', text: 'When you stand, the dent is there again.' },
        ],
        effects: [
          { set: 'occupiedFourthChair' },
          { add: ['observationPressure', 2], id: 'occupiedFourthChair.observationPressure' },
        ],
      },
    ],
  },
  {
    id: 'leaveChair',
    label: 'Leave the chair empty',
    intents: ['leave'],
    target: 'chair',
    phrases: [
      'leave the fourth chair empty',
      'do not sit in the chair',
      'keep the seat unoccupied',
      'let the empty chair remain',
      'leave that place alone',
      'refuse the fourth seat',
      'stand away from the chair',
    ],
    when: {
      all: [
        { clue: 'C27' },
        { not: { flag: 'occupiedFourthChair' } },
        { not: { flag: 'leftFourthChairEmpty' } },
      ],
    },
    responses: [
      {
        id: 'chair.left',
        lines: [
          { by: 'narrator', text: 'You leave the chair untouched. Its indentation remains visible in the empty seat.' },
          { by: 'narrator', text: 'Nothing takes the place you have left open.' },
        ],
        effects: [
          { set: 'leftFourthChairEmpty' },
          { add: ['timelineIntegrity', 1], id: 'leftFourthChairEmpty.timelineIntegrity' },
        ],
      },
    ],
  },
  {
    id: 'stepThrough',
    label: 'Step through the mirror',
    intents: ['leave', 'use'],
    target: 'mirror',
    phrases: [
      'step through the mirror',
      'enter the reflected room',
      'cross into the reflection',
      'walk through the glass',
      'go beyond the mirror',
      'pass through the looking glass',
      'follow the reflected doorway',
    ],
    when: { clue: 'C31' },
    responses: [
      {
        id: 'leave.needRecord',
        when: { not: { clue: 'C26' } },
        lines: [
          { by: 'narrator', text: 'The fourth line on the paper is still blank. Its clean surface seems to be waiting for a mark.' },
        ],
      },
      {
        id: 'leave.needChair',
        when: { not: { clue: 'C27' } },
        lines: [
          { by: 'narrator', text: 'One place at the table holds a shape that does not belong to any of the shadows.' },
        ],
      },
      {
        id: 'leave.needLog',
        when: {
          all: [
            { not: { flag: 'playerLogRead' } },
            { not: { flag: 'playerLogRefused' } },
          ],
        },
        lines: [
          { by: 'narrator', text: 'The drawer remains closed around a file whose label is easier to read than its contents.' },
        ],
      },
      {
        id: 'leave.needVoice',
        when: { not: { flag: 'fourthSpoke' } },
        lines: [
          { by: 'narrator', text: 'The empty chair has not answered. N keeps his attention on the space above it.' },
        ],
      },
      {
        id: 'leave.through',
        lines: [
          { by: 'narrator', text: 'The mirror does not reflect you anymore.' },
          { by: 'narrator', text: 'It reflects a desk.' },
          { by: 'narrator', text: 'You step through.' },
        ],
        effects: [{ set: 'authorRoomSeen' }, { endChapter: true }],
      },
    ],
  },
];
