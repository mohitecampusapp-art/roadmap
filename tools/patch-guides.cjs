const fs = require('fs');
const f = require('path').join(__dirname, '../src/components/GuidesPanel.jsx');
let t = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { if (!t.includes(a)) throw new Error('missing: ' + a.slice(0, 60)); t = t.replace(a, b); };

rep("import Md from '../lib/Md.jsx';", "import { logActivity, setLastRead, useActivity } from '../lib/activity.js';\nimport Md from '../lib/Md.jsx';");
rep("  const [q, setQ] = useState('');\n", "  const [q, setQ] = useState('');\n  const lastGuide = useActivity().last.guide;\n\n  // Kaun sa guide/chapter khula hai, yaad rakho\n  useEffect(() => {\n    if (openId) setLastRead('guide', { id: openId, cur });\n  }, [openId, cur]);\n");
rep("  const open = (id) => {\n    setOpenId(id);\n    setCur(0);\n  };",
  "  const open = (id, chapter) => {\n    setOpenId(id);\n    const saved = lastGuide && lastGuide.id === id ? lastGuide.cur : 0;\n    setCur(Math.min(chapter ?? saved, guides[id].chapters.length - 1));\n  };");
rep('<div className="glist">\n', '<div className="glist">\n            {lastGuide && guides[lastGuide.id] && !q && (\n              <button type="button" className="resume" onClick={() => open(lastGuide.id, lastGuide.cur)}>\n                ▶ Wahin se padho: {guides[lastGuide.id].title}, {guides[lastGuide.id].chapters[Math.min(lastGuide.cur, guides[lastGuide.id].chapters.length - 1)].title}\n              </button>\n            )}\n');
rep("onChange={(e) => onToggle(dpKey(openId, cur), e.target.checked)}", "onChange={(e) => { onToggle(dpKey(openId, cur), e.target.checked); if (e.target.checked) logActivity(); }}");
fs.writeFileSync(f, t);
console.log('guides patched');
