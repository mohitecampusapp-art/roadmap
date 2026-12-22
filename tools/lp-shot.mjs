import { spawn } from 'node:child_process';
import fs from 'node:fs';
const out=process.argv[2], W=+process.argv[3], theme=process.argv[4]||'light', H=900;
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--remote-debugging-port=9344',`--window-size=${W},${H}`,'--user-data-dir='+out+'/prof12','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9344/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:W<700});
await send('Page.navigate',{url:'http://localhost:5173/'});await sleep(1500);
await ev(`localStorage.clear();localStorage.setItem('reading-prefs-v1',JSON.stringify({theme:'${theme}',size:3,v:3}))`);
await send('Page.navigate',{url:'http://localhost:5173/?r='+Math.random()});await sleep(2500);
const h=await ev(`document.documentElement.scrollHeight`);
console.log('height',h,'overflow',await ev(`document.documentElement.scrollWidth+'/'+innerWidth`));
const slice=W<700?1500:1300; let i=0;
for(let y=0;y<h;y+=slice){const s=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y,width:W,height:Math.min(slice,h-y),scale:1}});fs.writeFileSync(`${out}/lp_${W}_${theme}_${i++}.png`,Buffer.from(s.data,'base64'));}
console.log('slices',i);chrome.kill();process.exit(0);
