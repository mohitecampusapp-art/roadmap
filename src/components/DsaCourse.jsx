import { useEffect, useMemo, useRef, useState } from 'react';
import { tr, useLang } from '../lib/lang.js';
import Md, { Inline } from '../lib/Md.jsx';
import { MODULES } from '../data/dsa/course/index.js';
import { modulesFor } from '../data/dsa/course/localized.js';
import { isHi } from '../data/dsa/course/en/walk.js';
import { PRACTICE, lcUrl } from '../data/dsa/course/practice.js';
import { OUTLINE } from '../data/dsa/course/outline.js';
import { logActivity } from '../lib/activity.js';
import {
  PASS, buildQ, finalUnlocked, lessonDone, loadCourse, sample, saveCourse,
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
        <p>{pct >= PASS ? tr('Passed! Next step unlocked.', 'Pass! Agla step unlock ho gaya.') : tr(`You need ${PASS}% to pass. Re-read the lesson and try again.`, `Pass hone ke liye ${PASS}% chahiye. Lesson dobara padho aur phir try karo.`)}</p>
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

const UI_KEY = 'dsa-course-ui-v1'; // { done:{lessonId:1}, star:{lessonId:1}, notes:{lessonId:text}, open:{moduleId:1}, cur:{k,mi,li} }
const loadUi = () => { try { const v = JSON.parse(localStorage.getItem(UI_KEY)); if (v && typeof v === 'object') return { done: v.done || {}, star: v.star || {}, notes: v.notes || {}, cur: v.cur || null }; } catch { /* ignore */ } return { done: {}, star: {}, notes: {}, cur: null }; };
const saveUi = (s) => { try { localStorage.setItem(UI_KEY, JSON.stringify(s)); } catch { /* ignore */ } };
const SOLVED = 'dsa-solved-v1';
const loadSolved = () => { try { const v = JSON.parse(localStorage.getItem(SOLVED)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
const pKey = (t) => `cp|${t}`;
const headings = (lines) => lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3).replace(/`|\*\*/g, ''));
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default function DsaCourse({ onExit }) {
  const [st, setSt] = useState(loadCourse);
  const [ui, setUi] = useState(loadUi);
  const [solved, setSolved] = useState(loadSolved);
  const [view, setView] = useState(() => (ui.cur && ui.cur.k && (ui.cur.k === 'intro' || ui.cur.mn != null) ? ui.cur : { k: 'intro' }));
  const [navOpen, setNavOpen] = useState(false);
  const [openMods, setOpenMods] = useState(() => ({ [ui.cur && ui.cur.mn != null ? ui.cur.mn : 1]: true }));
  const [notesOpen, setNotesOpen] = useState(false);
  const mainRef = useRef(null);

  const update = (fn) => setSt((p) => { const n = fn(p); saveCourse(n); return n; });
  const updUi = (fn) => setUi((p) => { const n = fn(p); saveUi(n); return n; });
  const flipSolved = (k) => setSolved((o) => { const n = { ...o }; if (n[k]) delete n[k]; else n[k] = 1; try { localStorage.setItem(SOLVED, JSON.stringify(n)); } catch { /* ignore */ } return n; });

  const isDone = (id) => lessonDone(st, id) || !!ui.done[id];
  const { lang } = useLang();
  const mods = useMemo(() => modulesFor(lang), [lang]);
  const totalL = mods.reduce((a, m) => a + m.lessons.length, 0);
  const doneL = mods.reduce((a, m) => a + m.lessons.filter((x) => isDone(x.id)).length, 0);
  const pct = Math.round((doneL / totalL) * 100);
  const byId = useMemo(() => Object.fromEntries(mods.map((m, i) => [m.id, i])), [mods]);
  const probs = (m) => PRACTICE[m.id] || [];
  const solvedN = (m) => probs(m).filter(([t]) => solved[pKey(t)]).length;

  // outline -> normalised model (module numbers 00.. sequential)
  const model = useMemo(() => {
    let n = -1;
    return OUTLINE.map((ph) => ({ ...ph, mods: ph.mods.map((m) => {
      n += 1; const mn = n;
      const items = m.items.map((it, i) => {
        const key = mn + '-' + i;
        if (it[0] === 'G') return { k: 'group', title: it[1], key };
        if (it[0] === 'S') return { k: 'soon', title: it[1], key, mn };
        if (it[0] === 'L') { const [mid, li] = it[2].split('.'); return { k: 'lesson', title: lang === 'en' && isHi(it[1]) ? (mods[byId[mid]]?.lessons[+li]?.title || it[1]) : it[1], mi: byId[mid], li: +li, key, mn }; }
        const mi = byId[it[1]]; const all = PRACTICE[it[1]] || [];
        const list = it[2] ? it[2].map((x) => all[x]).filter(Boolean) : all;
        return { k: 'practice', title: 'Practice Problems', mi, list, key, mn };
      });
      return { ...m, mn, items };
    }) }));
  }, [byId, lang, mods]);
  const allMods = useMemo(() => model.flatMap((p) => p.mods), [model]);
  const flat = useMemo(() => allMods.flatMap((m) => m.items.filter((x) => x.k === 'lesson' || x.k === 'practice')), [allMods]);
  const itemDone = (x) => (x.k === 'lesson' ? isDone(mods[x.mi].lessons[x.li].id) : x.k === 'practice' ? x.list.length > 0 && x.list.every(([t]) => solved[pKey(t)]) : false);
  const real = (m) => m.items.filter((x) => x.k === 'lesson' || (x.k === 'practice' && x.list.length));
  const same = (a, b) => a && b && a.k === b.k && a.mn === b.mn && (a.key ?? a.li ?? 0) === (b.key ?? b.li ?? 0);
  const cur = view.k === 'lesson' ? flat.find((x) => x.k === 'lesson' && x.mn === view.mn && x.li === view.li && x.mi === view.mi) : view.k === 'practice' ? flat.find((x) => x.key === view.key) : null;
  const at = cur ? flat.indexOf(cur) : -1;
  const toView = (x) => (x.k === 'practice' ? { k: 'practice', mn: x.mn, mi: x.mi, key: x.key } : { k: 'lesson', mn: x.mn, mi: x.mi, li: x.li, key: x.key });
  const prev = at > 0 ? toView(flat[at - 1]) : null;
  const next = at >= 0 && at < flat.length - 1 ? toView(flat[at + 1]) : null;
  const label = (v) => (v.k === 'lesson' ? flat.find((x) => x.key === v.key)?.title || mods[v.mi].lessons[v.li].title : `${allMods[v.mn].t}: Practice Problems`);

  const go = (v) => {
    setView(v); setNavOpen(false); setNotesOpen(false);
    if (v.mn != null) setOpenMods((o) => ({ ...o, [v.mn]: true }));
    if (v.k === 'lesson' || v.k === 'practice' || v.k === 'intro') updUi((s) => ({ ...s, cur: v }));
    requestAnimationFrame(() => { if (mainRef.current) mainRef.current.scrollTop = 0; window.scrollTo(0, 0); });
  };

  useEffect(() => {
    const el = document.querySelector('.ac-side .ac-mod li button.on');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [view, openMods]);

  const renderQuiz = () => {
    if (view.k === 'quiz') {
      const ls = mods[view.mi].lessons[view.li];
      return <Quiz key={view.n} rows={ls.quiz} title={ls.title} onBack={() => go({ ...view, k: 'lesson', n: undefined })} onDone={(p) => { update((s) => ({ ...s, l: { ...s.l, [ls.id]: Math.max(s.l[ls.id] ?? 0, p) } })); logActivity(); }} />;
    }
    if (view.k === 'mtest') {
      const m = mods[view.mi];
      const all = m.lessons.flatMap((x) => x.quiz);
      const rows = sample(all, Math.min(10, all.length));
      return <Quiz key={view.n} rows={rows} title={`${m.title.split(':')[0]} test`} onBack={() => go({ ...view, k: 'practice', n: undefined })} onDone={(p) => { update((s) => ({ ...s, t: { ...s.t, [m.id]: Math.max(s.t[m.id] || 0, p) } })); logActivity(); }} />;
    }
    const rows = sample(mods.flatMap((m) => m.lessons.flatMap((x) => x.quiz)), 30);
    return <Quiz key={view.n} rows={rows} title="Final exam" onBack={() => go({ k: 'intro' })} onDone={(p) => { update((s) => ({ ...s, f: Math.max(s.f || 0, p) })); logActivity(); }} />;
  };

  let main;
  if (view.k === 'intro') {
    const resumeItem = flat.find((x) => x.k === 'lesson' && !itemDone(x)) || flat[0];
    const resume = toView(resumeItem);
    main = (
      <div className="ac-col">
        <div className="ac-meta"><span>Welcome</span><span>·</span><span>2 min read</span></div>
        <h1 className="ac-h1">DSA: Zero se Interview-ready</h1>
        <p className="ac-lead">{tr(<>This course teaches data structures and algorithms through <b>patterns</b>. Every lesson starts with an interview definition, then intuition with code, a dry run and a quiz at the end.</>, <>Ye course data structures aur algorithms ko <b>patterns</b> ke tareeke se sikhata hai. Har lesson me pehle interview definition, phir code ke saath intuition, dry run aur aakhir me quiz.</>)}</p>
        <div className="ac-cards">
          <div><b>{allMods.length}</b><span>modules</span></div>
          <div><b>{totalL}</b><span>lessons</span></div>
          <div><b>{Object.values(PRACTICE).reduce((a, l) => a + l.length, 0)}</b><span>practice problems</span></div>
        </div>
        <button type="button" className="ac-cta" onClick={() => go(resume)}>{doneL ? 'Continue learning →' : 'Start learning →'}</button>
        <h2 className="ac-h2">Is course me kya hai</h2>
        <ul className="ac-list">
          {model.map((ph) => (
            <li key={ph.id}><b>{ph.title}</b><span>{ph.mods.map((m) => m.t).join(' · ')}</span></li>
          ))}
        </ul>
        <h2 className="ac-h2">Course ko kaise use karein</h2>
        <ul className="ac-bul">
          <li>{tr(<>Read the lesson, press <b>Complete</b> or pass the quiz at the end with {PASS}%+. No lesson is locked, start wherever you like.</>, <>Lesson padho, <b>Complete</b> dabao ya end ka quiz {PASS}%+ se pass karo. Koi lesson lock nahi hai, jahan se chaho shuru karo.</>)}</li>
          <li>{tr(<>Every module ends with <b>Practice Problems</b>. Tick them after solving on your own; the LeetCode link opens the problem directly.</>, <>Har module ke end me <b>Practice Problems</b> hain. Khud solve karne ke baad tick karo, LeetCode link se seedha problem khulta hai.</>)}</li>
          <li>{tr(<>Write anything you want to remember in <b>Notes</b>, and <b>Star</b> the important lessons.</>, <>Kisi lesson me kuch yaad rakhna ho to <b>Notes</b> me likho, aur important lesson ko <b>Star</b> karo.</>)}</li>
          <li>Saare modules ke baad <b>Final exam</b> do: 30 random sawal.</li>
        </ul>
        <div className="ac-final">
          <b>Final exam</b><span>{st.f ? `Best ${st.f}%` : '30 sawal · pass 60%'}</span>
          <button type="button" onClick={() => go({ k: 'final', n: Date.now() })}>{st.f ? 'Dobara do' : 'Start'}</button>
        </div>
        {st.f >= PASS && <div className="cr-cert"><b>🎓 Course complete!</b><p>Final exam {st.f}% ke saath. Ab mock rounds se interview-ready ho jao.</p></div>}
      </div>
    );
  } else if (view.k === 'quiz' || view.k === 'mtest' || view.k === 'final') {
    main = <div className="ac-col">{renderQuiz()}</div>;
  } else if (view.k === 'practice') {
    const pi = flat.find((x) => x.key === view.key); const m = mods[view.mi]; const ps = pi ? pi.list : probs(m);
    const sN = ps.filter(([t]) => solved[pKey(t)]).length;
    main = (
      <div className="ac-col">
        <div className="edu-crumb"><span>{allMods[view.mn].t}</span> › <span>Practice</span></div>
        <div className="ac-meta"><span>{sN}/{ps.length} solved</span></div>
        <h1 className="ac-h1">Practice Problems</h1>
        <p className="ac-lead">{allMods[view.mn].t}. {tr('Try on your own for 25-30 minutes first, then look at the solution.', 'Pehle khud 25-30 min try karo, phir solution dekho.')}</p>
        <ul className="ac-probs">
          {ps.map(([t, d]) => (
            <li key={t} className={solved[pKey(t)] ? 'ok' : ''}>
              <label><input type="checkbox" checked={!!solved[pKey(t)]} onChange={() => { flipSolved(pKey(t)); logActivity(); }} /><span>{t}</span></label>
              <em className={`d${d}`}>{DIFF[d]}</em>
              <a href={lcUrl(t)} target="_blank" rel="noreferrer">LeetCode ↗</a>
            </li>
          ))}
        </ul>
        <div className="ac-final">
          <b>Module test</b><span>{st.t[m.id] != null ? `Best ${st.t[m.id]}%` : '10 sawal'}</span>
          <button type="button" onClick={() => go({ ...view, k: 'mtest', n: Date.now() })}>{st.t[m.id] != null ? 'Dobara do' : 'Start'}</button>
        </div>
        <Pager prev={prev} next={next} label={label} go={go} />
      </div>
    );
  } else if (view.k === 'soon') {
    const sx = flat && allMods[view.mn].items.find((x) => x.key === view.key);
    main = (
      <div className="ac-col">
        <div className="edu-crumb"><span>{allMods[view.mn].t}</span></div>
        <div className="ac-meta"><span>Coming soon</span></div>
        <h1 className="ac-h1">{sx ? sx.title : 'Lesson'}</h1>
        <p className="ac-lead">{tr('This lesson is still being written. Meanwhile, check the other lessons and practice problems in this module.', 'Ye lesson abhi likha ja raha hai. Tab tak is module ke baaki lessons aur practice problems dekho.')}</p>
        <button type="button" className="ac-cta" onClick={() => go({ k: 'intro' })}>← Course overview</button>
      </div>
    );
  } else {
    const m = mods[view.mi]; const ls = m.lessons[view.li];
    const hs = headings(ls.lines);
    const done = isDone(ls.id);
    main = (
      <div className="ac-col book edu-read" key={ls.id}>
        <div className="edu-crumb"><span>{allMods[view.mn].t}</span> › <span>{cur ? cur.title : ls.title}</span></div>
        <div className="ac-meta"><span>{ls.mins} min read</span>{st.l[ls.id] != null && <><span>·</span><span>Quiz {st.l[ls.id]}%</span></>}</div>
        <h1 className="ac-h1">{ls.title}</h1>
        <div className="ac-tools">
          <button type="button" className={ui.star[ls.id] ? 'on' : ''} aria-pressed={!!ui.star[ls.id]} onClick={() => updUi((s) => { const star = { ...s.star }; if (star[ls.id]) delete star[ls.id]; else star[ls.id] = 1; return { ...s, star }; })}>{ui.star[ls.id] ? '★' : '☆'} Star</button>
          <button type="button" className={ui.notes[ls.id] ? 'has' : ''} aria-expanded={notesOpen} onClick={() => setNotesOpen(!notesOpen)}>✎ Notes{ui.notes[ls.id] ? ' •' : ''}</button>
          <button type="button" className={`cm${done ? ' on' : ''}`} aria-pressed={done} onClick={() => { updUi((s) => { const dn = { ...s.done }; if (dn[ls.id]) delete dn[ls.id]; else dn[ls.id] = 1; return { ...s, done: dn }; }); logActivity(); }}>{done ? '✓ Completed' : '○ Complete'}</button>
        </div>
        {notesOpen && (
          <textarea className="ac-notes" placeholder={tr('Notes for this lesson (saved only on this device)', 'Is lesson ke notes (sirf is device par save hote hain)')} value={ui.notes[ls.id] || ''} onChange={(e) => { const v = e.target.value; updUi((s) => { const notes = { ...s.notes }; if (v) notes[ls.id] = v; else delete notes[ls.id]; return { ...s, notes }; }); }} />
        )}
        {ls.def && <div className="defbox"><b>Interview definition</b><p>{ls.def}</p></div>}
        {hs.length > 2 && (
          <details className="ac-toc">
            <summary>On this page ({hs.length})</summary>
            <ol>{hs.map((h) => <li key={h}>{h}</li>)}</ol>
          </details>
        )}
        <Md lines={ls.lines} />
        <div className="ac-final">
          <b>Lesson quiz</b><span>{ls.quiz.length} sawal · pass {PASS}%{st.l[ls.id] != null ? ` · best ${st.l[ls.id]}%` : ''}</span>
          <button type="button" onClick={() => go({ ...view, k: 'quiz', n: Date.now() })}>{st.l[ls.id] != null ? 'Dobara do' : 'Start'}</button>
        </div>
        <Pager prev={prev} next={next} label={label} go={go} />
      </div>
    );
  }

  const fu = finalUnlocked(mods, st);
  return (
    <div className={`ac${navOpen ? ' nav-open' : ''}`}>
      <header className="ac-top">
        <button type="button" className="ac-ib ac-menu" aria-label="Course contents" aria-expanded={navOpen} onClick={() => setNavOpen(!navOpen)}>☰</button>
        <button type="button" className="ac-ib" onClick={onExit}>← DSA</button>
        <div className="ac-title"><b>Data Structures and Algorithms</b><span>{doneL}/{totalL} lessons · {pct}%</span></div>
        <div className="ac-topbar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      </header>
      {navOpen && <div className="ac-scrim" onClick={() => setNavOpen(false)} />}
      <nav className="ac-side" aria-label="Course contents">
        <button type="button" className={`ac-intro${view.k === 'intro' ? ' on' : ''}`} onClick={() => go({ k: 'intro' })}>
          <b>Data Structures and Algorithms</b>
          <span className="ac-pbar"><i style={{ width: `${pct}%` }} /></span>
          <small>{pct}% · {doneL}/{totalL} lessons{fu ? ' · final exam open' : ''}</small>
        </button>
        {model.map((ph) => (
          <section key={ph.id}>
            <h4 className="ac-phase">{ph.title}</h4>
            {ph.mods.map((m) => {
              const rl = real(m); const dn = rl.filter(itemDone).length;
              const open = !!openMods[m.mn];
              return (
                <div key={m.mn} className={`ac-mod${rl.length && dn === rl.length ? ' done' : ''}`}>
                  <button type="button" className="ac-mh" aria-expanded={open} onClick={() => setOpenMods((o) => ({ ...o, [m.mn]: !o[m.mn] }))}>
                    <span className="ac-chev">{open ? '▾' : '▸'}</span>
                    <span className="ac-mt">{String(m.mn).padStart(2, '0')}. {m.t}{m.opt && <em className="ac-opt">Optional</em>}</span>
                    <small>{dn}/{rl.length || m.items.filter((x) => x.k !== 'group').length}</small>
                  </button>
                  {open && (
                    <ul>
                      {m.intro && <li><button type="button" className={view.k === 'intro' ? 'on' : ''} onClick={() => go({ k: 'intro' })}><i className="ac-dot" /><span>Course Introduction</span></button></li>}
                      {m.items.map((x) => {
                        if (x.k === 'group') return <li key={x.key} className="ac-grp">{x.title}</li>;
                        const v = x.k === 'soon' ? { k: 'soon', mn: x.mn, key: x.key } : toView(x);
                        const on = same(view, v);
                        const dnx = itemDone(x);
                        const L = x.k === 'lesson' ? mods[x.mi].lessons[x.li] : null;
                        return (
                          <li key={x.key}>
                            <button type="button" className={`${x.k === 'practice' ? 'pr' : ''}${x.k === 'soon' ? ' soon' : ''}${on ? ' on' : ''}`} aria-current={on ? 'page' : undefined} onClick={() => go(v)}>
                              <i className={`ac-dot${dnx ? ' ok' : ''}`}>{dnx ? '✓' : ''}</i>
                              <span>{x.title}</span>
                              {x.k === 'practice' && <small>{x.list.filter(([t]) => solved[pKey(t)]).length}/{x.list.length}</small>}
                              {x.k === 'soon' && <small>Soon</small>}
                              {L && ui.star[L.id] && <em>★</em>}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </section>
        ))}
        <section>
          <h4 className="ac-phase">Finish</h4>
          <div className="ac-mod"><ul><li><button type="button" className={`pr${view.k === 'final' ? ' on' : ''}`} onClick={() => go({ k: 'final', n: Date.now() })}><i className={`ac-dot${st.f >= PASS ? ' ok' : ''}`}>{st.f >= PASS ? '✓' : ''}</i><span>Final exam</span><small>{st.f ? `${st.f}%` : '30 Q'}</small></button></li></ul></div>
        </section>
      </nav>
      <main className="ac-main" ref={mainRef}>{main}</main>
    </div>
  );
}

function Pager({ prev, next, label, go }) {
  return (
    <div className="rd-pager ac-pager">
      <button type="button" className="prev" disabled={!prev} onClick={() => prev && go(prev)}><small>Previous</small><b>{prev ? label(prev) : 'Start of course'}</b></button>
      <button type="button" className="next" disabled={!next} onClick={() => next && go(next)}><small>Next</small><b>{next ? label(next) : 'End of course'}</b></button>
    </div>
  );
}
