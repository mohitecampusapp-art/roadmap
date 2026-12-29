// Usage: node tools/en-dump-track.mjs fde [from] [to]  -> numbered translatable strings of a track.
import { readFileSync } from 'node:fs';
import { walkPhases } from '../src/data/en/walkTrack.js';
const id = process.argv[2];
const phases = JSON.parse(readFileSync(new URL(`../src/data/${id}.json`, import.meta.url)));
const a = +process.argv[3] || 0, b = +process.argv[4] || 1e9;
let i = 0;
walkPhases(phases, (s) => { if (i >= a && i < b) console.log(`[${i}] ${s}`); i++; return s; });
console.error('count', i);
