import { Fragment, useState } from 'react';

function CodeBlock({ text }) {
  const [ok, setOk] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setOk(true);
      setTimeout(() => setOk(false), 1500);
    });
  };
  return (
    <div className="codewrap">
      <pre className="code">{text}</pre>
      <button type="button" className="copybtn" onClick={copy}>{ok ? 'Copied' : 'Copy'}</button>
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

// md-lite lines: "## heading", "- bullet", "> tip", "$ code", baaki paragraph
export default function Md({ lines }) {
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
    if (ln.startsWith('## ')) out.push(<h5 key={idx}>{ln.slice(3)}</h5>);
    else if (ln.startsWith('> ')) {
      out.push(
        <div className="tip" key={idx}>
          <Inline text={ln.slice(2)} />
        </div>,
      );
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
  return <div className="md">{out}</div>;
}
