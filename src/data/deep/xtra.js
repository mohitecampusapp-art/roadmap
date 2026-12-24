// Purane guides ko andar se deep karne ka helper.
// extend(guide, { more: {'1.': [lines]}, add: [chapters] }) -> naya guide.
// more: chapter title ke shuruaati number (jaise '3.') par lines end me jodta hai.
// add: naye chapters end me; title me number khud likho, def zaroori.
export function extend(guide, { more = {}, add = [] }) {
  const chapters = guide.chapters.map((ch) => {
    const key = Object.keys(more).find((k) => ch.title.startsWith(`${k} `));
    return key ? { ...ch, lines: [...ch.lines, ...more[key]] } : ch;
  });
  return { ...guide, chapters: [...chapters, ...add] };
}
