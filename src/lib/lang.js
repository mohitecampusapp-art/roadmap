import { useSyncExternalStore } from 'react';

// Language switch: 'en' (UI + jahan English version available ho) ya 'hi' (Hinglish). localStorage mein saved.
const KEY = 'lang-v1';
const listeners = new Set();
let lang = (() => { try { return localStorage.getItem(KEY) === 'hi' ? 'hi' : 'en'; } catch { return 'en'; } })();
const apply = () => { document.documentElement.dataset.lang = lang; document.documentElement.lang = lang === 'hi' ? 'hi-Latn' : 'en'; };
apply();

export const setLang = (l) => {
  lang = l === 'hi' ? 'hi' : 'en';
  try { localStorage.setItem(KEY, lang); } catch { /* ignore */ }
  apply();
  listeners.forEach((f) => f());
};
export const getLang = () => lang;
export const useLang = () => {
  const l = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => lang);
  return { lang: l, en: l === 'en', t: (en, hi) => (l === 'en' ? en : hi ?? en) };
};
// Non-reactive helper: render ke andar use karo (parent component useLang() se re-render karta hai).
export const tr = (en, hi) => (lang === 'en' ? en : hi ?? en);
