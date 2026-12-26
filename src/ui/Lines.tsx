import type { Line, Speaker } from '../engine/types';

const SAID_BY: Partial<Record<Speaker, string>> = {
  galib: 'You', voice: 'The voice', n: 'N', child: 'The child', duplicate: 'The sleeper', fourth: 'The empty chair', author: 'The Author',
};

export function Lines({ lines, memory, log }: { lines: Line[]; memory: string | null; log: string[] }) {
  return lines.map((line, i) => {
    const text = line.text.replaceAll('{memory}', memory ?? '');
    const style = { '--i': i } as React.CSSProperties;
    if (line.text === '{log}') return <ul key={i} className="line written log" style={style}>{log.map((entry) => <li key={entry}>{entry}</li>)}</ul>;
    if (line.by === 'phone') {
      return (
        <p key={i} className="line lcd" style={style}>
          <span className="lcd-top"><span>{line.from ?? 'Unknown number'}</span><span>03:17</span></span>
          {text}
        </p>
      );
    }
    if (line.by === 'narrator') return <p key={i} className="line" style={style}>{text}</p>;
    if (line.by === 'wall') return <p key={i} className="line written" style={style}>{text}</p>;
    return <p key={i} className="line said" style={style}><span className="unseen">{SAID_BY[line.by]}: </span>“{text}”</p>;
  });
}
