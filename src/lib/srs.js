import { useSyncExternalStore } from 'react';

// Spaced revision for DSA chapters and interview questions: 1, 3, 7 din baad "Revise today" mein aata hai.
// localStorage 'srs-v1': [{ id, title, sub, kind: 'dsa'|'iv', done, stage, due }]
const KEY = 'srs-v1';
export const DAY = 24 * 3600 * 1000;
export const STEPS = [1, 3, 7];
const listeners = new Set();
function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((x) => x && x.id) : [];
  } catch {
    return [];
  }
}
let items = read();
const emit = () => {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
};
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useSrs = () => useSyncExternalStore(subscribe, () => items);

export function schedule(entry, now = Date.now()) {
  if (items.some((x) => x.id === entry.id)) return;
  items = [...items, { ...entry, done: now, stage: 0, due: now + STEPS[0] * DAY }];
  emit();
}
export function unschedule(id) {
  if (!items.some((x) => x.id === id)) return;
  items = items.filter((x) => x.id !== id);
  emit();
}
// Revise kar liya: agle step par, ya teen step ke baad list se hata do
export function reviewed(id, now = Date.now()) {
  items = items.flatMap((x) => {
    if (x.id !== id) return [x];
    const stage = x.stage + 1;
    if (stage >= STEPS.length) return [];
    return [{ ...x, stage, due: now + STEPS[stage] * DAY }];
  });
  emit();
}
export const dueItems = (list, now = Date.now()) => list.filter((x) => x.due <= now).sort((a, b) => a.due - b.due);
