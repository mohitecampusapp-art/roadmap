import { useMemo, useState } from 'react';
import { buildPlan, loadMinutes, MINUTES, saveMinutes } from '../lib/planner.js';

const fmt = (m) => (m >= 60 ? `${m / 60 % 1 ? (m / 60).toFixed(1) : m / 60} hr` : `${m} min`);

// "How much time do you have today?" -> topics ki list, jo seedha khul jaati hai.
export default function DailyPlanner({ track, stats, checks, onGo, onFlashcards }) {
  const [minutes, setMinutes] = useState(loadMinutes);
  const plan = useMemo(() => buildPlan(track, stats, checks, minutes), [track, stats, checks, minutes]);
  const pick = (m) => { setMinutes(m); saveMinutes(m); };
  return (
    <section className="dplan" aria-label="Daily study planner">
      <div className="dplan-head">
        <h2>Today's study plan</h2>
        <span>~{fmt(plan.used)} planned</span>
      </div>
      <div className="dplan-time" role="radiogroup" aria-label="Time available today">
        <span>Time today:</span>
        {MINUTES.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={minutes === m} className={minutes === m ? 'on' : ''} onClick={() => pick(m)}>{fmt(m)}</button>
        ))}
      </div>
      {plan.empty ? (
        <p className="muted">Nothing left to suggest in the unlocked phases. Pass the Gate Check to unlock the next phase, or review with flashcards.</p>
      ) : (
        <ol className="dplan-list">
          {plan.steps.map((s, i) => (
            <li key={`${s.phase}-${s.idx}-${s.panel}`}>
              <span className="n">{i + 1}</span>
              <span className="txt"><b>{s.label}</b><small>{s.topic}</small></span>
              <span className="min">{s.mins} min</span>
              <button type="button" onClick={() => onGo({ phase: s.phase, idx: s.idx, panel: s.panel })}>Open</button>
            </li>
          ))}
          {plan.flash && (
            <li>
              <span className="n">{plan.steps.length + 1}</span>
              <span className="txt"><b>Revise with flashcards</b><small>Quick recall of what you have learned</small></span>
              <span className="min">15 min</span>
              <button type="button" onClick={onFlashcards}>Open</button>
            </li>
          )}
        </ol>
      )}
      <p className="dplan-note">Suggestions follow the roadmap order and skip sections you marked as read.</p>
    </section>
  );
}
