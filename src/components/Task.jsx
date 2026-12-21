import { useState } from 'react';
import Md, { Inline } from '../lib/Md.jsx';
import { cpKey, taskKey } from '../lib/game.js';

// Revision: deeper explanation, key points, code, Q&A, checkpoints
function Revision({ task, phaseN, idx, checks, onCheckpoint }) {
  return (
    <div className="md">
      {task.x && (
        <>
          <h5>Deeper explanation</h5>
          <p><Inline text={task.x} /></p>
        </>
      )}
      {task.k?.length > 0 && (
        <>
          <h5>Key points</h5>
          <ul>{task.k.map((k, i) => <li key={i}><Inline text={k} /></li>)}</ul>
        </>
      )}
      {task.c && (
        <>
          <h5>Code (one line)</h5>
          <pre className="code">{task.c}</pre>
        </>
      )}
      <h5>Oral Q&amp;A</h5>
      {[task.q, task.q2].filter(Boolean).map(([q, a], i) => (
        <div className="qa" key={i}>
          <div className="q">Q: {q}</div>
          <div className="a"><Inline text={a} /></div>
        </div>
      ))}
      <h5>Checkpoints (tick karo jab ho jaye)</h5>
      {task.cp.map((c, j) => (
        <label className="cp" key={j}>
          <input
            type="checkbox"
            checked={!!checks[cpKey(phaseN, idx, j)]}
            onChange={(e) => onCheckpoint(phaseN, idx, j, e.target.checked, task.cp.length)}
          />
          <span>{c}</span>
        </label>
      ))}
    </div>
  );
}

export default function Task({ task, phaseN, idx, checks, notes, onToggle, onCheckpoint, onNote, forceOpen }) {
  const [panel, setPanel] = useState(null);
  const done = !!checks[taskKey(phaseN, idx)];
  const cpDone = task.cp.filter((_, j) => checks[cpKey(phaseN, idx, j)]).length;
  const noteKey = `${phaseN}-${idx}`;
  const readKey = (p) => `r${noteKey}-${p}`;

  // Kaun kaun se sections hain (order yahi rahega)
  const sections = [
    task.n && { id: 'n', label: '📚 Notes', title: 'Puri notes' },
    task.f && { id: 'f', label: '📖 Chapter', title: 'Full chapter' },
    { id: 'r', label: '🧠 Q&A + Checkpoints', title: 'Revision + Oral Q&A + Checkpoints' },
    { id: 'm', label: '✍️ Meri notes', title: 'Meri notes' },
  ].filter(Boolean);

  const show = (id) => forceOpen || panel === id;
  const markRead = (id, value) => {
    onToggle(readKey(id), value);
    // Padh liya to agla section khud khul jaye (padhte rehne ka flow)
    if (value) {
      const order = sections.filter((s) => s.id !== 'm');
      const next = order[order.findIndex((s) => s.id === id) + 1];
      setPanel(next ? next.id : null);
    }
  };

  const body = (id) => {
    if (id === 'n') return <Md lines={task.n} />;
    if (id === 'f') return <Md lines={task.f} />;
    if (id === 'r') return <Revision task={task} phaseN={phaseN} idx={idx} checks={checks} onCheckpoint={onCheckpoint} />;
    return (
      <textarea
        className="mynote"
        placeholder="Yahan apni notes likho. Auto-save hoti hain."
        value={notes[noteKey] ?? ''}
        onChange={(e) => onNote(noteKey, e.target.value)}
      />
    );
  };

  return (
    <li className={`task${done ? ' done' : ''}`}>
      <label className="task-head">
        <input type="checkbox" checked={done} onChange={(e) => onToggle(taskKey(phaseN, idx), e.target.checked)} />
        <span className="task-title">{task.t}</span>
        <span className="cp-count">{cpDone}/{task.cp.length}</span>
      </label>
      <div className="task-desc">{task.d}</div>

      <div className="pills" role="tablist">
        {sections.map((s) => {
          const read = s.id === 'm' ? !!notes[noteKey] : !!checks[readKey(s.id)];
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={panel === s.id}
              className={`pill${panel === s.id ? ' on' : ''}${read ? ' read' : ''}`}
              onClick={() => setPanel(panel === s.id ? null : s.id)}
            >
              {s.label}
              {read && <span className="tickmark"> ✓</span>}
            </button>
          );
        })}
      </div>

      {sections.map((s) =>
        show(s.id) ? (
          <section className="panel" key={s.id}>
            <h4 className="panel-title">{s.title}</h4>
            {body(s.id)}
            {s.id !== 'm' && (
              <button
                type="button"
                className={`readbtn${checks[readKey(s.id)] ? ' on' : ''}`}
                onClick={() => markRead(s.id, !checks[readKey(s.id)])}
              >
                {checks[readKey(s.id)] ? '✓ Padh liya (hatane ke liye dabao)' : '✓ Maine ye padh liya'}
              </button>
            )}
          </section>
        ) : null,
      )}
    </li>
  );
}
