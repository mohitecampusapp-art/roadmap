import { spawn } from 'node:child_process';
import fs from 'node:fs';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9412','--user-data-dir='+process.argv[2]+'/prof112','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9412/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1800);
await ev("[...document.querySelectorAll('.lp-center button')].pop().click()");await sleep(1500);
await ev("[...document.querySelectorAll('.gcard')].find(b=>b.textContent.includes('System Design Deep Dive')).click()");await sleep(800);
const picks=[[0,0],[2,0],[12,0],[21,0],[21,1],[21,2],[21,3]];
for(const [c,k] of picks){
  await ev(`document.querySelectorAll('.drawer-nav button')[${c}].click()`);await sleep(300);
  const ok=await ev(`(()=>{const f=document.querySelectorAll('.drawer-chapter figure.dg')[${k}];if(!f)return 0;f.scrollIntoView({block:'center'});return 1})()`);
  await sleep(300);
  const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(process.argv[2]+`/dg_${c}_${k}.png`,Buffer.from(s.data,'base64'));
  console.log(c,k,ok);
}
chrome.kill();process.exit(0);
