const fs=require('fs');const f='src/data/deep/oscn.js';let s=fs.readFileSync(f,'utf8');
const osi={title:'OSI ke 7 layers: data upar se neeche jaata hai',n:[
['l7','7 Application|= HTTP, DNS, SMTP, SSH',0,0,'client',2],
['l6','6 Presentation|= encoding, encryption, compression',0,1,'svc',2],
['l5','5 Session|= connection ka session kholna/band karna',0,2,'svc',2],
['l4','4 Transport|= TCP/UDP, ports, reliability',0,3,'hl',2],
['l3','3 Network|= IP address, routing',0,4,'hl',2],
['l2','2 Data link|= MAC address, Ethernet, Wi-Fi',0,5,'svc',2],
['l1','1 Physical|= cable, radio, bits (0/1)',0,6,'db',2],
['t1','TCP/IP: Application|= upar ki 3 layers',2,1,'ext'],
['t2','TCP/IP: Transport',2,3,'ext'],
['t3','TCP/IP: Internet',2,4,'ext'],
['t4','TCP/IP: Link|= neeche ki 2 layers',2,5.5,'ext']],
e:[['l7','l6','header jodo',''],['l6','l5','',''],['l5','l4','segment banao',''],['l4','l3','packet banao',''],['l3','l2','frame banao',''],['l2','l1','bits bhejo','']]};
const tcp={t:'seq',title:'TCP 3-way handshake aur connection band karna',a:['Client','Server'],m:[
['#','1. Connection kholna'],[0,1,'SYN (seq=x)'],[1,0,'SYN+ACK (seq=y, ack=x+1)','r'],[0,1,'ACK (ack=y+1)'],['#','connection ESTABLISHED: ab data'],[0,1,'HTTP GET /'],[1,0,'200 OK + data','r'],['#','2. Band karna (4-way)'],[0,1,'FIN'],[1,0,'ACK','r'],[1,0,'FIN','r'],[0,1,'ACK (TIME_WAIT)']]};
const gl=o=>"        g("+JSON.stringify(o)+"),\n";
let a="        '## Layers (OSI vs TCP/IP)',\n";if(!s.includes(a))throw 'x1';
s=s.replace(a,a+gl(osi));
let b="        '## TCP vs UDP',\n";if(!s.includes(b))throw 'x2';
s=s.replace(b,b+gl(tcp));
fs.writeFileSync(f,s);
