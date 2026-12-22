import { spawn } from 'node:child_process';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9383','--window-size=500,900','--user-data-dir='+process.argv[2]+'/prof83','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9383/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(2000);
const errs=[];ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||'').slice(0,1500))});
await send('Runtime.enable');
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(2000);
await ev(`document.querySelector('.lp-link, .lp-btn-lg').scrollIntoView()`);
await ev(`[...document.querySelectorAll('button')].find(b=>/Browse Guides/.test(b.textContent)).click()`);await sleep(1200);
const titles=['SDE Topics Map','CS Core for SDE','Algorithms Deep Dive','OS, Networks and Concurrency','Databases for SDE','Web, Backend and APIs','Software Engineering Practices','Architecture and Scalability','Testing, Debugging and Quality','Production: Logging','AI Tools, Projects and Career'];
let tot=0,bad=0;
for (const t of titles) {
  await ev(`(()=>{const b=[...document.querySelectorAll('.gcard')].find(x=>x.textContent.includes(${JSON.stringify(t)}));b&&b.click()})()`);await sleep(500);
  const n = await ev(`document.querySelectorAll('.drawer-nav button').length`);
  let diag=0, codes=0;
  for (let k=0;k<n;k++){
    await ev(`document.querySelectorAll('.drawer-nav button')[${k}].click()`);await sleep(150);
    const r = await ev(`(()=>{const a=document.querySelector('.drawer-chapter');return JSON.stringify([a.innerText.length, a.querySelectorAll('pre.diagram').length, a.querySelectorAll('.codewrap').length, !!a.querySelector('.defbox')])})()`);
    const [len,dg,cd,def]=JSON.parse(r); tot++; diag+=dg; codes+=cd; if(len<500||!def) {bad++;console.log('BAD',t,k+1,r)}
  }
  console.log(t.padEnd(32), n,'chapters, diagrams',diag,'code blocks',codes);
  await ev(`document.querySelector('.backlink').click()`);await sleep(300);
}
console.log('total',tot,'bad',bad,'errors',JSON.stringify(errs));
chrome.kill();process.exit(0);
