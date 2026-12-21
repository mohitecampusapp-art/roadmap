import python from './python.js';
import numpy from './numpy.js';
import tensors from './tensors.js';
import sql from './sql.js';
import javascript from './javascript.js';
import llm from './llm.js';
import pandas from './pandas.js';
import git from './git.js';
import linux from './linux.js';
import docker from './docker.js';
import restapi from './restapi.js';
import fastapi from './fastapi.js';
import playwright from './playwright.js';
import sklearn from './sklearn.js';
import statistics from './statistics.js';
import htmlcss from './htmlcss.js';
import react from './react.js';
import rag from './rag.js';
import dsa from './dsa.js';

// Har deep dive ka ek id (tick keys isi se). Naya guide: file banao, yahan import + add karo.
export const guides = {
  python, numpy, tensors, sql, javascript, llm, pandas, git, linux, docker, restapi, fastapi,
  playwright, sklearn, statistics, htmlcss, react, rag, dsa,
};

// topic key (`track-phase-index`) -> guide ids. Ek topic par kai buttons ban sakte hain.
export const topicGuides = {
  // FDE
  'fde-0-0': ['git'],
  'fde-0-1': ['linux'],
  'fde-0-3': ['linux'],
  'fde-1-0': ['python'],
  'fde-1-1': ['pandas', 'restapi'],
  'fde-1-2': ['sql'],
  'fde-1-3': ['sql'],
  'fde-1-4': ['dsa'],
  'fde-2-0': ['restapi'],
  'fde-2-1': ['fastapi', 'python'],
  'fde-2-2': ['restapi'],
  'fde-2-3': ['docker', 'linux'],
  'fde-4-0': ['llm'],
  'fde-4-1': ['llm'],
  'fde-4-2': ['rag'],
  'fde-4-3': ['llm'],
  'fde-4-4': ['llm'],
  'fde-6-3': ['dsa', 'sql'],
  // SDE
  'sde-0-0': ['git', 'linux'],
  'sde-0-2': ['llm'],
  'sde-1-0': ['python', 'javascript'],
  'sde-1-1': ['dsa'],
  'sde-1-2': ['dsa'],
  'sde-1-4': ['restapi'],
  'sde-2-0': ['htmlcss', 'javascript', 'react'],
  'sde-2-1': ['fastapi', 'restapi'],
  'sde-2-2': ['sql'],
  'sde-2-3': ['restapi'],
  'sde-4-0': ['llm'],
  'sde-4-1': ['rag'],
  'sde-4-2': ['llm'],
  'sde-4-3': ['llm'],
  'sde-6-0': ['docker', 'linux'],
  'sde-8-3': ['dsa', 'sql'],
  // Data Scientist
  'ds-0-0': ['python', 'numpy', 'pandas'],
  'ds-0-1': ['statistics'],
  'ds-0-3': ['sql'],
  'ds-1-0': ['pandas'],
  'ds-1-1': ['pandas', 'statistics'],
  'ds-2-0': ['sklearn'],
  'ds-2-1': ['sklearn'],
  'ds-2-2': ['sklearn'],
  'ds-2-3': ['sklearn'],
  'ds-3-0': ['statistics'],
  'ds-3-1': ['fastapi', 'docker'],
  // AI/ML
  'aiml-0-0': ['python', 'numpy', 'tensors'],
  'aiml-0-1': ['numpy', 'statistics'],
  'aiml-0-2': ['sklearn'],
  'aiml-0-3': ['pandas'],
  'aiml-1-0': ['tensors'],
  'aiml-1-3': ['tensors'],
  'aiml-2-0': ['llm'],
  'aiml-2-1': ['rag'],
  'aiml-2-3': ['llm'],
  'aiml-3-0': ['fastapi', 'docker'],
  // QA
  'qa-0-3': ['git'],
  'qa-1-0': ['restapi'],
  'qa-1-1': ['sql'],
  'qa-2-0': ['python', 'javascript'],
  'qa-2-1': ['playwright'],
  'qa-2-2': ['restapi', 'python'],
  'qa-2-3': ['docker', 'git'],
};

export const guidesFor = (trackId, phaseN, idx) =>
  (topicGuides[`${trackId}-${phaseN}-${idx}`] || []).map((id) => ({ id, ...guides[id] }));
