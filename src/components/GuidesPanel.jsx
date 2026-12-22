import { useEffect, useMemo, useState } from 'react';
import ReadTools from './ReadTools.jsx';
import { pushHistory } from '../lib/history.js';
import { useLang } from '../lib/readtools.js';
import { guides, topicGuides } from '../data/deep/index.js';
import { logActivity, setLastRead, useActivity } from '../lib/activity.js';
import Md, { Inline } from '../lib/Md.jsx';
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
  const [openId, setOpenId] = useState(startId || null);
  const [cur, setCur] = useState(startId && Number.isInteger(startChapter) ? startChapter : 0);
  const [q, setQ] = useState('');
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

  const Card = ({ id }) => {
    const g = guides[id];
    const n = doneCount(id, done);
    return (
      <button type="button" className="gcard" onClick={() => open(id)}>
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
  const ch = g?.chapters[cur];

  return (
    <div className="drawer-wrap">
      <div className="drawer-back" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label="Guides">
        <div className="drawer-head">
          <div>
            {g ? (
              <button type="button" className="backlink" onClick={() => setOpenId(null)}>← All guides</button>
            ) : null}
            <h3 className="drawer-title">{g ? <><GuideIcon id={openId} size={26} /> {g.title}</> : 'Guides: A to Z'}</h3>
            <div className="muted">{g ? g.intro : `${all.length} guides. Pick a chapter, read it, tick it.`}</div>
          </div>
          <button type="button" className="x" onClick={onClose} aria-label="Close">✕</button>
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
            <div className="bar big">
              <i style={{ width: `${(doneCount(openId, done) / g.chapters.length) * 100}%` }} />
            </div>
            <div className="muted drawer-count">{doneCount(openId, done)}/{g.chapters.length} chapters complete</div>
            <div className="drawer-body">
              <nav className="drawer-nav">
                {g.chapters.map((c, i) => (
                  <button type="button" key={i} className={i === cur ? 'on' : ''} onClick={() => setCur(i)}>
                    <span>{done[dpKey(openId, i)] ? '✅' : '○'}</span> {c.title}
                  </button>
                ))}
              </nav>
              <article className="drawer-chapter" key={`${openId}-${cur}`}>
                <h4>{ch.title}</h4>
                <button
                  type="button"
                  className={`savechap${hasBookmark(saved, chapterId(openId, cur)) ? ' on' : ''}`}
                  aria-pressed={hasBookmark(saved, chapterId(openId, cur))}
                  onClick={() => toggleBookmark({ id: chapterId(openId, cur), type: 'chapter', title: ch.title, sub: g.title, src: { kind: 'chapter', guide: openId, idx: cur } })}
                >
                  {hasBookmark(saved, chapterId(openId, cur)) ? '★ Saved' : '☆ Save chapter'}
                </button>
                <ReadTools lines={ch.lines} def={chapterDefs[openId]?.[cur]} />
                {chapterDefs[openId]?.[cur] && <div className={`defbox${lang === 'en' ? ' emph' : ''}`}><b>Interview definition</b><p><Inline text={chapterDefs[openId][cur]} /></p></div>}
                <BookmarkSource.Provider value={{ src: { kind: 'chapter', guide: openId, idx: cur }, title: `${g.title}: ${ch.title}` }}>
                  <Md lines={ch.lines} hl={{ ctx: `c|${openId}|${cur}`, src: { kind: 'chapter', guide: openId, idx: cur } }} />
                </BookmarkSource.Provider>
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
