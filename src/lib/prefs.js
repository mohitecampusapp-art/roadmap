import { useSyncExternalStore } from 'react';

// Padhne ki settings: theme (dark/light) aur font size. Poore app mein ek jaisi, localStorage mein saved.
const KEY = 'reading-prefs-v1';
const SCALES = [0.9, 1, 1.1, 1.2, 1.35];
const listeners = new Set();

function read() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY)) || {};
    return { theme: p.theme === 'light' ? 'light' : 'dark', size: Math.min(Math.max(Number.isInteger(p.size) ? p.size : 1, 0), SCALES.length - 1) };
  } catch {
    return { theme: 'dark', size: 1 };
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
    localStorage.setItem(KEY, JSON.stringify(state));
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
