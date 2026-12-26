import { siDocker, siGit, siJavascript, siKubernetes, siLinux, siPostgresql, siPython, siReact } from 'simple-icons';

// Optional real photos: drop files in src/assets/photos (see README there). Missing = designed fallback.
const found = import.meta.glob('../../assets/photos/*.{webp,avif,jpg,jpeg,png}', { eager: true, query: '?url', import: 'default' });
export const photos = Object.fromEntries(
  Object.entries(found).map(([p, url]) => [p.split('/').pop().replace(/\.[^.]+$/, ''), url]),
);

export const TRACK_INFO = {
  fde: { name: 'Forward Deployed Engineer', desc: 'Learn to build, integrate and deploy real-world technology solutions for businesses.', tech: ['Python', 'SQL', 'APIs', 'Docker', 'LLMs'] },
  sde: { name: 'Software Development Engineer', desc: 'Master programming, DSA, system design and development skills for software engineering roles.', tech: ['DSA', 'System design', 'Databases', 'Testing', 'Cloud'] },
  ds: { name: 'Data Scientist', desc: 'Learn Python, statistics, machine learning and practical data science techniques.', tech: ['Python', 'pandas', 'Statistics', 'scikit-learn'] },
  aiml: { name: 'Artificial Intelligence & Machine Learning', desc: 'Build a strong foundation in machine learning, deep learning, LLMs and intelligent applications.', tech: ['PyTorch', 'Maths', 'Deep learning', 'LLMs', 'RAG'] },
  qa: { name: 'QA Tester', desc: 'Learn manual testing, automation, API testing and software quality assurance.', tech: ['Test design', 'Postman', 'Playwright', 'SQL'] },
  da: { name: 'Data Analyst', desc: 'Master Excel, SQL, Power BI and data visualisation to turn raw data into useful insights.', tech: ['Excel', 'SQL', 'Power BI', 'Statistics'] },
  aieng: { name: 'AI Engineer', desc: 'Build LLM apps: prompting, tool calling, RAG, evaluation, agents and deployment.', tech: ['Python', 'LLMs', 'RAG', 'Evals', 'FastAPI'] },
  devops: { name: 'DevOps Engineer', desc: 'Learn Linux, Git, Docker, Kubernetes, cloud computing and deployment automation.', tech: ['Linux', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD'] },
};

export const GUIDE_ICONS = [
  { id: 'python', name: 'Python', icon: siPython },
  { id: 'sql', name: 'SQL', icon: siPostgresql },
  { id: 'javascript', name: 'JavaScript', icon: siJavascript },
  { id: 'react', name: 'React', icon: siReact },
  { id: 'git', name: 'Git', icon: siGit },
  { id: 'docker', name: 'Docker', icon: siDocker },
  { id: 'kubernetes', name: 'Kubernetes', icon: siKubernetes },
  { id: 'linux', name: 'Linux', icon: siLinux },
];

export const FAQS = [
  ['What are the interview questions?', 'Open Interview from the header. Pick a field (FDE, SDE, Data Scientist, AI/ML, QA, Data Analyst, DevOps) or a language (Python, Java, JavaScript, C, C++, SQL, React, HTML, CSS). You get 50 questions from basic to advanced, with a Hinglish explanation and an English interview answer.'],
  ['Is there a separate DSA course?', 'Yes. The DSA page has 16 chapters that follow the full DSA roadmap, with code examples and practice problems. Open it from the announcement bar at the top.'],
  ['Is Roadmaps completely free?', 'Yes. Every roadmap, guide, flashcard and note is free to use. There is no payment and no paid tier.'],
  ['Do I need to create an account?', 'No. There is no login or sign-up. Open the site and start learning.'],
  ['Can beginners use these roadmaps?', 'Yes. Each roadmap starts from the basics and moves forward one phase and one topic at a time. Some roadmaps, such as AI/ML, take longer because they cover more ground.'],
  ['What is Hinglish learning?', 'Hinglish is Hindi written in English letters mixed with English technical terms, for example "list ek data structure hai". The notes explain ideas in this familiar style, while key definitions are also given in English so you can say them in interviews.'],
  ['Can I study using my mobile phone?', 'Yes. The site is designed mobile first, with large tap targets and a layout that fits small screens.'],
  ['How is my learning progress saved?', 'Your ticks, notes, streak and settings are stored locally in your own browser. They are not sent to any server, which also means they stay on that device and browser only.'],
  ['Can I learn without an internet connection?', 'After your first visit the site saves its files in your browser, so you can open it again with a weak or no connection. Load it once online first. Clearing browser data removes the saved copy.'],
  ['Can I follow multiple roadmaps?', 'Yes. Switch between roadmaps any time. Progress is saved separately for each one.'],
  ['How can I back up my progress?', 'Open a roadmap, choose More, then Backup to download a file. Use Restore to load it later or on another device. Back up before clearing browser data.'],
  ['Which roadmap should I start with?', 'Pick the job you want. If you are unsure, SDE 2027 or Data Analyst are good starting points for beginners. Learn Python, SQL and Git first, since most roadmaps use them.'],
];

// Card ke tech tag -> matching guide (jis tag ki guide nahi hai wo plain rehta hai)
export const TECH_GUIDE = {
  Python: 'python', SQL: 'sql', APIs: 'restapi', Docker: 'docker', LLMs: 'llm', DSA: 'dsa', 'System design': 'systemdesign',
  pandas: 'pandas', Statistics: 'statistics', 'scikit-learn': 'sklearn', PyTorch: 'tensors', Playwright: 'playwright',
  Excel: 'excel', Linux: 'linux', Kubernetes: 'kubernetes', Terraform: 'terraform', 'CI/CD': 'cicd', RAG: 'rag', Git: 'git',
  JavaScript: 'javascript', React: 'react', Cloud: 'cloud', Security: 'security', NumPy: 'numpy', Postman: 'restapi',
};
