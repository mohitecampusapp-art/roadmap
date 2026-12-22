import { guides } from '../src/data/deep/index.js';
import { chapterDefs } from '../src/data/deep/defs.js';
let bad=0,tot=0;
for (const id of Object.keys(guides)) { const n=guides[id].chapters.length, d=chapterDefs[id]||[]; tot+=d.length; if(d.length!==n||d.some(x=>!x||x.length<40)){bad++;console.log('MISMATCH',id,n,d.length);} }
console.log('guides',Object.keys(guides).length,'defs',tot,'bad',bad);
