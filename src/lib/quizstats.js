// Weak Topic Detection: flashcard/quiz ke results topic-wise yaad rakhta hai aur kamzor topics batata hai.
// { [trackId]: { "phase-idx": { right, wrong, recent: [1,0,1,...] (last 5), last: ms } } }, localStorage 'quiz-stats-v1'
const KEY = 'quiz-stats-v1';
export const MIN_ATTEMPTS = 3; // itne results se kam par kuch nahi kehte
export const WEAK_BELOW = 0.6; // recent accuracy isse kam = weak

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
};

export function addResult(entry, correct, now = Date.now()) {
  const e = entry || { right: 0, wrong: 0, recent: [], last: 0 };
  return {
    right: e.right + (correct ? 1 : 0),
    wrong: e.wrong + (correct ? 0 : 1),
    recent: [...e.recent, correct ? 1 : 0].slice(-5),
    last: now,
  };
}

export function record(trackId, topicKey, correct) {
  const all = read();
  all[trackId] = { ...(all[trackId] || {}) };
  all[trackId][topicKey] = addResult(all[trackId][topicKey], correct);
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

export const loadStats = (trackId) => read()[trackId] || {};
export const resetStats = (trackId) => {
  const all = read();
  delete all[trackId];
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
};

export const accuracy = (e) => (e.recent.length ? e.recent.reduce((a, b) => a + b, 0) / e.recent.length : 1);
export const isWeak = (e) => e.recent.length >= MIN_ATTEMPTS && accuracy(e) < WEAK_BELOW;

// Sabse kamzor pehle
export const weakList = (stats) =>
  Object.entries(stats).filter(([, e]) => isWeak(e)).sort((a, b) => accuracy(a[1]) - accuracy(b[1]) || b[1].wrong - a[1].wrong);
