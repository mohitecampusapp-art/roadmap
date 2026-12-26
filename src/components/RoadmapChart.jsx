import RoadmapDiagram from './RoadmapDiagram.jsx';

// Visual roadmap chart: har phase ek node, status + progress ke saath. Click par us phase par jao.
const jumpTo = (n) => {
  const el = document.getElementById(`phase-${n}`);
  if (!el) return;
  if (!el.querySelector('.task') && !el.classList.contains('locked')) el.querySelector('.phase-head')?.click();
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export default function RoadmapChart({ track, stats, checks, onToggle }) {
  const total = stats.phases.reduce((a, p) => a + p.tasks, 0);
  const done = stats.phases.reduce((a, p) => a + p.tasksDone, 0);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const currentIdx = stats.phases.findIndex((p) => !p.passed && !p.locked);
  return (
    <section className="rchart" aria-label="Roadmap chart">
      <div className="rchart-head">
        <h2>Roadmap chart</h2>
        <span>{done}/{total} topics · {pct}%</span>
      </div>
      <div className="bar"><i style={{ width: `${pct}%` }} /></div>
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
      </ol>
      <details className="rd-wrap">
        <summary>View full roadmap diagram (start to goal)</summary>
        <RoadmapDiagram track={track} stats={stats} checks={checks} onToggle={onToggle} />
      </details>
    </section>
  );
}
