import { spawn } from 'node:child_process';
import fs from 'node:fs';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9415','--user-data-dir='+process.argv[2]+'/prof115','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9415/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};const errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result);if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception?.description||'').slice(0,300))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(process.argv[2]+'/'+n+'.png',Buffer.from(s.data,'base64'))};
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:850,deviceScaleFactor:1.5,mobile:true});
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1500);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='DSA').click()");await sleep(1500);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Start the DSA course')).click()");await sleep(600);
await shot('cr1');
console.log('mods',await ev("document.querySelectorAll('.cr-mod').length"));
await ev("document.querySelectorAll('.cr-ls button')[0].click()");await sleep(600);
console.log('lesson',await ev("JSON.stringify({h:document.querySelector('.dsa-course h2').textContent,figs:document.querySelectorAll('figure.dg').length,code:document.querySelectorAll('pre.code').length})"));
await shot('cr2');
// take quiz answering always the green one by cheating: read opts ok via picking first and see
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='Start quiz').click()");await sleep(300);
for(let i=0;i<5;i++){
  await ev("document.querySelector('.mock-opt').click()");await sleep(100);
  // click next
  await ev("document.querySelector('.mock-actions .mock-ok').click()");await sleep(100);
}
await shot('cr3');
console.log('result',await ev("document.querySelector('.mock-score')?.innerText"));
console.log('errors',JSON.stringify(errs));
chrome.kill();process.exit(0);
