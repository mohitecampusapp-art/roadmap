import { bigger, canBigger, canSmaller, smaller, toggleTheme, usePrefs } from '../lib/prefs.js';

// Aa- / Aa+ aur Light/Dark. Toolbar aur Guides panel dono mein use hota hai.
export default function ReadingControls() {
  const p = usePrefs();
  return (
    <div className="rc" role="group" aria-label="Padhne ki settings">
      <button type="button" onClick={smaller} disabled={!canSmaller(p)} aria-label="Font chhota">A−</button>
      <button type="button" onClick={bigger} disabled={!canBigger(p)} aria-label="Font bada">A+</button>
      <button type="button" onClick={toggleTheme} aria-label="Light ya dark mode">
        {p.theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
      </button>
    </div>
  );
}
