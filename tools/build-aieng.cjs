// node tools/build-aieng.cjs -> src/data/aieng.json (AI Engineer track)
const fs = require('fs');
const path = require('path');
const phases = [...require('./aieng/p1.cjs'), ...require('./aieng/p2.cjs'), ...require('./aieng/p3.cjs')];
const need = ['t', 'd', 'k', 'c', 'q', 'q2', 'x', 'cp', 'n', 'f', 'def'];
let bad = 0;
phases.forEach((p) => p.tasks.forEach((t) => need.forEach((k) => { if (!t[k] || (Array.isArray(t[k]) && !t[k].length)) { console.log('MISSING', t.t, k); bad++; } })));
fs.writeFileSync(path.join(__dirname, '../src/data/aieng.json'), JSON.stringify(phases));
const topics = phases.reduce((s, p) => s + p.tasks.length, 0);
const lines = phases.reduce((s, p) => s + p.tasks.reduce((x, t) => x + t.n.length + t.f.length, 0), 0);
console.log('aieng ok', phases.length, 'phases', topics, 'topics', Math.round(lines / topics), 'lines/topic', 'missing', bad);
