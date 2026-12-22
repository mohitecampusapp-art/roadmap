import { useSyncExternalStore } from 'react';

// Padhne ki settings: theme (dark/light) aur font size. Poore app mein ek jaisi, localStorage mein saved.
const KEY = 'reading-prefs-v1';
const SCALES = [0.8, 0.9, 1, 1.1, 1.2, 1.35]
const DEFAULT_SIZE = 2; // 1.0x;
const listeners = new Set();

function read() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY)) || {};
    // purane saved size (v nahi) mein list ek step chhoti thi, isliye +1
    const raw = Number.isInteger(p.size) ? (p.v === 2 ? p.size : p.size + 1) : DEFAULT_SIZE;
    return { theme: p.theme === 'light' ? 'light' : 'dark', size: Math.min(Math.max(raw, 0), SCALES.length - 1) };
  } catch {
    return { theme: 'dark', size: DEFAULT_SIZE };
  }
}

let state = read();

function apply() {
  const el = document.documentElement;
  el.dataset.theme = state.theme;
  el.style.setProperty('--fscale', String(SCALES[state.size]));
}

export function initPrefs() {
  apply();
}

function set(next) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, v: 2 }));
  } catch {
    /* ignore */
  }
  apply();
  listeners.forEach((l) => l());
}

export const toggleTheme = () => set({ theme: state.theme === 'dark' ? 'light' : 'dark' });
export const bigger = () => set({ size: Math.min(state.size + 1, SCALES.length - 1) });
export const smaller = () => set({ size: Math.max(state.size - 1, 0) });

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const usePrefs = () => useSyncExternalStore(subscribe, () => state);
export const canBigger = (s) => s.size < SCALES.length - 1;
export const canSmaller = (s) => s.size > 0;
