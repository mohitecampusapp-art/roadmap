import { useEffect, useMemo, useState } from 'react';
import { tr } from '../lib/lang.js';
import { Inline } from '../lib/Md.jsx';
import { logActivity } from '../lib/activity.js';
import { record } from '../lib/quizstats.js';

const KEY = 'cards-v1';
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// Oral Q&A ko flashcards ki tarah: sawaal dekho, jawab socho, phir answer dekho.
export default function Flashcards({ track, onClose, focus }) {
  const [known, setKnown] = useState(load);
  const [phase, setPhase] = useState('all');
  const [show, setShow] = useState(false);

  const deck = useMemo(
    () =>
      track.phases.flatMap((ph) =>
        ph.tasks.flatMap((t, i) =>
          [t.q, t.q2].filter(Boolean).map(([q, a], j) => ({ id: `${track.id}-${ph.n}-${i}-${j}`, topic: t.t, topicKey: `${ph.n}-${i}`, phase: ph.n, q, a })),
        ),
      ).filter((c) => !focus || focus.includes(c.topicKey)),
    [track, focus],
  );
  const pool = deck.filter((c) => phase === 'all' || String(c.phase) === phase);
  const byId = useMemo(() => new Map(deck.map((c) => [c.id, c])), [deck]);

  const [queue, setQueue] = useState(() => shuffle(pool.filter((c) => focus || !known[c.id]).map((c) => c.id)));

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(known));
    } catch {
      /* ignore */
    }
  }, [known]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const rebuild = (ph, k = known) => {
    const p = deck.filter((c) => ph === 'all' || String(c.phase) === ph);
    setQueue(shuffle(p.filter((c) => focus || !k[c.id]).map((c) => c.id)));
    setShow(false);
  };

  const cur = queue.length ? byId.get(queue[0]) : null;
  const knownInPool = pool.filter((c) => known[c.id]).length;

  const gotIt = () => {
    record(track.id, cur.topicKey, true);
    setKnown((k) => ({ ...k, [cur.id]: true }));
    setQueue((q) => q.slice(1));
    setShow(false);
    logActivity();
  };
  const again = () => {
    record(track.id, cur.topicKey, false);
    setQueue((q) => [...q.slice(1), q[0]]);
    setShow(false);
  };
  const resetDeck = () => {
    const next = { ...known };
    pool.forEach((c) => delete next[c.id]);
    setKnown(next);
    rebuild(phase, next);
  };

  return (
    <div className="drawer-wrap">
      <div className="drawer-back" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label="Flashcards">
        <div className="drawer-head">
          <div>
            <h3>🃏 Flashcards: {track.label}</h3>
            <div className="muted">Read the question, answer aloud, then check.</div>
          </div>
          <button type="button" className="x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="fc-bar">
          <select
            value={phase}
            onChange={(e) => {
              setPhase(e.target.value);
              rebuild(e.target.value);
            }}
          >
            <option value="all">All phases</option>
            {track.phases.map((ph) => (
              <option key={ph.n} value={String(ph.n)}>Phase {ph.n}: {ph.title}</option>
            ))}
          </select>
          <span className="muted">Known: {knownInPool}/{pool.length}</span>
        </div>
        <div className="bar big"><i style={{ width: `${pool.length ? (knownInPool / pool.length) * 100 : 0}%` }} /></div>

        <div className="fc-body">
          {cur ? (
            <div className="fc-card">
              <div className="fc-topic">{cur.topic}</div>
              <div className="fc-q">{cur.q}</div>
              {show ? (
                <>
                  <div className="fc-a"><Inline text={cur.a} /></div>
                  <div className="fc-actions">
                    <button type="button" className="fc-again" onClick={again}>🔁 Show again</button>
                    <button type="button" className="fc-ok" onClick={gotIt}>✅ I know this</button>
                  </div>
                </>
              ) : (
                <button type="button" className="fc-show" onClick={() => setShow(true)}>Show answer</button>
              )}
              <div className="muted fc-left">{queue.length} {tr('cards left', 'cards baaki')}</div>
            </div>
          ) : (
            <div className="fc-card">
              <div className="fc-q">🎉 {pool.length ? 'You finished this set!' : 'No cards in this set.'}</div>
              {pool.length > 0 && (
                <button type="button" className="fc-show" onClick={resetDeck}>Start again</button>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
