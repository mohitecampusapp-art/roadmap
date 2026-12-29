// Har en/mX.js ka count walk se match karta hai? Translated text me Hinglish bacha to batao.
import fs from 'node:fs';
import { MODULES } from '../src/data/dsa/course/index.js';
import { walk, isHi } from '../src/data/dsa/course/en/walk.js';
const dir = new URL('../src/data/dsa/course/en/', import.meta.url);
let bad = 0; let done = 0; let items = 0;
for (const m of MODULES) {
  const f = new URL(`${m.id}.js`, dir);
  if (!fs.existsSync(f)) continue;
  const arr = (await import(f.href)).default;
  let n = 0;
  walk(m, (s) => s && n++);
  if (n !== arr.length) { console.log(`${m.id}: COUNT MISMATCH walk=${n} file=${arr.length}`); bad++; continue; }
  let i = 0; let left = 0;
  const strip = (x) => x.split('\\n').map((l) => l.replace(/\s*#.*$/, '').trimEnd()).join('\n');
  walk(m, (s) => { const t = arr[i++]; if (t != null && /^\$ /.test(s) && strip(t) !== strip(s)) { left++; console.log(`${m.id}[${i - 1}] CODE DIFFERS (not just comments)`); } if (t != null && /^% /.test(s)) { try { const a = JSON.parse(s.slice(2)); const b = JSON.parse(t.slice(2)); if (JSON.stringify(a.n?.map((x) => x.slice(2))) !== JSON.stringify(b.n?.map((x) => x.slice(2))) || JSON.stringify(a.e?.map((x) => x.length)) !== JSON.stringify(b.e?.map((x) => x.length))) { left++; console.log(`${m.id}[${i - 1}] DIAGRAM structure differs`); } } catch { left++; console.log(`${m.id}[${i - 1}] bad diagram json`); } } if (t != null && isHi(t)) { left++; console.log(`${m.id}[${i - 1}] still Hinglish-ish: ${String(t).slice(0, 90)}`); } return s; });
  // quiz structure: translated row must keep 6 elems
  done++; items += n; bad += left;
}
console.log(`translated modules ${done}, items ${items}, problems ${bad}`);
