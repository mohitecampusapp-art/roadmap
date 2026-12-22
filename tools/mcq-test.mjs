import { spawn } from 'node:child_process';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9394','--user-data-dir='+process.argv[2]+'/prof94','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9394/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};const errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result);if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception?.description||'').slice(0,200))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Runtime.enable');
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1800);
await ev(`[...document.querySelectorAll('.lp-announce button')].pop().click()`);await sleep(800);
await ev(`document.querySelector('.iv-mock').click()`);
await ev(`[...document.querySelectorAll('.iv-chip')].find(b=>b.textContent.startsWith('Python')).click()`);await sleep(900);
console.log('opts', await ev(`document.querySelectorAll('.mock-opt').length`));
for(let k=0;k<10;k++){
  const wrong = k%3===0;
  await ev(`(()=>{const o=[...document.querySelectorAll('.mock-opt')];const i=o.findIndex(b=>b.classList.contains('x'));o[${wrong}?0:0].click()})()`);await sleep(80);
  if(k===0) console.log('feedback', await ev(`document.querySelector('.mock-fb').innerText+' | right='+document.querySelectorAll('.mock-opt.right').length+' wrong='+document.querySelectorAll('.mock-opt.wrong').length+' disabled='+document.querySelector('.mock-opt').disabled`));
  await ev(`document.querySelector('.mock-ok').click()`);await sleep(80);
}
console.log('result', await ev(`document.querySelector('.mock-score').innerText`), 'weak', await ev(`localStorage.getItem('interview-weak-v1')`));
console.log('errors', JSON.stringify(errs));
chrome.kill();process.exit(0);
