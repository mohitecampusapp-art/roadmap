// Interview: "Saved" (star) aur "Need revision" (mock test) keys, 'interview-saved-v1' / 'interview-weak-v1'. Key = "category:n".
export const SAVED = 'interview-saved-v1';
export const WEAK = 'interview-weak-v1';
export const loadSet = (k) => { try { return new Set(JSON.parse(localStorage.getItem(k) || '[]')); } catch { return new Set(); } };
export const saveSet = (k, s) => { try { localStorage.setItem(k, JSON.stringify([...s])); } catch { /* ignore */ } };
export function addWeak(keys) { const s = loadSet(WEAK); keys.forEach((x) => s.add(x)); saveSet(WEAK, s); }
export function removeWeak(key) { const s = loadSet(WEAK); s.delete(key); saveSet(WEAK, s); }
