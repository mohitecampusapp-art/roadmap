const fs=require('fs');const f='src/data/deep/oscn.js';let s=fs.readFileSync(f,'utf8');
const dns={t:'seq',title:'DNS: example.com ka IP kaise milta hai',a:['Browser','Resolver (ISP)','Root','.com TLD','example.com NS'],m:[
[0,0,'cache check (browser/OS)'],[0,1,'example.com ka IP?'],[1,2,'example.com?'],[2,1,'.com TLD ko poochho','r'],[1,3,'example.com?'],[3,1,'example.com NS ko poochho','r'],[1,4,'example.com?'],[4,1,'A record: 93.184.216.34','r'],[1,0,'IP (TTL tak cache)','r']]};
const tls={t:'seq',title:'TLS 1.3 handshake (HTTPS shuru hone se pehle)',a:['Client','Server'],m:[
[0,1,'ClientHello (ciphers, key share)'],[1,0,'ServerHello + key share','r'],[1,0,'Certificate + signature','r'],[0,0,'certificate CA se verify'],['#','dono ke paas same session key'],[0,1,'Finished (encrypted)'],[1,0,'Finished (encrypted)','r'],['#','ab HTTP data encrypted jaata hai'],[0,1,'GET / (encrypted)']]};
const gl=o=>"        g("+JSON.stringify(o)+"),\n";
for(const [h,o] of [["        '## HTTPS aur TLS',\n",tls],["        '## DNS',\n",dns]]){if(!s.includes(h))throw h;s=s.replace(h,h+gl(o));}
fs.writeFileSync(f,s);
