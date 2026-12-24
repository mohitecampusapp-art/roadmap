const fs=require('fs');
function cluster(vals,gap){const u=[...new Set(vals)].sort((a,b)=>a-b);const m=new Map();let c=-1,prev=-1e9;for(const v of u){if(v-prev>gap)c++;m.set(v,c);prev=v}return m}
let tot=0;
for(const f of fs.readdirSync('.').filter(f=>/^x.*\.js$/.test(f))){
  let t=fs.readFileSync(f,'utf8');let n=0;
  t=t.split('\n').map(l=>{
    const m=l.match(/^(\s*)g\((\{.*\})\),?(\s*)$/);if(!m)return l;
    let o;try{o=eval('('+m[2]+')')}catch(e){console.log('parse fail',f);return l}
    let changed=false;
    if(o.n&&o.n.some(a=>a[2]>10)){
      const cx=cluster(o.n.map(a=>a[2]),80),cy=cluster(o.n.map(a=>a[3]),35);
      o.n=o.n.map(a=>[a[0],a[1],cx.get(a[2]),cy.get(a[3]),a[4]]);changed=true;
    }
    if(o.t==='seq'&&o.m&&o.m.some(x=>typeof x[0]==='string'&&x[0]!=='#')){
      o.m=o.m.map(x=>x[0]==='#'?x:[o.a.indexOf(x[0]),o.a.indexOf(x[1]),...x.slice(2)]);changed=true;
    }
    if(!changed)return l;n++;
    const trail=l.trimEnd().endsWith(',')?',':'';
    return m[1]+'g('+JSON.stringify(o)+')'+trail;
  }).join('\n');
  if(n){fs.writeFileSync(f,t);console.log(f,n);tot+=n}
}
console.log('total',tot);
