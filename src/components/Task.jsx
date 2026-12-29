import { useEffect, useRef, useState } from 'react';
import { tr } from '../lib/lang.js';
import { setOpenTopic } from '../lib/openTopic.js';
import { readMinutes, useLang } from '../lib/readtools.js';
import { pushHistory } from '../lib/history.js';
import Md, { Inline } from '../lib/Md.jsx';
import { logActivity, setLastRead } from '../lib/activity.js';
import { BookmarkSource, hasBookmark, toggleBookmark, topicId, useBookmarks } from '../lib/bookmarks.js';
import { cpKey, taskKey } from '../lib/game.js';

// Revision: deeper explanation, key points, code, Q&A, checkpoints
function Revision({ task, phaseN, idx, checks, onCheckpoint }) {
  return (
    <div className="md">
      {task.x && (
        <>
          <h5>Deeper explanation</h5>
          <p><Inline text={task.x} /></p>
        </>
      )}
      {task.k?.length > 0 && (
        <>
          <h5>Key points</h5>
          <ul>{task.k.map((k, i) => <li key={i}><Inline text={k} /></li>)}</ul>
        </>
      )}
      {task.c && (
        <>
          <h5>Code (one line)</h5>
          <pre className="code">{task.c}</pre>
        </>
      )}
      <h5>Oral Q&amp;A</h5>
      {[task.q, task.q2].filter(Boolean).map(([q, a], i) => (
        <details className="qa" key={i}>
          <summary className="q">{q}</summary>
          <div className="a"><Inline text={a} /></div>
        </details>
      ))}
      <h5>Checkpoints (tick when done)</h5>
      {task.cp.map((c, j) => (
        <label className="cp" key={j}>
          <input
            type="checkbox"
            checked={!!checks[cpKey(phaseN, idx, j)]}
            onChange={(e) => { onCheckpoint(phaseN, idx, j, e.target.checked, task.cp.length); if (e.target.checked) logActivity(); }}
          />
          <span>{c}</span>
        </label>
      ))}
    </div>
  );
}

function Toc({ lines }) {
  const [open, setOpen] = useState(false);
  const heads = (lines || []).filter((l) => l.startsWith("## ")).map((l) => l.slice(3));
  if (heads.length < 2) return null;
  const go = (i, e) => {
    const els = e.currentTarget.closest(".panel").querySelectorAll("h5");
    const el = els[i];
    document.querySelectorAll(".sec-hit").forEach((x) => x.classList.remove("sec-hit"));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      void el.offsetWidth; // animation dobara chalane ke liye
      el.classList.add("sec-hit");
      clearTimeout(window.__secHitT);
      window.__secHitT = setTimeout(() => el.classList.remove("sec-hit"), 3200);
    }
    setOpen(false);
  };
  return (
    <div className="toc">
      <button type="button" className="toc-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>☰ Sections</button>
      {open && (
        <div className="toc-sheet">
          {heads.map((h, i) => (
            <button type="button" key={i} onClick={(e) => go(i, e)}>{h}</button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Task({ trackId, jump, task, phaseN, idx, checks, notes, onToggle, onCheckpoint, onNote, forceOpen: forceOpen0, reader }) {
  const forceOpen = forceOpen0 || !!reader;
  const [panel, setPanelRaw] = useState(null);
  const ref = useRef(null);

  // Panel kholne par yaad rakho ki kahan tak padha (Continue button ke liye)
  const setPanel = (p0) => {
    const p = p0 === 'f' ? 'n' : p0;
    setPanelRaw(p);
    if (trackId) setLastRead(trackId, { phase: phaseN, idx, panel: p });
    if (trackId && p) pushHistory({ key: `t|${trackId}|${phaseN}|${idx}`, title: task.t, src: { kind: 'topic', track: trackId, p: phaseN, i: idx, panel: p } });
  };
  const done = !!checks[taskKey(phaseN, idx)];
  const cpDone = task.cp.filter((_, j) => checks[cpKey(phaseN, idx, j)]).length;
  const noteKey = `${phaseN}-${idx}`;
  const lang = useLang();
  const saved = useBookmarks();
  const bid = topicId(trackId, phaseN, idx);
  const isSaved = hasBookmark(saved, bid);
  const bsrc = { src: { kind: 'topic', track: trackId, p: phaseN, i: idx }, title: task.t };
  const readKey = (p) => `r${noteKey}-${p}`;
  const isRead = (id) => (id === 'm' ? !!notes[noteKey] : !!checks[readKey(id)] || (id === 'n' && !!checks[readKey('f')]));

  // Kaun kaun se sections hain (order yahi rahega)
  const sections = [
    (task.n || task.f) && { id: 'n', label: '📖 Chapter', short: 'Chapter', title: 'Chapter' },
    { id: 'r', label: '🧠 Q&A + Checkpoints', short: 'Q&A', title: 'Revision + Q&A + Checkpoints' },
    { id: 'm', label: '✍️ My notes', short: 'Notes', title: 'My notes' },
  ].filter(Boolean);

  // "Wahin se padho": is topic par scroll karo aur pichla section kholo
  useEffect(() => {
    if (!jump) return undefined;
    const first = jump.panel === 'f' ? 'n' : (jump.panel || (task.n || task.f ? 'n' : 'r'));
    if (reader) return undefined;
    setOpenTopic({ phase: phaseN, idx, panel: first });
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jump]);

  const show = (id) => (reader && id === 'r' ? false : forceOpen || panel === id);
  const markRead = (id, value) => {
    onToggle(readKey(id), value);
    if (id === 'n') onToggle(readKey('f'), value);
    if (value) logActivity();
    // Padh liya to agla section khud khul jaye (padhte rehne ka flow)
    if (value) {
      const order = sections.filter((s) => s.id !== 'm');
      const next = order[order.findIndex((s) => s.id === id) + 1];
      setPanel(next ? next.id : null);
    }
  };

  const body = (id) => {
    if (id === 'n') return (<>{task.def && <div className={`defbox${lang === 'en' ? ' emph' : ''}`}><b>Interview definition</b><p><Inline text={task.def} /></p></div>}{task.n && <Md lines={task.n} hl={{ ctx: `t|${trackId}|${noteKey}|n`, src: { kind: 'topic', track: trackId, p: phaseN, i: idx, panel: 'n' } }} />}{task.f && <Md lines={task.f} hl={{ ctx: `t|${trackId}|${noteKey}|f`, src: { kind: 'topic', track: trackId, p: phaseN, i: idx, panel: 'f' } }} />}</>);
    if (id === 'r') return <Revision task={task} phaseN={phaseN} idx={idx} checks={checks} onCheckpoint={onCheckpoint} />;
    return (
      <textarea
        className="mynote"
        placeholder="Write your notes here. They save automatically."
        value={notes[noteKey] ?? ''}
        onChange={(e) => onNote(noteKey, e.target.value)}
      />
    );
  };

  return (
    <BookmarkSource.Provider value={bsrc}>
    <li ref={ref} id={`t-${phaseN}-${idx}`} className={`task toc-row${done ? ' done' : ''}${panel || forceOpen ? ' open' : ''}`}>
      <div className="toc-line">
        <input type="checkbox" className="toc-chk" aria-label={`Done: ${task.t}`} checked={done} onChange={(e) => { onToggle(taskKey(phaseN, idx), e.target.checked); if (e.target.checked) logActivity(); }} />
        <button type="button" className="toc-open" aria-expanded={!!panel || !!forceOpen} onClick={() => { if (reader) return; setOpenTopic({ phase: phaseN, idx }); }}>
          <span className="toc-no">{phaseN}.{idx + 1}</span>
          <span className="toc-main">
            <b className="task-title">{task.t}</b>
            <small className="task-desc">{task.d}</small>
          </span>
          <span className="toc-meta">{isRead('n') ? <i className="toc-read">✓ {tr('read', 'padha')}</i> : null}<span>{readMinutes(task.n, task.f)} min</span><span>{cpDone}/{task.cp.length}</span></span>
        </button>
      </div>

      {(panel || forceOpen) && (
        <div className="toc-tabs" role="tablist">
          {sections.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={panel === s.id}
              className={`toc-tab${panel === s.id ? ' on' : ''}${isRead(s.id) ? ' read' : ''}`}
              onClick={() => setPanel(s.id)}>
              {s.short}{isRead(s.id) && <span className="tickmark"> ✓</span>}
            </button>
          ))}
          <button type="button" className={`toc-tab save${isSaved ? ' on' : ''}`} aria-pressed={isSaved}
            onClick={() => toggleBookmark({ id: bid, type: 'topic', title: task.t, sub: task.d, src: bsrc.src })}>
            {isSaved ? '★ Saved' : '☆ Save'}
          </button>
        </div>
      )}

      {sections.map((s) =>
        show(s.id) ? (
          <section className={`panel${s.id === 'n' ? ' book' : ''}`} key={s.id}>
            <div className="panel-bar"><h4 className="panel-title">{s.title} <span className="panel-of">· {task.t}</span></h4>{s.id === 'n' && <Toc lines={[...(task.n || []), ...(task.f || [])]} />}</div>
            {body(s.id)}
            {s.id !== 'm' && (
              <button
                type="button"
                className={`readbtn${isRead(s.id) ? ' on' : ''}`}
                onClick={() => markRead(s.id, !isRead(s.id))}
              >
                {isRead(s.id) ? '✓ Marked as read (tap to undo)' : '✓ Mark as read'}
              </button>
            )}
          </section>
        ) : null,
      )}
    </li>
    </BookmarkSource.Provider>
  );
}
