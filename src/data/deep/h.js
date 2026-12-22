// md-lite helpers: c = code block, d = text diagram, o = output
export const c = (s) => '$ ' + s.replace(/^\n+|\s+$/g, '').split('\n').join('\\n');
export const d = (s) => '~ ' + s.replace(/^\n+|\s+$/g, '').split('\n').join('\\n');
export const o = (s) => '=> ' + s;
// g = visual diagram (SVG): flow, seq, bar, line, ring. Spec src/lib/Diagram.jsx mein.
export const g = (spec) => '% ' + JSON.stringify(spec);
