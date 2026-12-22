// Personalised plan: goal (track) + experience + weekly study time -> estimate, pace and target date.
// Sirf estimate hai; progress, XP ya lock ke logic ko chhoota nahi.
const KEY = 'plan-v1';
const HRS_PER_TOPIC = 4; // notes + Q&A + checkpoints + practice, ek topic ke liye ~4 ghante
export const EXPERIENCE = [
  { id: 'new', label: 'New to tech', note: 'I am starting from zero', mult: 1 },
  { id: 'basics', label: 'I know the basics', note: 'Some coding or tools experience', mult: 0.75 },
  { id: 'exp', label: 'Have real experience', note: 'I have built or worked with this before', mult: 0.5 },
];
export const HOURS = [3, 5, 8, 12, 20];

export function computePlan({ goal, exp, hours }, totalTopics, doneTopics, now = new Date()) {
  const e = EXPERIENCE.find((x) => x.id === exp) || EXPERIENCE[0];
  const remaining = Math.max(totalTopics - doneTopics, 0);
  const hoursPerTopic = HRS_PER_TOPIC * e.mult;
  const hoursNeeded = Math.round(remaining * hoursPerTopic);
  const weeks = Math.max(Math.ceil(hoursNeeded / hours), remaining ? 1 : 0);
  const topicsPerWeek = Math.round((hours / hoursPerTopic) * 10) / 10;
  const finish = new Date(now.getTime() + weeks * 7 * 24 * 3600 * 1000);
  return { remaining, hoursNeeded, weeks, topicsPerWeek, finish, hoursPerDay: Math.round((hours / 7) * 10) / 10 };
}

export const loadPlan = () => {
  try {
    const p = JSON.parse(localStorage.getItem(KEY));
    return p && p.goal && p.exp && p.hours ? p : null;
  } catch {
    return null;
  }
};
export const savePlan = (p) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
};
export const clearPlan = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};
export const fmtDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Plan ke hisaab se abhi tak kitne topics hone chahiye the (start ke baad guzre hafton ke hisaab se)
export function paceStatus(plan, totalTopics, doneNow, now = new Date()) {
  const e = EXPERIENCE.find((x) => x.id === plan.exp) || EXPERIENCE[0];
  const perWeek = plan.hours / (HRS_PER_TOPIC * e.mult);
  const weeksPassed = (now.getTime() - plan.createdAt) / (7 * 24 * 3600 * 1000);
  const expected = Math.min(totalTopics, plan.baseDone + Math.floor(weeksPassed * perWeek));
  return { expected, diff: doneNow - expected, perWeek: Math.round(perWeek * 10) / 10 };
}
