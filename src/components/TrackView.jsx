import { useEffect, useMemo, useRef, useState } from 'react';
import { useTrackState } from '../hooks/useTrackState.js';
import { computeStats } from '../lib/game.js';
import Phase from './Phase.jsx';
import ReadingControls from './ReadingControls.jsx';
import Toast from './Toast.jsx';

const hay = (t) =>
  [t.t, t.d, t.x, t.c, ...(t.k || []), ...(t.n || []), ...(t.f || []), ...(t.q || []), ...(t.q2 || [])]
    .join(' ')
    .toLowerCase();

export default function TrackView({ track }) {
  const state = useTrackState(track.storageKey);
  const { checks, lockOn } = state;
  const stats = useMemo(() => computeStats(track.phases, checks, lockOn), [track, checks, lockOn]);

  const [query, setQuery] = useState('');
  const [expandAll, setExpandAll] = useState(false);
  const [expandKey, setExpandKey] = useState(0);
  const [toast, setToast] = useState(null);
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
          say(next ? `🎉 Phase ${track.phases[i].n} clear! Agla phase unlock: ${next.title}` : '🏆 Aakhri phase clear!');
        }
      });
      if (stats.level > p.level) say(`⬆️ Level ${stats.level}: ${stats.levelTitle}`);
      if (stats.allPassed && !p.allPassed) say('🏆 Saare phases clear! Tum ready ho.');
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
    if (window.confirm('Saara progress reset karein? (Teri likhi hui notes bachi rahengi.)')) state.resetProgress();
  };

  const xpPct = stats.maxXp ? (stats.xp / stats.maxXp) * 100 : 0;

  return (
    <>
      <div className="scroll-progress" ref={progressRef} />
      <header className="hero">
        <h1>{track.title}</h1>
        <p className="sub">{track.subtitle}</p>
        <div className="stats">
          <span>{track.phases.length} phases</span>
          <span>{stats.totalTasks} topics</span>
          <span>{track.duration}</span>
          <span>{stats.percent}% done</span>
        </div>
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
          placeholder="🔍 Topic, notes ya Q&A mein dhundo..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" onClick={toggleExpand}>
          {expandAll ? 'Collapse all' : 'Expand all'}
        </button>
        <button type="button" onClick={() => state.setLockOn(!lockOn)}>
          {lockOn ? '🔒 Lock ON' : '🔓 Lock OFF'}
        </button>
        <button type="button" onClick={print}>
          🖨 Print / PDF
        </button>
        <button type="button" className="danger" onClick={reset}>
          Reset
        </button>
      </div>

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
          <h2>5 Golden Rules</h2>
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

      {track.research && <section className="research" dangerouslySetInnerHTML={{ __html: track.research }} />}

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
            onLockedClick={() => say(`🔒 Pehle Phase ${track.phases[i - 1].n} ka Gate Check poora karo.`)}
          />
        ))}
      </main>

      <footer className="foot">{track.footer}</footer>
      <Toast toast={toast} />
    </>
  );
}
