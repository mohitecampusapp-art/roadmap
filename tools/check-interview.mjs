// Har interview category mein exactly 50 unique Q&A hone chahiye
import { readdirSync } from 'node:fs';
const dir = new URL('../src/data/interview/', import.meta.url);
let bad = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js') && x !== 'index.js')) {
  const a = (await import(new URL(f, dir))).default;
  const qs = new Set(a.map((x) => x[0].toLowerCase()));
  const empty = a.filter((x) => x.length !== 3 || x.some((y) => !y || !y.trim())).length;
  const ok = a.length === 50 && qs.size === 50 && !empty;
  if (!ok) bad += 1;
  console.log(f.padEnd(16), a.length, 'unique', qs.size, 'empty', empty, ok ? 'OK' : 'FIX');
}
console.log(bad ? `${bad} category fix chahiye` : 'sab OK');
