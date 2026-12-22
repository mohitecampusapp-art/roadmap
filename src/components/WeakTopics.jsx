import { useMemo, useState } from 'react';
import { accuracy, loadStats, MIN_ATTEMPTS, resetStats, weakList } from '../lib/quizstats.js';

// Flashcard quiz ke results se kamzor topics: jahan tum baar baar "Show again" dabate ho.
export default function WeakTopics({ track, refreshKey, onGo, onPractice }) {
  const [tick, setTick] = useState(0);
  const stats = useMemo(() => loadStats(track.id), [track.id, refreshKey, tick]);
  const weak = weakList(stats);
  const attempts = Object.values(stats).reduce((a, e) => a + e.right + e.wrong, 0);
  const title = (key) => {
    const [p, i] = key.split('-').map(Number);
    return track.phases.find((x) => x.n === p)?.tasks[i]?.t || key;
  };
  return (
    <section className="weakcard" aria-label="Weak topics">
      <div className="dplan-head">
        <h2>Weak topics</h2>
        <span>{weak.length ? `${weak.length} need practice` : attempts ? 'No weak topics' : 'No quiz data yet'}</span>
      </div>
      {weak.length === 0 ? (
        <p className="muted">
          {attempts
            ? `Based on ${attempts} flashcard answers. A topic shows up here when you miss most of its cards (after at least ${MIN_ATTEMPTS} answers).`
            : 'Practice with flashcards. Topics you keep missing will show up here so you can fix them.'}
        </p>
      ) : (
        <>
          <ul className="dplan-list">
            {weak.slice(0, 5).map(([key, e]) => {
              const [p, i] = key.split('-').map(Number);
              const got = e.recent.reduce((a, b) => a + b, 0);
              return (
                <li key={key}>
                  <span className="n weak">{Math.round(accuracy(e) * 100)}%</span>
                  <span className="txt"><b>{title(key)}</b><small>Recalled {got} of last {e.recent.length} · missed {e.wrong} in total</small></span>
                  <button type="button" onClick={() => onGo({ phase: p, idx: i, panel: 'n' })}>Review</button>
                  <button type="button" className="rev-done" onClick={() => onPractice([key])}>Practise</button>
                </li>
              );
            })}
            {weak.length > 5 && <li className="muted">+{weak.length - 5} more weak topics</li>}
          </ul>
          <p className="weak-actions">
            <button type="button" onClick={() => onPractice(weak.map(([k]) => k))}>Practise all weak topics</button>
          </p>
        </>
      )}
      {attempts > 0 && (
        <p className="dplan-note">
          Results come from your flashcard answers.{' '}
          <button type="button" className="linkbtn" onClick={() => { if (window.confirm('Clear all quiz results for this roadmap?')) { resetStats(track.id); setTick((t) => t + 1); } }}>Clear results</button>
        </p>
      )}
    </section>
  );
}
