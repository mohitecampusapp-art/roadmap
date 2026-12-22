import { useEffect, useMemo, useRef, useState } from 'react';
import { FULL, ROUNDS, fullSet } from '../data/dsa/mock.js';
import { logActivity } from '../lib/activity.js';

const BEST = 'dsa-mock-v1';
const loadBest = () => { try { const v = JSON.parse(localStorage.getItem(BEST)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// DSA mock rounds: timed MCQ rounds (concepts, complexity/output, problem solving) + full assessment.
export default function DsaMock({ onExit }) {
  const [round, setRound] = useState(null); // { id, name, mins, qs }
  const [best, setBest] = useState(loadBest);

  const start = (r) => {
    const base = r.id === 'full' ? shuffle(fullSet()).slice(0, 20) : shuffle(r.qs);
    const qs = base.map((q) => { const opts = shuffle(q.opts.map((t, i) => ({ t, ok: i === 0 }))); return { ...q, opts }; });
    setRound({ id: r.id, name: r.name, mins: r.mins, qs });
  };
  const finish = (id, score, total) => {
    const prev = loadBest();
    const next = { ...prev, [id]: Math.max(prev[id] || 0, Math.round((score / total) * 100)) };
    try { localStorage.setItem(BEST, JSON.stringify(next)); } catch { /* ignore */ }
    setBest(next);
    logActivity();
  };

  if (round) return <Test key={round.qs[0].q + round.id} round={round} onFinish={finish} onBack={() => setRound(null)} />;
  const cards = [...ROUNDS, FULL];
  return (
    <div className="mock dsa-mock">
      <button type="button" className="dsa-back" onClick={onExit}>← DSA chapters</button>
      <h2>DSA mock rounds</h2>
      <p className="muted">Timed MCQ rounds like an interview or online assessment. Pick an answer to see the correct one with an explanation.</p>
      <ul className="dm-rounds">
        {cards.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => start(r)}>
              <b>{r.name}</b>
              <span>{r.desc}</span>
              <small>{r.mins} min{best[r.id] != null ? ` · best ${best[r.id]}%` : ''}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Test({ round, onFinish, onBack }) {
  const { qs } = round;
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState(-1);
  const [marks, setMarks] = useState([]);
  const [left, setLeft] = useState(round.mins * 60);
  const [timeUp, setTimeUp] = useState(false);
  const reported = useRef(false);
  const finished = timeUp || marks.length === qs.length;

  useEffect(() => {
    if (finished) return undefined;
    const t = setInterval(() => setLeft((s) => { if (s <= 1) { setTimeUp(true); return 0; } return s - 1; }), 1000);
    return () => clearInterval(t);
  }, [finished]);

  const score = marks.filter(Boolean).length;
  useEffect(() => {
    if (finished && !reported.current) { reported.current = true; onFinish(round.id, score, qs.length); }
  }, [finished, onFinish, round.id, score, qs.length]);

  const wrongIdx = useMemo(() => qs.map((_, i) => i).filter((i) => marks[i] === false), [qs, marks]);
  const next = () => { setMarks((m) => [...m, qs[pos].opts[pick].ok]); setPick(-1); setPos((p) => p + 1); };

  if (finished) {
    const pct = Math.round((score / qs.length) * 100);
    const unanswered = qs.length - marks.length;
    return (
      <div className="mock dsa-mock">
        <h2>{timeUp && unanswered > 0 ? "Time's up" : 'Round finished'}</h2>
        <p className="mock-score"><b>{score}/{qs.length}</b> correct ({pct}%){unanswered > 0 ? ` · ${unanswered} unanswered` : ''}</p>
        <p>{pct >= 80 ? 'Strong result. You are interview-ready on this round.' : pct >= 50 ? 'Decent. Revise the chapters for the wrong answers below and retry.' : 'Needs work. Read the related chapters first, then retry this round.'}</p>
        {wrongIdx.length > 0 && (
          <>
            <h3>Review your wrong answers</h3>
            <ol className="mock-weak dm-review">
              {wrongIdx.map((i) => (
                <li key={i}>
                  <Prompt q={qs[i].q} />
                  <p><b>Correct:</b> {qs[i].opts.find((o) => o.ok).t}</p>
                  <p className="muted">{qs[i].e}</p>
                </li>
              ))}
            </ol>
          </>
        )}
        <div className="mock-actions">
          <button type="button" className="mock-ok" onClick={onBack}>Back to rounds</button>
        </div>
      </div>
    );
  }

  const q = qs[pos];
  const letter = 'ABCD';
  return (
    <div className="mock dsa-mock">
      <div className="mock-top"><span>Question {pos + 1}/{qs.length}</span><span className={`mock-time${left < 60 ? ' low' : ''}`} aria-label="Time left">⏱ {fmt(left)}</span><button type="button" className="iv-all" onClick={onBack}>Quit</button></div>
      <div className="mock-bar"><i style={{ width: `${(pos / qs.length) * 100}%` }} /></div>
      <Prompt q={q.q} big />
      <ul className="mock-opts">
        {q.opts.map((o, k) => {
          const done = pick >= 0;
          const cls = !done ? '' : o.ok ? ' right' : k === pick ? ' wrong' : '';
          return (
            <li key={k}>
              <button type="button" className={`mock-opt${cls}`} disabled={done} onClick={() => setPick(k)}>
                <span className="mock-l">{letter[k]}</span><span>{o.t}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {pick >= 0 && (
        <>
          <p className={`mock-fb ${q.opts[pick].ok ? 'ok' : 'bad'}`}>{q.opts[pick].ok ? 'Correct!' : `Wrong. The correct answer is option ${letter[q.opts.findIndex((o) => o.ok)]} (highlighted in green).`}</p>
          <div className="iv-a"><p><b>Explanation</b>{q.e}</p></div>
          <div className="mock-actions"><button type="button" className="mock-ok" onClick={next}>{pos + 1 === qs.length ? 'Finish' : 'Next question'}</button></div>
        </>
      )}
    </div>
  );
}

// Pehli line sawal, baaki code (agar ho)
function Prompt({ q, big }) {
  const i = q.indexOf('\n');
  const head = i < 0 ? q : q.slice(0, i);
  const code = i < 0 ? '' : q.slice(i + 1);
  return (
    <div className="dm-prompt">
      {big ? <h2 className="mock-q">{head}</h2> : <p><b>{head}</b></p>}
      {code && <pre className="code">{code}</pre>}
    </div>
  );
}
