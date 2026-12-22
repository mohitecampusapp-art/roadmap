import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [,, dir, w, out] = process.argv;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9397','--user-data-dir='+dir+'/prof97','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9397/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Emulation.setDeviceMetricsOverride',{width:+w,height:720,deviceScaleFactor:2,mobile:+w<500});
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1800);
await ev(`[...document.querySelectorAll('.lp-announce button')].pop().click()`);await sleep(1200);
if(process.argv[5]==='cat'){await ev(`[...document.querySelectorAll('.iv-chip')].find(b=>b.textContent.startsWith('Git')).click()`);await sleep(900);}
const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out,Buffer.from(r.data,'base64'));
chrome.kill();process.exit(0);
