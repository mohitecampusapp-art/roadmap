import { useMemo } from 'react';
import { computePlan, fmtDate, loadPlan, paceStatus } from '../lib/plan.js';

// Track page par chhota banner: tumhara plan aur abhi tum kahan ho.
export default function PlanBanner({ track, stats }) {
  const plan = useMemo(loadPlan, []);
  if (!plan || plan.goal !== track.id) return null;
  const total = stats.phases.reduce((a, p) => a + p.tasks, 0);
  const done = stats.phases.reduce((a, p) => a + p.tasksDone, 0);
  const { weeks, finish } = computePlan(plan, total, plan.baseDone ?? 0);
  const pace = paceStatus(plan, total, done);
  const msg = done >= total ? 'Roadmap completed. Well done!'
    : pace.diff >= 0 ? `On track${pace.diff > 0 ? `, ${pace.diff} topic${pace.diff > 1 ? 's' : ''} ahead` : ''}.`
    : `${-pace.diff} topic${-pace.diff > 1 ? 's' : ''} behind the plan. A short session today helps.`;
  return (
    <section className="planbar" aria-label="Your study plan">
      <b>Your plan</b>
      <span>{plan.hours} hrs/week · ~{pace.perWeek} topics/week · target {fmtDate(finish)} ({weeks} weeks from start)</span>
      <em className={pace.diff >= 0 ? 'ok' : 'late'}>{msg}</em>
    </section>
  );
}
