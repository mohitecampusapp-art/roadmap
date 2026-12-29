import { setLang, useLang } from '../lib/lang.js';

// Single toggle: ON = English, OFF = Hinglish. Always visible.
export default function LangFab() {
  const { lang } = useLang();
  const on = lang === 'en';
  return (
    <button type="button" role="switch" aria-checked={on} className={`lang-fab ${on ? 'on' : ''}`}
      onClick={() => setLang(on ? 'hi' : 'en')} title={on ? 'English ON: tap for Hinglish' : 'Hinglish: tap for English'}>
      <span className="lf-track"><span className="lf-knob" /></span>
      <span className="lf-label">{on ? 'English' : 'Hinglish'}</span>
    </button>
  );
}
