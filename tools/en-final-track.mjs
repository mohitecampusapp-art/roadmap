// Final scan: runs overlay + fixes in Node and lists any strings that still look Hinglish.
import { readFileSync, existsSync } from 'node:fs';
import { toEnglishPhases, applyFixes } from '../src/data/en/walkTrack.js';
import { isHi } from '../src/data/dsa/course/en/walk.js';
const id = process.argv[2];
const phases = JSON.parse(readFileSync(new URL(`../src/data/${id}.json`, import.meta.url)));
const en = (await import(`../src/data/en/tracks/${id}.js`)).default;
const fp = new URL(`../src/data/en/fixes-${id}.json`, import.meta.url);
const out = applyFixes(toEnglishPhases(phases, en), existsSync(fp) ? JSON.parse(readFileSync(fp)) : null);
const W = /\b(ka|ke|ki|ko|se|par|mein|ya|ek|hai|hain|karo|aur|bhi|kab|kya|kaise|hota|hoti|hote|nahi|bina|saath|baad|pehle|roz|ghante|hafte|hafta|dono|kisi|kai|sabse|zaroori|sakte|chahiye|banao|dekho|likho|rakho|daalo|bhejo|batao|samjhao|paisa|insaan|shabd|tareeke|tayyari|hisse|asli|sawaal|jaldi|saaf|safai|barabar|poora|poori|chalte|chalta|jaye|jaaye|gaya|gayi|badhao|ghatao|hatao|aam|gehri|gehrai|tumhara|apne|apna|apni|isliye|taaki|warna|agar|lekin|phir|abhi|jab|bahut|zyada|naya|purana|dobara|alag|sahi|galat|aasan|mushkil|dheema|chhota|chhoti|thoda|sirf|hamesha|kabhi|koi|kuch|wala|wale|liye|matlab|dhyan|yaad)\b/i;
let n = 0;
const go = (o, k) => {
  if (typeof o === 'string') { if (k !== 'def' && k !== 'col' && (isHi(o) || W.test(o)) && !o.startsWith('$ ')) { n++; console.log(JSON.stringify(o).slice(0, 160)); } return; }
  if (Array.isArray(o)) return o.forEach((x) => go(x, k));
  if (o && typeof o === 'object') for (const kk of Object.keys(o)) go(o[kk], kk);
};
go(out, '');
console.error('suspects', n);
