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
import m15 from './m15.js';
import m16 from './m16.js';
import m17 from './m17.js';
import m18 from './m18.js';
import m19 from './m19.js';
import m20 from './m20.js';
import m21 from './m21.js';
import m22 from './m22.js';
import m23 from './m23.js';
import m24 from './m24.js';
import m25 from './m25.js';
import m26 from './m26.js';
import m27 from './m27.js';
import m28 from './m28.js';
import m29 from './m29.js';
import m30 from './m30.js';
import m31 from './m31.js';
import m32 from './m32.js';
import m33 from './m33.js';
import m34 from './m34.js';
import m35 from './m35.js';

// DSA course ke modules, roadmap order me
export const MODULES = [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, m14, m15, m16, m17, m18, m19, m20, m21, m22, m23, m24, m25, m26, m27, m28, m29, m30, m31, m32, m33, m34, m35];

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

