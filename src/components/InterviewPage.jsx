import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../lib/lang.js';
import { ALL, FIELDS, TECHS, loadQuestions } from '../data/interview/index.js';
import MockTest from './MockTest.jsx';
import { SAVED, WEAK, loadSet, saveSet, removeWeak } from '../lib/ivstore.js';
import { unschedule } from '../lib/srs.js';

const KEY = 'interview-last-v1';
const all = [...FIELDS, ...TECHS, ALL];
const nameOf = (id) => all.find((x) => x.id === id)?.name || id;
const LEVELS = ['All', 'Basic', 'Intermediate', 'Advanced', 'Saved'];
const loadSaved = () => loadSet(SAVED);
const OPEN = 'interview-open-v1';

// Sab categories ke Saved + Need revision sawal ek jagah
function MyList({ onBack }) {
  const { en } = useLang();
  const [rows, setRows] = useState(null);
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState(() => new Set());
  useEffect(() => {
    let live = true;
    (async () => {
      const weak = loadSet(WEAK); const saved = loadSet(SAVED);
      const keys = [...new Set([...weak, ...saved])];
      const cats = [...new Set(keys.map((k) => k.split(':')[0]))];
      const data = {};
      await Promise.all(cats.map(async (c) => { try { data[c] = await loadQuestions(c); } catch { data[c] = []; } }));
      const out = keys.map((k) => { const [c, n] = k.split(':'); const x = data[c]?.[Number(n) - 1]; return x ? { k, c, n: Number(n), ...x, weak: weak.has(k), star: saved.has(k) } : null; }).filter(Boolean);
      if (live) setRows(out);
    })();
    return () => { live = false; };
  }, [tick]);
  const drop = (r) => {
    removeWeak(r.k); unschedule(`iv|${r.k}`);
    const s = loadSet(SAVED); s.delete(r.k); saveSet(SAVED, s);
    setTick((t) => t + 1);
  };
  return (
    <div className="iv">
      <header className="dsa-head iv-hero">
        <button type="button" className="dsa-back" onClick={onBack}>← Categories</button>
        <div className="dsa-hero">
          <span className="dsa-eyebrow">REVISION</span>
          <h1>My revision list</h1>
          <p>Questions you saved with the star or marked "Need revision" in a mock test, from every category.</p>
        </div>
        <ul className="dsa-stats iv-stats2"><li><b>{rows ? rows.length : '-'}</b><span>Questions</span></li><li><b>{rows ? rows.filter((r) => r.weak).length : '-'}</b><span>Need revision</span></li></ul>
      </header>
      {!rows && <p className="muted">Loading...</p>}
      {rows && rows.length === 0 && <p className="muted">Nothing here yet. Save a question with the star, or take a mock test.</p>}
      <ol className="iv-list">
        {(rows || []).map((r) => {
          const on = open.has(r.k);
          return (
            <li key={r.k} className={on ? 'open' : ''}>
              <button type="button" className="iv-q" aria-expanded={on} onClick={() => setOpen((s) => { const t = new Set(s); if (t.has(r.k)) t.delete(r.k); else t.add(r.k); return t; })}>
                <span className="iv-n">{r.n}</span>
                <span className="iv-qt">{r.q}<small className="iv-cat"> · {nameOf(r.c)}{r.weak ? ' · needs revision' : ''}</small></span>
                <span className="iv-ch" aria-hidden="true">{on ? '−' : '+'}</span>
              </button>
              {on && (
                <div className="iv-a">
                  {!en && <p><b>Hinglish explanation</b>{r.h}</p>}
                  <p className="iv-en"><b>Interview answer (English)</b>{r.a}</p>
                  <button type="button" className="iv-save" onClick={() => drop(r)}>Remove from my list</button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// Interview prep: category par tap -> 50 Q&A (basic se advanced), tap karke answer dekho.
export default function InterviewPage({ onHome }) {
  const { en } = useLang();
  const [pick, setPick] = useState(() => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } });
  const [active, setActive] = useState(null);
  const [qs, setQs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lvl, setLvl] = useState('All');
  const [open, setOpen] = useState(() => new Set());
  const [term, setTerm] = useState('');
  const [mock, setMock] = useState(false);
  const [mockMode, setMockMode] = useState(false);
  const [list, setList] = useState(() => { try { const v = localStorage.getItem(OPEN) === 'list'; localStorage.removeItem(OPEN); return v; } catch { return false; } });
  const [counts, setCounts] = useState(() => loadSet(WEAK).size + loadSaved().size);
  const [saved, setSaved] = useState(loadSaved);
  const sid = (n) => `${active}:${n}`;
  const toggleSave = (n) => setSaved((s0) => {
    const t = new Set(s0); const k = sid(n);
    if (t.has(k)) t.delete(k); else t.add(k);
    saveSet(SAVED, t);
    return t;
  });

  useEffect(() => { window.scrollTo({ top: 0 }); }, [active]);

  const enter = async (pick) => {
    try { localStorage.setItem(KEY, pick); } catch { /* ignore */ }
    setPick(pick);
    setLoading(true);
    const data = await loadQuestions(pick);
    setQs(data);
    setOpen(new Set());
    setLvl('All');
    setTerm('');
    setActive(pick);
    setLoading(false);
  };
  const shown = useMemo(() => qs.map((x, i) => ({ ...x, n: i + 1 })).filter((x) => (lvl === 'All' ? true : lvl === 'Saved' ? saved.has(`${active}:${x.n}`) : x.level === lvl))
    .filter((x) => { const t = term.trim().toLowerCase(); return !t || (x.q + ' ' + x.h + ' ' + x.a).toLowerCase().includes(t); }), [qs, lvl, term, saved, active]);
  const toggle = (n) => setOpen((s) => { const t = new Set(s); if (t.has(n)) t.delete(n); else t.add(n); return t; });
  const allOpen = shown.length > 0 && shown.every((x) => open.has(x.n));
  const setAll = (v) => setOpen(v ? new Set(shown.map((x) => x.n)) : new Set());

  const Chip = ({ item }) => (
    <button type="button" className={`iv-chip${pick === item.id ? ' on' : ''}`} disabled={loading} onClick={async () => { await enter(item.id); if (mockMode) setMock(true); }}>
      <b>{item.name}</b>
      {item.desc && <small>{item.desc}</small>}
    </button>
  );

  if (list) return <MyList onBack={() => { setList(false); setCounts(loadSet(WEAK).size + loadSaved().size); }} />;
  if (active && mock) return <div className="iv"><MockTest cat={active} catName={nameOf(active)} qs={qs} onExit={() => setMock(false)} /></div>;

  if (!active) {
    return (
      <div className="iv">
        <header className="dsa-head iv-hero">
          <button type="button" className="dsa-back" onClick={onHome}>← Home</button>
          <div className="dsa-hero">
            <span className="dsa-eyebrow">INTERVIEW PREP</span>
            <h1>Interview preparation</h1>
            <p>{en ? 'Pick a tech field or language. Get 50 questions, basic to advanced, each with a professional interview answer.' : 'Pick a tech field or language. Get 50 questions, basic to advanced, with a Hinglish explanation and a professional English answer.'}</p>
          </div>
          <ul className="dsa-stats">
            <li><b>{FIELDS.length + TECHS.length}</b><span>Categories</span></li>
            <li><b>50</b><span>Questions each</span></li>
            <li><b>{counts}</b><span>In my list</span></li>
          </ul>
          <div className="iv-hbtns">
            <button type="button" className={`dsa-mockbtn${mockMode ? ' on' : ''}`} onClick={() => setMockMode(!mockMode)}>{mockMode ? '✓ Now choose a category (tap to cancel)' : '⏱ Take a mock test'}</button>
            <button type="button" className="iv-ghost" onClick={() => setList(true)}>★ My revision list</button>
          </div>
        </header>
        <h2 className="iv-h2">Tech fields</h2>
        <div className="iv-grid">{FIELDS.map((f) => <Chip key={f.id} item={f} />)}<Chip item={ALL} /></div>
        <h2 className="iv-h2">Languages &amp; technologies</h2>
        <div className="iv-grid iv-grid-s">{TECHS.map((t) => <Chip key={t.id} item={t} />)}</div>
        {loading && <p className="muted">Loading...</p>}
      </div>
    );
  }

  return (
    <div className="iv">
      <header className="dsa-head iv-hero">
        <button type="button" className="dsa-back" onClick={() => setActive(null)}>← Categories</button>
        <div className="dsa-hero">
          <span className="dsa-eyebrow">INTERVIEW QUESTIONS</span>
          <h1>{nameOf(active)}</h1>
          <p>50 questions, basic to advanced. Tap a question to reveal the answer.</p>
        </div>
        <ul className="dsa-stats">
          <li><b>{qs.length}</b><span>Questions</span></li>
          <li><b>{[...saved].filter((k) => k.startsWith(active + ':')).length}</b><span>Saved</span></li>
          <li><b>{open.size}</b><span>Opened</span></li>
        </ul>
        <button type="button" className="dsa-mockbtn" onClick={() => setMock(true)}>⏱ Take a mock test</button>
      </header>
      <div className="iv-bar">
        <div className="iv-lv" role="tablist" aria-label="Level">
          {LEVELS.map((l) => (
            <button key={l} type="button" role="tab" aria-selected={lvl === l} className={lvl === l ? 'on' : ''} onClick={() => setLvl(l)}>{l}</button>
          ))}
        </div>
        <button type="button" className="iv-all" onClick={() => setAll(!allOpen)}>{allOpen ? 'Collapse all' : 'Expand all'}</button>
      </div>
      <input type="search" className="iv-search" placeholder="Search questions and answers" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search questions" />
      {shown.length === 0 && <p className="muted">{lvl === 'Saved' ? 'No saved questions yet. Tap the star on a question to save it.' : 'No questions match your search.'}</p>}
      <ol className="iv-list">
        {shown.map((x) => {
          const on = open.has(x.n);
          return (
            <li key={x.n} className={on ? 'open' : ''}>
              <button type="button" className="iv-q" aria-expanded={on} onClick={() => toggle(x.n)}>
                <span className="iv-n">{x.n}</span>
                <span className="iv-qt">{x.q}</span>
                <span className={`iv-lvl iv-${x.level.toLowerCase()}`}>{x.level}</span>
                <span className="iv-ch" aria-hidden="true">{on ? '−' : '+'}</span>
              </button>
              {on && (
                <div className="iv-a">
                  {!en && <p><b>Hinglish explanation</b>{x.h}</p>}
                  <p className="iv-en"><b>Interview answer (English)</b>{x.a}</p>
                  <button type="button" className={`iv-save${saved.has(`${active}:${x.n}`) ? ' on' : ''}`} onClick={() => toggleSave(x.n)}>{saved.has(`${active}:${x.n}`) ? '★ Saved for revision' : '☆ Save for revision'}</button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
