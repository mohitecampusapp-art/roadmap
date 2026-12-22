import { useEffect, useMemo, useRef, useState } from 'react';
import { addWeak } from '../lib/ivstore.js';
import { schedule } from '../lib/srs.js';

const N = 10;
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
// MCQ: sahi English answer + usi category ke 3 doosre sawalon ke answers (lambai mein milte-julte, taaki length se guess na ho)
function buildOptions(qs, i) {
  const right = qs[i].a;
  const pool = qs.map((x, k) => ({ k, a: x.a })).filter((x) => x.k !== i && x.a !== right).sort((x, y) => Math.abs(x.a.length - right.length) - Math.abs(y.a.length - right.length)).slice(0, 10);
  const opts = shuffle(pool).slice(0, 3).map((x) => ({ t: x.a, ok: false }));
  return shuffle([{ t: right, ok: true }, ...opts]);
}

// Mock interview (MCQ): category ke 50 mein se random 10, timer, 4 options, jawab dene par sahi answer dikhta hai.
export default function MockTest({ cat, catName, qs, onExit }) {
  const picked = useMemo(() => {
    const idx = qs.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx.slice(0, N).sort((a, b) => a - b);
  }, [qs]);
  const [pos, setPos] = useState(0);
  const [pickedOpt, setPickedOpt] = useState(-1);
  const opts = useMemo(() => picked.map((i) => buildOptions(qs, i)), [picked, qs]);
  const [marks, setMarks] = useState([]); // true = got it
  const [secs, setSecs] = useState(0);
  const finished = marks.length === picked.length;
  const saved = useRef(false);

  useEffect(() => {
    if (finished) return undefined;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [finished]);

  useEffect(() => {
    if (!finished || saved.current) return;
    saved.current = true;
    const weak = picked.filter((_, k) => !marks[k]);
    addWeak(weak.map((i) => `${cat}:${i + 1}`));
    weak.forEach((i) => schedule({ id: `iv|${cat}:${i + 1}`, kind: 'iv', title: qs[i].q, sub: `${catName} interview` }));
  }, [finished, marks, picked, cat, catName, qs]);

  const next = () => { setMarks((m) => [...m, opts[pos][pickedOpt].ok]); setPickedOpt(-1); setPos((p) => p + 1); };

  if (finished) {
    const score = marks.filter(Boolean).length;
    const weak = picked.filter((_, k) => !marks[k]);
    return (
      <div className="mock">
        <h2>Mock test finished</h2>
        <p className="mock-score"><b>{score}/{picked.length}</b> correct · time {fmt(secs)}</p>
        {weak.length > 0 ? (
          <>
            <p>These {weak.length} wrong answers are added to your revision list and will come back in "Revise today":</p>
            <ol className="mock-weak">{weak.map((i) => <li key={i}>{qs[i].q}</li>)}</ol>
          </>
        ) : <p>Perfect round. Nothing to revise.</p>}
        <div className="mock-actions">
          <button type="button" className="iv-all" onClick={onExit}>Back to questions</button>
        </div>
      </div>
    );
  }
  const q = qs[picked[pos]];
  return (
    <div className="mock">
      <div className="mock-top"><span>Question {pos + 1}/{picked.length}</span><span className="mock-time" aria-label="Elapsed time">⏱ {fmt(secs)}</span><button type="button" className="iv-all" onClick={onExit}>Quit</button></div>
      <div className="mock-bar"><i style={{ width: `${(pos / picked.length) * 100}%` }} /></div>
      <h2 className="mock-q">{q.q}</h2>
      <span className={`iv-lvl iv-${q.level.toLowerCase()}`}>{q.level}</span>
      <ul className="mock-opts">
        {opts[pos].map((o, k) => {
          const done = pickedOpt >= 0;
          const cls = !done ? '' : o.ok ? ' right' : k === pickedOpt ? ' wrong' : '';
          return (
            <li key={k}>
              <button type="button" className={`mock-opt${cls}`} disabled={done} onClick={() => setPickedOpt(k)}>
                <span className="mock-l">{'ABCD'[k]}</span><span>{o.t}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {pickedOpt >= 0 && (
        <>
          <p className={`mock-fb ${opts[pos][pickedOpt].ok ? 'ok' : 'bad'}`}>{opts[pos][pickedOpt].ok ? 'Correct!' : 'Wrong. The correct answer is option ' + 'ABCD'[opts[pos].findIndex((o) => o.ok)] + ' (highlighted in green).'}</p>
          <div className="iv-a"><p><b>Hinglish explanation</b>{q.h}</p></div>
          <div className="mock-actions"><button type="button" className="mock-ok" onClick={next}>{pos + 1 === picked.length ? 'Finish' : 'Next question'}</button></div>
        </>
      )}
    </div>
  );
}
