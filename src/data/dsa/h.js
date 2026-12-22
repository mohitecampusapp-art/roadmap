// md-lite helpers: c() multi-line code block, o() output line
export const c = (s) => '$ ' + s.replace(/^\n+|\s+$/g, '').split('\n').join('\\n');
export const o = (s) => '=> ' + s;
