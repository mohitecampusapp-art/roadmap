import { MODULES } from './index.js';
import { toEnglish } from './en/index.js';

// English overlay: lang=en ho to translate hue modules (en/mX.js), baaki Hinglish hi rehte hain.
export const modulesFor = (lang) => (lang === 'en' ? MODULES.map(toEnglish) : MODULES);
