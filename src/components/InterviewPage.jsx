import { useEffect, useMemo, useState } from 'react';
import { ALL, FIELDS, TECHS, loadQuestions } from '../data/interview/index.js';

const KEY = 'interview-last-v1';
const all = [...FIELDS, ...TECHS, ALL];
const nameOf = (id) => all.find((x) => x.id === id)?.name || id;
const LEVELS = ['All', 'Basic', 'Intermediate', 'Advanced'];

// Interview prep: category par tap -> 50 Q&A (basic se advanced), tap karke answer dekho.
export default function InterviewPage({ onHome }) {
  const [pick, setPick] = useState(() => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } });
  const [active, setActive] = useState(null);
  const [qs, setQs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lvl, setLvl] = useState('All');
  const [open, setOpen] = useState(() => new Set());

  useEffect(() => { window.scrollTo({ top: 0 }); }, [active]);

  const enter = async (pick) => {
    try { localStorage.setItem(KEY, pick); } catch { /* ignore */ }
    setPick(pick);
    setLoading(true);
    const data = await loadQuestions(pick);
    setQs(data);
    setOpen(new Set());
    setLvl('All');
    setActive(pick);
    setLoading(false);
  };
  const shown = useMemo(() => qs.map((x, i) => ({ ...x, n: i + 1 })).filter((x) => lvl === 'All' || x.level === lvl), [qs, lvl]);
  const toggle = (n) => setOpen((s) => { const t = new Set(s); if (t.has(n)) t.delete(n); else t.add(n); return t; });
  const allOpen = shown.length > 0 && shown.every((x) => open.has(x.n));
  const setAll = (v) => setOpen(v ? new Set(shown.map((x) => x.n)) : new Set());

  const Chip = ({ item }) => (
    <button type="button" className={`iv-chip${pick === item.id ? ' on' : ''}`} disabled={loading} onClick={() => enter(item.id)}>
      <b>{item.name}</b>
      {item.desc && <small>{item.desc}</small>}
    </button>
  );

  if (!active) {
    return (
      <div className="iv">
        <header className="iv-head">
          <button type="button" className="dsa-back" onClick={onHome}>← Home</button>
          <div>
            <h1>Interview preparation</h1>
            <p>Tap your tech field or language to open it. You get 50 questions, from basic to advanced, with a Hinglish explanation and a professional English answer.</p>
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
      <header className="iv-head">
        <button type="button" className="dsa-back" onClick={() => setActive(null)}>← Categories</button>
        <div>
          <h1>{nameOf(active)} interview questions</h1>
          <p>50 questions, basic to advanced. Tap a question to reveal the answer.</p>
        </div>
      </header>
      <div className="iv-bar">
        <div className="iv-lv" role="tablist" aria-label="Level">
          {LEVELS.map((l) => (
            <button key={l} type="button" role="tab" aria-selected={lvl === l} className={lvl === l ? 'on' : ''} onClick={() => setLvl(l)}>{l}</button>
          ))}
        </div>
        <button type="button" className="iv-all" onClick={() => setAll(!allOpen)}>{allOpen ? 'Collapse all' : 'Expand all'}</button>
      </div>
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
                  <p><b>Hinglish explanation</b>{x.h}</p>
                  <p className="iv-en"><b>Interview answer (English)</b>{x.a}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
