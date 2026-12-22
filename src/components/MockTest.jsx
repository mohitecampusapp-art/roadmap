import { useEffect, useMemo, useRef, useState } from 'react';
import { addWeak } from '../lib/ivstore.js';
import { schedule } from '../lib/srs.js';

const N = 10;
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// Mock interview: category ke 50 mein se random 10, timer, pehle socho phir answer dekho, Got it / Need revision.
export default function MockTest({ cat, catName, qs, onExit }) {
  const picked = useMemo(() => {
    const idx = qs.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx.slice(0, N).sort((a, b) => a - b);
  }, [qs]);
  const [pos, setPos] = useState(0);
  const [show, setShow] = useState(false);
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

  const mark = (ok) => { setMarks((m) => [...m, ok]); setShow(false); setPos((p) => p + 1); };

  if (finished) {
    const score = marks.filter(Boolean).length;
    const weak = picked.filter((_, k) => !marks[k]);
    return (
      <div className="mock">
        <h2>Mock test finished</h2>
        <p className="mock-score"><b>{score}/{picked.length}</b> got it · time {fmt(secs)}</p>
        {weak.length > 0 ? (
          <>
            <p>These {weak.length} are added to your revision list and will come back in "Revise today":</p>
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
      {!show ? (
        <button type="button" className="mock-show" onClick={() => setShow(true)}>Show answer</button>
      ) : (
        <>
          <div className="iv-a">
            <p><b>Hinglish explanation</b>{q.h}</p>
            <p className="iv-en"><b>Interview answer (English)</b>{q.a}</p>
          </div>
          <div className="mock-actions">
            <button type="button" className="mock-ok" onClick={() => mark(true)}>Got it</button>
            <button type="button" className="mock-no" onClick={() => mark(false)}>Need revision</button>
          </div>
        </>
      )}
    </div>
  );
}
