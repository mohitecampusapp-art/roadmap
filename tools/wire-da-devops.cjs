const fs=require('fs');const path=require('path');
const R=p=>path.join(__dirname,'..',p);
// 1. guides index
let s=fs.readFileSync(R('src/data/deep/index.js'),'utf8');
if(!s.includes("import excel from")){
 s=s.replace("import security from './security.js';","import security from './security.js';\nimport excel from './excel.js';\nimport cicd from './cicd.js';\nimport kubernetes from './kubernetes.js';\nimport terraform from './terraform.js';");
 s=s.replace('cloud, systemdesign, security,\n};','cloud, systemdesign, security,\n  excel, cicd, kubernetes, terraform,\n};');
}
const map={
 'da-0-0':['excel'],'da-0-1':['sql'],'da-0-2':['statistics'],'da-1-0':['python','pandas'],'da-1-1':['pandas'],'da-1-2':['pandas','statistics'],'da-1-3':['sql'],'da-3-3':['sql'],
 'devops-0-0':['linux'],'devops-0-2':['git'],'devops-0-3':['linux','python'],'devops-1-0':['docker'],'devops-1-1':['cicd','git'],'devops-1-2':['cicd'],'devops-1-3':['security'],
 'devops-2-0':['cloud'],'devops-2-1':['terraform'],'devops-2-2':['kubernetes','docker'],'devops-2-3':['kubernetes'],'devops-3-2':['security','cicd'],
};
const st=s.indexOf('export const topicGuides = {');const en=s.indexOf('};',st)+2;
const obj=new Function('return '+s.slice(st+'export const topicGuides = '.length,en-1))();
for(const[k,v]of Object.entries(map))obj[k]=[...new Set([...(obj[k]||[]),...v])];
const order=['fde','sde','ds','aiml','qa','da','devops'];
const keys=Object.keys(obj).sort((a,b)=>{const[x,p,i]=a.split('-'),[y,q,j]=b.split('-');return order.indexOf(x)-order.indexOf(y)||p-q||i-j});
s=s.slice(0,st)+'export const topicGuides = {\n'+keys.map(k=>`  '${k}': [${obj[k].map(x=>`'${x}'`).join(', ')}],`).join('\n')+'\n};'+s.slice(en);
fs.writeFileSync(R('src/data/deep/index.js'),s);
// 2. tracks
let t=fs.readFileSync(R('src/data/tracks.js'),'utf8');
if(!t.includes("daPhases")){
 t=t.replace("import qaPhases from './qa.json';","import qaPhases from './qa.json';\nimport daPhases from './da.json';\nimport devopsPhases from './devops.json';");
 const add=`  {
    id: 'da',
    label: 'Data Analyst',
    fullName: 'Data Analyst',
    storageKey: 'da-roadmap-v1',
    title: 'Data Analyst Roadmap',
    subtitle: 'Excel, SQL, Python, BI dashboards aur storytelling. Data se business ke sawaalon ke jawab dena.',
    duration: '~20 weeks',
    levelsStrip: ['Excel + SQL', 'Python', 'BI + Story', 'Job ready'],
    phases: daPhases,
    research: '',
    goalbox: { title: '🎯 Goal: Data Analyst', text: 'Titles: Data Analyst, Business Analyst, BI Analyst, Product Analyst. SQL + dashboard + insight batana: yehi core hai.' },
    footer: 'Tool nahi, sawaal aur insight tumhari value hai.',
  },
  {
    id: 'devops',
    label: 'DevOps',
    fullName: 'DevOps / Cloud Engineer',
    storageKey: 'devops-roadmap-v1',
    title: 'DevOps Roadmap',
    subtitle: 'Linux, Docker, CI/CD, Cloud, Terraform, Kubernetes aur monitoring tak. Code ko safely production tak pahunchana.',
    duration: '~26 weeks',
    levelsStrip: ['Basics', 'Containers + CI/CD', 'Cloud + K8s', 'SRE'],
    phases: devopsPhases,
    research: '',
    goalbox: { title: '🎯 Goal: DevOps / Cloud Engineer', text: 'Titles: DevOps Engineer, Cloud Engineer, SRE, Platform Engineer. Automation, reliability aur security teeno.' },
    footer: 'Sab kuch automate karo, sab kuch measure karo.',
  },
`;
 const m=t.lastIndexOf('];');t=t.slice(0,m)+add+t.slice(m);
}
fs.writeFileSync(R('src/data/tracks.js'),t);
// 3. css
let c=fs.readFileSync(R('src/styles.css'),'utf8');
if(!c.includes("data-track='da'")){
 c=c.replace(/(:root\[data-track='qa'\][^\n]*\n)/,`$1:root[data-track='da'] { --bg: #0d1510; --card: #14211a; --line: #28483a; --accent: #4ade80; --c1: #34d399; --c2: #38bdf8; --c3: #fbbf24; }\n:root[data-track='devops'] { --bg: #14110d; --card: #211b14; --line: #4a3d2a; --accent: #f472b6; --c1: #fb923c; --c2: #a78bfa; --c3: #34d399; }\n`);
 c=c.replace(/(:root\[data-theme='light'\]\[data-track='qa'\][^\n]*\n)/,`$1:root[data-theme='light'][data-track='da'] { --accent: #15803d; }\n:root[data-theme='light'][data-track='devops'] { --accent: #be185d; }\n`);
}
fs.writeFileSync(R('src/styles.css'),c);
