// Usage: node tools/en-dump.mjs m1  -> module ke translatable strings, numbered (walk order).
import { MODULES } from '../src/data/dsa/course/index.js';
import { walk } from '../src/data/dsa/course/en/walk.js';
const id = process.argv[2];
const m = MODULES.find((x) => x.id === id);
if (!m) { console.error('no module', id); process.exit(1); }
let i = 0;
walk(m, (s) => {
  let t = s;
  if (/^(\$ |~ )/.test(s)) t = s.slice(0, 2) + s.slice(2).split('\\n').join('\n');
  console.log(`[${i++}] ${t}`);
  return s;
});
console.error('count', i);
