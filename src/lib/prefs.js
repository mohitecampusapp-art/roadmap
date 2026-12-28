import { useSyncExternalStore } from 'react';

// Padhne ki settings: theme (dark/light) aur font size. Poore app mein ek jaisi, localStorage mein saved.
const KEY = 'reading-prefs-v1';
const SCALES = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.35]
const DEFAULT_SIZE = 3; // 1.0x;
const FIXED_SCALE = 0.7; // font size ab sab jagah 70% par fixed
const listeners = new Set();

function read() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY)) || {};
    // purani saved size mein list chhoti thi: v nahi -> +2, v:2 -> +1, v:3 -> as is
    const raw = Number.isInteger(p.size) ? p.size + (p.v === 3 ? 0 : p.v === 2 ? 1 : 2) : DEFAULT_SIZE;
    return { theme: ['light','sepia','system'].includes(p.theme) ? p.theme : 'dark', size: Math.min(Math.max(raw, 0), SCALES.length - 1) };
  } catch {
    return { theme: 'dark', size: DEFAULT_SIZE };
  }
}

let state = read();

function apply() {
  const el = document.documentElement;
  const dark = state.theme === 'system' ? !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) : state.theme === 'dark';
  el.dataset.theme = dark ? 'dark' : 'light';
  if (state.theme === 'sepia') el.dataset.tone = 'sepia'; else delete el.dataset.tone;
  el.style.setProperty('--fscale', String(FIXED_SCALE));
}

export function initPrefs() {
  apply();
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state.theme === 'system') apply(); }); } catch { /* ignore */ }
}

function set(next) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, v: 3 }));
  } catch {
    /* ignore */
  }
  apply();
  listeners.forEach((l) => l());
}

export const setTheme = (t) => set({ theme: t });
export const toggleTheme = () => set({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' });
export const bigger = () => set({ size: Math.min(state.size + 1, SCALES.length - 1) });
export const smaller = () => set({ size: Math.max(state.size - 1, 0) });

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const usePrefs = () => useSyncExternalStore(subscribe, () => state);
export const canBigger = (s) => s.size < SCALES.length - 1;
export const canSmaller = (s) => s.size > 0;
