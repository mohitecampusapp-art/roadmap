const fs = require('fs');
const f = require('path').join(__dirname, '../src/components/Task.jsx');
let t = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { if (!t.includes(a)) throw new Error('missing: ' + a.slice(0, 50)); t = t.replace(a, b); };

rep("import { useState } from 'react';", "import { useEffect, useRef, useState } from 'react';");
rep("import { cpKey, taskKey } from '../lib/game.js';", "import { logActivity, setLastRead } from '../lib/activity.js';\nimport { cpKey, taskKey } from '../lib/game.js';");
rep('export default function Task({ task, phaseN, idx, checks, notes, onToggle, onCheckpoint, onNote, forceOpen }) {\n  const [panel, setPanel] = useState(null);',
  "export default function Task({ trackId, jump, task, phaseN, idx, checks, notes, onToggle, onCheckpoint, onNote, forceOpen }) {\n  const [panel, setPanelRaw] = useState(null);\n  const ref = useRef(null);\n\n  // Panel kholne par yaad rakho ki kahan tak padha (Continue button ke liye)\n  const setPanel = (p) => {\n    setPanelRaw(p);\n    if (trackId) setLastRead(trackId, { phase: phaseN, idx, panel: p });\n  };");
// jump effect: sections ke baad define hota hai, isliye return se pehle nahi; hook order ke liye yahin rakhte hain
rep("  const show = (id) => forceOpen || panel === id;",
  "  // \"Wahin se padho\": is topic par scroll karo aur pichla section kholo\n  useEffect(() => {\n    if (!jump) return undefined;\n    const first = jump.panel || (task.n ? 'n' : 'r');\n    setPanelRaw(first);\n    const t = setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 180);\n    return () => clearTimeout(t);\n    // eslint-disable-next-line react-hooks/exhaustive-deps\n  }, [jump]);\n\n  const show = (id) => forceOpen || panel === id;");
rep("    onToggle(readKey(id), value);\n", "    onToggle(readKey(id), value);\n    if (value) logActivity();\n");
rep('<li className={`task${done ? \' done\' : \'\'}`}>', '<li ref={ref} id={`t-${phaseN}-${idx}`} className={`task${done ? \' done\' : \'\'}`}>');
rep("onChange={(e) => onToggle(taskKey(phaseN, idx), e.target.checked)} />", "onChange={(e) => { onToggle(taskKey(phaseN, idx), e.target.checked); if (e.target.checked) logActivity(); }} />");
rep("onChange={(e) => onCheckpoint(phaseN, idx, j, e.target.checked, task.cp.length)}", "onChange={(e) => { onCheckpoint(phaseN, idx, j, e.target.checked, task.cp.length); if (e.target.checked) logActivity(); }}");
fs.writeFileSync(f, t);
console.log('task patched');
