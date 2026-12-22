import { createContext, useContext, useSyncExternalStore } from 'react';

// Bookmarks: topics, guide chapters aur code snippets save karo. localStorage 'bookmarks-v1'.
// item: { id, type: 'topic'|'chapter'|'snippet', title, sub, at, src, code? }
// src: { kind:'topic', track, p, i } ya { kind:'chapter', guide, idx }
const KEY = 'bookmarks-v1';
const MAX = 300;
const listeners = new Set();

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((x) => x && x.id && x.type && x.src) : [];
  } catch {
    return [];
  }
}
let items = read();
const commit = (next) => {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
};
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

export const useBookmarks = () => useSyncExternalStore(subscribe, () => items);
export const getBookmarks = () => items;
export const hasBookmark = (list, id) => list.some((x) => x.id === id);
export const removeBookmark = (id) => commit(items.filter((x) => x.id !== id));
export function toggleBookmark(item) {
  if (hasBookmark(items, item.id)) removeBookmark(item.id);
  else commit([{ ...item, at: Date.now() }, ...items].slice(0, MAX));
}

export const topicId = (track, p, i) => `t|${track}|${p}-${i}`;
export const dsaId = (idx) => `d|${idx}`;
export const chapterId = (guide, idx) => `c|${guide}|${idx}`;
export function snippetId(code, src) {
  let h = 5381;
  for (let k = 0; k < code.length; k += 1) h = ((h * 33) ^ code.charCodeAt(k)) >>> 0;
  return `s|${h.toString(36)}|${src.kind === 'topic' ? `${src.track}-${src.p}-${src.i}` : `${src.guide}-${src.idx}`}`;
}

// Md ke code blocks ko pata hona chahiye ki wo kis topic/chapter ka hissa hain
export const BookmarkSource = createContext(null); // { src, title }
export const useBookmarkSource = () => useContext(BookmarkSource);
