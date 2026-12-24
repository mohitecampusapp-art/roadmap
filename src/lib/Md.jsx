import { Fragment, createContext, memo, useContext, useEffect, useRef, useState } from 'react';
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

function CodeBlock({ text }) {
  const [ok, setOk] = useState(false);
  const source = useBookmarkSource();
  const saved = useBookmarks();
  const sid = source ? snippetId(text, source.src) : null;
  const isSaved = sid ? hasBookmark(saved, sid) : false;
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setOk(true);
      setTimeout(() => setOk(false), 1500);
    });
  };
  return (
    <div className="codewrap">
      <div className="codebar"><span className="codelabel">code</span><span className="codebtns">
        {source && (
          <button type="button" className={`copybtn${isSaved ? ' on' : ''}`} aria-pressed={isSaved} onClick={() => toggleBookmark({ id: sid, type: 'snippet', title: text.split('\n')[0].slice(0, 60), sub: source.title, src: source.src, code: text })}>
            {isSaved ? 'Saved' : 'Save'}
          </button>
        )}
        <button type="button" className="copybtn" onClick={copy}>{ok ? 'Copied' : 'Copy'}</button>
      </span></div>
      <pre className="code">{text}</pre>
    </div>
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
        if (!prose) out.push(<p className="secdef" key={`sd${idx}`}><b>Short definition:</b> <Inline text={sd} /></p>);
      }
    }
    else if (ln.startsWith('> ')) {
      out.push(
        <div className="tip" key={idx}>
          <Inline text={ln.slice(2)} />
        </div>,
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
