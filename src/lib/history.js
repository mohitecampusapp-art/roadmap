import { useSyncExternalStore } from 'react';

// Learning History: haal mein khole topics aur guide chapters. localStorage 'history-v1'.
const KEY = 'history-v1';
const MAX = 30;
const listeners = new Set();
function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((x) => x && x.key && x.src) : [];
  } catch {
    return [];
  }
}
let items = read();
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useHistory = () => useSyncExternalStore(subscribe, () => items);
export function pushHistory(entry) {
  items = [{ ...entry, at: Date.now() }, ...items.filter((x) => x.key !== entry.key)].slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
export function clearHistory() {
  items = [];
  try { localStorage.setItem(KEY, '[]'); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
export function timeAgo(at) {
  const m = Math.round((Date.now() - at) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}
