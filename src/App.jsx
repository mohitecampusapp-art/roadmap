import { useEffect, useRef, useState } from 'react';
import TrackView from './components/TrackView.jsx';
import { getTrack, tracks } from './data/tracks.js';

const TAB_KEY = 'roadmap-active-tab';

function initialId() {
  const hash = window.location.hash.replace('#', '');
  if (tracks.some((t) => t.id === hash)) return hash;
  try {
    const saved = localStorage.getItem(TAB_KEY);
    if (tracks.some((t) => t.id === saved)) return saved;
  } catch {
    /* ignore */
  }
  return tracks[0].id;
}

export default function App() {
  const [id, setId] = useState(initialId);
  const track = getTrack(id);
  const navRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.track = id;
    document.title = `${track.title} | Roadmaps`;
    window.history.replaceState(null, '', `#${id}`);
    try {
      localStorage.setItem(TAB_KEY, id);
    } catch {
      /* ignore */
    }
    window.scrollTo(0, 0);
    navRef.current?.querySelector(".active")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [id, track]);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '');
      if (tracks.some((t) => t.id === h)) setId(h);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      <nav className="tabs" role="tablist" ref={navRef}>
        {tracks.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === id}
            className={t.id === id ? 'active' : ''}
            onClick={() => setId(t.id)}
            title={t.fullName}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="page">
        <TrackView key={id} track={track} />
      </div>
    </>
  );
}
