import { useId } from 'react';
import { tr } from './lang.js';

// SVG diagrams for guides: flow (boxes and arrows), seq (sequence), bar, line, ring (consistent hashing).
// Spec JSON `% {...}` line se aata hai (Md.jsx). Flow nodes: [id, label, x, y, kind, w, h]; edges: [from, to, label, opts]
const CW = 200, RH = 92, NW = 138, NH = 48, PAD = 14, LH = 15;
const PALETTE = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#ec4899', '#64748b'];

const lines = (s) => String(s).split('|');

function clip(r, tx, ty) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  const dx = tx - cx, dy = ty - cy;
  if (!dx && !dy) return [cx, cy];
  const t = Math.min((r.w / 2 + 3) / (Math.abs(dx) || 1e-6), (r.h / 2 + 3) / (Math.abs(dy) || 1e-6));
  return [cx + dx * t, cy + dy * t];
}

function Flow({ spec, uid }) {
  const nodes = {};
  (spec.n || []).forEach(([id, label, x, y, kind = 'svc', w = 1, h = 1]) => {
    const ls = lines(label);
    const height = Math.max(NH + (h - 1) * RH, ls.length * LH + 16);
    const width = NW + (w - 1) * CW;
    nodes[id] = {
      id, ls, kind, w: width, h: height,
      x: PAD + x * CW + (CW - NW) / 2,
      y: PAD + y * RH + (RH - NH) / 2 - (height - NH) / 2 * (h > 1 ? 0 : 1),
    };
  });
  const all = Object.values(nodes);
  const groups = spec.g || [];
  let W = 0, H = 0;
  all.forEach((n) => { W = Math.max(W, n.x + n.w + PAD); H = Math.max(H, n.y + n.h + PAD); });
  groups.forEach(([x, y, w, h]) => { W = Math.max(W, PAD + (x + w) * CW); H = Math.max(H, PAD + (y + h) * RH); });
  const marker = `${uid}-a`;
  return (
    <svg className="dg-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title || 'diagram'}>
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="dg-mk" /></marker>
      </defs>
      {groups.map(([x, y, w, h, l], i) => (
        <g key={`g${i}`}>
          <rect className="dg-grp" x={PAD + x * CW} y={PAD + y * RH} width={w * CW - 8} height={h * RH - 6} rx="10" />
          {l && <text className="dg-gl" x={PAD + x * CW + 10} y={PAD + y * RH + 15}>{l}</text>}
        </g>
      ))}
      {(spec.e || []).map(([a, b, label, opt = ''], i) => {
        const A = nodes[a], B = nodes[b];
        if (!A || !B) return null;
        const bc = [B.x + B.w / 2, B.y + B.h / 2], ac = [A.x + A.w / 2, A.y + A.h / 2];
        const [x1, y1] = clip(A, bc[0], bc[1]);
        const [x2, y2] = clip(B, ac[0], ac[1]);
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const curve = opt.includes('c') ? 34 : opt.includes('C') ? -34 : 0;
        const nx = -(y2 - y1), ny = x2 - x1, nl = Math.hypot(nx, ny) || 1;
        const qx = mx + (nx / nl) * curve, qy = my + (ny / nl) * curve;
        const d = curve ? `M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
        const lx = curve ? (x1 + 2 * qx + x2) / 4 : mx, ly = curve ? (y1 + 2 * qy + y2) / 4 : my;
        return (
          <g key={`e${i}`}>
            <path d={d} className={`dg-e${opt.includes('d') ? ' dash' : ''}`} markerEnd={`url(#${marker})`} markerStart={opt.includes('b') ? `url(#${marker})` : undefined} fill="none" />
            {label && <text className="dg-el" x={lx} y={ly - 4} textAnchor="middle">{label}</text>}
          </g>
        );
      })}
      {all.map((n) => (
        <g key={n.id} className={`dg-n k-${n.kind}`}>
          {n.kind === 'db' ? (
            <>
              <path d={`M${n.x} ${n.y + 9}v${n.h - 18}a${n.w / 2} 9 0 0 0 ${n.w} 0v-${n.h - 18}`} />
              <ellipse cx={n.x + n.w / 2} cy={n.y + 9} rx={n.w / 2} ry="9" />
            </>
          ) : <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="9" />}
          <text textAnchor="middle" x={n.x + n.w / 2} y={n.y + n.h / 2 - ((n.ls.length - 1) * LH) / 2 + 4.5 + (n.kind === 'db' ? 4 : 0)}>
            {n.ls.map((t, i) => <tspan key={i} x={n.x + n.w / 2} dy={i ? LH : 0}>{t}</tspan>)}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Seq({ spec, uid }) {
  const actors = spec.a || [], msgs = spec.m || [];
  const P = 22, pitch = Math.max(130, spec.pitch || 140), bw = 112;
  const xs = actors.map((_, i) => P + bw / 2 + i * pitch);
  const top = 56, step = 38;
  const W = P * 2 + bw + (actors.length - 1) * pitch;
  const H = top + msgs.length * step + 20;
  const marker = `${uid}-s`;
  return (
    <svg className="dg-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title || 'sequence diagram'}>
      <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="dg-mk" /></marker></defs>
      {actors.map((a, i) => (
        <g key={a} className="dg-n k-svc">
          <line className="dg-life" x1={xs[i]} x2={xs[i]} y1="40" y2={H - 8} />
          <rect x={xs[i] - bw / 2} y="8" width={bw} height="32" rx="8" />
          <text textAnchor="middle" x={xs[i]} y="28">{a}</text>
        </g>
      ))}
      {msgs.map((m, i) => {
        const y = top + i * step + 14;
        if (m[0] === '#') return <g key={i}><line className="dg-div" x1="6" x2={W - 6} y1={y - 8} y2={y - 8} /><text className="dg-gl" x="10" y={y - 12}>{m[1]}</text></g>;
        const [f, t, label, opt = ''] = m;
        const x1 = xs[f], x2 = xs[t];
        if (f === t) {
          return (
            <g key={i}>
              <path className="dg-e" d={`M${x1} ${y - 6}h30v16h-30`} fill="none" markerEnd={`url(#${marker})`} />
              <text className="dg-el" x={x1 + 36} y={y + 5}>{label}</text>
            </g>
          );
        }
        const dir = x2 > x1 ? 1 : -1;
        return (
          <g key={i}>
            <line className={`dg-e${opt.includes('r') ? ' dash' : ''}`} x1={x1} y1={y} x2={x2 - dir * 3} y2={y} markerEnd={`url(#${marker})`} />
            <text className="dg-el" x={(x1 + x2) / 2} y={y - 5} textAnchor="middle">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Bar({ spec }) {
  const items = spec.i || [];
  const W = 560, lab = 158, right = 92, rowH = 30, top = 8;
  const H = top + items.length * rowH + 10;
  const vals = items.map((x) => x[1]);
  const max = Math.max(...vals), min = Math.min(...vals.filter((v) => v > 0));
  const lo = Math.floor(Math.log10(min)) - 0.2, hi = Math.log10(max);
  const frac = (v) => (spec.log ? Math.max(0.03, (Math.log10(v) - lo) / (hi - lo)) : Math.max(0.01, v / max));
  const bw = W - lab - right;
  return (
    <svg className="dg-svg fit" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title || 'chart'}>
      {items.map(([l, v, c, disp], i) => {
        const y = top + i * rowH;
        const w = bw * frac(v);
        return (
          <g key={l}>
            <text className="dg-bl" x={lab - 8} y={y + 18} textAnchor="end">{l}</text>
            <rect x={lab} y={y + 4} width={w} height={rowH - 10} rx="5" fill={c || PALETTE[i % PALETTE.length]} />
            <text className="dg-bv" x={lab + w + 6} y={y + 18}>{disp || v}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Line({ spec }) {
  const xs = spec.x || [], series = spec.s || [];
  const W = 560, H = 270, L = 52, R = 18, T = 34, B = 44;
  const pw = W - L - R, ph = H - T - B;
  const ymax = spec.ymax || Math.max(...series.flatMap((s) => s.p)) * 1.1;
  const X = (i) => L + (xs.length > 1 ? (i / (xs.length - 1)) * pw : pw / 2);
  const Y = (v) => T + ph - (v / ymax) * ph;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * ymax);
  const fmt = (v) => (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10);
  return (
    <svg className="dg-svg fit" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title || 'chart'}>
      {ticks.map((t) => (
        <g key={t}><line className="dg-grid" x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} /><text className="dg-bl" x={L - 6} y={Y(t) + 4} textAnchor="end">{fmt(t)}</text></g>
      ))}
      {xs.map((x, i) => <text key={i} className="dg-bl" x={X(i)} y={H - B + 18} textAnchor="middle">{x}</text>)}
      {spec.xl && <text className="dg-bl" x={L + pw / 2} y={H - 6} textAnchor="middle">{spec.xl}</text>}
      {spec.yl && <text className="dg-bl" x="8" y="18">{spec.yl}</text>}
      {series.map((s, k) => {
        const c = s.c || PALETTE[k % PALETTE.length];
        const pts = s.p.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
        return (
          <g key={s.n}>
            <polyline points={pts} fill="none" stroke={c} strokeWidth="2.5" strokeLinejoin="round" />
            {s.p.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3.4" fill={c} />)}
            <rect x={L + k * 150} y="8" width="12" height="12" rx="3" fill={c} />
            <text className="dg-bl" x={L + k * 150 + 18} y="18">{s.n}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Ring({ r }) {
  const S = 270, cx = S / 2, cy = S / 2, rad = 92;
  const pos = (deg, rr = rad) => [cx + rr * Math.sin((deg * Math.PI) / 180), cy - rr * Math.cos((deg * Math.PI) / 180)];
  const dead = r.dead || [];
  const ownerDeg = (name) => (r.nodes.find((n) => n[0] === name) || [0, 0])[1];
  return (
    <div className="dg-ring">
      {r.title && <div className="dg-cap">{r.title}</div>}
      <svg className="dg-svg fit" viewBox={`0 0 ${S} ${S}`} role="img" aria-label={r.title || 'hash ring'}>
        <circle className="dg-ringc" cx={cx} cy={cy} r={rad} fill="none" />
        {(r.keys || []).map(([l, deg, owner]) => {
          const [x1, y1] = pos(deg), [x2, y2] = pos(ownerDeg(owner));
          const delta = (ownerDeg(owner) - deg + 360) % 360;
          return <path key={`a${l}`} className="dg-e dash" d={`M${x1} ${y1} A${rad} ${rad} 0 ${delta > 180 ? 1 : 0} 1 ${x2} ${y2}`} fill="none" markerEnd="none" />;
        })}
        {(r.keys || []).map(([l, deg]) => {
          const [x, y] = pos(deg), [tx, ty] = pos(deg, rad - 20);
          return <g key={l}><circle cx={x} cy={y} r="5" className="dg-key" /><text className="dg-bl" x={tx} y={ty + 4} textAnchor="middle">{l}</text></g>;
        })}
        {r.nodes.map(([l, deg]) => {
          const [x, y] = pos(deg), [tx, ty] = pos(deg, rad + 22);
          const d = dead.includes(l);
          return (
            <g key={l} className={`dg-n k-${d ? 'ext' : 'svc'}`}>
              <rect x={x - 11} y={y - 11} width="22" height="22" rx="6" />
              <text textAnchor="middle" x={x} y={y + 4}>{d ? '✕' : l}</text>
              <text className="dg-bl" textAnchor="middle" x={tx} y={ty + 4}>{d ? `${l} (down)` : `${l} @${deg}`}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function Diagram({ spec }) {
  const uid = useId().replace(/:/g, '');
  let body;
  if (spec.t === 'seq') body = <Seq spec={spec} uid={uid} />;
  else if (spec.t === 'bar') body = <Bar spec={spec} />;
  else if (spec.t === 'line') body = <Line spec={spec} />;
  else if (spec.t === 'ring') body = <div className="dg-rings">{(spec.rings || []).map((r, i) => <Ring key={i} r={r} />)}</div>;
  else body = <Flow spec={spec} uid={uid} />;
  return (
    <figure className="dg">
      {spec.title && <figcaption>{spec.title}</figcaption>}
      <div className="dg-scroll">{body}</div>
      {(spec.t === "seq" || !spec.t) && <p className="dg-hint">{tr('← swipe sideways →', '← side me swipe karo →')}</p>}
      {spec.note && <p className="dg-note">{spec.note}</p>}
    </figure>
  );
}
