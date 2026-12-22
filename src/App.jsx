import { Suspense, lazy, useEffect, useRef, useState } from 'react';
const BookmarksPanel = lazy(() => import('./components/BookmarksPanel.jsx'));
import HighlightBar from './components/HighlightBar.jsx';
const GuidesPanel = lazy(() => import('./components/GuidesPanel.jsx'));
import { DSA_CUR } from './lib/dsaCur.js';
const InterviewPage = lazy(() => import('./components/InterviewPage.jsx'));
const DsaPage = lazy(() => import('./components/DsaPage.jsx'));
import Home from './components/Home.jsx';
const TrackRoute = lazy(() => import('./components/TrackRoute.jsx'));
import { useBookmarks } from './lib/bookmarks.js';
import { useGuideProgress } from './hooks/useGuideProgress.js';
import { getTrack, tracks } from './data/trackLite.js';

const TAB_KEY = 'roadmap-active-tab';

// Site kholne par hamesha Home page. (Track tabhi khulta hai jab user khud chune.)
function initialId() {
  return 'home';
}

export default function App() {
  const [id, setId] = useState(initialId);
  const isHome = id === 'home';
  const isDsa = id === 'dsa';
  const isIv = id === 'interview';
  const track = getTrack(isHome || isDsa || isIv ? tracks[0].id : id);
  const navRef = useRef(null);
  const [guideDone, toggleGuide] = useGuideProgress();
  const [guidesOpen, setGuidesOpen] = useState(false);
  const [guideStart, setGuideStart] = useState(null);
  const [guideChapter, setGuideChapter] = useState(null);
  const [bmOpen, setBmOpen] = useState(false);
  const [startJump, setStartJump] = useState(null);
  const bookmarks = useBookmarks();

  // Bookmark kholo: topic -> uska track + wahi topic, chapter -> guides drawer us chapter par
  const openBookmark = (it) => {
    setBmOpen(false);
    if (it.src.kind === 'dsa') {
      try { localStorage.setItem(DSA_CUR, String(it.src.idx)); } catch { /* ignore */ }
      setId('dsa');
    } else if (it.src.kind === 'topic') {
      setId(it.src.track);
      setStartJump({ phase: it.src.p, idx: it.src.i, panel: it.src.panel || 'n', n: Date.now() });
    } else {
      setGuideStart(it.src.guide);
      setGuideChapter(it.src.idx);
      setGuidesOpen(true);
    }
  };

  useEffect(() => {
    document.documentElement.dataset.track = isHome || isDsa || isIv ? 'fde' : id;
    document.title = isIv ? 'Interview prep | Roadmaps' : isDsa ? 'DSA | Roadmaps' : isHome ? 'Roadmaps: learn tech skills step by step' : `${track.title} | Roadmaps`;
    window.history.replaceState(null, '', isHome ? window.location.pathname + window.location.search : `#${id}`);
    if (!isHome && !isDsa && !isIv) {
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
      if (h === 'dsa' || h === 'interview' || tracks.some((t) => t.id === h)) setId(h);
      else if (!h) setId('home');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <Suspense fallback={<div className="muted" style={{ padding: 24 }}>Loading...</div>}>
      {!isHome && !isDsa && !isIv && (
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
      {isIv ? (
        <InterviewPage onHome={() => setId('home')} />
      ) : isDsa ? (
        <DsaPage done={guideDone} onToggle={toggleGuide} onHome={() => setId('home')} />
      ) : isHome ? (
        <Home onOpenBookmarks={() => setBmOpen(true)} bookmarkCount={bookmarks.length} onOpenTrack={setId} onOpenDsa={() => setId('dsa')} onOpenInterview={() => setId('interview')} onOpenGuides={(gid) => { setGuideStart(typeof gid === 'string' ? gid : null); setGuidesOpen(true); }} />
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
        <button type="button" className="bm-btn" onClick={() => setBmOpen(true)} aria-label={`Bookmarks (${bookmarks.length})`}>
          ☆{bookmarks.length > 0 && <span>{bookmarks.length}</span>}
        </button>
        <button type="button" className="guides-btn" onClick={() => setGuidesOpen(true)} aria-label="Guides kholo">
          📚 <span>Guides</span>
        </button>
      </div>
      <div className="page">
        <TrackRoute key={id} id={id} startJump={startJump && startJump.n ? startJump : null} />
      </div>
        </>
      )}
      {guidesOpen && (
        <GuidesPanel key={`${guideStart}-${guideChapter}`} startChapter={guideChapter} startId={guideStart} trackId={isHome ? 'fde' : id} done={guideDone} onToggle={toggleGuide} onClose={() => { setGuidesOpen(false); setGuideStart(null); setGuideChapter(null); }} />
      )}
      <HighlightBar />
      {bmOpen && <BookmarksPanel onOpen={openBookmark} onClose={() => setBmOpen(false)} />}
    </Suspense>
  );
}
