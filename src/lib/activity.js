import { useSyncExternalStore } from 'react';

// Roz ki activity (streak, daily goal) aur "aakhri baar kahan padha" yaad rakhna.
export const GOAL = 2; // roz kam se kam itne kaam (section padha / topic tick / flashcard / guide chapter)
const ACT = 'activity-v1';
const LAST = 'last-read-v1';

const load = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || {};
  } catch {
    return {};
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
};

const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

let act = load(ACT);
let last = load(LAST);
const listeners = new Set();

function streakOf(map) {
  const d = new Date();
  if (!map[dayKey(d)]) d.setDate(d.getDate() - 1); // aaj abhi kuch nahi kiya to kal tak ki streak dikhao
  let n = 0;
  while (map[dayKey(d)] > 0) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function compute() {
  return { today: act[dayKey(new Date())] || 0, streak: streakOf(act), goal: GOAL, last };
}

let snap = compute();

function emit() {
  snap = compute();
  listeners.forEach((l) => l());
}

export function logActivity(n = 1) {
  const k = dayKey(new Date());
  act = { ...act, [k]: (act[k] || 0) + n };
  save(ACT, act);
  emit();
}

export function setLastRead(key, value) {
  const cur = last[key];
  if (cur && JSON.stringify(cur) === JSON.stringify(value)) return;
  last = { ...last, [key]: value };
  save(LAST, last);
  emit();
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useActivity = () => useSyncExternalStore(subscribe, () => snap);

export const getActivity = () => snap;

/** Din-wise activity ka poora map { 'YYYY-MM-DD': count } (profile heatmap ke liye). */
export const getActivityMap = () => act;
export const dayKeyOf = dayKey;
