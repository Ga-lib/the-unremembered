import { useEffect, useRef } from 'react';
import { holds } from '../engine/engine';
import type { GameState, SceneDef } from '../engine/types';
import { story } from '../story';
import { lastResult, type View } from '../story/lines';
import { playerLog } from '../story/playerLog';

const ART = `${import.meta.env.BASE_URL}art/`;
const DRAWINGS: Record<View, { file: string; label: string; chapters: number[] }> = {
  room: { file: 'bedroom', label: 'a dark bedroom with a lit phone on the bed', chapters: [1, 2] },
  door: { file: 'door', label: 'a closed door, and a dark corner', chapters: [1, 2] },
  noDoor: { file: 'no-door', label: 'a bare wall where the door was', chapters: [1] },
  doorOpen: { file: 'door-open', label: 'the door standing open on a dark corridor', chapters: [2] },
  photo: { file: 'photo', label: 'a photograph of the bedroom, with the wardrobe shut and a man at the window, seen from behind', chapters: [2, 5] },
  photoBack: { file: 'sheet', label: 'the back of the photograph, with a date in pencil', chapters: [2, 5] },
  calendar: { file: 'sheet', label: 'a calendar page ruled by hand, with the 17th ringed', chapters: [2, 5] },
  mirrorHeld: { file: 'mirror-held', label: 'the mirror, and in it a man in shadow holding up a photograph', chapters: [2] },
  mirrorBack: { file: 'mirror-held', label: 'the mirror, and in it a man in shadow showing the back of a photograph', chapters: [2] },
  mirrorHand: { file: 'mirror-hand', label: 'the mirror, and in it a man in shadow with one hand raised and empty', chapters: [2] },
  corridor: { file: 'corridor', label: 'a narrow corridor with three doors, and a child under a weak light whose shadow reaches towards you', chapters: [3] },
  corridorOpen: { file: 'corridor-three', label: 'the corridor with three doors. The far one is open, and the child is gone', chapters: [3] },
  corridorTwo: { file: 'corridor-two', label: 'the corridor, with a door on the left, an open door at the end, and a bare wall on the right', chapters: [3] },
  nearDoor: { file: 'corridor-door', label: 'the nearest door, with a pencil outline where its handle should be', chapters: [3] },
  underDoor: { file: 'corridor-hand', label: 'the nearest door, with a child’s fingers coming out beneath it', chapters: [3] },
  envelope: { file: 'envelope', label: 'an envelope with one sentence across the front', chapters: [3] },
  envelopeBack: { file: 'envelope-back', label: 'the back of the envelope, with a sentence in a child’s writing', chapters: [3] },
  figure: { file: 'n', label: 'a tall man in a dark coat, his face in shadow', chapters: [3] },
  sleeperFar: { file: 'room-door', label: 'your bedroom, seen from its doorway, with a man asleep on the bed, facing away', chapters: [3] },
  sleeperNear: { file: 'room-shut', label: 'your bedroom, with a man asleep on the bed and the wardrobe shut', chapters: [3] },
  sleeperAjar: { file: 'room-inside', label: 'your bedroom, with a man asleep on the bed and the wardrobe ajar', chapters: [3] },
  fist: { file: 'fist', label: 'a closed hand, and a cuff with an empty buttonhole', chapters: [3] },
  openHand: { file: 'open-hand', label: 'an open hand with nothing in it', chapters: [3] },
  records: { file: 'record-room', label: 'a room with a table and four chairs. Shadows sit in three of them, N stands to the left, and the fourth chair is empty', chapters: [4] },
  recordsAfter: { file: 'record-room-after', label: 'the room with the table and the empty chair. N has moved back towards the wall', chapters: [4] },
  record: { file: 'sheet', label: 'a sheet of paper with four numbered lines, the last one blank', chapters: [4] },
  fourthChair: { file: 'chair', label: 'an empty wooden chair, with a hollow in the dust on its seat', chapters: [4] },
  drawer: { file: 'drawer', label: 'a closed drawer with a dark metal handle', chapters: [4] },
  drawerOpen: { file: 'drawer-open', label: 'the drawer pulled open, with a labelled file inside', chapters: [4] },
  log: { file: 'sheet', label: 'the first page of the file, a list of things you have done', chapters: [4] },
  figureRoom: { file: 'n-room', label: 'N in his dark coat, with the table and the empty chair behind him', chapters: [4] },
  workroom: { file: 'workroom', label: 'the mirror, and in it a dark desk with papers and an open notebook', chapters: [4] },
  workroomLit: { file: 'workroom-lit', label: 'the mirror, and in it a desk with its lamp switched on', chapters: [4] },
  desk: { file: 'desk', label: 'a dark room with one lit desk. Somebody sits at it with his back to you, among papers', chapters: [5] },
  deskN: { file: 'desk-n', label: 'the lit desk with somebody seated at it, and N standing to the left', chapters: [5] },
  deskFinal: { file: 'desk-final', label: 'the desk with its chair empty. The Author and N are standing, and a child is in a doorway on the right', chapters: [5] },
  notebook: { file: 'notebook', label: 'an open notebook, written in a hand like yours', chapters: [5] },
  notebookRight: { file: 'notebook', label: 'the right-hand page of the notebook, written in a hand like yours', chapters: [5] },
  topDrawer: { file: 'drawer-open', label: 'the top drawer pulled open, with folded paper inside', chapters: [5] },
  drawing: { file: 'childs-drawing', label: 'a child’s pencil drawing of a closed door', chapters: [5] },
  drawingBack: { file: 'sheet', label: 'the back of the drawing, with one sentence in a child’s writing', chapters: [5] },
  sourceList: { file: 'sheet', label: 'a list of five sources', chapters: [5] },
  folder: { file: 'drawer-open', label: 'the lower drawer pulled open, with an empty folder inside', chapters: [5] },
  phoneHeld: { file: 'phone', label: 'an old keypad phone showing 03:17', chapters: [5] },
  file: { file: 'sheet', label: 'the fourth file', chapters: [5] },
  page: { file: 'sheet', label: 'a page ruled into two columns', chapters: [5] },
  author: { file: 'author', label: 'the back of an older man’s head and shoulders, with the lamp beyond him', chapters: [5] },
  figureDesk: { file: 'n-desk', label: 'N in his dark coat, with the desk behind him', chapters: [5] },
  childDoor: { file: 'child-door', label: 'a small girl in a doorway, with her hands empty', chapters: [5] },
  endReconciled: { file: 'end-record', label: 'the drawing, the photograph, the calendar and the page laid out round the fourth file, with a pencil across it', chapters: [5] },
  endOpen: { file: 'end-open', label: 'the fourth chair with your coat on its back', chapters: [5] },
  endDoor: { file: 'end-door', label: 'N at the closed bedroom door with his palm on it, already fading', chapters: [5] },
  endSealed: { file: 'drawer', label: 'a closed drawer', chapters: [5] },
  endRefusal: { file: 'end-torn', label: 'a page torn into four on the floor. One piece shows a cuff with an empty buttonhole', chapters: [5] },
  endUnfinished: { file: 'phone-dark', label: 'a phone lit up in the dark, showing 03:17', chapters: [5] },
};
type Box = [left: number, top: number, width: number, height: number];
const ROOM: Record<string, Box> = {
  wardrobe: [95, 45, 360, 760], bed: [430, 490, 700, 370], wall: [560, 180, 480, 280],
  mirror: [1088, 160, 155, 355], window: [1250, 10, 286, 600], phone: [775, 640, 150, 145],
};
const CORRIDOR: Record<string, Box> = { corridorDoor: [225, 75, 225, 880], envelope: [505, 850, 190, 100], floor: [860, 690, 240, 230] };
const NEAR_DOOR: Record<string, Box> = { corridorDoor: [604, 180, 340, 480], doorframe: [946, 470, 110, 110], hand: [680, 765, 170, 110] };
const SLEEPER: Record<string, Box> = { sleeper: [680, 515, 330, 235], sleeperHand: [525, 755, 145, 115] };
const RECORDS: Record<string, Box> = {
  table: [500, 575, 540, 125], record: [704, 602, 126, 72], chair: [1052, 462, 200, 340], drawer: [664, 706, 194, 70], log: [664, 706, 194, 70], mirror: [1008, 172, 144, 252],
};
const DESK: Record<string, Box> = {
  calendar: [318, 230, 170, 204], photograph: [366, 586, 122, 72], page: [998, 596, 116, 76], topDrawer: [972, 750, 270, 90], lowerDrawer: [974, 850, 266, 98],
};
const SEATED: Record<string, Box> = { ...DESK, notebook: [772, 594, 202, 76], author: [506, 326, 290, 236], file: [1128, 612, 120, 78] };
/** Where each thing sits in the 1536 × 1024 drawing. */
const SPOTS: Record<number, Partial<Record<View, Record<string, Box>>>> = {
  1: { room: ROOM, door: { door: [578, 160, 386, 645] } },
  2: {
    room: { ...ROOM, wardrobe: [296, 45, 160, 760], calendar: [118, 300, 150, 190] },
    door: { door: [578, 160, 386, 645] }, doorOpen: { door: [578, 160, 386, 645] },
  },
  3: {
    corridor: CORRIDOR, corridorOpen: { ...CORRIDOR, farDoor: [682, 294, 214, 360] }, corridorTwo: { ...CORRIDOR, farDoor: [682, 294, 214, 360] },
    nearDoor: NEAR_DOOR, underDoor: NEAR_DOOR,
    sleeperFar: SLEEPER, sleeperNear: { ...SLEEPER, roomWardrobe: [95, 45, 360, 760] }, sleeperAjar: { ...SLEEPER, roomWardrobe: [95, 45, 360, 760] },
  },
  4: { records: { ...RECORDS, n: [216, 276, 200, 580] }, recordsAfter: { ...RECORDS, n: [222, 268, 166, 480] }, drawerOpen: { log: [486, 340, 564, 214] } },
  5: { desk: SEATED, deskN: { ...SEATED, n: [70, 268, 210, 620] }, deskFinal: { ...DESK, drawing: [484, 590, 88, 68], n: [70, 268, 210, 620], chair: [524, 572, 212, 262], author: [770, 262, 180, 330], file: [1128, 612, 120, 78], child: [1318, 356, 166, 360] } },
};
/** Close-ups have no spots, so a narrow screen turns to the part that matters. */
const FOCUS: Partial<Record<View, number>> = { photo: 800, photoBack: 740, calendar: 740, mirrorHeld: 768, mirrorBack: 768, mirrorHand: 768, figure: 790, sleeperAjar: 420, fist: 640, openHand: 700, figureRoom: 790, record: 740, log: 610, recordsAfter: 742, desk: 768, deskN: 690, deskFinal: 1050, notebook: 500, notebookRight: 1040, drawing: 750, drawingBack: 740, sourceList: 650, file: 740, page: 740, author: 760, figureDesk: 790, childDoor: 770, phoneHeld: 768, endReconciled: 800, endOpen: 768, endDoor: 790, endSealed: 768, endRefusal: 600, endUnfinished: 768 };
/** October 2012 as it was copied: every date one square too late. */
const COPIED_MONTH = Array.from({ length: 31 }, (_, i) => ({ day: i + 1, column: (i + 1) % 7, row: Math.floor((i + 1) / 7) }));
const DROPS = Array.from({ length: 26 }, (_, i) => ({ x: 1318 + ((i * 83) % 216), delay: -((i * 37) % 100) / 60, length: 34 + ((i * 29) % 48) }));

const sizeOf = (element: Element) => `${element.clientWidth}x${element.clientHeight}`;

interface Props { scene: SceneDef | null; state: GameState | null; view: View; still: boolean; onLook: (id: string) => void }

export function Scene({ scene, state, view, still, onLook }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const flags = state?.flags ?? [];
  const clue = (id: string) => !!state?.discoveredClues.some((c) => c.id === id);
  const chapter = state?.chapter ?? 1;
  const last = (state && lastResult(state).split('.')[0]) || 'phone';
  const spots = SPOTS[chapter][view] ?? {};
  const [x, , width] = spots[last] ?? spots.phone ?? spots.door ?? [0, 0, 0, 0];
  const focus = FOCUS[view] ?? (width ? x + width / 2 : 768);

  /** Set once the player moves the drawing by hand. `middle` is the part they left in the centre, from 0 to 1. */
  const byHand = useRef<{ middle: number | null } | null>(null);
  /** The size last reported, and where the drawing was put for it. */
  const settled = useRef({ size: '', left: -1 });

  // On a narrow screen the drawing is wider than the view, so turn toward whatever was looked at.
  useEffect(() => {
    const element = scroller.current;
    if (!element?.scrollTo) return;
    byHand.current = null;
    element.scrollTo({ left: (focus / 1536) * element.scrollWidth - element.clientWidth / 2, behavior: still || !state?.turnsInScene ? 'instant' : 'smooth' });
  }, [focus, view, still, state?.turnsInScene]);

  // The view also changes size when a phone turns or its keyboard opens. Keep the same part in the middle.
  useEffect(() => {
    const element = scroller.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const { size } = settled.current;
      const now = sizeOf(element);
      // The first report only says how big the view already is.
      if (size && size !== now) element.scrollTo({ left: (byHand.current?.middle ?? focus / 1536) * element.scrollWidth - element.clientWidth / 2, behavior: 'instant' });
      settled.current = { size: now, left: size && size !== now ? element.scrollLeft : -1 };
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [focus]);
  const moving = () => { byHand.current ??= { middle: null }; };
  const moved = () => {
    const element = scroller.current;
    // A smaller view can push the drawing aside. That is not the player's choice, so it is not remembered.
    if (!element || !byHand.current || (settled.current.size && settled.current.size !== sizeOf(element)) || element.scrollLeft === settled.current.left) return;
    settled.current.left = -1;
    byHand.current.middle = (element.scrollLeft + element.clientWidth / 2) / element.scrollWidth;
  };

  const live = !!state && !state.chapterEnded;
  const callOver = flags.includes('callOver');
  const unread = live && (chapter === 1
    ? !clue('C03') || (flags.includes('secondMessage') && !clue('C04'))
    : flags.includes('callRinging') && !callOver);
  const reflection = chapter === 1 ? flags.includes('mirrorWaiting') : clue('C11');
  const files = [...new Set(Object.values(DRAWINGS).filter((d) => d.chapters.includes(chapter)).map((d) => d.file))];
  const memory = state?.memorySeed ?? '';
  return (
    <div className="view" ref={scroller} role="group" aria-label={`The drawing: ${DRAWINGS[view].label}`} onTouchMove={moving} onWheel={moving} onScroll={moved}>
      <div className="plate">
        {files.map((file) => (
          <img key={file} className={[DRAWINGS[view].file === file && 'shown', file === 'no-door' && 'erased'].filter(Boolean).join(' ')} src={`${ART}${file}.webp`} alt="" width={1536} height={1024} />
        ))}
        {chapter < 3 && <svg className={`marks ${view === 'room' ? 'shown' : ''}`} viewBox="0 0 1536 1024" aria-hidden="true">
          <defs>
            <filter id="pencil" x="-5%" y="-20%" width="110%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="1" result="n">
                {!still && <animate attributeName="seed" values="1;2;3" dur="0.9s" calcMode="discrete" repeatCount="indefinite" />}
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="4" />
            </filter>
            <radialGradient id="glow"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".35" stopColor="#fff" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
            <clipPath id="pane"><path d="M1318 122 1408 84 1408 236 1318 262ZM1424 78 1536 34 1536 196 1424 230ZM1318 278 1408 252 1408 566 1318 552ZM1424 248 1536 214 1536 574 1424 568Z" /></clipPath>
            <clipPath id="glass"><ellipse cx="1166" cy="338" rx="61" ry="138" transform="rotate(-2 1166 338)" /></clipPath>
          </defs>
          {chapter === 2 && callOver
            ? <path className="unlit" d="M795 673 868 660 887 703 813 722Z" />
            : <circle className={unread ? 'glow unread' : 'glow'} cx="850" cy="705" r="210" fill="url(#glow)" />}
          {chapter === 2 && (
            <g filter="url(#pencil)">
              {!flags.includes('photoTaken') && <path className="pale" d="M314 560 354 566 354 652 314 648Z" />}
              <path className="pale page" d="M140 332 246 336 245 456 139 452Z" />
              <path className="ruling" d="M150 362H236M150 382H236M150 402H236M150 422H236M166 348V436M182 348V436M198 348V436M214 348V436" />
              <ellipse className="ruling" cx="206" cy="392" rx="13" ry="12" />
            </g>
          )}
          <g clipPath="url(#pane)" className={flags.includes('rainStopped') ? 'rain stopped' : 'rain'}>
            {DROPS.map((d, i) => <line key={i} x1={d.x} x2={d.x - 5} y1={0} y2={d.length} style={{ animationDelay: `${d.delay}s` }} />)}
          </g>
          {(reflection || clue('C06')) && <image href={`${ART}reflection.webp`} x="1088" y="212" width="156" height="170" preserveAspectRatio="xMidYMax slice" clipPath="url(#glass)" className={reflection ? 'other facing' : 'other'} />}
          <g className="writing" filter="url(#pencil)">
            {clue('C08') && <><text x="592" y="246" transform="rotate(-3 592 246)">DO NOT WRITE THE</text><text x="604" y="302" transform="rotate(-2 604 302)">SILENCE AS AN ANSWER.</text></>}
            {clue('C05') && <text className="fresh" x="586" y="372" transform="rotate(-1 586 372)">What do you remember before falling asleep?</text>}
            {memory && <text className="fresh" x="600" y="424">{memory.length > 40 ? `${memory.slice(0, 38).trimEnd()}…` : memory}</text>}
            {flags.includes('memoryRefused') && <path className="rule" d="M600 428C700 422 820 431 985 424" />}
          </g>
        </svg>}
        {chapter === 3 && <CorridorMarks view={view} flags={flags} clue={clue} />}
        {chapter === 4 && <RecordMarks view={view} flags={flags} log={state ? playerLog(story, state) : []} noted={flags.includes('logFound')} />}
        {chapter === 5 && <DeskMarks view={view} flags={flags} clue={clue} />}
        {(chapter === 2 || chapter === 5) && (
          <svg className="marks closeup" viewBox="0 0 1536 1024" aria-hidden="true">
            <defs>
              <filter id="lead" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="4" /></filter>
            </defs>
            <g className={view === 'photoBack' ? 'shown' : ''} filter="url(#lead)" transform="rotate(-3 760 480)">
              <text x="760" y="470" fontSize="96" textAnchor="middle">17 OCT 2012</text>
              <text x="760" y="580" fontSize="84" textAnchor="middle">WEDNESDAY</text>
            </g>
            <g className={view === 'calendar' ? 'shown' : ''} filter="url(#lead)" transform="translate(300 170) rotate(1.6)">
              {[...'MTWTFSS'].map((letter, i) => <text key={i} x={60 + i * 130} y="48" fontSize="42" textAnchor="middle">{letter}</text>)}
              {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${66 + i * 84}H908`} />)}
              {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${125 + i * 130} 10V486`} />)}
              {COPIED_MONTH.map(({ day, column, row }) => <text key={day} x={60 + column * 130} y={122 + row * 84} fontSize="42" textAnchor="middle">{day}</text>)}
              <ellipse className="ringed" cx="450" cy="276" rx="48" ry="36" />
              <text x="60" y="572" fontSize="66">17 OCT — THURSDAY</text>
              {flags.includes('calendarAdmitted') && <><path className="ringed" d="M330 552 642 546" /><text className="fresh" x="60" y="628" fontSize="38">17 OCT 2012 — WEDNESDAY. COPIED INCORRECTLY.</text></>}
              {!flags.includes('calendarAdmitted') && <text x="810" y="610" fontSize="30">copy</text>}
            </g>
            <g className={view === 'mirrorBack' ? 'shown' : ''}>
              <path className="pale page" d="M572 715 938 689 949 838 930 817 896 803 886 826 910 850 922 890 937 931 596 957Z" />
              <g filter="url(#lead)" transform="rotate(-4 740 820)">
                <text x="735" y="812" fontSize="46" textAnchor="middle">17 OCT 2012</text>
                <text x="735" y="868" fontSize="42" textAnchor="middle">WEDNESDAY</text>
              </g>
            </g>
          </svg>
        )}
        {scene && state && !state.asking && !state.chapterEnded && Object.entries(spots).map(([id, [left, y, w, h]]) => {
          const object = scene.objects.find((o) => o.id === id);
          return object && holds(object.when, state) && (
            <button key={id} type="button" className={`spot spot-${id} ${state.looks[`${scene.id}/${id}`] ? 'seen' : ''}`} aria-label={`Look at: ${object.name}`} onClick={() => onLook(id)}
              style={{ left: `${left / 15.36}%`, top: `${y / 10.24}%`, width: `${w / 15.36}%`, height: `${h / 10.24}%` }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 22C34-2 82 0 94 34 104 70 74 99 42 97 8 95-4 58 10 26 18 10 40 2 60 5" /></svg>
              <span aria-hidden="true">{object.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** What is written on things in the corridor, and the envelope lying in it. */
function CorridorMarks({ view, flags, clue }: { view: View; flags: string[]; clue: (id: string) => boolean }) {
  const on = (...views: View[]) => (views.includes(view) ? 'shown' : '');
  return (
    <svg className="marks closeup" viewBox="0 0 1536 1024" aria-hidden="true">
      <defs>
        <filter id="scratch" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="4" /></filter>
      </defs>
      <g className={on('corridor', 'corridorOpen', 'corridorTwo')}>
        <path className="pale page" d="M534 884 648 872 668 918 548 932Z" />
        <path d="M534 884 604 904 648 872" />
      </g>
      <g className={on('nearDoor', 'underDoor')}>
        {!flags.includes('childSpoke') && <path className="gap" d="M604 788H938V808H604Z" />}
        <g filter="url(#scratch)">
          <g className="chalk">
            <text x="772" y="516" fontSize="50" textAnchor="middle" opacity=".7">R</text>
            <path d="M966 424H1010" />
            {flags.includes('nArrived') && <path d="M966 246H1010" />}
            <text x="1024" y="438" fontSize="40">124 cm</text>
          </g>
        </g>
      </g>
      <g className={on('envelope')} filter="url(#scratch)"><text x="768" y="512" fontSize="92" textAnchor="middle" transform="rotate(-2.4 768 492)">LET HER FINISH.</text></g>
      <g className={on('envelopeBack')} filter="url(#scratch)">{clue('C21') && <text x="768" y="660" fontSize="58" textAnchor="middle" transform="rotate(3.1 768 490)">I waited until Ma came.</text>}</g>
    </svg>
  );
}

/** What is written in the record room: the list, the label on the file, and the file itself. */
function RecordMarks({ view, flags, log, noted }: { view: View; flags: string[]; log: string[]; noted: boolean }) {
  const on = (...views: View[]) => (views.includes(view) ? 'shown' : '');
  return (
    <svg className="marks closeup" viewBox="0 0 1536 1024" aria-hidden="true">
      <defs>
        <filter id="scratch4" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="4" /></filter>
      </defs>
      <g className={on('records', 'recordsAfter')} filter="url(#scratch4)">{flags.includes('fourthSpoke') && <path d="M922 618 978 616 1006 662 938 666Z" />}</g>
      <g className={on('record')} filter="url(#scratch4)" transform="translate(300 170) rotate(1.6)">
        {['1. GALIB', '2. N', '3. THE CHILD', '4.'].map((entry, i) => <text key={entry} x="150" y={130 + i * 110} fontSize="76">{entry}</text>)}
        {noted && <text x="260" y="545" fontSize="44">WITNESS — UNASSIGNED</text>}
      </g>
      <g className={on('drawerOpen')} filter="url(#scratch4)"><text x="768" y="478" fontSize="58" textAnchor="middle" transform="rotate(-.6 768 470)">PLAYER.log</text></g>
      <g className={on('log')} filter="url(#scratch4)" transform="translate(300 170) rotate(1.6)">
        <text x="50" y="60" fontSize="46">SESSION NOTES:</text>
        {log.map((entry, i) => <text key={entry} x="50" y={112 + i * Math.min(46, 500 / log.length)} fontSize={Math.min(38, 430 / log.length)}>{entry}</text>)}
      </g>
    </svg>
  );
}

const SOURCES = ['Photograph', 'Family calendar (copied by me)', 'Child’s drawing', 'One remembered conversation', 'My own account'];

/** What is written in the workroom, and on the last page of each ending. */
function DeskMarks({ view, flags, clue }: { view: View; flags: string[]; clue: (id: string) => boolean }) {
  const on = (...views: View[]) => (views.includes(view) ? 'shown' : '');
  const pencil = 'url(#scratch5)';
  const page = 'translate(300 170) rotate(1.6)';
  return (
    <svg className="marks closeup" viewBox="0 0 1536 1024" aria-hidden="true">
      <defs>
        <filter id="scratch5" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="4" /></filter>
      </defs>
      <g className={on('desk', 'deskN', 'deskFinal')}>{flags.includes('fileReady') && <><path className="pale page" d="M1136 622 1206 620 1238 680 1158 684Z" /><path d="M1162 640 1204 639" /></>}</g>
      <g className={on('notebook', 'notebookRight')} filter={pencil}>
        <text x="196" y="236" fontSize="44" transform="rotate(-2 196 236)">SOURCES USED:</text>
        {SOURCES.map((source, i) => <text key={source} x={190 - i * 2} y={308 + i * 60} fontSize="37" transform={`rotate(-2 190 ${308 + i * 60})`}>{source}</text>)}
        <g transform="rotate(-2 180 680)">{['PHONE DISPLAY: 17 OCT 2012,', 'COPIED FROM THIS RECORD. IT IS NOT', 'AN INDEPENDENT TIMESTAMP.'].map((line, i) => <text key={line} x="174" y={680 + i * 50} fontSize="33">{line}</text>)}</g>
        {clue('C33') && ['I can record that the door stayed', 'shut. I cannot record what he', 'believed he heard.'].map((line, i) => <text key={line} x="806" y={230 + i * 50} fontSize="37" transform={`rotate(2 806 ${230 + i * 50})`}>{line}</text>)}
        {clue('C34') && ['Chapter 03: the child speaks', 'before N names himself.'].map((line, i) => <text key={line} x="806" y={446 + i * 50} fontSize="37" transform={`rotate(2 806 ${446 + i * 50})`}>{line}</text>)}
        {clue('C39') && ['I wanted to be forgiven before', 'I knew what I was asking', 'forgiveness for.'].map((line, i) => <text key={line} x="806" y={614 + i * 50} fontSize="37" transform={`rotate(2 806 ${614 + i * 50})`}>{line}</text>)}
      </g>
      <g className={on('drawingBack')} filter={pencil} transform="rotate(-2 760 480)">
        <text x="760" y="470" fontSize="66" textAnchor="middle">I waited until Ma came.</text>
        {flags.includes('authorSawDrawing') && <text x="760" y="620" fontSize="40" textAnchor="middle">This is what she wrote. Nothing more.</text>}
      </g>
      <g className={on('sourceList')} filter={pencil} transform={page}>
        {SOURCES.map((source, i) => <text key={source} x="70" y={90 + i * 76} fontSize="50">{`${i + 1}. ${source}`}</text>)}
        <text x="70" y="510" fontSize="38">PHONE DISPLAY: 17 OCT 2012 — copied</text>
      </g>
      <g className={on('folder')} filter={pencil}><text x="768" y="478" fontSize="42" textAnchor="middle" transform="rotate(-.6 768 470)">RETAINED RECORD</text></g>
      <g className={on('file')} filter={pencil} transform={page}>
        <text x="90" y="170" fontSize="72">ENTRY 04 — WITNESS</text><text x="90" y="280" fontSize="64">STATUS: UNASSIGNED</text>
        {clue('C38') && <><text x="90" y="430" fontSize="34">The witness records what remains.</text><text x="90" y="480" fontSize="34">The witness does not determine what happened.</text></>}
      </g>
      <g className={on('page')} filter={pencil} transform={page}>
        <path d="M455 10V600M10 100H900" />
        <text x="50" y="66" fontSize="54">OBSERVED</text><text x="500" y="66" fontSize="54">NOT KNOWN</text>
        <text x="50" y="190" fontSize="44">The door</text><text x="50" y="246" fontSize="44">remained closed.</text>
        <text x="500" y="190" fontSize="44">What he thought</text><text x="500" y="246" fontSize="44">while it was closed.</text>
        {flags.includes('leftOpen') && <><text x="500" y="440" fontSize="36">UNKNOWN IS NOT</text><text x="500" y="486" fontSize="36">THE SAME AS FALSE.</text></>}
      </g>
      <g className={on('phoneHeld', 'endUnfinished')} filter={pencil}><text x="768" y="330" fontSize="112" textAnchor="middle">03:17</text><text x="768" y="420" fontSize="50" textAnchor="middle">17 OCT 2012</text></g>
      <g className={on('endReconciled')} filter={pencil} transform="rotate(1 840 500)">
        {['1. GALIB', '2. N', '3. THE CHILD', '4. unknown'].map((entry, i) => <text key={entry} x="600" y={240 + i * 90} fontSize="62">{entry}</text>)}
        <text x="640" y="600" fontSize="38">I heard about it late.</text><text x="640" y="652" fontSize="38">I am listening now.</text>
      </g>
      <g className={on('endSealed')} filter={pencil}><text className="chalk" x="768" y="642" fontSize="44" textAnchor="middle">YOU HAVE NOT REMOVED IT.</text></g>
    </svg>
  );
}
