import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { MODULES } from '../src/data/dsa/course/index.js';
const SP = process.argv[2];
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9416','--user-data-dir='+SP+'/prof116','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9416/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};const errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result);if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception?.description||'').slice(0,300))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(SP+'/'+n+'.png',Buffer.from(s.data,'base64'))};
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:850,deviceScaleFactor:1.5,mobile:true});
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1500);
// 1) gating: fresh state, only m1l1 unlocked
await ev("localStorage.removeItem('dsa-course-v1')");
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='DSA').click()");await sleep(2200);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Start the DSA course')).click()");await sleep(500);
console.log('fresh unlocked lessons',await ev("document.querySelectorAll('.cr-ls button:not(:disabled)').length"),'modules locked',await ev("document.querySelectorAll('.cr-mod.locked').length"));
// 2) pass all lessons via localStorage, reload, check every lesson
const l={};MODULES.forEach(m=>m.lessons.forEach(x=>l[x.id]=100));
await ev(`localStorage.setItem('dsa-course-v1', ${JSON.stringify(JSON.stringify({l,t:{},f:0}))})`);
await send('Page.reload');await sleep(1500);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='DSA').click()");await sleep(2200);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Start the DSA course')).click()");await sleep(500);
console.log('final unlocked',await ev("!document.querySelector('.cr-mod:last-child .cr-mh').disabled"));
await shot('crA');
let bad=0;
for(let mi=0;mi<MODULES.length;mi++){
  for(let li=0;li<MODULES[mi].lessons.length;li++){
    await ev(`(()=>{const mods=document.querySelectorAll('.cr-mod');const m=mods[${mi}];if(!m.querySelector('.cr-ls'))m.querySelector('.cr-mh').click();})()`);await sleep(60);
    await ev(`document.querySelectorAll('.cr-mod')[${mi}].querySelectorAll('.cr-ls button')[${li}].click()`);await sleep(350);
    const r=JSON.parse(await ev("JSON.stringify({h:document.querySelector('.dsa-course h2')?.textContent,figs:document.querySelectorAll('figure.dg').length,code:document.querySelectorAll('pre.code').length,len:document.querySelector('.dsa-course').innerText.length,sw:document.documentElement.scrollWidth})"));
    const exp=MODULES[mi].lessons[li].title;
    if(r.h!==exp||r.len<2500||r.sw>390){bad++;console.log('BAD',mi,li,JSON.stringify(r));}
    if(mi===8&&li===0) await shot('crL');
    await ev("[...document.querySelectorAll('.dsa-back')].find(b=>b.textContent.includes('Course')).click()");await sleep(300);
  }
}
console.log('lessons checked, bad',bad);
// 3) quiz flow on lesson 1: answer correct (find .ok via first click then note) -> just answer all and see result screen + score persisted
await ev("document.querySelector('.cr-mh').click()").catch(()=>{});
await ev("(()=>{const m=document.querySelectorAll('.cr-mod')[0];if(!m.querySelector('.cr-ls'))m.querySelector('.cr-mh').click();})()");await sleep(100);
await ev("document.querySelectorAll('.cr-mod')[0].querySelectorAll('.cr-ls button')[0].click()");await sleep(200);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='Start quiz').click()");await sleep(200);
const n=await ev("document.querySelectorAll('.mock-top span')[0].textContent");console.log('quiz header',n);
for(let i=0;i<5;i++){await ev("document.querySelectorAll('.mock-opt')[0].click()");await sleep(60);await ev("document.querySelector('.mock-actions .mock-ok').click()");await sleep(300);}
console.log('result',await ev("document.querySelector('.mock-score')?.innerText"));await shot('crQ');
// 4) module test + final exam start
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='Continue').click()");await sleep(200);
await ev("[...document.querySelectorAll('.dsa-back')].find(b=>b.textContent.includes('Course')).click()");await sleep(200);
await ev("(()=>{const m=document.querySelectorAll('.cr-mod')[0];if(!m.querySelector('.cr-ls'))m.querySelector('.cr-mh').click();})()");await sleep(100);
await ev("document.querySelector('.cr-test').click()");await sleep(300);
console.log('module test header',await ev("document.querySelector('.mock-top span')?.textContent"));
await ev("[...document.querySelectorAll('.dsa-back,.mock button')].length");
await send('Page.reload');await sleep(2200);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='DSA').click()");await sleep(2200);
await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Start the DSA course')).click()");await sleep(400);
await ev("document.querySelector('.cr-mod:last-child .cr-mh').click()");await sleep(300);
console.log('final header',await ev("document.querySelector('.mock-top span')?.textContent"));
console.log('errors',JSON.stringify(errs));
chrome.kill();process.exit(0);
