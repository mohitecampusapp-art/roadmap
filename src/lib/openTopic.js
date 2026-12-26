import { useSyncExternalStore } from 'react';

// Roadmap me abhi kaun sa topic khula hai (side contents ke liye). Ek hi topic khula rehta hai.
let cur = null;
const ls = new Set();
export const getOpenTopic = () => cur;
export function setOpenTopic(v) {
  if ((cur && v && cur.phase === v.phase && cur.idx === v.idx) || (!cur && !v)) return;
  cur = v;
  ls.forEach((l) => l());
}
export const clearOpenTopic = (phase, idx) => { if (cur && cur.phase === phase && cur.idx === idx) setOpenTopic(null); };
export const useOpenTopic = () => useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l); }, () => cur);
