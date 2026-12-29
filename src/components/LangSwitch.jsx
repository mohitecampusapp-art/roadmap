import { setLang, useLang } from '../lib/lang.js';

// English / Hinglish toggle (segmented).
export default function LangSwitch({ className = '' }) {
  const { lang } = useLang();
  return (
    <div className={`lang-sw ${className}`} role="group" aria-label="Language">
      <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
      <button type="button" className={lang === 'hi' ? 'on' : ''} aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>Hinglish</button>
    </div>
  );
}
