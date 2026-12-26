import { useEffect, useMemo, useState } from 'react';
import { pushHistory } from '../lib/history.js';
import { useLang } from '../lib/readtools.js';
import { guides, topicGuides } from '../data/deep/index.js';
import { logActivity, setLastRead, useActivity } from '../lib/activity.js';
import Md, { GuideNav, Inline } from '../lib/Md.jsx';
import { chapterDefs } from '../data/deep/defs.js';
import { BookmarkSource, chapterId, hasBookmark, toggleBookmark, useBookmarks } from '../lib/bookmarks.js';
import GuideIcon from './GuideIcon.jsx';
import ReadingControls from './ReadingControls.jsx';

export const dpKey = (id, i) => `dp-${id}-${i}`;

const doneCount = (id, done) => guides[id].chapters.filter((_, i) => done[dpKey(id, i)]).length;

// Top-right "Guides" se khulne wala off-canvas: pehle saare guides ki list, phir ek guide ke chapters.
export default function GuidesPanel({ trackId, done, onToggle, onClose, startId, startChapter }) {
  const saved = useBookmarks();
  const lang = useLang();
  const [trail, setTrail] = useState([]); // map se jump karne par wapas jaane ke liye
  const [openId, setOpenId] = useState(startId || null);
  const [cur, setCur] = useState(startId && Number.isInteger(startChapter) ? startChapter : 0);
  const [q, setQ] = useState('');
  const [cq, setCq] = useState('');
  const lastGuide = useActivity().last.guide;

  // Kaun sa guide/chapter khula hai, yaad rakho
  useEffect(() => {
    if (openId) setLastRead('guide', { id: openId, cur });
    if (openId && guides[openId]?.chapters[cur]) pushHistory({ key: `c|${openId}|${cur}`, title: guides[openId].chapters[cur].title, sub: guides[openId].title, src: { kind: 'chapter', guide: openId, idx: cur } });
  }, [openId, cur]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const mine = useMemo(() => {
    const s = new Set();
    Object.entries(topicGuides).forEach(([k, ids]) => k.startsWith(`${trackId}-`) && ids.forEach((i) => s.add(i)));
    return [...s];
  }, [trackId]);
  const all = Object.keys(guides);
  const others = all.filter((id) => !mine.includes(id));
  const match = (id) => !q || `${guides[id].title} ${guides[id].intro}`.toLowerCase().includes(q.toLowerCase());

  const open = (id, chapter) => {
    setOpenId(id);
    const saved = lastGuide && lastGuide.id === id ? lastGuide.cur : 0;
    setCur(Math.min(chapter ?? saved, guides[id].chapters.length - 1));
  };

  const jump = (id, i) => { setTrail((t) => [...t, { id: openId, cur }]); open(id, i); };
  const back = () => {
    const last = trail[trail.length - 1];
    if (!last) return;
    setTrail((t) => t.slice(0, -1));
    setOpenId(last.id);
    setCur(last.cur);
  };

  const Card = ({ id }) => {
    const g = guides[id];
    const n = doneCount(id, done);
    return (
      <button type="button" className="gcard" onClick={() => { setTrail([]); open(id); }}>
        <div className="gcard-top">
          <GuideIcon id={id} size={30} />
          <b>{g.title}</b>
          <span>{n}/{g.chapters.length}</span>
        </div>
        <div className="gcard-intro">{g.intro}</div>
        <div className="bar"><i style={{ width: `${(n / g.chapters.length) * 100}%` }} /></div>
      </button>
    );
  };

  const g = openId ? guides[openId] : null;
  const gDone = g ? doneCount(openId, done) : 0;
  const gPct = g ? Math.round((gDone / g.chapters.length) * 100) : 0;
  const totalCh = all.reduce((n, id) => n + guides[id].chapters.length, 0);
  const totalDone = all.reduce((n, id) => n + doneCount(id, done), 0);
  const ch = g?.chapters[cur];

  return (
    <div className="drawer-wrap">
      <div className="drawer-back" onClick={onClose} />
      <aside className={`drawer${g ? ' edu' : ''}`} role="dialog" aria-label="Guides">
        {g && (
          <div className="edu-top">
            <button type="button" className="edu-back" onClick={() => { setTrail([]); setOpenId(null); }} aria-label="All guides">←</button>
            <GuideIcon id={openId} size={22} />
            <b className="edu-gt">{g.title}</b>
            <span className="edu-pct">{gPct}%</span>
            <button type="button" className="edu-x" onClick={onClose} aria-label="Close">✕</button>
          </div>
        )}
        <div className="drawer-head dsa-head g-hero">
          <button type="button" className="x" onClick={onClose} aria-label="Close">✕</button>
          {g ? (
            <button type="button" className="dsa-back" onClick={() => { setTrail([]); setOpenId(null); }}>← All guides</button>
          ) : null}
          <div className="dsa-hero">
            <span className="dsa-eyebrow">{g ? 'GUIDE' : 'GUIDES A TO Z'}</span>
            <h3 className="drawer-title">{g ? <><GuideIcon id={openId} size={26} /> {g.title}</> : 'Guides: A to Z'}</h3>
            <p>{g ? `Chapter ${cur + 1} of ${g.chapters.length}` : 'Ek chapter chuno aur kitaab ki tarah padho.'}</p>
          </div>
          {!g && (
          <ul className="dsa-stats">
            <>
                <li><b>{all.length}</b><span>Guides</span></li>
                <li><b>{totalCh}</b><span>Chapters</span></li>
                <li><b>{totalDone}</b><span>Chapters done</span></li>
              </>
          </ul>
          )}
          <div className="dsa-bar" aria-hidden="true"><i style={{ width: `${g ? gPct : totalCh ? Math.round((totalDone / totalCh) * 100) : 0}%` }} /></div>
        </div>

        <ReadingControls />

        {!g && (
          <div className="glist">
            {lastGuide && guides[lastGuide.id] && !q && (
              <button type="button" className="resume" onClick={() => open(lastGuide.id, lastGuide.cur)}>
                ▶ Wahin se padho: {guides[lastGuide.id].title}, {guides[lastGuide.id].chapters[Math.min(lastGuide.cur, guides[lastGuide.id].chapters.length - 1)].title}
              </button>
            )}
            <input type="search" className="gsearch" placeholder="🔍 Search guides (SQL, Python...)" value={q} onChange={(e) => setQ(e.target.value)} />
            {mine.filter(match).length > 0 && (
              <>
                <h4 className="gsec">Is track ke liye</h4>
                {mine.filter(match).map((id) => <Card key={id} id={id} />)}
              </>
            )}
            {others.filter(match).length > 0 && (
              <>
                <h4 className="gsec">Baaki sab guides</h4>
                {others.filter(match).map((id) => <Card key={id} id={id} />)}
              </>
            )}
          </div>
        )}

        {g && (
          <>
            <div className="drawer-body">
              <nav className="drawer-nav">
                <div className="edu-prog"><div className="edu-bar"><i style={{ width: gPct + '%' }} /></div><span>{gDone}/{g.chapters.length} done</span></div>
                <input type="search" className="edu-search" placeholder="Search chapters" value={cq} onChange={(e) => setCq(e.target.value)} />
                {g.chapters.map((c, i) => (!cq || c.title.toLowerCase().includes(cq.toLowerCase())) && (
                  <button type="button" key={i} className={i === cur ? 'on' : ''} onClick={() => setCur(i)}>
                    <span className={`edu-dot${done[dpKey(openId, i)] ? ' ok' : ''}`}>{done[dpKey(openId, i)] ? '✓' : i + 1}</span>
                    <em>{c.title.replace(/^\d+\.\s*/, '')}</em>
                  </button>
                ))}
              </nav>
              <article className="drawer-chapter" key={`${openId}-${cur}`}>
                {trail.length > 0 && guides[trail[trail.length - 1].id] && (
                  <button type="button" className="backjump" onClick={back}>
                    ← Back to {guides[trail[trail.length - 1].id].chapters[trail[trail.length - 1].cur]?.title}
                  </button>
                )}
                <div className="edu-crumb"><span>Guides</span> › <span>{g.title}</span> › <span>Chapter {cur + 1}</span></div>
                <h4>{ch.title.replace(/^\d+\.\s*/, '')}</h4>
                <button
                  type="button"
                  className={`savechap${hasBookmark(saved, chapterId(openId, cur)) ? ' on' : ''}`}
                  aria-pressed={hasBookmark(saved, chapterId(openId, cur))}
                  onClick={() => toggleBookmark({ id: chapterId(openId, cur), type: 'chapter', title: ch.title, sub: g.title, src: { kind: 'chapter', guide: openId, idx: cur } })}
                >
                  {hasBookmark(saved, chapterId(openId, cur)) ? '★ Saved' : '☆ Save chapter'}
                </button>
                {(ch.def || chapterDefs[openId]?.[cur]) && <div className={`defbox${lang === 'en' ? ' emph' : ''}`}><b>Interview definition</b><p><Inline text={ch.def || chapterDefs[openId][cur]} /></p></div>}
                <GuideNav.Provider value={jump}>
                <BookmarkSource.Provider value={{ src: { kind: 'chapter', guide: openId, idx: cur }, title: `${g.title}: ${ch.title}` }}>
                  <Md lines={ch.lines} hl={{ ctx: `c|${openId}|${cur}`, src: { kind: 'chapter', guide: openId, idx: cur } }} />
                </BookmarkSource.Provider>
                </GuideNav.Provider>
                <label className="cp done-btn">
                  <input type="checkbox" checked={!!done[dpKey(openId, cur)]} onChange={(e) => { onToggle(dpKey(openId, cur), e.target.checked); if (e.target.checked) logActivity(); }} />
                  <span>I read this chapter</span>
                </label>
                <div className="drawer-pager">
                  <button type="button" disabled={cur === 0} onClick={() => setCur(cur - 1)}>← Previous</button>
                  <button type="button" disabled={cur === g.chapters.length - 1} onClick={() => setCur(cur + 1)}>Next →</button>
                </div>
              </article>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
