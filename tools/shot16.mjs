import { spawn } from 'node:child_process';
import fs from 'node:fs';
const out = process.argv[2], W = 390, H = 844;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9356',`--window-size=${W},${H}`,'--user-data-dir='+out+'/prof24','about:blank'],{stdio:'ignore'});
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
await sleep(2500);
const tabs = await (await fetch('http://localhost:9356/json')).json();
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

const val=async x=>(await ev(x)).result.value;
await send('Page.navigate',{url:'http://localhost:5173/?bm=1#fde'}); await sleep(2000);
await ev(`document.querySelector('.task')||document.querySelector('.phase-head').click()`); await sleep(400);
// save topic 0
await ev(`document.querySelectorAll('.task')[0].querySelector('.pill.save').click()`); await sleep(200);
// open notes, save first code block
await ev(`document.querySelectorAll('.task')[0].querySelectorAll('.pills .pill')[0].click()`); await sleep(500);
await ev(`document.querySelector('.task .codebtns .copybtn').click()`); await sleep(200);
console.log('saved count:', await val(`JSON.parse(localStorage.getItem('bookmarks-v1')).map(x=>x.type).join()`));
// guide chapter
await ev(`document.querySelector('.guides-btn').click()`); await sleep(500);
await ev(`document.querySelectorAll('.gcard')[0].click()`); await sleep(400);
await ev(`document.querySelector('.savechap').click()`); await sleep(200);
await ev(`document.querySelector('.drawer .x').click()`); await sleep(300);
console.log('after guide:', await val(`JSON.parse(localStorage.getItem('bookmarks-v1')).map(x=>x.type).join()`), 'badge', await val(`document.querySelector('.bm-btn span')?.textContent`));
await ev(`document.querySelector('.bm-btn').click()`); await sleep(500); await shot('bm1');
// open topic bookmark from another track
await ev(`document.querySelector('.drawer .x').click()`); await sleep(200);
await ev(`document.querySelectorAll('.tabs-scroll button:not(.guides-btn)')[2].click()`); await sleep(500);
await ev(`document.querySelector('.bm-btn').click()`); await sleep(400);
await ev(`[...document.querySelectorAll('.bm-list li')].find(l=>/Topic/.test(l.textContent)).querySelector('.bm-actions button').click()`); await sleep(1500);
console.log('opened topic -> hash', await val(`location.hash`), 'panel', await val(`document.querySelector('.panel-title')?.textContent?.slice(0,30)`));
await ev(`document.querySelector('.bm-btn').click()`); await sleep(400);
await ev(`[...document.querySelectorAll('.bm-list li')].find(l=>/Chapter/.test(l.textContent)).querySelector('.bm-actions button').click()`); await sleep(700);
console.log('chapter drawer:', await val(`document.querySelector('.drawer h3')?.textContent+' | '+document.querySelector('.drawer-chapter h4')?.textContent`));
chrome.kill(); process.exit(0);
