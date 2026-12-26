import { useEffect, useMemo, useRef, useState } from 'react';
import Md, { Inline } from '../lib/Md.jsx';
import { MODULES } from '../data/dsa/course/index.js';
import { logActivity } from '../lib/activity.js';
import {
  PASS, buildQ, finalUnlocked, lessonDone, lessonUnlocked, loadCourse, moduleDone, sample, saveCourse,
} from '../lib/course.js';

const letter = 'ABCD';
function Prompt({ q }) {
  const i = q.indexOf('\n');
  const head = i < 0 ? q : q.slice(0, i);
  const code = i < 0 ? '' : q.slice(i + 1);
  return <div className="dm-prompt"><p><Inline text={head} /></p>{code && <pre className="code">{code}</pre>}</div>;
}

// Untimed MCQ quiz: ek ek sawal, turant feedback, end me score. onDone(scorePct)
function Quiz({ rows, title, onDone, onBack }) {
  const qs = useMemo(() => rows.map(buildQ), [rows]);
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState(-1);
  const [marks, setMarks] = useState([]);
  const finished = marks.length === qs.length;
  const score = marks.filter(Boolean).length;
  const pct = Math.round((score / qs.length) * 100);
  const sent = useRef(false);
  useEffect(() => { if (finished && !sent.current) { sent.current = true; onDone(pct); } }, [finished, pct, onDone]);

  if (finished) {
    const wrong = qs.map((_, i) => i).filter((i) => !marks[i]);
    return (
      <div className="mock dsa-mock">
        <h2>{title}</h2>
        <p className="mock-score"><b>{score}/{qs.length}</b> correct ({pct}%)</p>
        <p>{pct >= PASS ? 'Pass! Agla step unlock ho gaya.' : `Pass hone ke liye ${PASS}% chahiye. Lesson dobara padho aur phir try karo.`}</p>
        {wrong.length > 0 && (
          <>
            <h3>Galat jawab ka review</h3>
            <ol className="mock-weak dm-review">
              {wrong.map((i) => (
                <li key={i}><Prompt q={qs[i].q} /><p><b>Correct:</b> <Inline text={qs[i].opts.find((o) => o.ok).t} /></p><p className="muted"><Inline text={qs[i].e} /></p></li>
              ))}
            </ol>
          </>
        )}
        <div className="mock-actions"><button type="button" className="mock-ok" onClick={onBack}>Continue</button></div>
      </div>
    );
  }
  const q = qs[pos];
  return (
    <div className="mock dsa-mock">
      <div className="mock-top"><span>{title}: {pos + 1}/{qs.length}</span></div>
      <div className="mock-bar"><i style={{ width: `${(pos / qs.length) * 100}%` }} /></div>
      <Prompt q={q.q} />
      <ul className="mock-opts">
        {q.opts.map((o, k) => {
          const done = pick >= 0;
          const cls = !done ? '' : o.ok ? ' right' : k === pick ? ' wrong' : '';
          return (
            <li key={k}>
              <button type="button" className={`mock-opt${cls}`} disabled={done} onClick={() => setPick(k)}>
                <span className="mock-l">{letter[k]}</span><span><Inline text={o.t} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      {pick >= 0 && (
        <>
          <p className={`mock-fb ${q.opts[pick].ok ? 'ok' : 'bad'}`}>{q.opts[pick].ok ? 'Correct!' : `Wrong. Sahi jawab option ${letter[q.opts.findIndex((o) => o.ok)]} hai.`}</p>
          <div className="iv-a"><p><b>Explanation</b><Inline text={q.e} /></p></div>
          <div className="mock-actions"><button type="button" className="mock-ok" onClick={() => { setMarks((m) => [...m, q.opts[pick].ok]); setPick(-1); setPos((p) => p + 1); }}>{pos + 1 === qs.length ? 'Finish' : 'Next question'}</button></div>
        </>
      )}
    </div>
  );
}

export default function DsaCourse({ onExit }) {
  const [st, setSt] = useState(loadCourse);
  const [view, setView] = useState({ k: 'home' }); // home | lesson {mi,li} | quiz {mi,li,n} | mtest {mi,n} | final {n}
  const [open, setOpen] = useState(() => { const f = MODULES.findIndex((m) => !moduleDone(m, loadCourse())); return f < 0 ? 0 : f; });

  const update = (fn) => setSt((p) => { const n = fn(p); saveCourse(n); return n; });
  const totalL = MODULES.reduce((a, m) => a + m.lessons.length, 0);
  const doneL = MODULES.reduce((a, m) => a + m.lessons.filter((x) => lessonDone(st, x.id)).length, 0);
  const pct = Math.round((doneL / totalL) * 100);
  const home = () => setView({ k: 'home' });

  if (view.k === 'lesson') {
    const m = MODULES[view.mi]; const ls = m.lessons[view.li];
    const nextL = view.li + 1 < m.lessons.length ? { mi: view.mi, li: view.li + 1 } : null;
    return (
      <div className="dsa-course book edu-read">
        <button type="button" className="dsa-back" onClick={home}>← Course</button>
        <div className="edu-crumb"><span>DSA course</span> › <span>Module {view.mi + 1}</span> › <span>Lesson {view.li + 1}/{m.lessons.length} · {ls.mins} min</span></div>
        <h2>{ls.title}</h2>
        {ls.def && <div className="defbox"><b>Interview definition</b><p>{ls.def}</p></div>}
        <Md lines={ls.lines} />
        <div className="cr-end">
          <h3>Lesson quiz ({ls.quiz.length} sawal)</h3>
          <p className="muted">Pass karne ke liye {PASS}% chahiye. Pass hone par agla lesson unlock hota hai.{lessonDone(st, ls.id) ? ` Best score: ${st.l[ls.id]}%.` : ''}</p>
          <button type="button" className="mock-ok" onClick={() => setView({ k: 'quiz', mi: view.mi, li: view.li, n: Date.now() })}>Start quiz</button>
          {lessonDone(st, ls.id) && nextL && <button type="button" className="cr-next" onClick={() => { setView({ k: 'lesson', ...nextL }); window.scrollTo(0, 0); }}>Next lesson →</button>}
        </div>
      </div>
    );
  }
  if (view.k === 'quiz') {
    const m = MODULES[view.mi]; const ls = m.lessons[view.li];
    return (
      <div className="dsa-course">
        <Quiz key={view.n} rows={ls.quiz} title={ls.title} onBack={() => { setView({ k: 'lesson', mi: view.mi, li: view.li }); window.scrollTo(0, 0); }} onDone={(p) => { update((s) => ({ ...s, l: { ...s.l, [ls.id]: Math.max(s.l[ls.id] ?? 0, p) } })); logActivity(); }} />
      </div>
    );
  }
  if (view.k === 'mtest') {
    const m = MODULES[view.mi];
    const rows = sample(m.lessons.flatMap((x) => x.quiz), Math.min(10, m.lessons.flatMap((x) => x.quiz).length));
    return (
      <div className="dsa-course">
        <Quiz key={view.n} rows={rows} title={`Module ${view.mi + 1} test`} onBack={home} onDone={(p) => { update((s) => ({ ...s, t: { ...s.t, [m.id]: Math.max(s.t[m.id] || 0, p) } })); logActivity(); }} />
      </div>
    );
  }
  if (view.k === 'final') {
    const rows = sample(MODULES.flatMap((m) => m.lessons.flatMap((x) => x.quiz)), 30);
    return (
      <div className="dsa-course">
        <Quiz key={view.n} rows={rows} title="Final exam" onBack={home} onDone={(p) => { update((s) => ({ ...s, f: Math.max(s.f || 0, p) })); logActivity(); }} />
      </div>
    );
  }

  const fu = finalUnlocked(MODULES, st);
  return (
    <div className="dsa-course">
      <button type="button" className="dsa-back" onClick={onExit}>← DSA chapters</button>
      <header className="hero dsa-head cr-hero">
        <p className="dsa-eyebrow">COURSE</p>
        <h2>DSA: Zero se Interview-ready</h2>
        <p>{MODULES.length} modules, {totalL} lessons. Har lesson ke baad quiz, har module ke baad test, end me final exam.</p>
        <div className="dsa-stats">
          <div><b>{doneL}</b><span>/{totalL} lessons</span></div>
          <div><b>{pct}%</b><span>complete</span></div>
          <div><b>{st.f ? `${st.f}%` : '–'}</b><span>final exam</span></div>
        </div>
        <div className="dsa-bar"><i style={{ width: `${pct}%` }} /></div>
      </header>
      <ol className="cr-mods">
        {MODULES.map((m, mi) => {
          const locked = !lessonUnlocked(MODULES, st, mi, 0);
          const dn = m.lessons.filter((x) => lessonDone(st, x.id)).length;
          const isOpen = open === mi && !locked;
          return (
            <li key={m.id} className={`cr-mod${locked ? ' locked' : ''}${dn === m.lessons.length ? ' done' : ''}`}>
              <button type="button" className="cr-mh" disabled={locked} onClick={() => setOpen(isOpen ? -1 : mi)}>
                <span className="cr-mn">{locked ? '🔒' : dn === m.lessons.length ? '✓' : mi + 1}</span>
                <span className="cr-mt"><b>{m.title}</b><small>{m.blurb}</small></span>
                <span className="cr-mp">{dn}/{m.lessons.length}</span>
              </button>
              {isOpen && (
                <ul className="cr-ls">
                  {m.lessons.map((x, li) => {
                    const ok = lessonDone(st, x.id); const lk = !lessonUnlocked(MODULES, st, mi, li);
                    return (
                      <li key={x.id}>
                        <button type="button" disabled={lk} className={ok ? 'ok' : ''} onClick={() => { setView({ k: 'lesson', mi, li }); window.scrollTo(0, 0); }}>
                          <span>{lk ? '🔒' : ok ? '✓' : '○'}</span><span>{x.title}</span><small>{x.mins} min{st.l[x.id] != null ? ` · ${st.l[x.id]}%` : ''}</small>
                        </button>
                      </li>
                    );
                  })}
                  <li>
                    <button type="button" disabled={!moduleDone(m, st)} className="cr-test" onClick={() => setView({ k: 'mtest', mi, n: Date.now() })}>
                      <span>{moduleDone(m, st) ? '📝' : '🔒'}</span><span>Module test</span><small>{st.t[m.id] != null ? `best ${st.t[m.id]}%` : '10 sawal'}</small>
                    </button>
                  </li>
                </ul>
              )}
            </li>
          );
        })}
        <li className={`cr-mod${fu ? '' : ' locked'}`}>
          <button type="button" className="cr-mh" disabled={!fu} onClick={() => setView({ k: 'final', n: Date.now() })}>
            <span className="cr-mn">{fu ? '🎓' : '🔒'}</span>
            <span className="cr-mt"><b>Final exam</b><small>30 random sawal, saare modules se. Pass: {PASS}%.</small></span>
            <span className="cr-mp">{st.f ? `${st.f}%` : ''}</span>
          </button>
        </li>
      </ol>
      {st.f >= PASS && (
        <div className="cr-cert"><b>🎓 Course complete!</b><p>Final exam {st.f}% ke saath. Ab DSA mock rounds aur practice problems se interview-ready ho jao.</p></div>
      )}
    </div>
  );
}
