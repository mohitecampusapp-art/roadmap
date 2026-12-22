import { guides } from '../src/data/deep/index.js';
for (const id of process.argv.slice(2)) { console.log('##'+id); guides[id].chapters.forEach((c,i)=>console.log(i+' '+c.title)); }
