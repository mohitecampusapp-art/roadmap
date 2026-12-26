import { Fragment, createContext, memo, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { guessLang, highlight, LANG_LABEL } from './hl.jsx';
import SECDEFS from '../data/secdefs/index.js';
import Diagram from './Diagram.jsx';
import { applyAll, useHighlights } from './highlights.js';
import { hasBookmark, snippetId, toggleBookmark, useBookmarks, useBookmarkSource } from './bookmarks.js';

// Guides panel yahan open(guideId, chapterIdx) deta hai, taaki '@ ' links kaam karein
export const GuideNav = createContext(null);

function MapRow({ spec }) {
  const nav = useContext(GuideNav);
  const [label, ...targets] = spec.split('|');
  return (
    <div className="maprow">
      <b>{label}</b>
      <span>
        {targets.map((t) => {
          const [id, idx, ...rest] = t.split(':');
          return (
            <button key={t} type="button" disabled={!nav} onClick={() => nav && nav(id, Number(idx))}>{rest.join(':')} <i aria-hidden="true">↗</i></button>
          );
        })}
      </span>
    </div>
  );
}

const IC = {
  copy: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>,
  ok: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>,
  save: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4h12v17l-6-4-6 4z" /></svg>,
  wrap: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 12h13a3 3 0 0 1 0 6h-4m0 0l2-2m-2 2l2 2M4 18h4" /></svg>,
  nums: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 6h10M10 12h10M10 18h10M4 5l1-1v4M4 11h2l-2 3h2M4 17h2v1H4v1h2" /></svg>,
};
function CodeBlock({ text }) {
  const [ok, setOk] = useState(false);
  const [wrap, setWrap] = useState(false);
  const [nums, setNums] = useState(false);
  const [full, setFull] = useState(false);
  const source = useBookmarkSource();
  const saved = useBookmarks();
  const sid = source ? snippetId(text, source.src) : null;
  const isSaved = sid ? hasBookmark(saved, sid) : false;
  const lang = useMemo(() => guessLang(text), [text]);
  const lines = text.split('\n');
  const long = lines.length > 16;
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); });
  };
  return (
    <div className={`codewrap${lines.length === 1 ? ' one' : ''}`}>
      <div className="codebar"><span className="codelabel">{LANG_LABEL[lang]}</span><span className="codebtns">
        {lines.length > 1 && <button type="button" className={`copybtn ico${wrap ? ' on' : ''}`} aria-pressed={wrap} aria-label="Word wrap" title="Word wrap" onClick={() => setWrap(!wrap)}>{IC.wrap}</button>}
        {lines.length > 3 && <button type="button" className={`copybtn ico${nums ? ' on' : ''}`} aria-pressed={nums} aria-label="Line numbers" title="Line numbers" onClick={() => setNums(!nums)}>{IC.nums}</button>}
        {source && (
          <button type="button" className={`copybtn ico${isSaved ? ' on' : ''}`} aria-pressed={isSaved} aria-label={isSaved ? 'Saved' : 'Save snippet'} title={isSaved ? 'Saved' : 'Save snippet'} onClick={() => toggleBookmark({ id: sid, type: 'snippet', title: text.split('\n')[0].slice(0, 60), sub: source.title, src: source.src, code: text })}>
            {IC.save}
          </button>
        )}
        <button type="button" className={`copybtn ico${ok ? ' on' : ''}`} aria-label="Copy code" title="Copy" onClick={copy}>{ok ? IC.ok : IC.copy}{ok && <span className="cp-ok">Copied</span>}</button>
      </span></div>
      <pre className={`code${wrap ? ' wrap' : ''}${nums ? ' nums' : ''}${long && !full ? ' clip' : ''}`}>
        {nums ? lines.map((l, i) => <span className="ln" key={i}><i>{i + 1}</i>{highlight(l, lang)}{'\n'}</span>) : highlight(text, lang)}
      </pre>
      {long && <button type="button" className="code-more" onClick={() => setFull(!full)}>{full ? 'Collapse code' : `Expand code (${lines.length} lines)`}</button>}
    </div>
  );
}

const CI = {
  remember: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />,
  mistake: <path d="M12 3l10 18H2L12 3zM12 10v5M12 18h.01" />,
  interview: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />,
  example: <path d="M3 12l9-8 9 8M5 10v10h14V10" />,
  takeaway: <path d="M5 13l4 4L19 7" />,
};
function Callout({ text }) {
  const t = text.toLowerCase();
  let kind = 'remember'; let label = 'Remember';
  if (/^(galti|mistake|common|warning|dhyan|avoid|trap|bug|\u26a0)/.test(t)) { kind = 'mistake'; label = 'Common mistake'; }
  else if (/^(interview|tip: interview)/.test(t)) { kind = 'interview'; label = 'Interview tip'; }
  else if (/^(example|real|jaise|analogy|socho|imagine)/.test(t)) { kind = 'example'; label = 'Real-life example'; }
  else if (/^(takeaway|summary|yaad rakho|key)/.test(t)) { kind = 'takeaway'; label = 'Key takeaway'; }
  return (
    <aside className={`callout co-${kind}`}>
      <b className="co-h"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{CI[kind]}</svg>{label}</b>
      <p><Inline text={text} /></p>
    </aside>
  );
}

// Inline: `code` aur **bold**
function Inline({ text }) {
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <b key={i}>{p.slice(2, -2)}</b>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export { Inline };

// Highlights apply karne wala wrapper. children stable hain, isliye React unhe dobara render nahi karta
// aur DOM mein bani <mark> tags surakshit rehti hain.
function HlRoot({ ctx, src, children }) {
  const ref = useRef(null);
  const all = useHighlights();
  const mine = all.filter((h) => h.ctx === ctx);
  const sig = mine.map((h) => h.id + h.color).join();
  useEffect(() => {
    if (ref.current) applyAll(ref.current, mine);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  return (
    <div className="md" ref={ref} data-hl-ctx={ctx} data-hl-src={JSON.stringify(src)}>
      {children}
    </div>
  );
}

// md-lite lines: "## heading", "- bullet", "> tip", "$ code", baaki paragraph
function MdBase({ lines, hl }) {
  const out = [];
  let bullets = [];
  const flush = () => {
    if (bullets.length) {
      const items = bullets;
      out.push(
        <ul key={`ul${out.length}`}>
          {items.map((b, i) => (
            <li key={i}>
              <Inline text={b} />
            </li>
          ))}
        </ul>,
      );
      bullets = [];
    }
  };
  lines.forEach((ln, idx) => {
    if (ln.startsWith('- ')) {
      bullets.push(...ln.slice(2).split(/ - (?=\*\*)/));
      return;
    }
    flush();
    if (ln.startsWith('## ')) {
      out.push(<h5 key={idx}>{ln.slice(3)}</h5>);
      const sd = SECDEFS[ln.slice(3).trim()];
      if (sd) {
        let prose = false;
        for (let j = idx + 1; j < lines.length && !lines[j].startsWith('## '); j += 1) {
          if (lines[j].trim() && !/^(\$ |=> |~ |% |> )/.test(lines[j])) { prose = true; break; }
        }
        if (!prose) out.push(<p className="secdef" key={`sd${idx}`}><Inline text={sd} /></p>);
      }
    }
    else if (ln.startsWith('> ')) {
      out.push(
        <Callout key={idx} text={ln.slice(2)} />,
      );
    } else if (ln.startsWith('^ ')) {
      const [src, cap, credit] = ln.slice(2).split(' | ');
      out.push(
        <figure className="photo" key={idx}>
          <img src={import.meta.env.BASE_URL + src} alt={cap || ''} loading="lazy" />
          <figcaption>{cap}{credit ? <small> · {credit}</small> : null}</figcaption>
        </figure>,
      );
    } else if (ln.startsWith('@ ')) {
      out.push(<MapRow key={idx} spec={ln.slice(2)} />);
    } else if (ln.startsWith('% ')) {
      let spec = null;
      try { spec = JSON.parse(ln.slice(2)); } catch { /* ignore */ }
      if (spec) out.push(<Diagram key={idx} spec={spec} />);
    } else if (ln.startsWith('~ ')) {
      out.push(<pre className="code diagram" key={idx}>{ln.slice(2).split('\\n').join('\n')}</pre>);
    } else if (ln.startsWith('=> ')) out.push(<pre className="code out" key={idx}>{ln.slice(3)}</pre>);
    else if (ln.startsWith('$ ')) out.push(<CodeBlock key={idx} text={ln.slice(2).split("\\n").join("\n")} />);
    else if (ln.trim()) {
      out.push(
        <p key={idx}>
          <Inline text={ln} />
        </p>,
      );
    }
  });
  flush();
  if (hl) return <HlRoot ctx={hl.ctx} src={hl.src}>{out}</HlRoot>;
  return <div className="md">{out}</div>;
}

const Md = memo(MdBase, (a, b) => a.lines === b.lines && (a.hl ? a.hl.ctx : null) === (b.hl ? b.hl.ctx : null));
export default Md;
