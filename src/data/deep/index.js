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
import cloud from './cloud.js';
import systemdesign from './systemdesign.js';
import security from './security.js';
import excel from './excel.js';
import cicd from './cicd.js';
import kubernetes from './kubernetes.js';
import terraform from './terraform.js';
import cs from './cs.js';
import algo from './algo.js';
import oscn from './oscn.js';
import db from './db.js';
import web from './web.js';
import swe from './swe.js';
import arch from './arch.js';
import quality from './quality.js';
import ops from './ops.js';
import career from './career.js';
import sdemap from './sdemap.js';
import sdmaster from './sdmaster.js';
import sdlong from './sdlong.js';

// Har deep dive ka ek id (tick keys isi se). Naya guide: file banao, yahan import + add karo.
export const guides = {
  python, numpy, tensors, sql, javascript, llm, pandas, git, linux, docker, restapi, fastapi,
  playwright, sklearn, statistics, htmlcss, react, rag, dsa, cloud, systemdesign, security,
  excel, cicd, kubernetes, terraform,
  sdemap, sdmaster, sdlong, cs, algo, oscn, db, web, swe, arch, quality, ops, career,
};

// topic key (`track-phase-index`) -> guide ids. Ek topic par kai buttons ban sakte hain.
export const topicGuides = {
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
  'fde-2-4': ['cloud'],
  'fde-4-0': ['llm'],
  'fde-4-1': ['llm'],
  'fde-4-2': ['rag'],
  'fde-4-3': ['llm'],
  'fde-4-4': ['llm'],
  'fde-4-5': ['security'],
  'fde-6-3': ['dsa', 'sql'],
  'sde-0-0': ['git', 'linux'],
  'sde-0-2': ['llm'],
  'sde-1-0': ['python', 'javascript'],
  'sde-1-1': ['dsa'],
  'sde-1-2': ['dsa'],
  'sde-1-4': ['restapi'],
  'sde-2-0': ['htmlcss', 'javascript', 'react'],
  'sde-2-1': ['fastapi', 'restapi'],
  'sde-2-2': ['sql'],
  'sde-2-3': ['restapi', 'security'],
  'sde-2-5': ['cloud'],
  'sde-3-0': ['systemdesign', 'sdmaster', 'sdlong'],
  'sde-3-1': ['systemdesign', 'sdmaster', 'sdlong'],
  'sde-3-2': ['systemdesign', 'sdmaster', 'sdlong'],
  'sde-3-3': ['systemdesign', 'sdmaster', 'sdlong'],
  'sde-3-4': ['systemdesign', 'sdmaster', 'sdlong'],
  'sde-3-5': ['cloud', 'systemdesign', 'sdmaster', 'sdlong'],
  'sde-3-6': ['systemdesign', 'sdmaster', 'sdlong'],
  'sde-4-0': ['llm'],
  'sde-4-1': ['rag'],
  'sde-4-2': ['llm'],
  'sde-4-3': ['llm'],
  'sde-4-5': ['security'],
  'sde-5-0': ['security'],
  'sde-5-1': ['security'],
  'sde-5-2': ['security', 'llm'],
  'sde-5-3': ['security'],
  'sde-5-4': ['security'],
  'sde-6-0': ['docker', 'linux'],
  'sde-6-2': ['cloud'],
  'sde-6-5': ['cloud'],
  'sde-8-3': ['dsa', 'sql', 'systemdesign'],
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
  'ds-3-1': ['fastapi', 'docker', 'cloud'],
  'aiml-0-0': ['python'],
  'aiml-0-1': ['python', 'numpy', 'tensors'],
  'aiml-0-2': ['pandas', 'sql'],
  'aiml-0-3': ['pandas'],
  'aiml-0-4': ['python'],
  'aiml-0-5': ['sql', 'git'],
  'aiml-1-0': ['numpy'],
  'aiml-1-1': ['numpy'],
  'aiml-1-2': ['statistics'],
  'aiml-1-3': ['statistics', 'numpy'],
  'aiml-2-0': ['sklearn'],
  'aiml-2-1': ['sklearn', 'pandas'],
  'aiml-2-2': ['sklearn'],
  'aiml-2-3': ['sklearn'],
  'aiml-2-4': ['sklearn'],
  'aiml-2-5': ['sklearn', 'statistics'],
  'aiml-2-6': ['sklearn', 'statistics'],
  'aiml-3-0': ['tensors', 'numpy'],
  'aiml-3-1': ['tensors'],
  'aiml-3-2': ['tensors'],
  'aiml-3-5': ['tensors'],
  'aiml-3-6': ['python'],
  'aiml-4-0': ['llm'],
  'aiml-4-1': ['llm'],
  'aiml-4-2': ['rag'],
  'aiml-4-4': ['llm'],
  'aiml-5-0': ['fastapi', 'docker', 'cloud'],
  'aiml-5-3': ['security'],
  'qa-0-3': ['git'],
  'qa-1-0': ['restapi'],
  'qa-1-1': ['sql'],
  'qa-1-3': ['security'],
  'qa-2-0': ['python', 'javascript'],
  'qa-2-1': ['playwright'],
  'qa-2-2': ['restapi', 'python'],
  'qa-2-3': ['docker', 'git'],
  'da-0-0': ['excel'],
  'da-0-1': ['sql'],
  'da-0-2': ['statistics'],
  'da-1-0': ['python', 'pandas'],
  'da-1-1': ['pandas'],
  'da-1-2': ['pandas', 'statistics'],
  'da-1-3': ['sql'],
  'da-3-3': ['sql'],
  'devops-0-0': ['linux'],
  'devops-0-2': ['git'],
  'devops-0-3': ['linux', 'python'],
  'devops-1-0': ['docker'],
  'devops-1-1': ['cicd', 'git'],
  'devops-1-2': ['cicd'],
  'devops-1-3': ['security'],
  'devops-2-0': ['cloud'],
  'devops-2-1': ['terraform'],
  'devops-2-2': ['kubernetes', 'docker'],
  'devops-2-3': ['kubernetes'],
  'devops-3-2': ['security', 'cicd'],
};

export const guidesFor = (trackId, phaseN, idx) =>
  (topicGuides[`${trackId}-${phaseN}-${idx}`] || []).map((id) => ({ id, ...guides[id] }));

// SDE track: naye deep guides ko related topics se jodo (existing guide buttons ke saath add hote hain)
const sdeExtra = {
  'sde-0-0': ['sdemap'], 'sde-0-1': ['career'], 'sde-0-2': ['career'], 'sde-0-3': ['career'], 'sde-0-4': ['career'],
  'sde-1-0': ['cs'], 'sde-1-1': ['algo'], 'sde-1-2': ['algo', 'cs'], 'sde-1-3': ['oscn'], 'sde-1-4': ['oscn'], 'sde-1-5': ['quality'],
  'sde-2-0': ['web'], 'sde-2-1': ['web'], 'sde-2-2': ['db'], 'sde-2-3': ['web'], 'sde-2-4': ['quality'], 'sde-2-5': ['ops'],
  'sde-3-0': ['arch', 'db'], 'sde-3-1': ['web'], 'sde-3-2': ['db', 'arch'], 'sde-3-3': ['arch'], 'sde-3-4': ['ops'], 'sde-3-5': ['arch'], 'sde-3-6': ['swe', 'arch'],
  'sde-4-0': ['career'], 'sde-5-0': ['swe', 'quality'], 'sde-5-1': ['ops'], 'sde-6-1': ['ops'], 'sde-6-4': ['ops'],
  'sde-7-1': ['swe'], 'sde-7-3': ['swe'], 'sde-7-4': ['career'],
  'sde-8-0': ['career'], 'sde-8-1': ['career'], 'sde-8-2': ['career'], 'sde-8-3': ['career'],
};
Object.entries(sdeExtra).forEach(([k, ids]) => { topicGuides[k] = [...new Set([...(topicGuides[k] || []), ...ids])]; });
