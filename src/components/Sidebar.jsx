import { useState } from 'react';
import { toggleTheme, usePrefs } from '../lib/prefs.js';
import LangSwitch from './LangSwitch.jsx';

const P = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const I = {
  home: <svg {...P}><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>,
  roadmaps: <svg {...P}><circle cx="6" cy="5" r="2" /><circle cx="18" cy="19" r="2" /><path d="M8 5h6a3 3 0 0 1 0 6H10a3 3 0 0 0 0 6h6" /></svg>,
  guides: <svg {...P}><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z" /><path d="M5 16a4 4 0 0 1 4-4h10" /></svg>,
  practice: <svg {...P}><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></svg>,
  interview: <svg {...P}><path d="M4 5h16v11H9l-5 4z" /></svg>,
  profile: <svg {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  search: <svg {...P}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></svg>,
  mark: <svg {...P}><path d="M6 3h12v18l-6-4-6 4z" /></svg>,
  theme: <svg {...P}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>,
  collapse: <svg {...P}><path d="M15 5l-7 7 7 7" /></svg>,
};
const KEY = 'sidebar-collapsed-v1';

// Desktop (>=1024px) par left sidebar: collapsible, state localStorage mein.
export default function Sidebar({ id, trackIds, lastTrack, onGo, onGuides, onSearch, onBookmarks }) {
  const [col, setCol] = useState(() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } });
  usePrefs();
  const set = (v) => { setCol(v); try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* ignore */ } document.documentElement.dataset.sb = v ? 'c' : 'o'; };
  document.documentElement.dataset.sb = col ? 'c' : 'o';
  const isTrack = trackIds.includes(id);
  const items = [
    ['home', 'Home', id === 'home', () => onGo('home')],
    ['roadmaps', 'Roadmaps', isTrack, () => onGo(lastTrack)],
    ['guides', 'Guides', false, onGuides],
    ['practice', 'DSA Practice', id === 'dsa', () => onGo('dsa')],
    ['interview', 'Interview', id === 'interview', () => onGo('interview')],
    ['profile', 'My Learning', id === 'profile', () => onGo('profile')],
  ];
  return (
    <aside className={`sb${col ? ' col' : ''}`} aria-label="Sidebar">
      <button type="button" className="sb-logo" onClick={() => onGo('home')} aria-label="Home">
        <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" width="28" height="28" /><b>Roadmaps</b>
      </button>
      <button type="button" className="sb-search" onClick={onSearch} title="Search (Ctrl K)">{I.search}<span>Search</span><kbd>Ctrl K</kbd></button>
      <nav className="sb-nav">
        {items.map(([k, label, on, fn]) => (
          <button key={k} type="button" className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={fn} title={label}>{I[k]}<span>{label}</span></button>
        ))}
      </nav>
      <div className="sb-foot">
        <LangSwitch />
        <button type="button" onClick={onBookmarks} title="Bookmarks">{I.mark}<span>Bookmarks</span></button>
        <button type="button" onClick={toggleTheme} title="Toggle theme">{I.theme}<span>Theme</span></button>
        <button type="button" onClick={() => set(!col)} title={col ? 'Expand' : 'Collapse'} aria-label={col ? 'Expand sidebar' : 'Collapse sidebar'} className="sb-col">{I.collapse}<span>Collapse</span></button>
      </div>
    </aside>
  );
}
