// Revision Scheduler: poora kiya hua topic 1, 3, 7, 14 aur 30 din baad dobara revise karne ke liye aata hai.
// { [trackId]: { "phase-idx": { done: ms, stage: 0..5, due: ms } } }, localStorage 'revisions-v1'.
const KEY = 'revisions-v1';
export const DAY = 24 * 3600 * 1000;
export const INTERVALS = [1, 3, 7, 14, 30];

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
};
const write = (all) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
};

export const newEntry = (now) => ({ done: now, stage: 0, due: now + INTERVALS[0] * DAY });

// Review karne ke baad agla stage: ideal din (done + interval) ya kal, jo baad mein ho
export function advance(entry, now) {
  const stage = Math.min(entry.stage + 1, INTERVALS.length);
  if (stage >= INTERVALS.length) return { ...entry, stage, due: Infinity };
  return { ...entry, stage, due: Math.max(entry.done + INTERVALS[stage] * DAY, now + DAY) };
}

// Tick kiye hue topics ke hisaab se registry ko sync karo (naye add, untick hue hata do)
export function sync(trackId, doneKeys, now = Date.now()) {
  const all = read();
  const cur = { ...(all[trackId] || {}) };
  let changed = false;
  doneKeys.forEach((k) => { if (!cur[k]) { cur[k] = newEntry(now); changed = true; } });
  Object.keys(cur).forEach((k) => { if (!doneKeys.includes(k)) { delete cur[k]; changed = true; } });
  if (changed) { all[trackId] = cur; write(all); }
  return cur;
}

export function markReviewed(trackId, key, now = Date.now()) {
  const all = read();
  const e = all[trackId]?.[key];
  if (!e) return all[trackId] || {};
  all[trackId][key] = advance(e, now);
  write(all);
  return all[trackId];
}

export const dueList = (entries, now = Date.now()) =>
  Object.entries(entries).filter(([, e]) => e.stage < INTERVALS.length && e.due <= now).sort((a, b) => a[1].due - b[1].due);
export const upcomingCount = (entries, now = Date.now(), days = 7) =>
  Object.values(entries).filter((e) => e.stage < INTERVALS.length && e.due > now && e.due <= now + days * DAY).length;
