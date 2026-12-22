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
  rag: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5M9 11h4M11 9v4" /></>,
  dsa: <><circle cx="12" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M12 7v4M12 11l-6 6M12 11l6 6" /></>,
  cloud: <><path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1 0 9z" /></>,
  systemdesign: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="8.5" y="14" width="7" height="7" rx="1" /><path d="M6.5 10v2h11v-2M12 12v2" /></>,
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
