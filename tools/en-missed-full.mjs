// Candidate leftover-Hinglish strings (walker-skipped) of a track, full text, for the exact-match fix map.
import { readFileSync } from 'node:fs';
import { isHi } from '../src/data/dsa/course/en/walk.js';
const id = process.argv[2];
const phases = JSON.parse(readFileSync(new URL(`../src/data/${id}.json`, import.meta.url)));
const W = /\b(ka|ke|ki|ko|se|par|mein|ya|ek|hai|hain|karo|kar|aur|bhi|jo|wo|kab|kya|kaise|hota|hoti|hote|nahi|bina|saath|baad|pehle|jaisi|gehri|gehrai|roz|ghante|hafte|hafta|dono|kisi|kai|sabse|zaroori|sakte|chahiye|banao|dekho|likho|rakho|daalo|bhejo|batao|samjhao|paisa|manzoori|insaan|shabd|tareeke|tayyari|hisse|asli|sawaal|puchne|jaldi|saaf|safai|bekaar|barabar|pehla|pehli|poora|poori|chalte|chalta|chalana|jaye|jaaye|gaya|gayi|badhao|ghatao|hatao|ant|aam|darr|behes|ilaaj|maqsad|bareekiyan|dikhta|dikhaye|hatake|ruko|ghar|log|sudhar|seekha|kaam|iska|uska|jahan|yahan|tum|tumhara|apne|apna|apni|ye|yeh|isliye|taaki|warna|agar|magar|lekin|phir|abhi|jab|tab|toh|bahut|zyada|kam|naya|naye|purana|pura|dobara|baar|dusra|doosra|alag|sahi|galat|aasan|mushkil|tez|dheema|bada|chhota|chhoti|bade|jaldi|thoda|sirf|hamesha|kabhi|koi|kuch|sab|har|kaun|kitna|kitne|wala|wale|liye|matlab|samajh|dhyan|yaad)\b/i;
const seen = new Set(); let n = 0;
const go = (o, k) => {
  if (typeof o === 'string') {
    if (k !== 'def' && k !== 'col' && !isHi(o) && /[a-z]/i.test(o) && !seen.has(o)) {
      seen.add(o);
      if (W.test(o) || /^## /.test(o)) { console.log(`${n++}\t${o.replace(/\n/g, '\\n')}`); }
    }
    return;
  }
  if (Array.isArray(o)) return o.forEach((x) => go(x, k));
  if (o && typeof o === 'object') for (const kk of Object.keys(o)) go(o[kk], kk);
};
go(phases, '');
console.error('count', n);
