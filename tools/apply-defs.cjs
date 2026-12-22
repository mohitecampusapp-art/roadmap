// usage: node tools/apply-defs.cjs fde  -> adds task.def from tools/defs/<id>.cjs
const fs=require('fs');const id=process.argv[2];
const file=`src/data/${id}.json`;const raw=JSON.parse(fs.readFileSync(file,'utf8'));
const phases=Array.isArray(raw)?raw:raw.phases;const defs=require(`./defs/${id}.cjs`);
let n=0,miss=[];phases.forEach((p,pi)=>p.tasks.forEach((t,i)=>{const d=defs[`${pi}-${i}`];if(d){t.def=d;n++}else miss.push(`${pi}-${i}`)}));
fs.writeFileSync(file,JSON.stringify(raw,null,2));console.log(id,'defs',n,'missing',miss.join(','));
