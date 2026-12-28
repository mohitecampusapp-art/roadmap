// Har roadmap card ke liye apna illustration (inline SVG, theme colors follow karte hain).
const S = { fill: 'none', stroke: 'var(--green)', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };
const T = { fill: 'none', stroke: 'var(--text2)', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };
const F = { fill: 'var(--green)' };
const CARD = { fill: 'var(--card)', stroke: 'var(--line)', strokeWidth: 2 };

const ART = {
  fde: (
    <>
      <rect x="40" y="38" width="80" height="52" rx="8" {...CARD} /><path d="M30 98h100" {...T} /><path d="M58 56l-8 8 8 8M102 56l8 8-8 8M85 52l-10 24" {...S} />
      <path d="M130 64h50" {...T} strokeDasharray="2 8" />
      <path d="M200 84a16 16 0 0 1 2-31 22 22 0 0 1 42 4 14 14 0 0 1 2 27z" {...CARD} /><path d="M216 70l8 8 14-16" {...S} />
      <circle cx="275" cy="62" r="14" {...CARD} /><circle cx="275" cy="62" r="5" {...F} />
    </>
  ),
  sde: (
    <>
      <rect x="50" y="26" width="140" height="78" rx="10" {...CARD} /><path d="M50 46h140" stroke="var(--line)" strokeWidth="2" />
      <circle cx="64" cy="36" r="3" {...F} /><circle cx="76" cy="36" r="3" fill="var(--text2)" /><circle cx="88" cy="36" r="3" fill="var(--text2)" />
      <path d="M70 62l12 10-12 10" {...S} /><path d="M96 82h30" {...T} /><path d="M70 96h0" {...T} />
      <path d="M220 40l-22 24 22 24M260 40l22 24-22 24M248 34l-16 60" {...S} />
    </>
  ),
  ds: (
    <>
      <path d="M50 100V28M50 100h230" {...T} />
      <rect x="70" y="66" width="22" height="34" rx="4" {...F} opacity=".45" /><rect x="102" y="48" width="22" height="52" rx="4" {...F} opacity=".7" /><rect x="134" y="58" width="22" height="42" rx="4" {...F} opacity=".55" /><rect x="166" y="34" width="22" height="66" rx="4" {...F} />
      <path d="M200 84C220 80 230 50 250 54S272 36 284 30" {...S} />
      <g fill="var(--text2)"><circle cx="212" cy="76" r="3" /><circle cx="232" cy="62" r="3" /><circle cx="256" cy="48" r="3" /></g>
    </>
  ),
  aiml: (
    <>
      <g {...T} strokeWidth="2"><path d="M70 36L150 26M70 36L150 64M70 36L150 100M70 64L150 26M70 64L150 64M70 64L150 100M70 92L150 26M70 92L150 64M70 92L150 100M150 26L240 44M150 64L240 44M150 100L240 44M150 26L240 84M150 64L240 84M150 100L240 84" /></g>
      <g {...CARD}><circle cx="70" cy="36" r="9" /><circle cx="70" cy="64" r="9" /><circle cx="70" cy="92" r="9" /><circle cx="150" cy="26" r="9" /><circle cx="150" cy="64" r="9" /><circle cx="150" cy="100" r="9" /></g>
      <circle cx="240" cy="44" r="11" {...F} /><circle cx="240" cy="84" r="11" {...F} opacity=".5" />
    </>
  ),
  qa: (
    <>
      <rect x="60" y="28" width="110" height="76" rx="10" {...CARD} />
      <path d="M78 52l10 10 18-20" {...S} /><path d="M118 52h38" {...T} /><path d="M78 80l10 10 18-20" {...S} /><path d="M118 80h38" {...T} />
      <ellipse cx="238" cy="68" rx="20" ry="26" {...CARD} /><path d="M238 42v52M218 56l-14-8M218 80l-14 8M258 56l14-8M258 80l14 8M226 36l-6-10M250 36l6-10" {...T} />
      <circle cx="238" cy="68" r="5" {...F} />
    </>
  ),
  da: (
    <>
      <rect x="40" y="30" width="120" height="72" rx="8" {...CARD} /><path d="M40 52h120M40 74h120M80 30v72M120 30v72" stroke="var(--line)" strokeWidth="2" />
      <rect x="44" y="34" width="32" height="14" rx="3" {...F} opacity=".35" />
      <ellipse cx="226" cy="40" rx="30" ry="10" {...CARD} /><path d="M196 40v44c0 6 14 12 30 12s30-6 30-12V40M196 62c0 6 14 12 30 12s30-6 30-12" {...S} />
      <path d="M160 66h22" {...T} strokeDasharray="2 6" />
    </>
  ),
  devops: (
    <>
      <path d="M90 64c0-16 12-26 28-26 22 0 34 52 56 52 16 0 28-10 28-26s-12-26-28-26c-22 0-34 52-56 52-16 0-28-10-28-26z" {...S} />
      <g {...CARD}><rect x="212" y="30" width="30" height="22" rx="4" /><rect x="246" y="30" width="30" height="22" rx="4" /><rect x="212" y="56" width="30" height="22" rx="4" /><rect x="246" y="56" width="30" height="22" rx="4" /></g>
      <rect x="246" y="56" width="30" height="22" rx="4" {...F} opacity=".6" /><path d="M208 90h72" {...T} />
    </>
  ),
  aieng: (
    <>
      <path d="M50 34h130a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10h-70l-24 16V90H50a10 10 0 0 1-10-10V44a10 10 0 0 1 10-10z" {...CARD} />
      <path d="M62 54h96M62 70h64" {...T} />
      <path d="M244 34l7 16 16 7-16 7-7 16-7-16-16-7 16-7z" {...F} />
      <path d="M278 80l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" {...F} opacity=".55" />
    </>
  ),
};

export default function CardArt({ id }) {
  return (
    <svg className="lp-art" viewBox="0 0 320 128" role="img" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      {ART[id] || ART.fde}
    </svg>
  );
}
