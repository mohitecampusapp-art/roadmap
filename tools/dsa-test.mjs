import { spawn } from 'node:child_process';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9380','--window-size=500,900','--user-data-dir='+process.argv[2]+'/prof80','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9380/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(2000);
await ev(`document.querySelector('.lp-announce button').click()`);await sleep(600);
for(let k=0;k<16;k++){
  console.log(k, await ev(`(()=>{const m=document.querySelector('.dsa-main');return m.querySelector('h2').textContent.slice(0,30)+' | code '+m.querySelectorAll('.codewrap, pre').length+' | tags '+m.querySelectorAll('.dsa-topics span').length+' | prac '+m.querySelectorAll('.dsa-practice li').length+' | len '+m.innerText.length})()`));
  await ev(`document.querySelectorAll('.drawer-pager button')[1].click()`);await sleep(250);
}
chrome.kill();process.exit(0);
