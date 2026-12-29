// Usage: node tools/en-check-track.mjs fde  -> count match, leftover Hinglish, inline-code / code drift.
import { readFileSync } from 'node:fs';
import { walkPhases } from '../src/data/en/walkTrack.js';
import { isHi } from '../src/data/dsa/course/en/walk.js';
const id = process.argv[2];
const phases = JSON.parse(readFileSync(new URL(`../src/data/${id}.json`, import.meta.url)));
const en = (await import(`../src/data/en/tracks/${id}.js`)).default;
const orig = [];
walkPhases(phases, (s) => { orig.push(s); return s; });
let bad = 0;
if (orig.length !== en.length) { console.log('COUNT MISMATCH', orig.length, en.length); process.exit(1); }
const ticks = (s) => (s.match(/`[^`]+`/g) || []).map((x) => x.replace(/['"]/g, '').trim()).sort();
orig.forEach((o, i) => {
  const t = en[i];
  if (typeof t !== 'string') { console.log('not string', i); bad++; return; }
  if (isHi(t)) { console.log('HINGLISH left', i, t.slice(0, 80)); bad++; }
  const a = ticks(o).filter((x) => !/[a-z]{3,}.*\s[a-z]{3,}.*\s/.test(x) || true);
  const b = ticks(t);
  if (/^[#>\-\d]/.test(o) !== /^[#>\-\d]/.test(t) || (o.startsWith('$ ') !== t.startsWith('$ '))) { console.log('PREFIX', i, o.slice(0, 40), '|', t.slice(0, 40)); bad++; }
  if (a.length !== b.length) { console.log('TICKS', i, a.length, b.length, o.slice(0, 70)); bad++; }
});
console.log(`track ${id}: items ${orig.length}, problems ${bad}`);
