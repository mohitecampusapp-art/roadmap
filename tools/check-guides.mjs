import { guides, topicGuides } from '../src/data/deep/index.js';
let tc = 0, tl = 0, bad = 0;
for (const [id, g] of Object.entries(guides)) {
  const lines = g.chapters.reduce((a, c) => a + c.lines.length, 0);
  tc += g.chapters.length; tl += lines;
  const empty = g.chapters.filter((c) => !c.title || c.lines.length < 6 || c.lines.some((l) => typeof l !== 'string'));
  if (empty.length) { bad++; console.log('THIN/BAD', id, empty.map((c) => c.title)); }
  console.log(id.padEnd(13), String(g.chapters.length).padStart(3), 'ch', String(lines).padStart(4), 'lines');
}
console.log('guides', Object.keys(guides).length, 'chapters', tc, 'lines', tl, 'problems', bad);
const ids = new Set(Object.keys(guides)); let miss = 0;
for (const [k, v] of Object.entries(topicGuides)) for (const x of v) if (!ids.has(x)) { miss++; console.log('missing guide', k, x); }
console.log('topic mapping missing:', miss);
