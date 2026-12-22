import * as v from '../src/data/deep/sdviz.js';
let bad=0;
for (const [k,m] of Object.entries(v)) { if (typeof m!=='object') continue;
 for (const [ck,defs] of Object.entries(m)) for (const def of defs) for (const ln of (def.lines||[])) {
  const s=JSON.parse(ln.slice(2));
  for (const n of s.n||[]) { const w=n[5]||1; const max=Math.floor(w*138/6.5);
   for (const part of String(n[1]).split('|')) if (part.length>max){bad++;console.log(ck,JSON.stringify(part),'max',max)} }
 }}
console.log('bad',bad);
