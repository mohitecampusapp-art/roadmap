import { useState } from 'react';
import RoadmapDiagram from './RoadmapDiagram.jsx';

// Visual roadmap chart: har phase ek node, status + progress ke saath. Click par us phase par jao.
const jumpTo = (n) => {
  const el = document.getElementById(`phase-${n}`);
  if (!el) return;
  if (!el.querySelector('.task') && !el.classList.contains('locked')) el.querySelector('.phase-head')?.click();
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const VK = 'roadmap-view-v1';
const ROW = 132;

// Visual view: phases ek winding path par nodes ki tarah. Done = green line, current = pulse.
function PathView({ track, stats, currentIdx }) {
  const n = track.phases.length;
  const pts = track.phases.map((_, i) => ({ x: i % 2 === 0 ? 26 : 74, y: i * ROW + 44 }));
  const segs = pts.slice(1).map((p, i) => {
    const a = pts[i];
    const my = (a.y + p.y) / 2;
    return { d: `M ${a.x} ${a.y} C ${a.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`, done: stats.phases[i].passed || (stats.phases[i].tasks > 0 && stats.phases[i].tasksDone === stats.phases[i].tasks) };
  });
  return (
    <div className="rpath" style={{ height: n * ROW }}>
      <svg viewBox={`0 0 100 ${n * ROW}`} preserveAspectRatio="none" aria-hidden="true">
        {segs.map((s, i) => <path key={i} d={s.d} className={s.done ? 'on' : ''} vectorEffect="non-scaling-stroke" />)}
      </svg>
      {track.phases.map((ph, i) => {
        const s = stats.phases[i];
        const p = s.tasks ? Math.round((s.tasksDone / s.tasks) * 100) : 0;
        const state = s.locked ? 'locked' : s.passed ? 'done' : i === currentIdx ? 'now' : 'open';
        return (
          <button type="button" key={ph.n} className={`rpn ${state}`} style={{ left: pts[i].x + '%', top: pts[i].y }} onClick={() => jumpTo(ph.n)} aria-label={`Phase ${ph.n}: ${ph.title}, ${s.tasksDone} of ${s.tasks} topics`}>
            <span className="rpn-dot" aria-hidden="true">{s.passed ? '✓' : s.locked ? '🔒' : ph.n}</span>
            <span className="rpn-card">
              <b>{ph.title}</b>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function RoadmapChart({ track, stats, checks, onToggle }) {
  const [view, setView] = useState(() => { try { return localStorage.getItem(VK) === 'list' ? 'list' : 'path'; } catch { return 'path'; } });
  const pick = (v) => { setView(v); try { localStorage.setItem(VK, v); } catch { /* ignore */ } };
  const total = stats.phases.reduce((a, p) => a + p.tasks, 0);
  const done = stats.phases.reduce((a, p) => a + p.tasksDone, 0);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const currentIdx = stats.phases.findIndex((p) => !p.passed && !p.locked);
  return (
    <section className="rchart" aria-label="Roadmap chart">
      <div className="rchart-head">
        <h2>Roadmap chart</h2>
        <span>{done}/{total} topics · {pct}%</span>
        <div className="rview" role="group" aria-label="View">
          <button type="button" className={view === 'path' ? 'on' : ''} aria-pressed={view === 'path'} onClick={() => pick('path')}>Visual</button>
          <button type="button" className={view === 'list' ? 'on' : ''} aria-pressed={view === 'list'} onClick={() => pick('list')}>List</button>
        </div>
      </div>
      <div className="bar"><i style={{ width: `${pct}%` }} /></div>
      {view === 'path' ? <PathView track={track} stats={stats} currentIdx={currentIdx} /> : (
      <ol className="rchart-list">
        {track.phases.map((ph, i) => {
          const s = stats.phases[i];
          const p = s.tasks ? Math.round((s.tasksDone / s.tasks) * 100) : 0;
          const state = s.locked ? 'locked' : s.passed ? 'done' : i === currentIdx ? 'now' : 'open';
          return (
            <li key={ph.n} className={`rnode ${state}`}>
              <button type="button" onClick={() => jumpTo(ph.n)} aria-label={`Go to phase ${ph.n}: ${ph.title}`}>
                <span className="rdot" aria-hidden="true">{s.passed ? '✓' : s.locked ? '🔒' : ph.n}</span>
                <span className="rbody">
                  <span className="rtop"><b>{ph.title}</b><small>{ph.weeks}</small></span>
                  <span className="rbar"><i style={{ width: `${p}%` }} /></span>
                  <small className="rmeta">{s.tasksDone}/{s.tasks} topics{s.passed ? ' · cleared' : s.locked ? ' · locked' : i === currentIdx ? ' · current' : ''}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ol>)}
      <details className="rd-wrap">
        <summary>View full roadmap diagram (start to goal)</summary>
        <RoadmapDiagram track={track} stats={stats} checks={checks} onToggle={onToggle} />
      </details>
    </section>
  );
}
