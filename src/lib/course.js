// DSA course progress: { l: {lessonId: bestScorePct}, t: {moduleId: bestPct}, f: bestFinalPct }
export const COURSE_KEY = 'dsa-course-v1';
export const PASS = 60;

export const loadCourse = () => {
  try { const v = JSON.parse(localStorage.getItem(COURSE_KEY)); if (v && typeof v === 'object') return { l: v.l || {}, t: v.t || {}, f: v.f || 0 }; } catch { /* ignore */ }
  return { l: {}, t: {}, f: 0 };
};
export const saveCourse = (s) => { try { localStorage.setItem(COURSE_KEY, JSON.stringify(s)); } catch { /* ignore */ } };

export const lessonDone = (s, id) => (s.l[id] ?? -1) >= PASS;
export const allLessons = (mods) => mods.flatMap((m) => m.lessons);

// Lesson unlock: module ke pehle lesson ke liye pichhle module ke saare lessons pass; baaki ke liye pichhla lesson pass.
export function lessonUnlocked(mods, s, mi, li) {
  if (li > 0) return lessonDone(s, mods[mi].lessons[li - 1].id);
  if (mi === 0) return true;
  return mods[mi - 1].lessons.every((x) => lessonDone(s, x.id));
}
export const moduleDone = (m, s) => m.lessons.every((x) => lessonDone(s, x.id));
export const moduleTestUnlocked = (m, s) => moduleDone(m, s);
export const finalUnlocked = (mods, s) => mods.every((m) => moduleDone(m, s));

// quiz row: [q, correct, wrong1, wrong2, wrong3, why] -> { q, opts:[{t,ok}] (shuffled), e }
export const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
export const buildQ = (r) => ({ q: r[0], opts: shuffle([r[1], r[2], r[3], r[4]].map((t, i) => ({ t, ok: i === 0 }))), e: r[5] });
export const sample = (rows, n) => shuffle(rows).slice(0, n);
