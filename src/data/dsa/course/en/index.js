import { walk } from './walk.js';

// en/mX.js: default export = array (walk order) ya null/undefined = abhi translate nahi hua.
const files = import.meta.glob('./m*.js', { eager: true });
const byId = {};
for (const [p, mod] of Object.entries(files)) byId[p.replace('./', '').replace('.js', '')] = mod.default;

const cache = new Map();
export function toEnglish(m) {
  const arr = byId[m.id];
  if (!arr) return m;
  if (cache.has(m.id)) return cache.get(m.id);
  let i = 0;
  const out = walk(m, (s) => { const t = arr[i++]; return t == null ? s : t; });
  cache.set(m.id, out);
  return out;
}
export const translatedCount = () => Object.keys(byId).length;
