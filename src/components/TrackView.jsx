import { useEffect, useMemo, useRef, useState } from 'react';
import { useTrackState } from '../hooks/useTrackState.js';
import { computeStats } from '../lib/game.js';
import BackupControls from './BackupControls.jsx';
import WeakTopics from './WeakTopics.jsx';
import RevisionCard from './RevisionCard.jsx';
import PlanBanner from './PlanBanner.jsx';
import RoadmapChart from './RoadmapChart.jsx';
import Flashcards from './Flashcards.jsx';
import Phase from './Phase.jsx';
import ReadingControls from './ReadingControls.jsx';
import Toast from './Toast.jsx';
import TrackReader from './TrackReader.jsx';
import { getOpenTopic, setOpenTopic } from '../lib/openTopic.js';
import { useActivity } from '../lib/activity.js';

const hay = (t) =>
  [t.t, t.d, t.def, t.x, t.c, ...(t.k || []), ...(t.n || []), ...(t.f || []), ...(t.q || []), ...(t.q2 || [])]
    .join(' ')
    .toLowerCase();

export default function TrackView({ track, startJump }) {
  const state = useTrackState(track.storageKey);
  const { checks, lockOn } = state;
  const stats = useMemo(() => computeStats(track.phases, checks, lockOn), [track, checks, lockOn]);

  const [query, setQuery] = useState('');
  const [expandAll, setExpandAll] = useState(false);
  const [expandKey, setExpandKey] = useState(0);
  const [toast, setToast] = useState(null);
  const [jump, setJump] = useState(startJump || null);
  useEffect(() => { if (startJump) setJump(startJump); }, [startJump]);
  const [overview, setOverview] = useState(false);
  const lastRd = useActivity().last[track.id];
  // track kholte hi dashboard: sidebar + pichla (ya pehla) topic khula
  useEffect(() => {
    if (startJump || overview) return;
    if (getOpenTopic()) return;
    const ph = lastRd && track.phases.find((p) => p.n === lastRd.phase) ? lastRd.phase : track.phases[0].n;
    const idx = lastRd && lastRd.phase === ph && lastRd.idx < track.phases.find((p) => p.n === ph).tasks.length ? lastRd.idx : 0;
    const si = stats.phases[track.phases.findIndex((p) => p.n === ph)];
    if (!si || !si.locked) setOpenTopic({ phase: ph, idx });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.id]);
  const [cardsOpen, setCardsOpen] = useState(false);
  const [cardsFocus, setCardsFocus] = useState(null);
  const [quizTick, setQuizTick] = useState(0);
  const toastTimer = useRef(null);
  const prev = useRef(null);
  const progressRef = useRef(null);

  const say = (text) => {
    setToast({ text });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  // Phase pass / level up / sab clear par toast (pehle render par nahi)
  useEffect(() => {
    const p = prev.current;
    if (p) {
      stats.phases.forEach((s, i) => {
        if (s.passed && !p.phases[i].passed) {
          const next = track.phases[i + 1];
          say(next ? `🎉 Phase ${track.phases[i].n} clear! Next phase unlocked: ${next.title}` : '🏆 Final phase cleared!');
        }
      });
      if (stats.level > p.level) say(`⬆️ Level ${stats.level}: ${stats.levelTitle}`);
      if (stats.allPassed && !p.allPassed) say('🏆 All phases cleared! You are ready.');
    }
    prev.current = stats;
  }, [stats, track]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.width = `${h > 0 ? (window.scrollY / h) * 100 : 0}%`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const q = query.trim().toLowerCase();
  const index = useMemo(() => {
    const m = new Map();
    track.phases.forEach((ph) => ph.tasks.forEach((t, i) => m.set(`${ph.n}-${i}`, hay(t))));
    return m;
  }, [track]);
  const matches = (n, i) => !q || index.get(`${n}-${i}`).includes(q);

  const toggleExpand = () => {
    setExpandAll((v) => !v);
    setExpandKey((k) => k + 1);
  };

  const print = () => {
    setExpandAll(true);
    setExpandKey((k) => k + 1);
    setTimeout(() => window.print(), 300);
  };

  const reset = () => {
    if (window.confirm('Reset all progress? (Your notes will be kept.)')) state.resetProgress();
  };

  const xpPct = stats.maxXp ? (stats.xp / stats.maxXp) * 100 : 0;

  return (
    <>
      <div className="scroll-progress" ref={progressRef} />
      <header className="hero dsa-head t-hero">
        <div className="dsa-hero">
          <span className="dsa-eyebrow">ROADMAP</span>
          <h1>{track.title}</h1>
          <p className="sub">{track.subtitle}</p>
        </div>
        <ul className="dsa-stats t-stats">
          <li><b>{stats.percent}<small>%</small></b><span>Done</span></li>
          <li><b>{track.phases.length}</b><span>Phases</span></li>
          <li><b>{stats.totalTasks}</b><span>Topics</span></li>
          <li><b>{track.duration}</b><span>Duration</span></li>
        </ul>
        <div className="dsa-bar" aria-hidden="true"><i style={{ width: `${stats.percent}%` }} /></div>
        {track.levelsStrip && (
          <div className="levels-strip">
            {track.levelsStrip.map((l, i) => (
              <span key={l}>
                {i > 0 && ' → '}
                {l}
              </span>
            ))}
          </div>
        )}
      </header>

      <PlanBanner track={track} stats={stats} />

      <div className="hud">
        <div className="hud-top">
          <b>
            Lv {stats.level} · {stats.levelTitle}
          </b>
          <span>
            {stats.xp} / {stats.maxXp} XP
          </span>
        </div>
        <div className="bar big">
          <i style={{ width: `${xpPct}%` }} />
        </div>
      </div>

      <div className="toolbar">
        <ReadingControls />
        <input
          type="search"
          placeholder="🔍 Search topics, notes or Q&A..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <details className="more">
          <summary>⋯ More</summary>
          <div className="more-menu">
        <button type="button" onClick={toggleExpand}>
          {expandAll ? 'Collapse all' : 'Expand all'}
        </button>
        <button type="button" onClick={() => state.setLockOn(!lockOn)}>
          {lockOn ? '🔒 Lock ON' : '🔓 Lock OFF'}
        </button>
        <button type="button" onClick={print}>
          🖨 Print / PDF
        </button>
        <BackupControls onMessage={say} />
        <button type="button" className="danger" onClick={reset}>
          Reset
        </button>
          </div>
        </details>
      </div>

      <RevisionCard
        track={track}
        checks={checks}
        onGo={(j) => {
          setQuery('');
          setJump({ ...j, n: Date.now() });
        }}
      />

      <WeakTopics
        track={track}
        refreshKey={quizTick}
        onGo={(j) => {
          setQuery('');
          setJump({ ...j, n: Date.now() });
        }}
        onPractice={(keys) => {
          setCardsFocus(keys);
          setCardsOpen(true);
        }}
      />

      <RoadmapChart track={track} stats={stats} checks={checks} onToggle={state.setCheck} />

      {track.impact && (
        <section className="impact">
          <h2>{track.impact.title}</h2>
          <p className="muted">{track.impact.note}</p>
          <div className="cols">
            {track.impact.columns.map((c) => (
              <div className={`col ${c.kind}`} key={c.kind}>
                <h3>{c.title}</h3>
                <ul>
                  {c.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="core">💡 {track.impact.coreIdea}</div>
        </section>
      )}

      {track.rules && (
        <section className="rules">
          <h2>{track.rulesTitle || "5 Golden Rules"}</h2>
          <ol>
            {track.rules.map(([h, d]) => (
              <li key={h}>
                <b>{h}</b> {d}
              </li>
            ))}
          </ol>
        </section>
      )}

      {track.goalbox && (
        <section className={`goalbox${stats.allPassed ? ' won' : ''}`}>
          <h2>{track.goalbox.title}</h2>
          <p>{track.goalbox.text}</p>
        </section>
      )}

      {track.research && <section className="research" dangerouslySetInnerHTML={{ __html: track.research.replace(/<details\s+open/g, '<details') }} />}

      <TrackReader track={track} stats={stats} state={state} />
      <main className="timeline">
        {track.phases.map((ph, i) => (
          <Phase
            key={ph.n}
            trackId={track.id}
            phase={ph}
            stat={stats.phases[i]}
            state={state}
            actions={state}
            expandKey={expandKey}
            forceOpen={expandAll}
            query={q}
            matches={matches}
            defaultOpen={i === 0}
            jump={jump && jump.phase === ph.n ? jump : null}
            onLockedClick={() => say(`🔒 First finish all topics (or the Gate Check) of Phase ${track.phases[i - 1].n}.`)}
          />
        ))}
      </main>

      {q && !track.phases.some((ph) => ph.tasks.some((_, i) => matches(ph.n, i))) && (
        <p className="muted" style={{ textAlign: 'center', padding: '24px 0' }}>No topics match "{query}".</p>
      )}

      <footer className="foot">{track.footer}</footer>
      <nav className="bottomnav" aria-label="Quick nav">
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg><span>Top</span>
        </button>
        <button type="button" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => document.querySelector('.toolbar input[type=search]')?.focus(), 300); }}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg><span>Search</span>
        </button>
        <button type="button" onClick={() => setCardsOpen(true)}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="14" height="12" rx="2" /><path d="M7 3h13a1 1 0 0 1 1 1v11" /></svg><span>Cards</span>
        </button>
        <button type="button" className="bn-main" onClick={() => document.querySelector('.daily .resume')?.click()}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg><span>Resume</span>
        </button>
      </nav>

      {cardsOpen && <Flashcards
          key={cardsFocus ? cardsFocus.join() : 'all'}
          track={track}
          focus={cardsFocus}
          onClose={() => {
            setCardsOpen(false);
            setCardsFocus(null);
            setQuizTick((t) => t + 1);
          }}
        />}
      <Toast toast={toast} />
    </>
  );
}
