import { spawn } from 'node:child_process';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9382','--window-size=500,900','--user-data-dir='+process.argv[2]+'/prof82','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9382/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(2000);
const errs=[];ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||'').slice(0,120))});
await send('Runtime.enable');
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(2000);
await ev(`[...document.querySelectorAll('.lp-actions button')].find(b=>b.textContent.trim()==='Interview').click()`);await sleep(800);
console.log('page', await ev(`location.hash+' | '+document.querySelector('.iv h1').textContent+' | chips '+document.querySelectorAll('.iv-chip').length+''`));
for (const cat of ['Python','All fields (mixed)','DevOps','CSS']) {
  await ev(`[...document.querySelectorAll('.iv-chip')].find(b=>b.textContent.startsWith(${JSON.stringify(cat)})).click()`);
  await sleep(700);
  const r = await ev(`document.querySelectorAll('.iv-list > li').length+' items | first: '+document.querySelector('.iv-qt').textContent.slice(0,40)+' | last level '+[...document.querySelectorAll('.iv-lvl')].pop().textContent`);
  console.log(cat, r);
  if (cat==='Python') {
    await ev(`document.querySelector('.iv-q').click()`);await sleep(200);
    console.log('reveal', await ev(`document.querySelectorAll('.iv-a p').length+' '+document.querySelector('.iv-a').innerText.slice(0,100)`));
    await ev(`[...document.querySelectorAll('.iv-lv button')].find(b=>b.textContent==='Advanced').click()`);await sleep(200);
    console.log('advanced', await ev(`document.querySelectorAll('.iv-list > li').length`));
  }
  await ev(`document.querySelector('.dsa-back').click()`);await sleep(300);
}
console.log('errors', JSON.stringify(errs));
chrome.kill();process.exit(0);
