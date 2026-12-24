const fs=require('fs');const f='src/data/deep/oscn.js';let s=fs.readFileSync(f,'utf8');
const i=s.indexOf('        g({"title":"OSI ke 7');const j=s.indexOf('\n',i);
const osi={title:'OSI: 7 layers (upar se neeche)',n:[
['l7','7 Application|= HTTP, DNS, SSH',0,0,'client'],
['l6','6 Presentation|= encode/encrypt',0,1,'svc'],
['l5','5 Session|= session sambhalna',0,2,'svc'],
['l4','4 Transport|= TCP/UDP, ports',0,3,'hl'],
['l3','3 Network|= IP, routing',0,4,'hl'],
['l2','2 Data link|= MAC, Ethernet',0,5,'svc'],
['l1','1 Physical|= cable, radio, bits',0,6,'db']],
e:[['l7','l6','header',''],['l6','l5','',''],['l5','l4','segment',''],['l4','l3','packet',''],['l3','l2','frame',''],['l2','l1','bits','']]};
s=s.slice(0,i)+'        g('+JSON.stringify(osi)+'),'+s.slice(j);fs.writeFileSync(f,s);
