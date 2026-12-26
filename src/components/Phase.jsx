import { useEffect, useState } from 'react';
import { useReveal } from '../hooks/useReveal.js';
import { gateKey } from '../lib/game.js';
import { Inline } from '../lib/Md.jsx';
import Task from './Task.jsx';

export default function Phase({ trackId, phase, stat, state, actions, expandKey, forceOpen, query, matches, onLockedClick, defaultOpen, jump }) {
  const [ref, shown] = useReveal();
  const [open, setOpen] = useState(defaultOpen);
  const [shake, setShake] = useState(false);
  const { checks, notes } = state;
  const isOpen = !!query || ((open || forceOpen) && !stat.locked);
  const pct = stat.tasks ? Math.round((stat.tasksDone / stat.tasks) * 100) : 0;

  // "Wahin se padho" dabane par ye phase khul jaye
  useEffect(() => {
    if (jump) setOpen(true);
  }, [jump]);

  useEffect(() => {
    if (!shake) return undefined;
    const t = setTimeout(() => setShake(false), 500);
    return () => clearTimeout(t);
  }, [shake]);

  const headClick = () => {
    if (stat.locked) {
      setShake(true);
      onLockedClick(phase);
      return;
    }
    setOpen((o) => !o);
  };

  const visible = phase.tasks.map((_, i) => i).filter((i) => matches(phase.n, i));
  if (query && visible.length === 0) return null;

  return (
    <section
      ref={ref}
      id={`phase-${phase.n}`}
      className={`phase${shown ? ' shown' : ''}${stat.locked ? ' locked' : ''}${stat.passed ? ' passed' : ''}${shake ? ' shake' : ''}`}
      style={{ '--col': phase.col }}
    >
      <span className={'dot ' + (stat.locked ? 'st-lock' : stat.passed ? 'st-done' : stat.tasksDone > 0 ? 'st-part' : 'st-none')} aria-label={stat.locked ? 'Locked' : stat.passed ? 'Completed' : stat.tasksDone > 0 ? 'In progress' : 'Not started'}>{stat.locked ? '🔒' : stat.passed ? '✓' : stat.tasksDone > 0 ? '◐' : phase.n}</span>
      <div className="card">
        <button type="button" className="phase-head" onClick={headClick} aria-expanded={isOpen}>
          <div>
            <div className="phase-weeks">
              Phase {phase.n} · {phase.weeks}
            </div>
            <h2>{phase.title}</h2>
            <div className="phase-goal">{phase.goal}</div>
          </div>
          <div className="phase-side">
            <div className="phase-count">
              {stat.tasksDone}/{stat.tasks}
            </div>
            <div className="chev">{isOpen ? '▾' : '▸'}</div>
          </div>
        </button>
        <div className="bar">
          <i style={{ width: `${pct}%` }} />
        </div>
        {stat.locked && (
          <div className="lockmsg">🔒 Finish all topics (or the Gate Check) of the previous phase to unlock this one (or turn Lock off in More).</div>
        )}

        {isOpen && (
          <div className="phase-body">
            {phase.why && (
              <div className="why">
                <Inline text={phase.why} />
              </div>
            )}
            <ul className="tasks">
              {visible.map((i) => (
                <Task
                  key={i}
                  trackId={trackId}
                  jump={jump && jump.idx === i ? jump : null}
                  task={phase.tasks[i]}
                  phaseN={phase.n}
                  idx={i}
                  checks={checks}
                  notes={notes}
                  onToggle={actions.setCheck}
                  onCheckpoint={actions.setCheckpoint}
                  onNote={actions.setNote}
                  expandKey={expandKey}
                  forceOpen={forceOpen}
                />
              ))}
            </ul>

            <div className="gate">
              <h4>
                🚧 Gate Check ({stat.gatesDone}/{stat.gates})
              </h4>
              <p className="gate-hint">Tick all of these to unlock the next phase.</p>
              {phase.gate.map((g, i) => (
                <label className="cp" key={i}>
                  <input
                    type="checkbox"
                    checked={!!checks[gateKey(phase.n, i)]}
                    onChange={(e) => actions.setCheck(gateKey(phase.n, i), e.target.checked)}
                  />
                  <span>{g}</span>
                </label>
              ))}
            </div>

            <div className="proj">
              <b>🛠 Project: </b>
              <Inline text={phase.proj} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
