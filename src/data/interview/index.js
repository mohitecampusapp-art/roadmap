// Interview categories. Data har category ka alag chunk hai (dynamic import), sirf chuni hui category load hoti hai.
export const FIELDS = [
  { id: 'fde', name: 'FDE', desc: 'Forward Deployed Engineer' },
  { id: 'sde', name: 'SDE', desc: 'Software Development Engineer' },
  { id: 'ds', name: 'Data Scientist', desc: 'Statistics, ML and modelling' },
  { id: 'aiml', name: 'AI / ML', desc: 'Deep learning, LLMs and RAG' },
  { id: 'qa', name: 'QA Tester', desc: 'Manual and automation testing' },
  { id: 'da', name: 'Data Analyst', desc: 'SQL, Excel and dashboards' },
  { id: 'devops', name: 'DevOps', desc: 'CI/CD, Docker and Kubernetes' },
];
export const TECHS = [
  { id: 'python', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'javascript', name: 'JavaScript' },
  { id: 'c', name: 'C' },
  { id: 'cpp', name: 'C++' },
  { id: 'sql', name: 'SQL' },
  { id: 'react', name: 'React' },
  { id: 'html', name: 'HTML' },
  { id: 'css', name: 'CSS' },
  { id: 'git', name: 'Git' },
  { id: 'docker', name: 'Docker' },
  { id: 'node', name: 'Node.js' },
];
export const ALL = { id: 'all', name: 'All fields (mixed)', desc: '50 questions picked across all 7 fields' };

const loaders = {
  fde: () => import('./fde.js'), sde: () => import('./sde.js'), ds: () => import('./ds.js'), aiml: () => import('./aiml.js'),
  qa: () => import('./qa.js'), da: () => import('./da.js'), devops: () => import('./devops.js'),
  python: () => import('./python.js'), java: () => import('./java.js'), javascript: () => import('./javascript.js'),
  c: () => import('./c.js'), cpp: () => import('./cpp.js'), sql: () => import('./sql.js'), react: () => import('./react.js'),
  html: () => import('./html.js'), css: () => import('./css.js'),
  git: () => import('./git.js'), docker: () => import('./docker.js'), node: () => import('./node.js'),
};

export const level = (i) => (i < 17 ? 'Basic' : i < 34 ? 'Intermediate' : 'Advanced');

// Returns [{q, h, a, level}] x 50, basic -> advanced
export async function loadQuestions(id) {
  if (id === 'all') {
    const sets = await Promise.all(FIELDS.map((f) => loaders[f.id]().then((m) => m.default)));
    return Array.from({ length: 50 }, (_, k) => {
      const [q, h, a] = sets[k % sets.length][k];
      return { q, h, a, level: level(k) };
    });
  }
  const arr = (await loaders[id]()).default;
  return arr.map(([q, h, a], i) => ({ q, h, a, level: level(i) }));
}
