import { bigger, canBigger, canSmaller, smaller, toggleTheme, usePrefs } from '../lib/prefs.js';

// Aa- / Aa+ aur Light/Dark. Toolbar aur Guides panel dono mein use hota hai.
export default function ReadingControls() {
  const p = usePrefs();
  return (
    <div className="rc" role="group" aria-label="Reading settings">
      <button type="button" onClick={smaller} disabled={!canSmaller(p)} aria-label="Smaller font">A−</button>
      <button type="button" onClick={bigger} disabled={!canBigger(p)} aria-label="Larger font">A+</button>
      <button type="button" onClick={toggleTheme} aria-label="Light or dark mode">
        {p.theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
      </button>
    </div>
  );
}
