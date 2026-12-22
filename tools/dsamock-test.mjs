import { spawn } from 'node:child_process';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9395','--user-data-dir='+process.argv[2]+'/prof95','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9395/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};const errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result);if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception?.description||'').slice(0,200))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:360,height:740,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1800);
await ev(`document.querySelector('.lp-announce button').click()`);await sleep(1200);
console.log('btn', await ev(`!!document.querySelector('.dsa-mockbtn')+' sw '+document.documentElement.scrollWidth`));
await ev(`document.querySelector('.dsa-mockbtn').click()`);await sleep(300);
console.log('rounds', await ev(`document.querySelectorAll('.dm-rounds button').length`));
for (const [i,name] of [[1,'r2'],[3,'full']]) {
  await ev(`document.querySelectorAll('.dm-rounds button')[${i}].click()`);await sleep(200);
  if(i===1) console.log('code q', await ev(`document.querySelector('.mock-q').innerText+' | pre '+!!document.querySelector('.dm-prompt pre')`));
  for(let k=0;k<20;k++){
    await ev(`document.querySelectorAll('.mock-opt')[${k%2}].click()`);await sleep(30);
    if(k===0) console.log('fb', await ev(`document.querySelector('.mock-fb').innerText+' | right='+document.querySelectorAll('.mock-opt.right').length+' wrong='+document.querySelectorAll('.mock-opt.wrong').length`));
    await ev(`document.querySelector('.mock-ok').click()`);await sleep(30);
  }
  console.log(name, await ev(`document.querySelector('.mock-score').innerText+' | review '+document.querySelectorAll('.dm-review li').length+' | sw '+document.documentElement.scrollWidth`));
  await ev(`document.querySelector('.mock-ok').click()`);await sleep(200);
}
console.log('best', await ev(`localStorage.getItem('dsa-mock-v1')`));
console.log('errors', JSON.stringify(errs));
chrome.kill();process.exit(0);
