import { useEffect, useRef, useState } from 'react';
import Task from './Task.jsx';
import { taskKey } from '../lib/game.js';
import { setOpenTopic, useOpenTopic } from '../lib/openTopic.js';
import { getPos, savePos, setReader, useReader } from '../lib/reader.js';
import { readMinutes } from '../lib/readtools.js';
import { setLastRead, logActivity } from '../lib/activity.js';
import { pushHistory } from '../lib/history.js';
import { BookmarkSource, hasBookmark, toggleBookmark, topicId, useBookmarks } from '../lib/bookmarks.js';

// Roadmap ke topic ka reader: bilkul Guides reader jaisa (header, sidebar, article, pager).
export default function TrackReader({ track, stats, state }) {
  const cur = useOpenTopic();
  const { checks, notes } = state;
  const rd = useReader();
  const saved = useBookmarks();
  const [sheet, setSheet] = useState(false);
  const [navOpen, setNavOpen] = useState(() => window.innerWidth > 820);
  const [hide, setHide] = useState(false);
  const [prog, setProg] = useState(0);
  const [cq, setCq] = useState('');
  const art = useRef(null);
  const navRef = useRef(null);
  const lastTop = useRef(0);
  const saveT = useRef(0);

  const flat = track.phases.flatMap((ph, pi) => ph.tasks.map((t, i) => ({ ph, pi, t, i })));
  const pos = cur ? flat.findIndex((x) => x.ph.n === cur.phase && x.i === cur.idx) : -1;
  const it = pos >= 0 ? flat[pos] : null;
  const posKey = it ? `${track.id}|${it.ph.n}|${it.i}` : '';

  useEffect(() => {
    if (!it) return undefined;
    setLastRead(track.id, { phase: it.ph.n, idx: it.i, panel: 'n' });
    pushHistory({ key: `t|${track.id}|${it.ph.n}|${it.i}`, title: it.t.t, src: { kind: 'topic', track: track.id, p: it.ph.n, i: it.i, panel: 'n' } });
    return undefined;
  }, [posKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!it) return undefined;
    const k = (e) => e.key === 'Escape' && !sheet && setOpenTopic(null);
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [!!it, sheet]); // eslint-disable-line react-hooks/exhaustive-deps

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
  useEffect(() => { navRef.current?.querySelector('button.on')?.scrollIntoView({ block: 'nearest' }); }, [posKey, navOpen]);

  if (!it) return null;
  const { ph, pi, t, i } = it;
  const locked = (x) => !!stats.phases[x.pi]?.locked;
  const done = (x) => !!checks[taskKey(x.ph.n, x.i)];
  const total = flat.length;
  const doneN = flat.filter(done).length;
  const pct = total ? Math.round((doneN / total) * 100) : 0;
  const go = (x) => { if (locked(x)) return; setOpenTopic({ phase: x.ph.n, idx: x.i }); if (window.innerWidth <= 820) setNavOpen(false); };
  const prev = pos > 0 ? flat[pos - 1] : null;
  const next = pos < flat.length - 1 ? flat[pos + 1] : null;
  const lines = [...(t.n || []), ...(t.f || [])];
  const bid = topicId(track.id, ph.n, i);
  const isSaved = hasBookmark(saved, bid);
  const bsrc = { src: { kind: 'topic', track: track.id, p: ph.n, i }, title: t.t };

  const onScroll = (e) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    const frac = max > 0 ? el.scrollTop / max : 0;
    setProg(frac);
    const dy = el.scrollTop - lastTop.current;
    if (Math.abs(dy) > 10) { setHide(dy > 0 && el.scrollTop > 120); lastTop.current = el.scrollTop; }
    clearTimeout(saveT.current);
    saveT.current = setTimeout(() => savePos(posKey, frac), 400);
  };

  return (
    <div className="drawer-wrap">
      <div className="drawer-back" onClick={() => setOpenTopic(null)} />
      <aside className={`drawer edu rd${rd.focus ? ' focus' : ''}${navOpen ? ' nav-open' : ''}`} role="dialog" aria-label="Roadmap topic">
        <div className="rd-progress" aria-hidden="true"><i style={{ transform: `scaleX(${prog})` }} /></div>
        <header className={`rd-head${hide ? ' hide' : ''}`}>
          <button type="button" className="rd-ib rd-menu" onClick={() => setNavOpen(!navOpen)} aria-label="Contents" aria-expanded={navOpen}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          </button>
          <button type="button" className="rd-ib rd-back" onClick={() => setOpenTopic(null)} aria-label="Roadmap overview">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <div className="rd-title"><span>{track.label}: Phase {ph.n}</span><b>{t.t}</b></div>
          <button type="button" className={`rd-ib${isSaved ? ' on' : ''}`} aria-label="Bookmark topic" aria-pressed={isSaved} onClick={() => toggleBookmark({ id: bid, type: 'topic', title: t.t, sub: t.d, src: bsrc.src })}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M6 4h12v17l-6-4-6 4z" /></svg>
          </button>
          <button type="button" className="rd-ib" onClick={() => setOpenTopic(null)} aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </header>

        <div className="drawer-body">
          {navOpen && <div className="rd-scrim" onClick={() => setNavOpen(false)} />}
          <nav className="drawer-nav" ref={navRef} aria-label="Contents">
            <div className="edu-prog"><b>{track.title}</b><div className="edu-bar"><i style={{ width: pct + '%' }} /></div><span>{doneN}/{total} topics · {pct}%</span></div>
            <input type="search" className="edu-search" placeholder="Search topics" value={cq} onChange={(e) => setCq(e.target.value)} />
            {track.phases.map((p, pj) => {
              const rows = flat.filter((x) => x.pi === pj && (!cq || x.t.t.toLowerCase().includes(cq.toLowerCase())));
              if (!rows.length) return null;
              return (
                <div className="tside-ph" key={p.n}>
                  <h6>{stats.phases[pj]?.locked ? '🔒 ' : ''}Phase {p.n}: {p.title}</h6>
                  {rows.map((x) => {
                    const on = x.ph.n === ph.n && x.i === i;
                    return (
                      <button type="button" key={x.i} className={on ? 'on' : ''} disabled={locked(x)} aria-current={on ? 'page' : undefined} onClick={() => go(x)}>
                        <span className={`edu-dot${done(x) ? ' ok' : on ? ' cur' : ''}`}>{done(x) ? '✓' : `${x.ph.n}.${x.i + 1}`}</span>
                        <em>{x.t.t}</em>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </nav>
          <article className="drawer-chapter rd-article" ref={art} onScroll={onScroll} key={posKey}>
            <div className="rd-col">
              <div className="edu-crumb"><span>{track.label}</span> › <span>Phase {ph.n}: {ph.title}</span></div>
              <div className="rd-meta"><span>Topic {ph.n}.{i + 1}</span><span>·</span><span>{readMinutes(t.n, t.f)} min read</span></div>
              <h1 className="rd-h1">{t.t}</h1>
              {t.d && <p className="rd-lead">{t.d}</p>}
              <ul className="tasks rd-task">
                <Task reader trackId={track.id} task={t} phaseN={ph.n} idx={i} checks={checks} notes={notes}
                  onToggle={state.setCheck} onCheckpoint={state.setCheckpoint} onNote={state.setNote} />
              </ul>
              <div className="rdx-end">
                <label className={`rd-complete${done(it) ? ' on' : ''}`}>
                  <input type="checkbox" checked={done(it)} onChange={(e) => { state.setCheck(taskKey(ph.n, i), e.target.checked); if (e.target.checked) logActivity(); }} />
                  <span>{done(it) ? 'Topic complete' : 'Mark topic as complete'}</span>
                </label>
                <div className="rd-pager">
                  <button type="button" disabled={!prev || locked(prev)} onClick={() => go(prev)}><small>Previous</small><b>{prev ? prev.t.t : '-'}</b></button>
                  <button type="button" className="next" disabled={!next || locked(next)} onClick={() => go(next)}><small>Next</small><b>{next ? next.t.t : 'End of roadmap'}</b></button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </aside>
    </div>
  );
}
