import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [,, dir, port='9433', ...titles] = process.argv;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+dir+'/prof'+port,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:'+port+'/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};const errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result);if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception?.description||'').slice(0,200))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:800,deviceScaleFactor:2,mobile:true});
let shot=0;
for(const t of titles){
  await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(1800);
  await ev("[...document.querySelectorAll('.lp-center button')].pop().click()");await sleep(1200);
  const ok=await ev(`(()=>{const b=[...document.querySelectorAll('.gcard')].find(b=>b.textContent.includes(${JSON.stringify(t)}));if(!b)return false;b.click();return true})()`);
  if(!ok){console.log('NOT FOUND',t);continue}
  await sleep(700);
  const n=await ev("document.querySelectorAll('.drawer-nav button').length");
  let figs=0,bad=0;
  for(let i=0;i<n;i++){
    await ev(`document.querySelectorAll('.drawer-nav button')[${i}].click()`);await sleep(120);
    const rr=await ev("(()=>{const a=document.querySelector('.drawer-chapter');const f=[...a.querySelectorAll('figure.dg')];return JSON.stringify({dia:f.length,badsvg:f.filter(x=>!x.querySelector('svg')||/NaN|undefined/.test(x.innerHTML)).length,sw:document.documentElement.scrollWidth,len:a.innerText.length})})()");if(!rr){console.log(" NOCHAPTER",t,i+1);continue}const o=JSON.parse(rr);
    figs+=o.dia;if(o.badsvg||o.sw>400){bad++;console.log(' BAD',t,i+1,JSON.stringify(o))}
    if((process.env.SEL?true:o.dia)&&shot<Number(process.env.SHOTS||0)){await ev("document.querySelector("+JSON.stringify(".drawer-chapter "+(process.env.SEL||"figure.dg"))+").scrollIntoView()");await sleep(200);const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(dir+'/dg'+(++shot)+'.png',Buffer.from(s.data,'base64'));}
  }
  console.log(t,'chapters',n,'diagrams',figs,'bad',bad);
}
console.log('errors',JSON.stringify(errs));
chrome.kill();process.exit(0);
