import { useSyncExternalStore } from 'react';

// Text Highlighting: padhte waqt sentences highlight karo, textbook ki tarah. localStorage 'highlights-v1'.
// { id, ctx, text, prefix, color, at, src }  ctx = us content ki pehchaan (topic panel ya guide chapter)
const KEY = 'highlights-v1';
const MAX = 500;
export const COLORS = [['y', 'Yellow'], ['g', 'Green'], ['b', 'Blue'], ['p', 'Pink']];
const listeners = new Set();

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((x) => x && x.id && x.ctx && typeof x.text === 'string') : [];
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
export const useHighlights = () => useSyncExternalStore(subscribe, () => items);
export const addHighlight = (h) => commit([...items, { ...h, id: `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: Date.now() }].slice(-MAX));
export const removeHighlight = (id) => commit(items.filter((x) => x.id !== id));

/* ---------- DOM helpers (code blocks, buttons ko chhod kar text nodes par kaam) ---------- */
const SKIP = 'pre, .codewrap, button, .copybtn, .codebtns';

export function collect(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  let text = '';
  while (walker.nextNode()) {
    const node = walker.currentNode;
    nodes.push({ node, start: text.length });
    text += node.nodeValue;
  }
  return { text, nodes };
}

export function unwrapAll(root) {
  root.querySelectorAll('mark.hl').forEach((m) => {
    const parent = m.parentNode;
    while (m.firstChild) parent.insertBefore(m.firstChild, m);
    parent.removeChild(m);
  });
}

// text ko dhundo; ek se zyada milne par jiska prefix sabse zyada match kare wo chuno
export function locate(concat, h) {
  let best = -1;
  let bestScore = -1;
  let from = 0;
  for (;;) {
    const i = concat.indexOf(h.text, from);
    if (i < 0) break;
    const before = concat.slice(Math.max(0, i - (h.prefix || '').length), i);
    let s = 0;
    while (s < before.length && before[before.length - 1 - s] === h.prefix[h.prefix.length - 1 - s]) s += 1;
    if (s > bestScore) { bestScore = s; best = i; }
    from = i + 1;
  }
  return best;
}

export function wrapRange(nodes, start, end, h) {
  for (const { node, start: ns } of nodes) {
    const len = node.nodeValue.length;
    const a = Math.max(start, ns);
    const b = Math.min(end, ns + len);
    if (a >= b) continue;
    let target = node;
    if (a > ns) target = target.splitText(a - ns);
    if (b - a < target.nodeValue.length) target.splitText(b - a);
    const mark = document.createElement('mark');
    mark.className = `hl hl-${h.color}`;
    mark.dataset.hl = h.id;
    target.parentNode.insertBefore(mark, target);
    mark.appendChild(target);
  }
}

export function applyAll(root, list) {
  unwrapAll(root);
  list.forEach((h) => {
    const { text, nodes } = collect(root);
    const i = locate(text, h);
    if (i >= 0) wrapRange(nodes, i, i + h.text.length, h);
  });
}

// Current selection ko highlight record mein badlo (sirf ek hi hl-root ke andar)
export function candidateFromSelection() {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const range = sel.getRangeAt(0);
  const anchor = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
  const root = anchor && anchor.closest('[data-hl-ctx]');
  if (!root) return null;
  const { text, nodes } = collect(root);
  let s = -1;
  let e = -1;
  for (const { node, start } of nodes) {
    const hit = node === range.startContainer || node === range.endContainer || range.intersectsNode(node);
    if (!hit) continue;
    if (s < 0) s = node === range.startContainer ? start + range.startOffset : start;
    e = node === range.endContainer ? start + range.endOffset : start + node.nodeValue.length;
  }
  if (s < 0 || e <= s) return null;
  while (s < e && /\s/.test(text[s])) s += 1;
  while (e > s && /\s/.test(text[e - 1])) e -= 1;
  const picked = text.slice(s, e);
  if (picked.length < 3 || picked.length > 800) return null;
  return { ctx: root.dataset.hlCtx, src: JSON.parse(root.dataset.hlSrc || 'null'), text: picked, prefix: text.slice(Math.max(0, s - 24), s) };
}
