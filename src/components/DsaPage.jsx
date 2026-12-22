import { useEffect, useMemo, useState } from 'react';
import { DSA_CUR } from '../lib/dsaCur.js';
import { dsaChapters } from '../data/dsa/index.js';
import Md, { Inline } from '../lib/Md.jsx';
import { logActivity } from '../lib/activity.js';
import { pushHistory } from '../lib/history.js';
import DsaMock from './DsaMock.jsx';
import { schedule, unschedule } from '../lib/srs.js';
import { BookmarkSource, dsaId, hasBookmark, toggleBookmark, useBookmarks } from '../lib/bookmarks.js';

const g = { title: 'DSA', chapters: dsaChapters };
const dpKey = (i) => `dsa2-${i}`;
const CUR = DSA_CUR;
const SOLVED = 'dsa-solved-v1';
const loadSolved = () => { try { const v = JSON.parse(localStorage.getItem(SOLVED)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const lc = (t) => `https://leetcode.com/problemset/?search=${encodeURIComponent(t)}`;

// Sirf DSA padhne ke liye alag page: chapters, practice problems, progress.
export default function DsaPage({ done, onToggle, onHome }) {
  const [cur, setCur] = useState(() => Math.min(Math.max(parseInt(localStorage.getItem(CUR), 10) || 0, 0), g.chapters.length - 1));
  const [menu, setMenu] = useState(false);
  const [mock, setMock] = useState(false);
  const [solved, setSolved] = useState(loadSolved);
  const flip = (k) => setSolved((o) => { const n = { ...o }; if (n[k]) delete n[k]; else n[k] = 1; try { localStorage.setItem(SOLVED, JSON.stringify(n)); } catch { /* ignore */ } return n; });
  const solvedTotal = Object.keys(solved).length;
  const saved = useBookmarks();
  const ch = g.chapters[cur];
  const total = g.chapters.length;
  const count = useMemo(() => g.chapters.filter((_, i) => done[dpKey(i)]).length, [done]);
  const pct = Math.round((count / total) * 100);

  useEffect(() => {
    try { localStorage.setItem(CUR, String(cur)); } catch { /* ignore */ }
    pushHistory({ key: `d|${cur}`, title: ch.title, sub: 'DSA page', src: { kind: 'dsa', idx: cur } });
    window.scrollTo({ top: 0 });
  }, [cur, ch.title]);

  const go = (i) => { setCur(i); setMenu(false); };
  const bid = dsaId(cur);
  const practice = ch.practice || [];

  if (mock) return <div className="dsa"><DsaMock onExit={() => setMock(false)} /></div>;
  return (
    <div className="dsa">
      <header className="dsa-head">
        <button type="button" className="dsa-back" onClick={onHome}>← Home</button>
        <div className="dsa-hero">
          <span className="dsa-eyebrow">DSA ROADMAP</span>
          <h1>Data Structures &amp; Algorithms</h1>
          <p>16 chapters from fundamentals to advanced patterns, each with worked examples and practice problems.</p>
        </div>
        <ul className="dsa-stats" aria-label="Your DSA progress">
          <li><b>{count}<small>/{total}</small></b><span>Chapters read</span></li>
          <li><b>{solvedTotal}</b><span>Problems solved</span></li>
          <li><b>{pct}<small>%</small></b><span>Complete</span></li>
        </ul>
        <div className="dsa-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
        <button type="button" className="dsa-mockbtn" onClick={() => setMock(true)}>⏱ Take a mock round</button>
      </header>

      <div className="dsa-body">
        <button type="button" className="dsa-menu-btn" onClick={() => setMenu(!menu)}>☰ Chapters ({cur + 1}/{total})</button>
        <nav className={`dsa-nav${menu ? ' open' : ''}`} aria-label="DSA chapters">
          {g.chapters.map((c, i) => (
            <button key={c.title} type="button" className={i === cur ? 'on' : ''} onClick={() => go(i)}>
              <span>{done[dpKey(i)] ? '✅' : '○'}</span> {c.title.replace(/^\d+\.\s*/, '')}
            </button>
          ))}
        </nav>

        <article className="dsa-main" key={cur}>
          <p className="dsa-kicker">Chapter {cur + 1} of {total}</p>
          <h2>{ch.title.replace(/^\d+\.\s*/, '')}</h2>
          <button
            type="button"
            className={`savechap${hasBookmark(saved, bid) ? ' on' : ''}`}
            aria-pressed={hasBookmark(saved, bid)}
            onClick={() => toggleBookmark({ id: bid, type: 'chapter', title: ch.title, sub: 'DSA page', src: { kind: 'dsa', idx: cur } })}
          >
            {hasBookmark(saved, bid) ? '★ Saved' : '☆ Save chapter'}
          </button>
          {ch.topics && <div className="dsa-topics"><b>Covers:</b> {ch.topics.map((t) => <span key={t}>{t}</span>)}</div>}
          {ch.def && <div className="defbox"><b>Interview definition</b><p><Inline text={ch.def} /></p></div>}
          <BookmarkSource.Provider value={{ src: { kind: 'dsa', idx: cur }, title: `DSA: ${ch.title}` }}>
            <Md lines={ch.lines} hl={{ ctx: `d|${cur}`, src: { kind: 'dsa', idx: cur } }} />
          </BookmarkSource.Provider>

          {practice.length > 0 && (
            <section className="dsa-practice">
              <h3>Practice problems <small className="muted">({practice.filter(([t]) => solved[`${cur}|${t}`]).length}/{practice.length} solved)</small></h3>
              <ul>
                {practice.map(([t, d]) => (
                  <li key={t} className={solved[`${cur}|${t}`] ? 'dsa-solved' : ''}>
                    <input type="checkbox" aria-label={`Solved: ${t}`} checked={!!solved[`${cur}|${t}`]} onChange={() => { flip(`${cur}|${t}`); if (!solved[`${cur}|${t}`]) logActivity(); }} />
                    <a href={lc(t)} target="_blank" rel="noopener noreferrer">{t}</a>
                    <span className={`dsa-d dsa-${d.toLowerCase()}`}>{d}</span>
                  </li>
                ))}
              </ul>
              <p className="muted">Links open a LeetCode search in a new tab.</p>
            </section>
          )}

          <label className="cp done-btn">
            <input type="checkbox" checked={!!done[dpKey(cur)]} onChange={(e) => { onToggle(dpKey(cur), e.target.checked); if (e.target.checked) { logActivity(); schedule({ id: `dsa|${cur}`, kind: 'dsa', idx: cur, title: ch.title, sub: 'DSA chapter' }); } else unschedule(`dsa|${cur}`); }} />
            <span>I read this chapter</span>
          </label>
          <div className="drawer-pager">
            <button type="button" disabled={cur === 0} onClick={() => go(cur - 1)}>← Previous</button>
            <button type="button" disabled={cur === total - 1} onClick={() => go(cur + 1)}>Next →</button>
          </div>
        </article>
      </div>
    </div>
  );
}
