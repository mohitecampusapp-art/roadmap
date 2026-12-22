import { useEffect, useMemo, useState } from 'react';
import { taskKey } from '../lib/game.js';
import { DAY, dueList, INTERVALS, markReviewed, sync, upcomingCount } from '../lib/revisions.js';

const when = (due, now) => {
  const d = Math.floor((now - due) / DAY);
  return d <= 0 ? 'due today' : `${d} day${d > 1 ? 's' : ''} overdue`;
};

// Poore kiye hue topics ka revision: 1, 3, 7, 14, 30 din baad.
export default function RevisionCard({ track, checks, onGo }) {
  const doneKeys = useMemo(() => {
    const ks = [];
    track.phases.forEach((ph) => ph.tasks.forEach((_, i) => { if (checks[taskKey(ph.n, i)]) ks.push(taskKey(ph.n, i)); }));
    return ks;
  }, [track, checks]);
  const [entries, setEntries] = useState(() => sync(track.id, doneKeys));
  useEffect(() => { setEntries(sync(track.id, doneKeys)); }, [track.id, doneKeys]);
  const now = Date.now();
  const due = dueList(entries, now);
  const soon = upcomingCount(entries, now);
  const info = (key) => {
    const [p, i] = key.split('-').map(Number);
    const ph = track.phases.find((x) => x.n === p);
    return { p, i, title: ph?.tasks[i]?.t || key };
  };
  if (!doneKeys.length) return null;
  return (
    <section className="revcard" aria-label="Revision scheduler">
      <div className="dplan-head">
        <h2>Revision due</h2>
        <span>{due.length ? `${due.length} to revise` : 'All caught up'}{soon ? ` · ${soon} more this week` : ''}</span>
      </div>
      {due.length === 0 ? (
        <p className="muted">Topics you complete come back for revision after {INTERVALS.join(', ')} days. Nothing is due right now.</p>
      ) : (
        <ul className="dplan-list">
          {due.slice(0, 5).map(([key, e]) => {
            const { p, i, title } = info(key);
            return (
              <li key={key}>
                <span className="n">{e.stage + 1}</span>
                <span className="txt"><b>{title}</b><small>Review {e.stage + 1} of {INTERVALS.length} · {when(e.due, now)}</small></span>
                <button type="button" onClick={() => onGo({ phase: p, idx: i, panel: 'r' })}>Open</button>
                <button type="button" className="rev-done" onClick={() => setEntries({ ...markReviewed(track.id, key) })}>Done</button>
              </li>
            );
          })}
          {due.length > 5 && <li className="muted">+{due.length - 5} more due</li>}
        </ul>
      )}
    </section>
  );
}
