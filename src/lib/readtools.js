
// Padhne ka andaaza, plain text (read aloud ke liye) aur English/Hinglish choice.
const WPM = 150; // technical content dheere padha jaata hai
const strip = (s) => s.replace(/`/g, '').replace(/\*\*/g, '');
export const wordsOf = (lines) => (lines || []).filter((l) => !l.startsWith('$ ') && !l.startsWith('=> ')).join(' ').split(/\s+/).filter(Boolean).length;
export const readMinutes = (...parts) => Math.max(1, Math.round(parts.reduce((a, l) => a + wordsOf(l), 0) / WPM));
export function speechText(lines, def) {
  const out = [];
  if (def) out.push(`Interview definition. ${strip(def)}`);
  (lines || []).forEach((l) => {
    if (l.startsWith('$ ') || l.startsWith('=> ')) return;
    out.push(strip(l.replace(/^(## |- |> )/, '')));
  });
  return out.filter(Boolean);
}

// Language ab lib/lang.js mein ek hi jagah (key 'lang-v1'). Purane imports chalte rahein.
import { setLang as setLangMain, useLang as useLangMain } from './lang.js';
export const useLang = () => useLangMain().lang;
export const setLang = setLangMain;
