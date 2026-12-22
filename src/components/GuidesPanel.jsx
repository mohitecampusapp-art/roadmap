import { useEffect, useMemo, useState } from 'react';
import { guides, topicGuides } from '../data/deep/index.js';
import { logActivity, setLastRead, useActivity } from '../lib/activity.js';
import Md, { Inline } from '../lib/Md.jsx';
import { chapterDefs } from '../data/deep/defs.js';
import GuideIcon from './GuideIcon.jsx';
import ReadingControls from './ReadingControls.jsx';

export const dpKey = (id, i) => `dp-${id}-${i}`;

const doneCount = (id, done) => guides[id].chapters.filter((_, i) => done[dpKey(id, i)]).length;

// Top-right "Guides" se khulne wala off-canvas: pehle saare guides ki list, phir ek guide ke chapters.
export default function GuidesPanel({ trackId, done, onToggle, onClose, startId }) {
  const [openId, setOpenId] = useState(startId || null);
  const [cur, setCur] = useState(0);
  const [q, setQ] = useState('');
  const lastGuide = useActivity().last.guide;

  // Kaun sa guide/chapter khula hai, yaad rakho
  useEffect(() => {
    if (openId) setLastRead('guide', { id: openId, cur });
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
                {chapterDefs[openId]?.[cur] && <div className="defbox"><b>Interview definition</b><p><Inline text={chapterDefs[openId][cur]} /></p></div>}
                <Md lines={ch.lines} />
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
