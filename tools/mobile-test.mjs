import { spawn } from 'node:child_process';
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--remote-debugging-port=9391','--user-data-dir='+process.argv[2]+'/prof91','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(2500);
const tabs=await (await fetch('http://localhost:9391/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};const errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result);if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||'').slice(0,150))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true})).result.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:360,height:740,deviceScaleFactor:2,mobile:true});
const ovf=`(()=>{const w=document.documentElement.clientWidth;const bad=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>w+1&&!e.closest('[class*=scroll],.iv-lv,.pills,.code,pre')}).slice(0,4).map(e=>e.className+':'+Math.round(e.getBoundingClientRect().right));return 'sw '+document.documentElement.scrollWidth+'/'+w+' '+JSON.stringify(bad)})()`;
await send('Page.navigate',{url:'http://localhost:4179/'});await sleep(2000);
console.log('home', await ev(ovf));
console.log('announce', await ev(`[...document.querySelectorAll('.lp-announce button')].map(b=>Math.round(b.getBoundingClientRect().top)+'/'+Math.round(b.getBoundingClientRect().width)).join(' ')`));
await ev(`document.querySelector('.lp-announce button:last-child').click()`);await sleep(800);
console.log('iv chips', await ev(`document.querySelectorAll('.iv-chip').length+' '+ovf0()`.replace('ovf0()',"''")), await ev(ovf));
await ev(`[...document.querySelectorAll('.iv-chip')].find(b=>b.textContent.startsWith('Git')).click()`);await sleep(700);
console.log('git', await ev(`document.querySelectorAll('.iv-list > li').length`), await ev(ovf));
await ev(`document.querySelector('.iv-q').click()`);await sleep(200);
await ev(`document.querySelector('.iv-save').click()`);await sleep(200);
await ev(`[...document.querySelectorAll('.iv-lv button')].find(b=>b.textContent==='Saved').click()`);await sleep(200);
console.log('saved filter', await ev(`document.querySelectorAll('.iv-list > li').length+' '+localStorage.getItem('interview-saved-v1')`));
await ev(`[...document.querySelectorAll('.iv-lv button')].find(b=>b.textContent==='All').click()`);await sleep(100);
await ev(`(()=>{const i=document.querySelector('.iv-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'rebase');i.dispatchEvent(new Event('input',{bubbles:true}))})()`);await sleep(300);
console.log('search rebase', await ev(`document.querySelectorAll('.iv-list > li').length`));
for (const [name,url] of [['dsa','#dsa'],['sdemap','']]) {
  if(name==='dsa'){await send('Page.navigate',{url:'http://localhost:4179/#dsa'});await send('Page.reload');await sleep(2000);console.log('dsa', await ev(ovf));}
}
await send('Page.navigate',{url:'http://localhost:4179/'});await send('Page.reload');await sleep(2000);
await ev(`[...document.querySelectorAll('.lp-center button')].find(b=>b.textContent.includes('70 Topics')).click()`);await sleep(1500);
console.log('sdemap', await ev(`(()=>{const w=document.documentElement.clientWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>w+1}).slice(0,6).map(e=>e.tagName+'.'+e.className+' in '+(e.parentElement.className)+':'+Math.round(e.getBoundingClientRect().right)).join(' | ')})()`));
console.log('errors', JSON.stringify(errs));
chrome.kill();process.exit(0);
