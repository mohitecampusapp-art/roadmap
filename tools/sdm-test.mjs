import { spawn } from 'node:child_process';
import fs from 'node:fs';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9402','--user-data-dir='+process.argv[2]+'/prof102','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9402/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};const errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result);if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception?.description||'').slice(0,200))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:800,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1800);
await ev("[...document.querySelectorAll('.lp-center button')].pop().click()");await sleep(1500);
await ev("[...document.querySelectorAll('.gcard')].find(b=>b.textContent.includes('System Design Masterclass')).click()");await sleep(800);
const n=await ev("document.querySelectorAll('.drawer-nav button').length");
console.log('chapters', n);
let bad=0;
for(let i=0;i<n;i++){
  await ev(`document.querySelectorAll('.drawer-nav button')[${i}].click()`);await sleep(150);
  const r=await ev("(()=>{const a=document.querySelector('.drawer-chapter');return JSON.stringify({def:!!a.querySelector('.defbox'),h:a.querySelectorAll('h3,h4').length,code:a.querySelectorAll('pre.code').length,dia:a.querySelectorAll('pre.diagram').length,len:a.innerText.length,sw:document.documentElement.scrollWidth})})()");
  const o=JSON.parse(r);if(!o.def||o.len<800)bad++;console.log(i+1,r);
  if(i===2){const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(process.argv[2]+'/sdm3.png',Buffer.from(s.data,'base64'));}
}
console.log('bad',bad,'errors',JSON.stringify(errs));
chrome.kill();process.exit(0);
