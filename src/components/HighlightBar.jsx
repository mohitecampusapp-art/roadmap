import { useEffect, useState } from 'react';
import { COLORS, addHighlight, candidateFromSelection, removeHighlight } from '../lib/highlights.js';

// Text select karne par neeche bar aata hai: colour chuno. Existing highlight par tap karo to Remove.
export default function HighlightBar() {
  const [cand, setCand] = useState(null);
  const [mark, setMark] = useState(null);

  useEffect(() => {
    let t;
    const onSel = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const c = candidateFromSelection();
        setCand(c);
        if (c) setMark(null);
      }, 250);
    };
    const onClick = (e) => {
      const m = e.target.closest && e.target.closest('mark.hl');
      if (m && window.getSelection().isCollapsed) setMark(m.dataset.hl);
      else if (!e.target.closest('.hlbar')) setMark(null);
    };
    document.addEventListener('selectionchange', onSel);
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('selectionchange', onSel); document.removeEventListener('click', onClick); clearTimeout(t); };
  }, []);

  if (!cand && !mark) return null;
  const add = (color) => {
    addHighlight({ ...cand, color });
    window.getSelection().removeAllRanges();
    setCand(null);
  };
  return (
    <div className="hlbar" role="toolbar" aria-label="Highlight">
      {cand ? (
        <>
          <span>Highlight</span>
          {COLORS.map(([k, name]) => (
            <button key={k} type="button" className={`sw hl-${k}`} aria-label={`${name} highlight`} onMouseDown={(e) => e.preventDefault()} onClick={() => add(k)} />
          ))}
        </>
      ) : (
        <>
          <span>Highlighted text</span>
          <button type="button" className="rm" onClick={() => { removeHighlight(mark); setMark(null); }}>Remove highlight</button>
        </>
      )}
    </div>
  );
}
