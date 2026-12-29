import { GOAL, useActivity } from '../lib/activity.js';
import { tr, useLang } from '../lib/lang.js';
import { taskKey } from '../lib/game.js';

// Upar ka card: streak, aaj ka target, aur "wahin se padho" button.
export default function DailyCard({ track, stats, checks, onResume, onFlashcards }) {
  useLang();
  const act = useActivity();
  const saved = act.last[track.id];

  const find = (p, i) => {
    const pi = track.phases.findIndex((x) => x.n === p);
    return pi >= 0 && track.phases[pi].tasks[i] ? { pi, p, i } : null;
  };

  let target = saved ? find(saved.phase, saved.idx) : null;
  let fresh = false;
  if (target && stats.phases[target.pi].locked) target = null;
  if (!target) {
    // Pehla unlocked phase jahan koi topic baaki hai
    for (let pi = 0; pi < track.phases.length && !target; pi += 1) {
      if (stats.phases[pi].locked) continue;
      const ph = track.phases[pi];
      const i = ph.tasks.findIndex((_, k) => !checks[taskKey(ph.n, k)]);
      if (i >= 0) target = { pi, p: ph.n, i };
    }
    fresh = true;
  }

  const goalPct = Math.min(100, (act.today / GOAL) * 100);
  const title = target ? track.phases[target.pi].tasks[target.i].t : null;
  const started = !fresh || stats.doneTasks > 0;

  return (
    <section className="daily">
      <div className="daily-top">
        <span className="streak">🔥 {act.streak} day streak</span>
        <span className={act.today >= GOAL ? 'goal-ok' : ''}>
          Today: {Math.min(act.today, 99)}/{GOAL} {act.today >= GOAL ? '✅' : ''}
        </span>
      </div>
      <div className="bar"><i style={{ width: `${goalPct}%` }} /></div>
      {act.today < GOAL && (
        <div className="muted daily-hint">{tr(`Do ${GOAL} things every day (read a section, tick a topic, review a flashcard or finish a guide chapter) to keep your streak going.`, `Roz ${GOAL} cheezein karo (ek section padho, topic tick, flashcard ya guide chapter) to streak chalti rahegi.`)}</div>
      )}
      <div className="daily-actions">
        {target ? (
          <button
            type="button"
            className="resume"
            onClick={() => onResume({ phase: target.p, idx: target.i, panel: !fresh ? saved.panel : null })}
          >
            ▶ {started ? 'Continue' : 'Start'}: {title}
          </button>
        ) : (
          <div className="muted">🏆 All unlocked topics done!</div>
        )}
        <button type="button" className="fc-open" onClick={onFlashcards}>🃏 Flashcards</button>
      </div>
    </section>
  );
}
