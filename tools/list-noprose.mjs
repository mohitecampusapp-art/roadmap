import fs from 'node:fs';
import {guides} from '../src/data/deep/index.js';
const isProse=l=>typeof l==='string'&&!/^(## |\$ |=> |~ |% |> )/.test(l)&&!/^\s*$/.test(l);
const out={}; // heading -> {where:Set, sample}
function scan(L,where){let i=0;while(i<L.length){if(typeof L[i]==='string'&&L[i].startsWith('## ')){let j=i+1;const body=[];while(j<L.length&&!(typeof L[j]==='string'&&L[j].startsWith('## '))){body.push(L[j]);j++}
 if(!body.some(isProse)){const h=L[i].slice(3).trim();(out[h]??={where:new Set(),code:''}).where.add(where);if(!out[h].code){out[h].code=body.filter(x=>typeof x==='string'&&x.startsWith('$ ')).slice(0,2).map(x=>x.slice(2,70)).join(' ; ')||'-'}}i=j}else i++}}
for(const [k,g] of Object.entries(guides))for(const c of g.chapters)scan(c.lines,k);
for(const f of ['aiml','da','devops','ds','fde','qa','sde']){const j=JSON.parse(fs.readFileSync('src/data/'+f+'.json','utf8'));(function w(o){if(Array.isArray(o)){if(o.length&&typeof o[0]==='string')scan(o,f);else o.forEach(w)}else if(o&&typeof o==='object')Object.values(o).forEach(w)})(j)}
const hs=Object.keys(out);
console.log('unique',hs.length);
fs.writeFileSync(process.argv[2],hs.map(h=>`${h} @${[...out[h].where].slice(0,2).join(',')} :: ${out[h].code}`).join('\n'));
