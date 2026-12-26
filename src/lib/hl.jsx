import { Fragment } from 'react';

// Chhota syntax highlighter (koi dependency nahi). Theme colours CSS variables se aate hain.
const KW = {
  python: 'def class return if elif else for while in not and or is import from as with try except finally raise pass break continue lambda yield async await None True False self global nonlocal assert del print',
  js: 'const let var function return if else for while of in new class extends import from export default async await try catch finally throw switch case break continue typeof null undefined true false this',
  sql: 'SELECT FROM WHERE JOIN LEFT RIGHT INNER OUTER ON GROUP BY ORDER HAVING LIMIT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ALTER DROP INDEX PRIMARY KEY FOREIGN REFERENCES AND OR NOT NULL AS DISTINCT UNION COUNT SUM AVG MIN MAX IN LIKE BETWEEN CASE WHEN THEN ELSE END',
  bash: 'git npm pip cd ls docker sudo curl python node mkdir echo cat grep export chmod rm cp mv apt yarn kubectl if then fi for do done',
};
const COMMENT = { python: '#', bash: '#', sql: '--', js: '//', css: '/\\*', html: '<!--' };

export function guessLang(t) {
  if (/^\s*(git|npm|pip|cd|ls|docker|sudo|curl|python3?|node|mkdir|echo|kubectl|apt|yarn|chmod|cat|grep)\b/m.test(t) && !/\b(def |import )/.test(t)) return 'bash';
  if (/\b(SELECT|INSERT INTO|CREATE TABLE|UPDATE \w+ SET|DELETE FROM)\b/i.test(t)) return 'sql';
  if (/^\s*(def |class \w+.*:|import \w+|from \w+ import|print\(|elif |for \w+ in )/m.test(t) || /\bNone\b|\bself\b/.test(t)) return 'python';
  if (/<\/?[a-z][^>]*>/i.test(t) && /<\w+/.test(t)) return 'html';
  if (/^[^{]*\{[^}]*:\s*[^}]*;\s*\}/m.test(t)) return 'css';
  if (/\b(const|let|function|console\.|=>|require\()/.test(t)) return 'js';
  return 'code';
}
export const LANG_LABEL = { python: 'Python', js: 'JavaScript', sql: 'SQL', bash: 'Terminal', css: 'CSS', html: 'HTML', code: 'Code' };

export function highlight(text, lang) {
  const kws = KW[lang];
  if (!kws && !COMMENT[lang]) return text;
  const kwRe = kws ? `\\b(?:${kws.split(' ').join('|')})\\b` : '(?!)';
  const cm = COMMENT[lang] ? `${COMMENT[lang]}[^\\n]*` : '(?!)';
  const re = new RegExp(`(${cm})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`[^\`]*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|(${kwRe})`, lang === 'sql' ? 'gi' : 'g');
  const out = [];
  let last = 0; let m; let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-n' : 'tk-k';
    out.push(<span className={cls} key={i++}>{m[0]}</span>);
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.map((x, k) => <Fragment key={k}>{x}</Fragment>);
}
