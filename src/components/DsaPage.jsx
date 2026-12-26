import { useEffect, useMemo, useState } from 'react';
import { DSA_CUR } from '../lib/dsaCur.js';
import { dsaChapters } from '../data/dsa/index.js';
import Md, { Inline } from '../lib/Md.jsx';
import { logActivity } from '../lib/activity.js';
import { pushHistory } from '../lib/history.js';
import DsaMock from './DsaMock.jsx';
import DsaCourse from './DsaCourse.jsx';
import { TERMS } from '../data/dsa/terms.js';
import { schedule, unschedule } from '../lib/srs.js';
import { BookmarkSource, dsaId, hasBookmark, toggleBookmark, useBookmarks } from '../lib/bookmarks.js';

const g = { title: 'DSA', chapters: dsaChapters };
const dpKey = (i) => `dsa2-${i}`;
const CUR = DSA_CUR;
const SOLVED = 'dsa-solved-v1';
const loadSolved = () => { try { const v = JSON.parse(localStorage.getItem(SOLVED)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const lc = (t) => `https://leetcode.com/problemset/?search=${encodeURIComponent(t)}`;

function TermPopup({ term, onClose }) {
  const e = TERMS[term];
  useEffect(() => {
    const b = document.body, h = document.documentElement;
    const p = [b.style.overflow, b.style.paddingRight, h.style.overflow, b.style.position, b.style.top, b.style.width];
    const y = window.scrollY, sw = window.innerWidth - h.clientWidth;
    h.style.overflow = 'hidden'; b.style.overflow = 'hidden';
    b.style.position = 'fixed'; b.style.top = '-' + y + 'px'; b.style.width = '100%';
    if (sw > 0) b.style.paddingRight = sw + 'px';
    const box = () => document.querySelector('.tp-box');
    const stop = (ev) => {
      const bx = box();
      if (!bx || !bx.contains(ev.target)) { ev.preventDefault(); return; }
      if (ev.type === 'wheel') {
        const up = ev.deltaY < 0;
        if ((up && bx.scrollTop <= 0) || (!up && bx.scrollTop + bx.clientHeight >= bx.scrollHeight - 1)) ev.preventDefault();
      }
    };
    const k = (ev) => { if (ev.key === 'Escape') onClose(); };
    document.addEventListener('wheel', stop, { passive: false });
    document.addEventListener('touchmove', stop, { passive: false });
    window.addEventListener('keydown', k);
    return () => {
      b.style.overflow = p[0]; b.style.paddingRight = p[1]; h.style.overflow = p[2]; b.style.position = p[3]; b.style.top = p[4]; b.style.width = p[5];
      window.scrollTo(0, y);
      document.removeEventListener('wheel', stop); document.removeEventListener('touchmove', stop); window.removeEventListener('keydown', k);
    };
  }, [onClose]);
  return (
    <div className="tp-back" onClick={onClose}>
      <div className="tp-box" role="dialog" aria-modal="true" aria-label={term} onClick={(ev) => ev.stopPropagation()}>
        <button type="button" className="tp-x" aria-label="Close" onClick={onClose}>✕</button>
        <h3>{term}</h3>
        {e ? (<>
          <h4>Ye kya hai?</h4><p>{e[0]}</p>
          <h4>Kyu use hota hai?</h4><p>{e[1]}</p>
          <h4>Example</h4><p>{e[2]}</p>
          {e[3] && <pre className="code">{e[3]}</pre>}
        </>) : <p>Is topic ki detail neeche chapter me hai.</p>}
      </div>
    </div>
  );
}

// Sirf DSA padhne ke liye alag page: chapters, practice problems, progress.
export default function DsaPage({ done, onToggle, onHome }) {
  const [cur, setCur] = useState(() => Math.min(Math.max(parseInt(localStorage.getItem(CUR), 10) || 0, 0), g.chapters.length - 1));
  const [menu, setMenu] = useState(false);
  const [mock, setMock] = useState(false);
  const [course, setCourse] = useState(false);
  const [term, setTerm] = useState(null);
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

  if (course) return <div className="dsa"><DsaCourse onExit={() => setCourse(false)} /></div>;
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
        <button type="button" className="dsa-mockbtn" onClick={() => setCourse(true)}>🎓 Start the DSA course</button>
        <button type="button" className="dsa-mockbtn" onClick={() => setMock(true)}>⏱ Take a mock round</button>
      </header>

      <div className="dsa-body edu">
        <button type="button" className="dsa-menu-btn" onClick={() => setMenu(!menu)}>☰ Chapters ({cur + 1}/{total})</button>
        <nav className={`dsa-nav${menu ? ' open' : ''}`} aria-label="DSA chapters">
          {g.chapters.map((c, i) => (
            <button key={c.title} type="button" className={i === cur ? 'on' : ''} onClick={() => go(i)}>
              <span className={`edu-dot${done[dpKey(i)] ? ' ok' : ''}`}>{done[dpKey(i)] ? '✓' : i + 1}</span>
              <em>{c.title.replace(/^\d+\.\s*/, '')}</em>
            </button>
          ))}
        </nav>

        {term && <TermPopup term={term} onClose={() => setTerm(null)} />}
        <article className="dsa-main book" key={cur}>
          <div className="edu-crumb"><span>DSA</span> › <span>Chapter {cur + 1} of {total}</span></div>
          <h2>{ch.title.replace(/^\d+\.\s*/, '')}</h2>
          <button
            type="button"
            className={`savechap${hasBookmark(saved, bid) ? ' on' : ''}`}
            aria-pressed={hasBookmark(saved, bid)}
            onClick={() => toggleBookmark({ id: bid, type: 'chapter', title: ch.title, sub: 'DSA page', src: { kind: 'dsa', idx: cur } })}
          >
            {hasBookmark(saved, bid) ? '★ Saved' : '☆ Save chapter'}
          </button>
          {ch.topics && <div className="dsa-topics"><b>Covers:</b> {ch.topics.map((t) => <button type="button" key={t} className="dsa-chip" onClick={() => setTerm(t)}>{t}</button>)}</div>}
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
