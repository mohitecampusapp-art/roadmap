// Lists strings of a track that the walker skipped (isHi false): review for leftover Hinglish.
import { readFileSync } from 'node:fs';
import { isHi } from '../src/data/dsa/course/en/walk.js';
const id = process.argv[2];
const phases = JSON.parse(readFileSync(new URL(`../src/data/${id}.json`, import.meta.url)));
const seen = new Set();
const go = (o, k) => {
  if (typeof o === 'string') { if (k !== 'def' && k !== 'col' && !isHi(o) && /[a-z]/i.test(o) && !seen.has(o)) { seen.add(o); console.log(JSON.stringify(o)); } return; }
  if (Array.isArray(o)) return o.forEach((x) => go(x, k));
  if (o && typeof o === 'object') for (const kk of Object.keys(o)) go(o[kk], kk);
};
go(phases, '');
console.error('count', seen.size);
