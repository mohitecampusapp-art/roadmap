import { spawn } from 'node:child_process';
import fs from 'node:fs';
const out = process.argv[2], W = 390, H = 844;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9339',`--window-size=${W},${H}`,'--user-data-dir='+out+'/prof7','about:blank'],{stdio:'ignore'});
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
await sleep(2500);
const tabs = await (await fetch('http://localhost:9339/json')).json();
const ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0; const pend={};
ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&pend[m.id]) pend[m.id](m.result);};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
const ev=(x)=>send('Runtime.evaluate',{expression:x,awaitPromise:true});
const shot=async(n)=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${out}/${n}.png`,Buffer.from(s.data,'base64'));};
const to=(sel,off=-110)=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY+(${off}));return !!e})()`);
await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:true});
await send('Page.navigate',{url:'http://localhost:5173/'}); await sleep(2500);

await send('Runtime.enable'); const errs=[]; 
await send('Page.navigate',{url:'http://localhost:5173/'}); await sleep(2000);
const val=async(e)=>(await ev(e)).result.value;
// guides sweep
await ev(`document.querySelector('.guides-btn').click()`); await sleep(500);
const ids=await val(`JSON.stringify([...document.querySelectorAll('.gcard')].map(c=>c.querySelector('b').textContent))`);
const names=JSON.parse(ids); let gbad=[],gch=0;
for (let gi=0; gi<names.length; gi++){
  await ev(`document.querySelectorAll('.gcard')[${gi}].click()`); await sleep(250);
  const n=await val(`document.querySelectorAll('.drawer-nav button, .chapter-tabs button, .drawer button[class*=ch]').length`);
  let i=0;
  for(;;){
    const r=JSON.parse(await val(`JSON.stringify({def:!!document.querySelector('.drawer .defbox'),ow:document.documentElement.scrollWidth>innerWidth,dw:(()=>{const d=document.querySelector('.drawer');return d?d.scrollWidth>d.clientWidth+2:false})(),len:(document.querySelector('.drawer .md, .drawer .block')||{}).textContent?.length||0})`));
    gch++; if(!r.def||r.ow||r.dw||r.len<100) gbad.push(names[gi]+'#'+i+' '+JSON.stringify(r));
    const more=await val(`(()=>{const b=[...document.querySelectorAll('.drawer button')].find(b=>/Next/.test(b.textContent));if(!b||b.disabled)return false;b.click();return true})()`);
    if(!more) break; i++; await sleep(60);
  }
  await ev(`[...document.querySelectorAll('.drawer button')].find(b=>/All guides/.test(b.textContent))?.click()`); await sleep(150);
}
console.log('guides',names.length,'chapters',gch,'bad',gbad.length); gbad.slice(0,15).forEach(x=>console.log(x));
await ev(`document.querySelector('.drawer .x').click()`); await sleep(300);
// tracks sweep
const tbad=[];let ttop=0;
for(let t=0;t<7;t++){
  await ev(`document.querySelectorAll('.tabs-scroll button:not(.guides-btn)')[${t}].click()`); await sleep(500);
  const np=await val(`document.querySelectorAll('.phase').length`);
  for(let p=0;p<np;p++){
    await ev(`(()=>{const ph=document.querySelectorAll('.phase')[${p}];if(!ph.querySelector('.task'))ph.querySelector('.phase-head').click()})()`); await sleep(150);
    const nt=await val(`document.querySelectorAll('.phase')[${p}].querySelectorAll('.task').length`);
    for(let k=0;k<nt;k++){
      for(const pi of [0,1,2]){
        const r=JSON.parse(await val(`(()=>{const tk=document.querySelectorAll('.phase')[${p}].querySelectorAll('.task')[${k}];const pills=tk.querySelectorAll('.pills .pill');const b=pills[${pi}];if(!b)return JSON.stringify({skip:1});b.click();return JSON.stringify({def:${pi}===0?!!tk.querySelector('.defbox'):true,ow:document.documentElement.scrollWidth>innerWidth,len:(tk.querySelector('.panel')||{}).textContent?.length||0})})()`));
        ttop++; if(!r.skip&&(!r.def||r.ow||r.len<80)) tbad.push(t+'-'+p+'-'+k+'-'+pi+' '+JSON.stringify(r));
      }
    }
  }
}
console.log('track panels',ttop,'bad',tbad.length); tbad.slice(0,15).forEach(x=>console.log(x));
chrome.kill(); process.exit(0);
