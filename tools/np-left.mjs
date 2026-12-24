import fs from 'node:fs';
const dir='src/data/secdefs/';let d={};
for(const f of fs.readdirSync(dir).filter(f=>/^s\d/.test(f)))Object.assign(d,(await import('../'+dir+f+'?'+Date.now())).default);
const L=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(l=>{const h=l.split(' @')[0];return h&&!(h in d)});
fs.writeFileSync(process.argv[3],L.map(l=>l.slice(0,100)).join('\n'));console.log(L.length);
