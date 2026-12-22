import { spawn } from 'node:child_process';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9341','--window-size=390,844','--user-data-dir='+process.argv[2]+'/prof9','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9341/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Page.navigate',{url:'http://localhost:5173/'});await sleep(2000);
for (const term of ['docker','sql','xyzabc','Git']) {
  await ev(`(()=>{const i=document.querySelector('.toolbar input[type=search]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,${JSON.stringify(term)});i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await sleep(500);
  console.log(term, await ev(`document.querySelectorAll('.task').length+' tasks, '+document.querySelectorAll('.phase').length+' phases'`));
}
chrome.kill();process.exit(0);
