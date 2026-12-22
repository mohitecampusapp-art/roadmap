import { spawn } from 'node:child_process';
import fs from 'node:fs';
const out = process.argv[2], W = 390, H = 844;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9340',`--window-size=${W},${H}`,'--user-data-dir='+out+'/prof8','about:blank'],{stdio:'ignore'});
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
await sleep(2500);
const tabs = await (await fetch('http://localhost:9340/json')).json();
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
await send('Page.navigate',{url:'http://localhost:5173/'}); await sleep(1500);
await ev(`['fde-roadmap-v1','sde2027-roadmap-v1','ds-roadmap-v1','aiml-roadmap-v1','qa-roadmap-v1','da-roadmap-v1','devops-roadmap-v1'].forEach(k=>localStorage.setItem(k+'-lock','off'))`);
await send('Page.navigate',{url:'http://localhost:5173/?x=1'}); await sleep(2000);
const val=async(e)=>(await ev(e)).result.value;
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
        const sel=`document.querySelectorAll('.phase')[${p}].querySelectorAll('.task')[${k}]`;
        const has=await val(`(()=>{const tk=${sel};const b=tk.querySelectorAll('.pills .pill')[${pi}];if(!b)return false;if(!b.classList.contains('on'))b.click();return true})()`);
        if(!has) continue; await sleep(60);
        const r=JSON.parse(await val(`(()=>{const tk=${sel};return JSON.stringify({def:${pi}===0?!!tk.querySelector('.defbox'):true,ow:document.documentElement.scrollWidth>innerWidth,len:(tk.querySelector('.panel')||{}).textContent?.length||0})})()`));
        ttop++; if(!r.def||r.ow||r.len<80) tbad.push(t+'-'+p+'-'+k+'-'+pi+' '+JSON.stringify(r));
      }
    }
  }
}
console.log('track panels',ttop,'bad',tbad.length); tbad.slice(0,15).forEach(x=>console.log(x));
chrome.kill(); process.exit(0);
