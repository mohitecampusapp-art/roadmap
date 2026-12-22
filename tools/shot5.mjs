import { spawn } from 'node:child_process';
import fs from 'node:fs';
const out = process.argv[2], W = 390, H = 844;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9337',`--window-size=${W},${H}`,'--user-data-dir='+out+'/prof5','about:blank'],{stdio:'ignore'});
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
await sleep(2500);
const tabs = await (await fetch('http://localhost:9337/json')).json();
const ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0; const pend={};
ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&pend[m.id]) pend[m.id](m.result);};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
const ev=(x)=>send('Runtime.evaluate',{expression:x,awaitPromise:true});
const shot=async(n)=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${out}/${n}.png`,Buffer.from(s.data,'base64'));};
const to=(sel,off=-110)=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY+(${off}));return !!e})()`);
await send('Emulation.setDeviceMetricsOverride',{width:820,height:1100,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:'http://localhost:5173/'}); await sleep(2500);

const tr=['fde','aiml'];
for (const [k,th] of [['tab','dark'],['tabL','light']]) {
 for (let i=0;i<tr.length;i++){
  await ev(`localStorage.setItem('reading-prefs-v1', JSON.stringify({theme:'${th}',size:1}))`);
  await send('Page.navigate',{url:'http://localhost:5173/?r='+Math.random()+'#'+tr[i]}); await sleep(1200);
  await ev(`document.querySelectorAll('.tabs-scroll button:not(.guides-btn)')[${i}]?.click()`); await sleep(700);
  await ev(`document.querySelector('.task')||document.querySelector('.phase-head')?.click()`); await sleep(500);
  await ev(`document.querySelector('.phase').scrollIntoView()`); await sleep(400);
  await ev(`window.scrollBy(0,-70)`); await sleep(300);
  await ev(`document.querySelector('.task .pills .pill')?.click()`); await sleep(500); await ev(`window.scrollBy(0,350)`); await sleep(300); await shot(k+'_'+tr[i]);
 }
}
chrome.kill(); process.exit(0);
