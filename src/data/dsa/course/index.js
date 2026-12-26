import m1 from './m1.js';
import m2 from './m2.js';
import m3 from './m3.js';
import m4 from './m4.js';
import m5 from './m5.js';
import m6 from './m6.js';
import m7 from './m7.js';
import m8 from './m8.js';
import m9 from './m9.js';
import m10 from './m10.js';
import m11 from './m11.js';
import m12 from './m12.js';
import m13 from './m13.js';
import m14 from './m14.js';

// DSA course ke modules, roadmap order me
export const MODULES = [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, m14];

// Strong layer: har lesson ke liye pakki definition (top), diagram aur dry run (add)
import S1 from './strong/s1.js';
import S2 from './strong/s2.js';
import S3 from './strong/s3.js';
import S4 from './strong/s4.js';
const STRONG = { ...S1, ...S2, ...S3, ...S4 };
for (const m of MODULES) {
  m.lessons = m.lessons.map((l) => {
    const x = STRONG[l.id];
    return x ? { ...l, lines: [...(x.top || []), ...l.lines, ...(x.add || [])] } : l;
  });
}
