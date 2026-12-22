import { useMemo, useState } from 'react';
import { tracks } from '../../data/trackLite.js';
import { computePlan, EXPERIENCE, fmtDate, HOURS, loadPlan, savePlan, clearPlan } from '../../lib/plan.js';
import { taskKey } from '../../lib/game.js';
import { TRACK_INFO } from './data.js';
import { Icon } from './icons.jsx';

const doneIn = (t) => {
  let checks = {};
  try {
    checks = JSON.parse(localStorage.getItem(t.storageKey)) || {};
  } catch {
    /* ignore */
  }
  let total = 0;
  let done = 0;
  t.phases.forEach((p) => p.tasks.forEach((_, i) => { total += 1; if (checks[taskKey(p.n, i)]) done += 1; }));
  return { total, done };
};

function Choice({ name, value, current, onPick, children }) {
  return (
    <label className={`lp-choice${current === value ? ' on' : ''}`}>
      <input type="radio" name={name} checked={current === value} onChange={() => onPick(value)} />
      {children}
    </label>
  );
}

export default function PlanWizard({ onOpenTrack }) {
  const saved = useMemo(loadPlan, []);
  const [goal, setGoal] = useState(saved?.goal || '');
  const [exp, setExp] = useState(saved?.exp || '');
  const [hours, setHours] = useState(saved?.hours || 0);
  const [savedNow, setSavedNow] = useState(!!saved);
  const ready = goal && exp && hours;
  const track = tracks.find((t) => t.id === goal);
  const result = useMemo(() => {
    if (!ready) return null;
    const { total, done } = doneIn(track);
    return { total, done, ...computePlan({ goal, exp, hours }, total, done) };
  }, [ready, goal, exp, hours, track]);

  const start = () => {
    savePlan({ goal, exp, hours, createdAt: Date.now(), baseDone: result.done });
    setSavedNow(true);
    onOpenTrack(goal);
  };
  const reset = () => { clearPlan(); setGoal(''); setExp(''); setHours(0); setSavedNow(false); };
  const pick = (setter) => (v) => { setter(v); setSavedNow(false); };

  return (
    <section className="lp-sec lp-wrap" id="plan">
      <div className="lp-head">
        <h2>Get a plan that fits you</h2>
        <p>Tell us your goal, your experience and how much time you have. We will estimate how long it takes and set a pace for you.</p>
      </div>
      <div className="lp-plan">
        <div className="lp-plan-form">
          <fieldset>
            <legend><span>1</span> What is your career goal?</legend>
            <div className="lp-choices lp-choices-goal">
              {tracks.map((t) => (
                <Choice key={t.id} name="goal" value={t.id} current={goal} onPick={pick(setGoal)}>{TRACK_INFO[t.id].name}</Choice>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend><span>2</span> How much experience do you have?</legend>
            <div className="lp-choices">
              {EXPERIENCE.map((e) => (
                <Choice key={e.id} name="exp" value={e.id} current={exp} onPick={pick(setExp)}>
                  <b>{e.label}</b><small>{e.note}</small>
                </Choice>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend><span>3</span> How many hours can you study each week?</legend>
            <div className="lp-choices lp-choices-hours">
              {HOURS.map((h) => (
                <Choice key={h} name="hours" value={h} current={hours} onPick={pick(setHours)}>{h} hrs</Choice>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="lp-plan-out" aria-live="polite">
          {result ? (
            <>
              <p className="lp-mini-label">Your plan</p>
              <h3>{TRACK_INFO[goal].name}</h3>
              <dl>
                <div><dt>Estimated time</dt><dd>{result.remaining ? `${result.weeks} weeks` : 'Completed'}</dd></div>
                <div><dt>Target finish</dt><dd>{result.remaining ? fmtDate(result.finish) : '-'}</dd></div>
                <div><dt>Pace</dt><dd>~{result.topicsPerWeek} topics / week</dd></div>
                <div><dt>Daily study</dt><dd>~{result.hoursPerDay} hrs / day</dd></div>
                <div><dt>Topics left</dt><dd>{result.remaining} of {result.total}</dd></div>
              </dl>
              <p className="lp-plan-tip">
                {exp === 'new' && 'Start from Phase 0 and follow the phases in order. Do not skip the Gate Checks.'}
                {exp === 'basics' && 'Skim the topics you already know, but still tick the checkpoints to confirm them.'}
                {exp === 'exp' && 'Use the Gate Checks to test yourself, and switch Lock off in More if you want to jump ahead.'}
              </p>
              <button type="button" className="lp-btn lp-btn-primary lp-btn-lg" onClick={start}>
                {savedNow ? 'Open my roadmap' : 'Save plan and start'} <Icon.Arrow />
              </button>
              <button type="button" className="lp-link" onClick={reset}>Start over</button>
              <p className="lp-small">This is an estimate (about 4 hours per topic for a beginner). Your real pace may differ.</p>
            </>
          ) : (
            <div className="lp-plan-empty">
              <p className="lp-mini-label">Your plan</p>
              <p>Choose all three options to see your estimated time, target date and weekly pace.</p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
