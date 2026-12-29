import { useEffect, useMemo, useRef, useState } from 'react';
import { tr, useLang } from '../lib/lang.js';
import { tracks } from '../data/trackLite.js';
import { toggleTheme } from '../lib/prefs.js';
import { OUTLINE } from '../data/dsa/course/outline.js';

// Ctrl/Cmd + K: roadmaps, roadmap ke topics aur pages ek jagah se dhundho.
function buildIndex() {
  const out = [
    { kind: 'Page', title: 'Home', sub: 'Dashboard', act: { page: 'home' } },
    { kind: 'Page', title: 'DSA course', sub: 'Lessons, practice aur mock tests', act: { page: 'dsa' } },
    { kind: 'Page', title: 'Interview prep', sub: 'Questions, mock aur revision', act: { page: 'interview' } },
    { kind: 'Page', title: 'Profile and stats', sub: 'Heatmap, badges, focus timer', act: { page: 'profile' } },
    { kind: 'Action', title: 'Toggle dark / light theme', sub: '', act: { theme: true } },
  ];
  for (const t of tracks) {
    out.push({ kind: 'Roadmap', title: t.fullName, sub: `${t.label} · ${t.duration}`, act: { page: t.id } });
    t.phases.forEach((ph) => ph.tasks.forEach((task, i) => {
      out.push({ kind: 'Topic', title: task.t, sub: `${t.label} · ${ph.title}`, act: { page: t.id, jump: { phase: ph.n, idx: i, panel: 'n' } } });
    }));
  }
  for (const ph of OUTLINE) for (const m of ph.mods) for (const it of m.items) {
    if (it[0] === 'L') out.push({ kind: 'DSA', title: it[1], sub: `${m.t} · DSA course`, act: { page: 'dsa' } });
  }
  return out.map((x) => ({ ...x, hay: `${x.title} ${x.sub}`.toLowerCase() }));
}

function search(index, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return index.filter((x) => x.kind === 'Page' || x.kind === 'Roadmap').slice(0, 14);
  const res = [];
  for (const x of index) {
    if (!words.every((w) => x.hay.includes(w))) continue;
    const t = x.title.toLowerCase();
    const score = (t.startsWith(words[0]) ? 0 : t.includes(words[0]) ? 1 : 2) * 10 + (x.kind === 'Topic' ? 5 : 0) + t.length / 100;
    res.push([score, x]);
  }
  return res.sort((a, b) => a[0] - b[0]).slice(0, 30).map((r) => r[1]);
}

export default function CommandPalette({ onClose, onGo }) {
  useLang();
  const index = useMemo(buildIndex, []);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const results = useMemo(() => search(index, q), [index, q]);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { setSel(0); }, [q]);
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const pick = (x) => {
    if (!x) return;
    if (x.act.theme) toggleTheme();
    else onGo(x.act.page, x.act.jump);
    onClose();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(results[sel]); }
  };

  return (
    <div className="cmdk-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="cmdk" role="dialog" aria-modal="true" aria-label="Search" onKeyDown={onKey}>
        <input ref={inputRef} className="cmdk-in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roadmaps, topics, pages..." role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-activedescendant={results[sel] ? `cmdk-${sel}` : undefined} autoComplete="off" spellCheck="false" />
        <ul className="cmdk-list" id="cmdk-list" role="listbox" ref={listRef}>
          {results.map((x, i) => (
            <li key={`${x.kind}-${x.title}-${x.sub}-${i}`} id={`cmdk-${i}`} role="option" aria-selected={i === sel} className={i === sel ? 'on' : ''} onMouseMove={() => setSel(i)} onClick={() => pick(x)}>
              <span className="cmdk-kind">{x.kind}</span>
              <span className="cmdk-t">{x.title}{x.sub && <small>{x.sub}</small>}</span>
            </li>
          ))}
          {!results.length && <li className="cmdk-empty">{tr(`No results for "${q}". Try different words.`, `Kuch nahi mila: "${q}". Dusre shabd try karo.`)}</li>}
        </ul>
        <div className="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>
      </div>
    </div>
  );
}
