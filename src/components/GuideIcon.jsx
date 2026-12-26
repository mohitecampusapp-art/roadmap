import { siDocker, siFastapi, siGit, siGithubactions, siHtml5, siJavascript, siKubernetes, siLinux, siNumpy, siOwasp, siPandas, siPostgresql, siPython, siPytorch, siReact, siScikitlearn, siTerraform } from 'simple-icons';

// Official brand icon where one exists; otherwise a simple outline glyph.
const BRAND = {
  python: siPython, numpy: siNumpy, tensors: siPytorch, sql: siPostgresql, javascript: siJavascript, pandas: siPandas,
  git: siGit, linux: siLinux, docker: siDocker, fastapi: siFastapi, sklearn: siScikitlearn, htmlcss: siHtml5, react: siReact,
  security: siOwasp, cicd: siGithubactions, kubernetes: siKubernetes, terraform: siTerraform,
};
const GLYPH = {
  llm: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  restapi: <><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14" /></>,
  playwright: <><path d="M5 12l4 4L19 7" /><rect x="3" y="3" width="18" height="18" rx="3" /></>,
  statistics: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  ragadv: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5M8 11h6" /></>,
  rag: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5M9 11h4M11 9v4" /></>,
  dsa: <><circle cx="12" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M12 7v4M12 11l-6 6M12 11l6 6" /></>,
  cloud: <><path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1 0 9z" /></>,
  systemdesign: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="8.5" y="14" width="7" height="7" rx="1" /><path d="M6.5 10v2h11v-2M12 12v2" /></>,
  sdemap: <><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  cs: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  algo: <><path d="M4 18l5-8 4 5 3-4 4 7" /><circle cx="9" cy="10" r="1.5" /></>,
  oscn: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  db: <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" /></>,
  web: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  swe: <><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" /></>,
  sdlong: <><path d="M4 4h16v16H4z" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  sdmaster: <><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="M12 7v5M12 12l-6 5M12 12l6 5" /></>,
  arch: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="3" width="6" height="6" rx="1" /><rect x="9" y="15" width="6" height="6" rx="1" /><path d="M6 9v3h12V9M12 12v3" /></>,
  quality: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></>,
  ops: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>,
  career: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V4h6v3M3 13h18" /></>,
  excel: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M3 15h18M9 4v16M15 4v16" /></>,
};

export default function GuideIcon({ id, size = 28 }) {
  const b = BRAND[id];
  if (b) {
    return (
      <span className="gicon" style={{ width: size, height: size }}>
        <svg viewBox="0 0 24 24" width={size * 0.78} height={size * 0.78} role="img" aria-label={b.title}>
          <path d={b.path} fill={`#${b.hex}`} />
        </svg>
      </span>
    );
  }
  return (
    <span className="gicon gicon-glyph" style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size * 0.66} height={size * 0.66} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {GLYPH[id]}
      </svg>
    </span>
  );
}
