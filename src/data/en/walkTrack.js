import { isHi } from '../dsa/course/en/walk.js';

// Generic positional walker for track phases (fde.json etc.). Visits every Hinglish string
// (skipping `def`, `col`) in fixed key order; visit(s) returns the replacement.
const SKIP = new Set(['def', 'col']);
export function walkPhases(phases, visit) {
  const go = (o, key) => {
    if (typeof o === 'string') return !SKIP.has(key) && isHi(o) ? visit(o) : o;
    if (Array.isArray(o)) return o.map((x) => go(x, key));
    if (o && typeof o === 'object') {
      const r = {};
      for (const k of Object.keys(o)) r[k] = SKIP.has(k) ? o[k] : go(o[k], k);
      return r;
    }
    return o;
  };
  return go(phases, '');
}

export function toEnglishPhases(phases, arr) {
  if (!arr) return phases;
  let i = 0;
  return walkPhases(phases, (s) => { const t = arr[i++]; return t == null ? s : t; });
}

// Exact-match fixes for strings the Hinglish detector skipped (short headings etc.): {original: english}.
export function applyFixes(phases, fixes) {
  if (!fixes) return phases;
  const go = (o) => {
    if (typeof o === 'string') return fixes[o] ?? o;
    if (Array.isArray(o)) return o.map(go);
    if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o)) r[k] = go(o[k]); return r; }
    return o;
  };
  return go(phases);
}
