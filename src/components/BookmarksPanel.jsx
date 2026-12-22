import { useEffect, useMemo, useState } from 'react';
import { guideMeta as guides } from '../data/deep/meta.js';
import { getTrack } from '../data/trackLite.js';
import { clearHistory, timeAgo, useHistory } from '../lib/history.js';
import { removeHighlight, useHighlights } from '../lib/highlights.js';
import { removeBookmark, useBookmarks } from '../lib/bookmarks.js';

const TABS = [['all', 'All'], ['topic', 'Topics'], ['chapter', 'Chapters'], ['snippet', 'Snippets'], ['hl', 'Highlights'], ['hist', 'Recent']];
const where = (it) => {
  if (it.src.kind === 'dsa') return 'DSA page';
  if (it.src.kind === 'topic') return getTrack(it.src.track)?.label || it.src.track;
  return guides[it.src.guide]?.title || it.src.guide;
};

export default function BookmarksPanel({ onOpen, onClose }) {
  const items = useBookmarks();
  const hls = useHighlights();
  const hist = useHistory();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState('');
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((x) => (tab === 'all' || x.type === tab) && (!s || `${x.title} ${x.sub || ''} ${x.code || ''}`.toLowerCase().includes(s)));
  }, [items, tab, q]);
  const count = (t) => (t === 'hist' ? hist.length : t === 'hl' ? hls.length : t === 'all' ? items.length : items.filter((x) => x.type === t).length);
  const copy = (it) => navigator.clipboard?.writeText(it.code).then(() => { setCopied(it.id); setTimeout(() => setCopied(''), 1500); });

  return (
    <div className="drawer-wrap">
      <div className="drawer-back" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label="Bookmarks">
        <div className="drawer-head">
          <div>
            <h3>Bookmarks</h3>
            <div className="muted">{items.length ? `${items.length} saved` : 'Save topics, chapters and code snippets to find them quickly.'}</div>
          </div>
          <button type="button" className="x" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="bm-tabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label} <small>{count(id)}</small></button>
          ))}
        </div>
        {tab !== 'hl' && tab !== 'hist' && items.length > 0 && <input type="search" className="gsearch" placeholder="Search bookmarks" value={q} onChange={(e) => setQ(e.target.value)} />}
        {tab === 'hist' ? (
          hist.length === 0 ? (
            <div className="bm-empty"><p><b>No history yet.</b></p><p>Topics and guide chapters you open will show up here.</p></div>
          ) : (
            <>
              <ul className="bm-list">
                {hist.map((h) => (
                  <li key={h.key}>
                    <div className="bm-top"><span className="bm-type">{h.src.kind === 'topic' ? 'Topic' : 'Chapter'} · {where(h)}</span><span className="muted">{timeAgo(h.at)}</span></div>
                    <b>{h.title}</b>
                    <div className="bm-actions"><button type="button" onClick={() => onOpen(h)}>Open</button></div>
                  </li>
                ))}
              </ul>
              <button type="button" className="bm-x" onClick={clearHistory}>Clear history</button>
            </>
          )
        ) : tab === 'hl' ? (
          hls.length === 0 ? (
            <div className="bm-empty"><p><b>No highlights yet.</b></p><p>Select any text while reading and pick a colour.</p></div>
          ) : (
            <ul className="bm-list">
              {[...hls].reverse().map((h) => (
                <li key={h.id}>
                  <div className="bm-top"><span className="bm-type">{where(h)}</span><button type="button" className="bm-x" onClick={() => removeHighlight(h.id)}>Remove</button></div>
                  <p className="bm-sub"><mark className={`hl hl-${h.color}`}>{h.text}</mark></p>
                  <div className="bm-actions"><button type="button" onClick={() => onOpen(h)}>Open</button></div>
                </li>
              ))}
            </ul>
          )
        ) : items.length === 0 ? (
          <div className="bm-empty">
            <p><b>Nothing saved yet.</b></p>
            <p>Tap <b>☆ Save</b> on a topic, <b>Save chapter</b> in a guide, or <b>Save</b> on a code block.</p>
          </div>
        ) : list.length === 0 ? (
          <p className="muted">No bookmarks match.</p>
        ) : (
          <ul className="bm-list">
            {list.map((it) => (
              <li key={it.id}>
                <div className="bm-top">
                  <span className="bm-type">{it.type === 'snippet' ? 'Snippet' : it.type === 'topic' ? 'Topic' : 'Chapter'} · {where(it)}</span>
                  <button type="button" className="bm-x" onClick={() => removeBookmark(it.id)} aria-label={`Remove ${it.title}`}>Remove</button>
                </div>
                <b>{it.title}</b>
                {it.sub && it.type !== 'snippet' && <p className="bm-sub">{it.sub}</p>}
                {it.type === 'snippet' && (
                  <>
                    <pre className="code">{it.code}</pre>
                    <p className="bm-sub">From: {it.sub}</p>
                  </>
                )}
                <div className="bm-actions">
                  <button type="button" onClick={() => onOpen(it)}>{it.type === 'snippet' ? 'Open source' : 'Open'}</button>
                  {it.type === 'snippet' && <button type="button" onClick={() => copy(it)}>{copied === it.id ? 'Copied' : 'Copy code'}</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
