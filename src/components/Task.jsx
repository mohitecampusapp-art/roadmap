import { useState } from 'react';
import { guidesFor } from '../data/deep/index.js';
import Md, { Inline } from '../lib/Md.jsx';
import DeepDrawer, { dpKey } from './DeepDrawer.jsx';
import { cpKey, taskKey } from '../lib/game.js';

function Read({ id, checks, onToggle }) {
  return (
    <label className="readtick" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={!!checks[id]} onChange={(e) => onToggle(id, e.target.checked)} />
      <span>padh liya</span>
    </label>
  );
}

export default function Task({ trackId, task, phaseN, idx, checks, notes, onToggle, onCheckpoint, onNote, expandKey, forceOpen }) {
  const done = !!checks[taskKey(phaseN, idx)];
  const cpDone = task.cp.filter((_, j) => checks[cpKey(phaseN, idx, j)]).length;
  const noteKey = `${phaseN}-${idx}`;
  const guides = guidesFor(trackId, phaseN, idx);
  const [deepId, setDeepId] = useState(null);
  const guide = guides.find((g) => g.id === deepId);
  const det = forceOpen ? { open: true } : {};

  return (
    <li className={`task${done ? ' done' : ''}`}>
      <label className="task-head">
        <input type="checkbox" checked={done} onChange={(e) => onToggle(taskKey(phaseN, idx), e.target.checked)} />
        <span className="task-title">{task.t}</span>
        <span className="cp-count">
          {cpDone}/{task.cp.length}
        </span>
      </label>
      <div className="task-desc">{task.d}</div>

      {guides.length > 0 && (
        <div className="deeprow">
          {guides.map((g) => (
            <button type="button" key={g.id} className="deepbtn" onClick={() => setDeepId(g.id)}>
              🎓 {g.title} ({g.chapters.filter((_, i) => checks[dpKey(g.id, i)]).length}/{g.chapters.length})
            </button>
          ))}
        </div>
      )}
      {guide && <DeepDrawer guide={guide} checks={checks} onToggle={onToggle} onClose={() => setDeepId(null)} />}

      {task.n && (
        <details key={`n${expandKey}`} {...det}>
          <summary>📚 Puri notes <Read id={`r${noteKey}-n`} checks={checks} onToggle={onToggle} /></summary>
          <Md lines={task.n} />
        </details>
      )}
      {task.f && (
        <details key={`f${expandKey}`} {...det}>
          <summary>📖 Full chapter <Read id={`r${noteKey}-f`} checks={checks} onToggle={onToggle} /></summary>
          <Md lines={task.f} />
        </details>
      )}

      <details key={`r${expandKey}`} {...det}>
        <summary>🧠 Revision + Oral Q&amp;A + Checkpoints <Read id={`r${noteKey}-r`} checks={checks} onToggle={onToggle} /></summary>
        {task.x && (
          <div className="block">
            <h5>Deeper explanation</h5>
            <p>
              <Inline text={task.x} />
            </p>
          </div>
        )}
        {task.k?.length > 0 && (
          <div className="block">
            <h5>Key points</h5>
            <ul>
              {task.k.map((k, i) => (
                <li key={i}>
                  <Inline text={k} />
                </li>
              ))}
            </ul>
          </div>
        )}
        {task.c && (
          <div className="block">
            <h5>Code (one line)</h5>
            <pre className="code">{task.c}</pre>
          </div>
        )}
        <div className="block">
          <h5>Oral Q&amp;A</h5>
          {[task.q, task.q2].filter(Boolean).map(([q, a], i) => (
            <div className="qa" key={i}>
              <div className="q">Q: {q}</div>
              <div className="a">
                <Inline text={a} />
              </div>
            </div>
          ))}
        </div>
        <div className="block">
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
      </details>

      <details key={`m${expandKey}`} {...det}>
        <summary>✍️ Meri notes</summary>
        <textarea
          className="mynote"
          placeholder="Yahan apni notes likho. Auto-save hoti hain."
          value={notes[noteKey] ?? ''}
          onChange={(e) => onNote(noteKey, e.target.value)}
        />
      </details>
    </li>
  );
}
