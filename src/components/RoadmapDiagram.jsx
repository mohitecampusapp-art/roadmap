import { taskKey } from '../lib/game.js';

// roadmap.sh jaisa diagram: beech mein ek spine (Start se Goal tak), phases ke headings,
// aur topics dono taraf shaakhon ki tarah. Topic par click = wahi topic khul jaata hai.
const jumpTo = (n, i) => {
  const ph = document.getElementById(`phase-${n}`);
  if (!ph) return;
  if (!ph.querySelector('.task') && !ph.classList.contains('locked')) ph.querySelector('.phase-head')?.click();
  setTimeout(() => {
    const el = document.getElementById(`t-${n}-${i}`) || ph;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 220);
};

export default function RoadmapDiagram({ track, stats, checks }) {
  return (
    <div className="rdia" role="group" aria-label={`${track.label} roadmap diagram, start to goal`}>
      <div className="rd-end">Start</div>
      {track.phases.map((ph, pi) => {
        const s = stats.phases[pi];
        return (
          <section key={ph.n} className={`rd-phase${s.locked ? ' locked' : ''}${s.passed ? ' passed' : ''}`} style={{ '--col': ph.col }}>
            <div className="rd-ph">
              <small>Phase {ph.n} · {ph.weeks}</small>
              <b>{ph.title}</b>
              <small>{s.tasksDone}/{s.tasks} topics{s.passed ? ' · cleared' : s.locked ? ' · locked' : ''}</small>
            </div>
            <ul className="rd-topics">
              {ph.tasks.map((t, i) => {
                const done = !!checks[taskKey(ph.n, i)];
                return (
                  <li key={i} className={`${i % 2 ? 'r' : 'l'}${done ? ' done' : ''}`}>
                    <button type="button" onClick={() => jumpTo(ph.n, i)} title={t.t}>
                      <span className="rd-tick" aria-hidden="true">{done ? '✓' : ''}</span>
                      <span>{t.t}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <div className="rd-end goal">{track.goalbox?.title?.replace(/^[^\w]+/, '').replace(/^Goal:\s*/, '') || 'Job ready'}</div>
    </div>
  );
}
