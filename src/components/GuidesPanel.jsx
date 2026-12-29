import { useEffect, useMemo, useRef, useState } from 'react';
import { tr } from '../lib/lang.js';
import { pushHistory } from '../lib/history.js';
import { useLang } from '../lib/readtools.js';
import { guides, topicGuides } from '../data/deep/index.js';
import { logActivity, setLastRead, useActivity } from '../lib/activity.js';
import Md, { GuideNav, Inline } from '../lib/Md.jsx';
import { chapterDefs } from '../data/deep/defs.js';
import { BookmarkSource, chapterId, hasBookmark, toggleBookmark, useBookmarks } from '../lib/bookmarks.js';
import GuideIcon from './GuideIcon.jsx';
import ReadingControls from './ReadingControls.jsx';
import { getPos, savePos, setReader, useReader } from '../lib/reader.js';
import { readMinutes } from '../lib/readtools.js';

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
  const rd = useReader();
  const [sheet, setSheet] = useState(false);
  const [navOpen, setNavOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 820);
  const [hide, setHide] = useState(false);
  const [prog, setProg] = useState(0);
  const art = useRef(null);
  const navRef = useRef(null);
  const lastTop = useRef(0);
  const posKey = openId ? `${openId}|${cur}` : '';

  // chapter badalne par: pichli position par wapas, nahi to top
  useEffect(() => {
    if (!posKey) return undefined;
    const el = art.current;
    if (!el) return undefined;
    const f = getPos(posKey);
    const go = () => { el.scrollTop = f > 0.02 ? f * Math.max(0, el.scrollHeight - el.clientHeight) : 0; };
    go();
    const t = setTimeout(go, 350);
    setHide(false); setProg(f);
    return () => clearTimeout(t);
  }, [posKey]);

  // active chapter ko sidebar me scroll karke dikhao
  useEffect(() => { navRef.current?.querySelector('button.on')?.scrollIntoView({ block: 'nearest' }); }, [cur, openId, navOpen]);

  const onScroll = (e) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    const frac = max > 0 ? el.scrollTop / max : 0;
    setProg(frac);
    const dy = el.scrollTop - lastTop.current;
    if (Math.abs(dy) > 10) { setHide(dy > 0 && el.scrollTop > 120); lastTop.current = el.scrollTop; }
    if (posKey) { clearTimeout(onScroll.t); onScroll.t = setTimeout(() => savePos(posKey, frac), 400); }
  };
  const chapterGo = (i) => { setCur(i); if (window.innerWidth <= 820) setNavOpen(false); };
  const nextCh = g && cur < g.chapters.length - 1 ? g.chapters[cur + 1] : null;
  const prevCh = g && cur > 0 ? g.chapters[cur - 1] : null;
  const strip = (t) => t.replace(/^\d+\.\s*/, '');

  return (
    <div className="drawer-wrap">
      <div className="drawer-back" onClick={onClose} />
      <aside className={`drawer${g ? ' edu rd' : ''}${rd.focus ? ' focus' : ''}${navOpen ? ' nav-open' : ''}`} role="dialog" aria-label="Guides">
        {g && (
          <>
            <div className="rd-progress" aria-hidden="true"><i style={{ transform: `scaleX(${prog})` }} /></div>
            <header className={`rd-head${hide ? ' hide' : ''}`}>
              <button type="button" className="rd-ib rd-menu" onClick={() => setNavOpen(!navOpen)} aria-label="Chapters" aria-expanded={navOpen}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
              </button>
              <button type="button" className="rd-ib rd-back" onClick={() => { setTrail([]); setOpenId(null); }} aria-label="All guides">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <div className="rd-title"><span>{g.title}</span><b>{strip(ch.title)}</b></div>
              <button type="button" className={`rd-ib${hasBookmark(saved, chapterId(openId, cur)) ? ' on' : ''}`} aria-label="Bookmark chapter" aria-pressed={hasBookmark(saved, chapterId(openId, cur))} onClick={() => toggleBookmark({ id: chapterId(openId, cur), type: 'chapter', title: ch.title, sub: g.title, src: { kind: 'chapter', guide: openId, idx: cur } })}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill={hasBookmark(saved, chapterId(openId, cur)) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M6 4h12v17l-6-4-6 4z" /></svg>
              </button>
              <button type="button" className="rd-ib" onClick={onClose} aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            </header>
          </>
        )}
        <div className="drawer-head dsa-head g-hero">
          <button type="button" className="x" onClick={onClose} aria-label="Close">✕</button>
          {g ? (
            <button type="button" className="dsa-back" onClick={() => { setTrail([]); setOpenId(null); }}>← All guides</button>
          ) : null}
          <div className="dsa-hero">
            <span className="dsa-eyebrow">{g ? 'GUIDE' : 'GUIDES A TO Z'}</span>
            <h3 className="drawer-title">{g ? <><GuideIcon id={openId} size={26} /> {g.title}</> : 'Guides: A to Z'}</h3>
            <p>{g ? `Chapter ${cur + 1} of ${g.chapters.length}` : tr('Pick a chapter and read it like a book.', 'Ek chapter chuno aur kitaab ki tarah padho.')}</p>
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

        {!g && <ReadingControls />}

        {!g && (
          <div className="glist">
            {lastGuide && guides[lastGuide.id] && !q && (
              <button type="button" className="resume" onClick={() => open(lastGuide.id, lastGuide.cur)}>
                ▶ {tr('Resume:', 'Wahin se padho:')} {guides[lastGuide.id].title}, {guides[lastGuide.id].chapters[Math.min(lastGuide.cur, guides[lastGuide.id].chapters.length - 1)].title}
              </button>
            )}
            <input type="search" className="gsearch" placeholder="🔍 Search guides (SQL, Python...)" value={q} onChange={(e) => setQ(e.target.value)} />
            {mine.filter(match).length > 0 && (
              <>
                <h4 className="gsec">{tr('For this track', 'Is track ke liye')}</h4>
                {mine.filter(match).map((id) => <Card key={id} id={id} />)}
              </>
            )}
            {others.filter(match).length > 0 && (
              <>
                <h4 className="gsec">{tr('All other guides', 'Baaki sab guides')}</h4>
                {others.filter(match).map((id) => <Card key={id} id={id} />)}
              </>
            )}
          </div>
        )}

        {g && (
          <div className="drawer-body">
            {navOpen && <div className="rd-scrim" onClick={() => setNavOpen(false)} />}
            <nav className="drawer-nav" ref={navRef} aria-label="Chapters">
              <div className="edu-prog"><b>{g.title}</b><div className="edu-bar"><i style={{ width: gPct + '%' }} /></div><span>{gDone}/{g.chapters.length} chapters · {gPct}%</span></div>
              <input type="search" className="edu-search" placeholder="Search chapters" value={cq} onChange={(e) => setCq(e.target.value)} />
              {g.chapters.map((c, i) => (!cq || c.title.toLowerCase().includes(cq.toLowerCase())) && (
                <button type="button" key={i} className={i === cur ? 'on' : ''} aria-current={i === cur ? 'page' : undefined} onClick={() => chapterGo(i)}>
                  <span className={`edu-dot${done[dpKey(openId, i)] ? ' ok' : i === cur ? ' cur' : ''}`}>{done[dpKey(openId, i)] ? '✓' : i + 1}</span>
                  <em>{strip(c.title)}</em>
                </button>
              ))}
            </nav>
            <article className="drawer-chapter rd-article" ref={art} onScroll={onScroll} key={`${openId}-${cur}`}>
              <div className="rd-col">
                {trail.length > 0 && guides[trail[trail.length - 1].id] && (
                  <button type="button" className="backjump" onClick={back}>← Back to {guides[trail[trail.length - 1].id].chapters[trail[trail.length - 1].cur]?.title}</button>
                )}
                <div className="edu-crumb"><span>{g.title}</span> › <span>Chapter {cur + 1}</span></div>
                <div className="rd-meta"><span>Chapter {cur + 1} of {g.chapters.length}</span><span>·</span><span>{readMinutes(ch.lines)} min read</span></div>
                <h1 className="rd-h1">{strip(ch.title)}</h1>
                {(ch.def || chapterDefs[openId]?.[cur]) && <div className={`defbox${lang === 'en' ? ' emph' : ''}`}><b>Interview definition</b><p><Inline text={ch.def || chapterDefs[openId][cur]} /></p></div>}
                <GuideNav.Provider value={jump}>
                  <BookmarkSource.Provider value={{ src: { kind: 'chapter', guide: openId, idx: cur }, title: `${g.title}: ${ch.title}` }}>
                    <Md lines={ch.lines} hl={{ ctx: `c|${openId}|${cur}`, src: { kind: 'chapter', guide: openId, idx: cur } }} />
                  </BookmarkSource.Provider>
                </GuideNav.Provider>
                <div className="rdx-end">
                  <label className={`rd-complete${done[dpKey(openId, cur)] ? ' on' : ''}`}>
                    <input type="checkbox" checked={!!done[dpKey(openId, cur)]} onChange={(e) => { onToggle(dpKey(openId, cur), e.target.checked); if (e.target.checked) logActivity(); }} />
                    <span>{done[dpKey(openId, cur)] ? 'Chapter complete' : 'Mark chapter as complete'}</span>
                  </label>
                  <div className="rd-pager">
                    <button type="button" disabled={!prevCh} onClick={() => setCur(cur - 1)}><small>Previous</small><b>{prevCh ? strip(prevCh.title) : '-'}</b></button>
                    <button type="button" className="next" disabled={!nextCh} onClick={() => setCur(cur + 1)}><small>Next</small><b>{nextCh ? strip(nextCh.title) : 'End of guide'}</b></button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        )}
      </aside>
    </div>
  );
}
