import { useEffect, useRef } from 'react';
import type { GameState, SceneDef } from '../engine/types';

const ART = `${import.meta.env.BASE_URL}art/`;
/** Where each thing sits in the 1536 × 1024 drawing: left, top, width, height. */
const SPOTS: Record<'room' | 'door', Record<string, [number, number, number, number]>> = {
  room: {
    wardrobe: [95, 45, 360, 760], bed: [430, 490, 700, 370], wall: [560, 180, 480, 280],
    mirror: [1088, 160, 155, 355], window: [1250, 10, 286, 600], phone: [775, 640, 150, 145],
  },
  door: { door: [578, 160, 386, 645] },
};
const DROPS = Array.from({ length: 26 }, (_, i) => ({ x: 1318 + ((i * 83) % 216), delay: -((i * 37) % 100) / 60, length: 34 + ((i * 29) % 48) }));

interface Props { scene: SceneDef | null; state: GameState | null; view: 'room' | 'door'; still: boolean; onLook: (id: string) => void }

export function Scene({ scene, state, view, still, onLook }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const flags = state?.flags ?? [];
  const clue = (id: string) => !!state?.discoveredClues.some((c) => c.id === id);
  const last = state?.history.findLast((h) => h.kind !== 'event' && h.result)?.result?.split('.')[0] ?? 'phone';
  const spots = SPOTS[view];

  // On a narrow screen the drawing is wider than the view, so turn toward whatever was looked at.
  useEffect(() => {
    const element = scroller.current;
    const [x, , width] = spots[last] ?? (view === 'door' ? spots.door : spots.phone);
    if (!element?.scrollTo) return;
    element.scrollTo({ left: ((x + width / 2) / 1536) * element.scrollWidth - element.clientWidth / 2, behavior: still || !state?.seq ? 'instant' : 'smooth' });
  }, [last, view, still, spots, state?.seq]);

  const unread = !!state && !state.chapterEnded && (!clue('C03') || (flags.includes('secondMessage') && !clue('C04')));
  const memory = state?.memorySeed ?? '';
  return (
    <div className="view" ref={scroller} role="group" aria-label={state?.chapterEnded ? 'The drawing: a bare wall where the door was' : view === 'door' ? 'The drawing: a closed door, and a dark corner' : 'The drawing: a dark bedroom with a lit phone on the bed'}>
      <div className="plate">
        <img className={view === 'room' ? 'shown' : ''} src={`${ART}bedroom.webp`} alt="" width={1536} height={1024} />
        <img className={view === 'door' ? 'shown' : ''} src={`${ART}door.webp`} alt="" width={1536} height={1024} />
        {view === 'door' && <img className={state?.chapterEnded ? 'shown erased' : 'erased'} src={`${ART}no-door.webp`} alt="" width={1536} height={1024} />}
        <svg className={`marks ${view === 'room' ? 'shown' : ''}`} viewBox="0 0 1536 1024" aria-hidden="true">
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
          <circle className={unread ? 'glow unread' : 'glow'} cx="850" cy="705" r="210" fill="url(#glow)" />
          <g clipPath="url(#pane)" className={flags.includes('rainStopped') ? 'rain stopped' : 'rain'}>
            {DROPS.map((d, i) => <line key={i} x1={d.x} x2={d.x - 5} y1={0} y2={d.length} style={{ animationDelay: `${d.delay}s` }} />)}
          </g>
          {clue('C06') && <image href={`${ART}reflection.webp`} x="1088" y="212" width="156" height="170" preserveAspectRatio="xMidYMax slice" clipPath="url(#glass)" className={flags.includes('mirrorWaiting') ? 'other facing' : 'other'} />}
          <g className="writing" filter="url(#pencil)">
            {clue('C08') && <><text x="592" y="246" transform="rotate(-3 592 246)">DO NOT WRITE THE</text><text x="604" y="302" transform="rotate(-2 604 302)">SILENCE AS AN ANSWER.</text></>}
            {clue('C05') && <text className="fresh" x="586" y="372" transform="rotate(-1 586 372)">What do you remember before falling asleep?</text>}
            {memory && <text className="fresh" x="600" y="424">{memory.length > 40 ? `${memory.slice(0, 38).trimEnd()}…` : memory}</text>}
            {flags.includes('memoryRefused') && <path className="rule" d="M600 428C700 422 820 431 985 424" />}
          </g>
        </svg>
        {scene && state && !state.asking && !state.chapterEnded && Object.entries(spots).map(([id, [x, y, w, h]]) => {
          const object = scene.objects.find((o) => o.id === id);
          return object && (
            <button key={id} type="button" className={`spot spot-${id} ${state.looks[`${scene.id}/${id}`] ? 'seen' : ''}`} aria-label={`Look at: ${object.name}`} onClick={() => onLook(id)}
              style={{ left: `${x / 15.36}%`, top: `${y / 10.24}%`, width: `${w / 15.36}%`, height: `${h / 10.24}%` }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 22C34-2 82 0 94 34 104 70 74 99 42 97 8 95-4 58 10 26 18 10 40 2 60 5" /></svg>
              <span aria-hidden="true">{object.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
