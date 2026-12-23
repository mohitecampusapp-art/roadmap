import { MODULES } from '../src/data/dsa/course/index.js';
let bad = 0, L = 0, Q = 0, chars = 0;
for (const m of MODULES) for (const l of m.lessons) {
  L++; chars += JSON.stringify(l.lines).length;
  if (!l.def || JSON.stringify(l.lines).length < 1800) { bad++; console.log('thin', l.id); }
  for (const q of l.quiz) { Q++; if (q.length !== 6 || q.slice(1, 5).some((x) => !x) || new Set(q.slice(1, 5)).size !== 4) { bad++; console.log('quiz', l.id, q[0].slice(0, 40)); } }
  if (l.quiz.length < 4) { bad++; console.log('fewq', l.id); }
}
console.log('modules', MODULES.length, 'lessons', L, 'questions', Q, 'chars', chars, 'bad', bad);
