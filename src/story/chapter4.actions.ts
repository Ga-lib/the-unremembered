import type { ActionDef } from '../engine/types';
import { drawerOpens } from './chapter4.objects';

export const chapter4Actions: ActionDef[] = [
  {
    id: 'openDrawer',
    label: 'Open the drawer',
    intents: ['open', 'use', 'touch'],
    target: 'drawer',
    phrases: ['open the drawer', 'pull the drawer', 'pull the handle', 'slide the drawer open', 'look in the drawer', 'look inside the drawer', 'search the drawer'],
    when: { all: [{ not: { flag: 'logFound' } }, { any: [{ looks: ['drawer', 1] }, { looks: ['table', 1] }, { flag: 'drawerAjar' }] }] },
    responses: [{ id: 'drawer.opened', lines: drawerOpens, effects: [{ set: 'logFound' }] }],
  },
  {
    id: 'readLog',
    label: 'Read PLAYER.log',
    intents: ['read'],
    target: 'log',
    phrases: [
      'read player log',
      'open player log',
      'open the log',
      'open the file',
      'read the log',
      'read it',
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
          { by: 'narrator', text: 'The first page is filled in. The rest are blank, and there are a great many of them.' },
          { by: 'wall', text: 'SESSION NOTES:' },
          { by: 'wall', text: '{log}' },
          { by: 'narrator', text: 'You read the last line twice. You are still holding the cover.' },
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
          { by: 'narrator', text: 'You leave it closed. You have the feeling that this has been written down.' },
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
          { by: 'narrator', text: 'Nobody answers. The drawer in the table slides open. There is a file inside, and one sheet has slipped far enough out of it to read:' },
          { by: 'wall', text: 'SESSION NOTES: You began in the bedroom.' },
          { by: 'narrator', text: 'The label on the file says PLAYER.log.' },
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
      'who is the fourth',
      'who is sitting there',
      'who belongs in that seat',
      'who occupies the fourth chair',
      'ask n about the empty chair',
      'is someone meant to sit there',
      'who is the empty place for',
    ],
    when: { not: { flag: 'chairAsked' } },
    suggest: { not: { flag: 'fourthSpoke' } },
    responses: [
      {
        id: 'n.showsList',
        when: { all: [{ not: { clue: 'C26' } }, { not: { clue: 'C27' } }] },
        lines: [
          { by: 'galib', text: 'Who is the fourth?' },
          { by: 'narrator', text: 'N turns the paper on the table round, with one finger, so that you can read it.' },
          { by: 'wall', text: '1. GALIB' },
          { by: 'wall', text: '2. N' },
          { by: 'wall', text: '3. THE CHILD' },
          { by: 'wall', text: '4.' },
        ],
        effects: [{ clue: 'C26' }],
      },
      {
        id: 'n.nobody',
        lines: [
          { by: 'galib', text: 'Who sits there?' },
          { by: 'n', text: 'Nobody. That’s why it has room.' },
          { by: 'narrator', text: 'He says it as if it were a measurement.' },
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
          { by: 'galib', text: 'All right. No name.' },
          { by: 'narrator', text: 'N nods. For a moment he seems to be looking for the next thing he meant to say.' },
          { by: 'n', text: 'I had a reason. I had it when we came in.' },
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
      'who are you',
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
    suggest: { flag: 'whatAsked' },
    responses: [
      {
        id: 'fourth.watching',
        lines: [
          { by: 'galib', text: 'Are you watching me?' },
          { by: 'fourth', text: 'I record what happens here.' },
          { by: 'narrator', text: 'It isn’t a no. It may only be the length of the answer it has.' },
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
    suggest: { flag: 'watchAsked' },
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
      'challenge the voice',
      'who gave you the right',
    ],
    when: { all: [{ flag: 'fourthSpoke' }, { not: { flag: 'challengedFourth' } }] },
    suggest: { flag: 'whatAsked' },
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
      'sit',
      'sit down',
      'sit in the chair',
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
          { by: 'narrator', text: 'You sit. It fits. Across the table the three shadows are all, very slightly, facing you.' },
          { by: 'narrator', text: 'While you are in it there is no indentation. When you stand, it is there again, and it isn’t yours.' },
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
      'leave the chair empty',
      'dont sit',
      'dont sit down',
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
          { by: 'narrator', text: 'You leave the chair as it is. It isn’t your place, or you don’t know that it is.' },
          { by: 'narrator', text: 'The room seems easier to hear.' },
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
      'step through',
      'go through the mirror',
      'follow the mirror',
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
          { by: 'narrator', text: 'The glass gives under your hand, and then doesn’t. Behind you, the paper on the table stirs. You haven’t read it.' },
        ],
      },
      {
        id: 'leave.needChair',
        when: { not: { clue: 'C27' } },
        lines: [
          { by: 'narrator', text: 'You have one foot lifted when you hear wood creak. It came from the chair with nobody in it.' },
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
          { by: 'narrator', text: 'The glass is only glass. In the table behind you there is a drawer, and something in it that you haven’t decided about.' },
        ],
      },
      {
        id: 'leave.needVoice',
        when: { not: { flag: 'fourthSpoke' } },
        lines: [
          { by: 'narrator', text: 'N puts a hand out to stop you. He is listening to the empty chair.' },
        ],
      },
      {
        id: 'leave.through',
        lines: [
          { by: 'narrator', text: 'The mirror does not reflect you any more.' },
          { by: 'narrator', text: 'It reflects a desk.' },
          { by: 'narrator', text: 'You step through.' },
        ],
        effects: [{ set: 'authorRoomSeen' }, { endChapter: true }],
      },
    ],
  },
];
