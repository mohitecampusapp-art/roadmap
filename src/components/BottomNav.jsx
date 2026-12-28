const P = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const ICONS = {
  home: <svg {...P}><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>,
  roadmaps: <svg {...P}><circle cx="6" cy="5" r="2" /><circle cx="18" cy="19" r="2" /><path d="M8 5h6a3 3 0 0 1 0 6H10a3 3 0 0 0 0 6h6" /></svg>,
  practice: <svg {...P}><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></svg>,
  interview: <svg {...P}><path d="M4 5h16v11H9l-5 4z" /></svg>,
  guides: <svg {...P}><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z M5 16a4 4 0 0 1 4-4h10" /></svg>,
  profile: <svg {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
};

// Sirf mobile par dikhta hai (CSS). 5 jagah: Home, Roadmaps, Practice (DSA), Interview, Profile.
export default function BottomNav({ id, trackIds, lastTrack, onGo, onGuides }) {
  const isTrack = trackIds.includes(id);
  const items = [
    ['home', 'Home', id === 'home', 'home'],
    ['roadmaps', 'Roadmaps', isTrack, lastTrack],
    ['guides', 'Guides', false, 'guides'],
    ['practice', 'Practice', id === 'dsa' || id === 'interview', 'dsa'],
    ['profile', 'Learning', id === 'profile', 'profile'],
  ];
  return (
    <nav className="bn" aria-label="Primary">
      {items.map(([k, label, on, target]) => (
        <button key={k} type="button" className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={() => (target === 'guides' ? onGuides() : onGo(target))}>
          {ICONS[k]}<span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
