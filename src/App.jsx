import { useEffect, useRef, useState } from 'react';
import GuidesPanel from './components/GuidesPanel.jsx';
import Home from './components/Home.jsx';
import TrackView from './components/TrackView.jsx';
import { useGuideProgress } from './hooks/useGuideProgress.js';
import { getTrack, tracks } from './data/tracks.js';

const TAB_KEY = 'roadmap-active-tab';

function initialId() {
  const hash = window.location.hash.replace('#', '');
  if (tracks.some((t) => t.id === hash)) return hash;
  return 'home'; // no hash = landing page
}

export default function App() {
  const [id, setId] = useState(initialId);
  const isHome = id === 'home';
  const track = getTrack(isHome ? tracks[0].id : id);
  const navRef = useRef(null);
  const [guideDone, toggleGuide] = useGuideProgress();
  const [guidesOpen, setGuidesOpen] = useState(false);
  const [guideStart, setGuideStart] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.track = isHome ? 'fde' : id;
    document.title = isHome ? 'Roadmaps: learn tech skills step by step' : `${track.title} | Roadmaps`;
    window.history.replaceState(null, '', isHome ? window.location.pathname + window.location.search : `#${id}`);
    if (!isHome) {
      try {
        localStorage.setItem(TAB_KEY, id);
      } catch {
        /* ignore */
      }
    }
    window.scrollTo(0, 0);
    navRef.current?.querySelector(".active")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [id, track, isHome]);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '');
      if (tracks.some((t) => t.id === h)) setId(h);
      else if (!h) setId('home');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      {!isHome && (
      <header className="brand">
        <a href="./" className="brand-link" onClick={(e) => { e.preventDefault(); setId('home'); }}>
        <img className="brand-logo" src={`${import.meta.env.BASE_URL}logo.png`} alt="Roadmaps" />
        <span className="brand-dark">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" />
          <b>Roadmaps</b>
        </span>
        </a>
      </header>
      )}
      {isHome ? (
        <Home onOpenTrack={setId} onOpenGuides={(gid) => { setGuideStart(typeof gid === 'string' ? gid : null); setGuidesOpen(true); }} />
      ) : (
        <>
      <div className="tabs">
        <nav className="tabs-scroll" role="tablist" ref={navRef}>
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
        <button type="button" className="guides-btn" onClick={() => setGuidesOpen(true)} aria-label="Guides kholo">
          📚 <span>Guides</span>
        </button>
      </div>
      <div className="page">
        <TrackView key={id} track={track} />
      </div>
        </>
      )}
      {guidesOpen && (
        <GuidesPanel startId={guideStart} trackId={isHome ? 'fde' : id} done={guideDone} onToggle={toggleGuide} onClose={() => { setGuidesOpen(false); setGuideStart(null); }} />
      )}
    </>
  );
}
