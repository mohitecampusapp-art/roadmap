import { spawn } from 'node:child_process';
import fs from 'node:fs';
const out = process.argv[2], W = 390, H = 844;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9348',`--window-size=${W},${H}`,'--user-data-dir='+out+'/prof16','about:blank'],{stdio:'ignore'});
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
await sleep(2500);
const tabs = await (await fetch('http://localhost:9348/json')).json();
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

for (const [i,t] of [[0,'fde'],[3,'aiml']]) {
await send('Page.navigate',{url:'http://localhost:5173/?c='+t+'#'+t}); await sleep(2000);
await ev(`document.querySelectorAll('.tabs-scroll button:not(.guides-btn)')[${i}].click()`); await sleep(600);
await ev(`window.scrollTo(0, document.querySelector('.rchart').getBoundingClientRect().top+scrollY-70)`); await sleep(400); await shot('rc_'+t);
}
await ev(`document.querySelectorAll('.rnode button')[2].click()`); await sleep(1200);
console.log(await ev(`document.querySelector('.phase.locked')?'locked-ok':'x'`).then(r=>r.result.value), await ev(`Math.round(document.getElementById('phase-2').getBoundingClientRect().top)`).then(r=>r.result.value));
chrome.kill(); process.exit(0);
