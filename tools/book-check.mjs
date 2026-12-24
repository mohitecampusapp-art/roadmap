import { spawn } from 'node:child_process';import fs from 'node:fs';
const dir=process.argv[2],port='9441';
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+dir+'/prof'+port,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:'+port+'/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
for(const [w,h,name] of [[390,800,'m'],[1280,900,'d']]){
await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1.5,mobile:w<500});
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1800);
await ev("[...document.querySelectorAll('.lp-center button')].pop().click()");await sleep(1200);
await ev("[...document.querySelectorAll('.gcard')].find(b=>b.textContent.includes('Docker (A')).click()");await sleep(700);
await ev("document.querySelectorAll('.drawer-nav button')[2].click()");await sleep(400);
console.log(name,await ev("(()=>{const c=document.querySelector('.drawer-chapter').getBoundingClientRect();const b=[...document.querySelectorAll('.codebtns')].map(x=>{const r=x.getBoundingClientRect();return r.right<=c.right+1&&r.left>=c.left})  ;return JSON.stringify({chap:[c.left,c.right],vw:innerWidth,allBtnsInside:b.every(Boolean),n:b.length,sw:document.documentElement.scrollWidth})})()"));
await ev("document.querySelector('.drawer-chapter .codewrap').scrollIntoView({block:'center'})");await sleep(300);
fs.writeFileSync(dir+'/book-'+name+'.png',Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'));}
chrome.kill();process.exit(0);
