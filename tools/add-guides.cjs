// node tools/add-guides.cjs : cloud, systemdesign, security guides ko index.js mein jodta hai (dobara chalane par duplicate nahi banta).
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '../src/data/deep/index.js');
let s = fs.readFileSync(file, 'utf8');

if (!s.includes("import cloud from")) {
  s = s.replace("import dsa from './dsa.js';", "import dsa from './dsa.js';\nimport cloud from './cloud.js';\nimport systemdesign from './systemdesign.js';\nimport security from './security.js';");
  s = s.replace('playwright, sklearn, statistics, htmlcss, react, rag, dsa,', 'playwright, sklearn, statistics, htmlcss, react, rag, dsa, cloud, systemdesign, security,');
}

const map = {
  'fde-2-4': ['cloud'], 'fde-4-5': ['security'],
  'sde-2-3': ['security'], 'sde-2-5': ['cloud'],
  'sde-3-0': ['systemdesign'], 'sde-3-1': ['systemdesign'], 'sde-3-2': ['systemdesign'], 'sde-3-3': ['systemdesign'],
  'sde-3-4': ['systemdesign'], 'sde-3-5': ['cloud', 'systemdesign'], 'sde-3-6': ['systemdesign'],
  'sde-4-5': ['security'],
  'sde-5-0': ['security'], 'sde-5-1': ['security'], 'sde-5-2': ['security', 'llm'], 'sde-5-3': ['security'], 'sde-5-4': ['security'],
  'sde-6-2': ['cloud'], 'sde-6-5': ['cloud'],
  'sde-8-3': ['systemdesign'],
  'ds-3-1': ['cloud'],
  'aiml-3-0': ['cloud'], 'aiml-3-2': ['security'],
  'qa-1-3': ['security'],
};

// topicGuides object ko parse karke merge karo, phir wapas likho
const start = s.indexOf('export const topicGuides = {');
const end = s.indexOf('};', start) + 2;
const body = s.slice(start + 'export const topicGuides = '.length, end - 1);
const obj = new Function('return ' + body)();
for (const [k, v] of Object.entries(map)) {
  obj[k] = [...new Set([...(obj[k] || []), ...v])];
}
const order = ['fde', 'sde', 'ds', 'aiml', 'qa'];
const keys = Object.keys(obj).sort((a, b) => {
  const [ta, pa, ia] = a.split('-'); const [tb, pb, ib] = b.split('-');
  return order.indexOf(ta) - order.indexOf(tb) || pa - pb || ia - ib;
});
const text = 'export const topicGuides = {\n' + keys.map((k) => `  '${k}': [${obj[k].map((x) => `'${x}'`).join(', ')}],`).join('\n') + '\n};';
s = s.slice(0, start) + text + s.slice(end);
fs.writeFileSync(file, s);

(async () => {
  const { topicGuides, guides } = await import('file:///' + file.replace(/\\/g, '/'));
  const data = {};
  for (const t of order) data[t] = JSON.parse(fs.readFileSync(path.join(__dirname, `../src/data/${t}.json`), 'utf8'));
  let bad = 0;
  for (const k of Object.keys(topicGuides)) {
    const [t, p, i] = k.split('-');
    const ph = data[t].find((x) => String(x.n) === p);
    if (!ph || !ph.tasks[i]) { console.log('BAD KEY', k); bad++; }
    for (const g of topicGuides[k]) if (!guides[g]) { console.log('NO GUIDE', g); bad++; }
  }
  const chapters = Object.values(guides).reduce((n, g) => n + g.chapters.length, 0);
  console.log('guides', Object.keys(guides).length, 'chapters', chapters, 'mapped topics', Object.keys(topicGuides).length, 'problems', bad);
})();
