const fs=require('fs');
const L=(f,h,img,cap,cr)=>{let s=fs.readFileSync(f,'utf8');const i=s.indexOf(h);if(i<0)return console.log('MISS',f,h);const e=s.indexOf('\n',i);const m=h.match(/^(\s*)(['"])/)||[];const q=h.trim()[0];const ind=h.match(/^\s*/)[0];
const line=`${ind}${q}^ ${img} | ${cap} | ${cr}${q},`;s=s.slice(0,e+1)+line+'\n'+s.slice(e+1);fs.writeFileSync(f,s);console.log('ok',f)};
const D='src/data/deep/';
L(D+'dsa.js','"## Hash map",','img/hashtable.png','Hash function keys ko slots (hashes) se jodta hai; do keys ek hi slot par aayein to collision hota hai (laal)','Wikimedia Commons, Jorge Stolfi, CC BY-SA 3.0 / Public domain');
L(D+'git.js','"## Teen areas (sabse zaroori idea)",','img/git-ops.png','Git ke commands data ko Remote, Clone/Branches, Stage aur Working Files ke beech kaise le jaate hain','Wikimedia Commons, CC BY 3.0');
L(D+'sdm1.js',"'## Load balancer',",'img/load-balancer.png','Load balancer kai servers ke aage baithkar clients ki requests baant deta hai','Wikimedia Commons, CC BY-SA 4.0');
L(D+'sdl1.js',"'## B-tree: read-optimised, in-place update',",'img/btree-search.png','B-tree node me keys ke beech ki ranges tay karti hain search kis child me jayega (k=9: 5 aur 13 ke beech)','Wikimedia Commons, CC BY-SA 3.0');
