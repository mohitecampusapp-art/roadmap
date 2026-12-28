import { useSyncExternalStore } from 'react';

// Reader preferences (Aa sheet): font size, family, line spacing, width, focus mode. Saved in localStorage.
const KEY = 'reader-prefs-v2';
const mobile = typeof window !== 'undefined' && window.innerWidth < 600;
export const DEFAULTS = { size: mobile ? 17 : 18, font: 'sans', lh: 1.8, width: 720, focus: false, wrap: false };
const listeners = new Set();

function read() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      size: Math.min(26, Math.max(14, Number(p.size) || DEFAULTS.size)),
      font: ['serif', 'jakarta'].includes(p.font) ? p.font : 'sans',
      wrap: !!p.wrap,
      lh: Math.min(2.1, Math.max(1.5, Number(p.lh) || DEFAULTS.lh)),
      width: Math.min(960, Math.max(560, Number(p.width) || DEFAULTS.width)),
      focus: false, // focus mode har baar band se shuru
    };
  } catch { return { ...DEFAULTS }; }
}
let state = read();

export function applyReader() {
  const s = document.documentElement.style;
  s.setProperty('--rd-fs', state.size + 'px');
  s.setProperty('--rd-lh', String(state.lh));
  s.setProperty('--rd-w', state.width + 'px');
  s.setProperty('--rd-font', state.font === 'serif' ? "Literata, Georgia, 'Iowan Old Style', serif" : state.font === 'jakarta' ? "'Plus Jakarta Sans', Inter, system-ui, sans-serif" : "Inter, 'Source Sans 3', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif");
  document.documentElement.dataset.codewrap = state.wrap ? '1' : '0';
}
applyReader();

export function setReader(next) {
  state = { ...state, ...next };
  try { const { focus, ...keep } = state; localStorage.setItem(KEY, JSON.stringify(keep)); } catch { /* ignore */ }
  applyReader();
  listeners.forEach((l) => l());
}
export const resetReader = () => setReader({ ...DEFAULTS, focus: state.focus });
export const useReader = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state);

// Reading position: har chapter ka scroll fraction yaad rakho
const PK = 'reader-pos-v1';
export const savePos = (id, frac) => { try { const o = JSON.parse(localStorage.getItem(PK)) || {}; o[id] = Math.round(frac * 1000) / 1000; localStorage.setItem(PK, JSON.stringify(o)); } catch { /* ignore */ } };
export const getPos = (id) => { try { return (JSON.parse(localStorage.getItem(PK)) || {})[id] || 0; } catch { return 0; } };
