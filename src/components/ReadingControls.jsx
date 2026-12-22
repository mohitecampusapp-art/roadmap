import { toggleTheme, usePrefs } from '../lib/prefs.js';

// Sirf Light/Dark (font size 70% par fixed hai). Toolbar aur Guides panel dono mein use hota hai.
export default function ReadingControls() {
  const p = usePrefs();
  return (
    <div className="rc" role="group" aria-label="Reading settings">
      <button type="button" onClick={toggleTheme} aria-label="Light or dark mode">
        {p.theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
      </button>
    </div>
  );
}
