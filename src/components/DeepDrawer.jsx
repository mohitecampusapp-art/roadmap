import { useEffect, useState } from 'react';
import Md from '../lib/Md.jsx';

export const dpKey = (id, i) => `dp-${id}-${i}`;

// Side off-canvas drawer: W3Schools jaisa chapter-wise tutorial, har chapter ka apna "padh liya" tick.
export default function DeepDrawer({ guide, checks, onToggle, onClose }) {
  const [cur, setCur] = useState(0);
  const done = guide.chapters.filter((_, i) => checks[dpKey(guide.id, i)]).length;
  const ch = guide.chapters[cur];

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="drawer-wrap">
      <div className="drawer-back" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label={`${guide.title} deep dive`}>
        <div className="drawer-head">
          <div>
            <h3>🎓 {guide.title}: deep dive</h3>
            <div className="muted">{guide.intro}</div>
          </div>
          <button type="button" className="x" onClick={onClose} aria-label="Band karo">✕</button>
        </div>
        <div className="bar big">
          <i style={{ width: `${(done / guide.chapters.length) * 100}%` }} />
        </div>
        <div className="muted drawer-count">{done}/{guide.chapters.length} chapters complete</div>
        <div className="drawer-body">
          <nav className="drawer-nav">
            {guide.chapters.map((c, i) => (
              <button type="button" key={i} className={i === cur ? 'on' : ''} onClick={() => setCur(i)}>
                <span>{checks[dpKey(guide.id, i)] ? '✅' : '○'}</span> {c.title}
              </button>
            ))}
          </nav>
          <article className="drawer-chapter" key={cur}>
            <h4>{ch.title}</h4>
            <Md lines={ch.lines} />
            <label className="cp done-btn">
              <input type="checkbox" checked={!!checks[dpKey(guide.id, cur)]} onChange={(e) => onToggle(dpKey(guide.id, cur), e.target.checked)} />
              <span>Ye chapter padh liya</span>
            </label>
            <div className="drawer-pager">
              <button type="button" disabled={cur === 0} onClick={() => setCur(cur - 1)}>← Pichla</button>
              <button type="button" disabled={cur === guide.chapters.length - 1} onClick={() => setCur(cur + 1)}>Agla →</button>
            </div>
          </article>
        </div>
      </aside>
    </div>
  );
}
