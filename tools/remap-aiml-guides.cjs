const fs=require('fs');const f=__dirname+'/../src/data/deep/index.js';let s=fs.readFileSync(f,'utf8');
const st=s.indexOf('export const topicGuides = {');const en=s.indexOf('};',st)+2;
const obj=new Function('return '+s.slice(st+'export const topicGuides = '.length,en-1))();
for(const k of Object.keys(obj))if(k.startsWith('aiml-'))delete obj[k];
Object.assign(obj,{'aiml-0-0':['python','numpy','tensors'],'aiml-0-1':['pandas'],'aiml-0-2':['sql','git'],
'aiml-1-0':['numpy'],'aiml-1-1':['numpy'],'aiml-1-2':['statistics'],
'aiml-2-0':['sklearn'],'aiml-2-1':['sklearn'],'aiml-2-2':['sklearn','statistics'],
'aiml-3-0':['tensors'],'aiml-3-3':['tensors'],
'aiml-4-0':['llm'],'aiml-4-1':['rag'],'aiml-4-3':['llm'],
'aiml-5-0':['fastapi','docker','cloud'],'aiml-5-3':['security']});
const order=['fde','sde','ds','aiml','qa','da','devops'];
const keys=Object.keys(obj).sort((a,b)=>{const[x,p,i]=a.split('-'),[y,q,j]=b.split('-');return order.indexOf(x)-order.indexOf(y)||p-q||i-j});
s=s.slice(0,st)+'export const topicGuides = {\n'+keys.map(k=>`  '${k}': [${obj[k].map(x=>`'${x}'`).join(', ')}],`).join('\n')+'\n};'+s.slice(en);
fs.writeFileSync(f,s);
const aim=require('../src/data/aiml.json');let bad=0;for(const k of keys.filter(k=>k.startsWith('aiml-'))){const[,p,i]=k.split('-');if(!aim[p]||!aim[p].tasks[i]){bad++;console.log('bad',k)}}console.log('remapped, bad',bad);
