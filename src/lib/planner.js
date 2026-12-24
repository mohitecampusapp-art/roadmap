import { taskKey } from './game.js';

// Daily Study Planner: diye gaye time mein kaun se sections padhne hain, ye order se suggest karta hai.
export const MINUTES = [30, 60, 90, 120, 180];
const STEP = { n: ['Read the chapter', 75], r: ['Do the Q&A and checkpoints', 45] };
const FLASH = 15;
const KEY = 'daily-minutes-v1';

export const loadMinutes = () => {
  try {
    const m = Number(localStorage.getItem(KEY));
    return MINUTES.includes(m) ? m : 60;
  } catch {
    return 60;
  }
};
export const saveMinutes = (m) => {
  try {
    localStorage.setItem(KEY, String(m));
  } catch {
    /* ignore */
  }
};

export function buildPlan(track, stats, checks, minutes) {
  const steps = [];
  let used = 0;
  const left = () => minutes - used;
  outer: for (let pi = 0; pi < track.phases.length; pi += 1) {
    if (stats.phases[pi].locked) continue;
    const ph = track.phases[pi];
    for (let i = 0; i < ph.tasks.length; i += 1) {
      const t = ph.tasks[i];
      if (checks[taskKey(ph.n, i)]) continue;
      for (const id of ['n', 'r']) {
        if (id === 'n' && !t.n && !t.f) continue;
        if (checks[`r${ph.n}-${i}-${id}`] || (id === 'n' && checks[`r${ph.n}-${i}-f`])) continue;
        const [label, mins] = STEP[id];
        // pehla step hamesha lo; baad wale tab jab kam se kam 60% time bacha ho
        if (steps.length && left() < mins * 0.6) break outer;
        steps.push({ phase: ph.n, idx: i, panel: id, topic: t.t, label, mins });
        used += mins;
        if (left() <= 0) break outer;
      }
    }
  }
  const flash = left() >= FLASH;
  if (flash) used += FLASH;
  return { steps, flash, used, empty: steps.length === 0 };
}
