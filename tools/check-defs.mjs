import { guides } from '../src/data/deep/index.js';
import { chapterDefs } from '../src/data/deep/defs.js';
let bad = 0, tot = 0;
for (const id of Object.keys(guides)) {
  const ch = guides[id].chapters;
  ch.forEach((c, i) => {
    const d = c.def || (chapterDefs[id] || [])[i];
    tot += 1;
    if (!d || d.length < 40) { bad += 1; console.log('MISSING def', id, i + 1); }
  });
}
console.log('guides', Object.keys(guides).length, 'chapters', tot, 'bad', bad);
