import { localizeFull } from './en/localize.js';
import fdePhases from './fde.json';
import sdePhases from './sde.json';
import dsPhases from './ds.json';
import aimlPhases from './aiml.json';
import qaPhases from './qa.json';
import daPhases from './da.json';
import devopsPhases from './devops.json';
import aiengPhases from './aieng.json';
import fdeResearch from './research-fde.html?raw';
import sdeResearch from './research-sde.html?raw';

// Har track ki saari jankari yahin hai. Naya track jodna ho to yahan ek object badhao.
export const tracks = localizeFull([
  {
    id: 'fde',
    label: 'FDE',
    fullName: 'Forward Deployed Engineer',
    storageKey: 'fde-roadmap-v1',
    title: 'Forward Deployed Engineer Roadmap',
    subtitle:
      'Basics se pro tak, 6 mahine ka plan. Phase par click karke kholo, tasks tick karte jao, progress save hota rahega.',
    duration: '~28 weeks',
    levelsStrip: ['Beginner', 'Builder', 'AI Engineer', 'FDE Pro'],
    phases: fdePhases,
    research: fdeResearch,
    goalbox: {
      title: '🚀 Goal: Forward Deployed Engineer',
      text: 'Palantir, OpenAI, Anthropic, Databricks, Scale AI, Snowflake aur AI startups. Titles search karo: Forward Deployed Engineer, Solutions Engineer, Customer Engineer, Applied AI Engineer.',
    },
    footer: 'Projects > certificates. Communication utni hi zaroori hai jitni coding.',
  },
  {
    id: 'sde',
    label: 'SDE 2027',
    fullName: 'Software Engineer 2027 (AI era)',
    storageKey: 'sde2027-roadmap-v1',
    title: 'Software Engineer Roadmap 2027',
    subtitle:
      'Sirf language seekhne se kaam nahi chalega. AI ke saath kaam karna, uska code verify karna, aur system ko samajhna: yahi nayi skill set hai.',
    duration: '~12 months',
    phases: sdePhases,
    research: sdeResearch,
    impact: {
      title: 'AI ka impact: kya badal raha hai?',
      note: 'Ye mera andaza hai, current trends ke basis par. Exact future koi nahi jaanta, isliye adaptable raho.',
      columns: [
        {
          kind: 'down',
          title: '📉 Kam value hoti ja rahi hai',
          items: [
            'Syntax yaad rakhna',
            'Boilerplate aur CRUD code haath se likhna',
            'Seedhe tutorial copy karne wale projects',
            'Sirf "framework X aata hai" wali pehchaan',
          ],
        },
        {
          kind: 'up',
          title: '📈 Zyada value hoti ja rahi hai',
          items: [
            'Problem ko sahi tarah define karna',
            'System design aur tradeoffs',
            'AI ka code review aur verify karna',
            'Debugging, security, reliability',
            'Domain knowledge aur communication',
          ],
        },
        {
          kind: 'new',
          title: '✨ Naye skills',
          items: [
            'AI tools ke saath kaam karna (agents, IDE assistants)',
            'LLM apps banana: RAG, tools, evals',
            'Specs aur context clearly likhna',
            'AI output ki quality measure karna',
          ],
        },
      ],
      coreIdea:
        'AI code likh sakta hai, lekin galat code ki zimmedari tumhari hai. Tum wo engineer bano jo samajhta hai ki kya banana hai, kyun, aur ye sahi hai ya nahi.',
    },
    rules: [
      ['1. AI use karo, par samjho.', 'Jo code tum explain nahi kar sakte, use merge mat karo.'],
      ['2. Fundamentals pehle.', 'Basics kamzor hon to AI ki galtiyan pakad nahi paoge.'],
      ['3. Ship karo.', 'Deployed project, tutorial se zyada sikhata hai.'],
      ['4. T-shape banao.', 'Ek area mein gehra, baaki mein broad.'],
      ['5. Roz seekho.', 'Tools har 6 mahine mein badlenge, principles nahi.'],
    ],
    footer: 'Languages tool hain. Engineering soch hai.',
  },
  {
    id: 'ds',
    label: 'Data Scientist',
    fullName: 'Data Scientist',
    storageKey: 'ds-roadmap-v1',
    title: 'Data Scientist Roadmap',
    subtitle: 'Python, statistics, SQL aur ML se leke deployment aur storytelling tak. Tick karte jao, progress save hota hai.',
    duration: '~26 weeks',
    levelsStrip: ['Analyst', 'Modeler', 'Experimenter', 'Data Scientist'],
    phases: dsPhases,
    research: '',
    goalbox: { title: '🎯 Goal: Data Scientist', text: 'Titles: Data Scientist, Data Analyst, Product Analyst, Applied Scientist. SQL + stats + ML + communication, chaaron chahiye.' },
    footer: 'Insight jo decision badle, wahi asli data science hai.',
  },
  {
    id: 'aiml',
    label: 'AI/ML',
    fullName: 'AI / ML Engineer',
    storageKey: 'aiml-roadmap-v1',
    title: 'AI / ML Engineer Roadmap',
    subtitle: 'Math aur classic ML se deep learning, LLMs, RAG, agents aur MLOps tak. Tick karte jao, progress save hota hai.',
    duration: '~10 months (10-12 ghante/hafta)',
    levelsStrip: ['Python', 'Maths', 'Classic ML', 'Deep Learning', 'LLMs', 'Deploy'],
    rulesTitle: 'Resources aur weekly habits',
    rules: [
      ['📚 Rule: har phase mein ek main resource', 'Ek resource chuno aur use poora karo, phir hi doosra jodo.'],
      ['Phase 1 · Python aur tools', 'Kaggle Learn (Python, pandas, Data Viz, SQL).'],
      ['Phase 2 · Maths', '3Blue1Brown videos aur Khan Academy.'],
      ['Phase 3 · Classic ML', 'Andrew Ng ki Machine Learning Specialization.'],
      ['Phase 4 · Deep learning', 'fast.ai ya Andrej Karpathy ki Neural Networks: Zero to Hero.'],
      ['Phase 5 · LLMs', 'Hugging Face courses.'],
      ['Phase 6 · Deployment', 'Made With ML aur Full Stack Deep Learning.'],
      ['⏱ Weekly habit: 60% build, 40% study', 'Padhne se zyada banao. Hafte ke 10-12 ghante ka 6:4 ka hisaab.'],
      ['🔁 Har hafte GitHub push', 'Chhota hi sahi, par har hafte commit. Green squares tumhara proof hain.'],
      ['📝 Mahine ke end mein note', 'Chhota note: kya banaya aur kya samajh nahi aaya. Agle mahine ka plan wahin se.'],
    ],
    phases: aimlPhases,
    research: '',
    goalbox: { title: '🎯 Goal: AI / ML Engineer', text: 'Titles: ML Engineer, AI Engineer, Applied Scientist, LLM Engineer. Model banana + production mein chalana, dono.' },
    footer: 'Model ek hissa hai. Data, evals aur deployment baaki poora kaam.',
  },
  {
    id: 'qa',
    label: 'QA Tester',
    fullName: 'QA / Software Tester (SDET)',
    storageKey: 'qa-roadmap-v1',
    title: 'QA Tester Roadmap (Manual se SDET tak)',
    subtitle: 'Testing basics se API, SQL, automation aur AI-era QA tak. Entry level ke liye jo aaj market mein chahiye.',
    duration: '~26 weeks',
    levelsStrip: ['Manual', 'API + SQL', 'Automation', 'SDET'],
    phases: qaPhases,
    research: '',
    impact: {
      title: 'Aaj ka QA market: challenges',
      note: 'Ye mera andaza hai current trends par. Apne sheher aur companies ke postings khud check karo.',
      columns: [
        { kind: 'down', title: '📉 Kam value', items: ['Sirf manual click-testing', 'Bina reproduce steps ke bug reports', 'Sirf certificate, koi project nahi'] },
        { kind: 'up', title: '📈 Zyada value', items: ['API + SQL testing', 'Automation (Playwright/Selenium) + CI', 'Risk batana, test strategy', 'Bug ka root cause samajhna'] },
        { kind: 'new', title: '✨ Naye skills', items: ['AI se test ideas/data banana aur verify karna', 'LLM apps ke evals', 'Accessibility aur security basics'] },
      ],
      coreIdea: 'Entry level par bhi ek itni cheezein aani chahiye: testing basics, bug reports, API (Postman), SQL, ek automation tool, Git aur CI. Sirf manual par rukoge to competition mein peeche rahoge.',
    },
    footer: 'Bug dhundhna kaam ka aadha hissa hai. Aadha hissa risk ko clearly batana hai.',
  },
{
    id: 'da',
    label: 'Data Analyst',
    fullName: 'Data Analyst',
    storageKey: 'da-roadmap-v1',
    title: 'Data Analyst Roadmap',
    subtitle: 'Excel, SQL, Python, BI dashboards aur storytelling. Data se business ke sawaalon ke jawab dena.',
    duration: '~20 weeks',
    levelsStrip: ['Excel + SQL', 'Python', 'BI + Story', 'Job ready'],
    phases: daPhases,
    research: '',
    goalbox: { title: '🎯 Goal: Data Analyst', text: 'Titles: Data Analyst, Business Analyst, BI Analyst, Product Analyst. SQL + dashboard + insight batana: yehi core hai.' },
    footer: 'Tool nahi, sawaal aur insight tumhari value hai.',
  },
  {
    id: 'devops',
    label: 'DevOps',
    fullName: 'DevOps / Cloud Engineer',
    storageKey: 'devops-roadmap-v1',
    title: 'DevOps Roadmap',
    subtitle: 'Linux, Docker, CI/CD, Cloud, Terraform, Kubernetes aur monitoring tak. Code ko safely production tak pahunchana.',
    duration: '~26 weeks',
    levelsStrip: ['Basics', 'Containers + CI/CD', 'Cloud + K8s', 'SRE'],
    phases: devopsPhases,
    research: '',
    goalbox: { title: '🎯 Goal: DevOps / Cloud Engineer', text: 'Titles: DevOps Engineer, Cloud Engineer, SRE, Platform Engineer. Automation, reliability aur security teeno.' },
    footer: 'Sab kuch automate karo, sab kuch measure karo.',
  },
  {
    id: 'aieng',
    label: 'AI Engineer',
    fullName: 'AI / GenAI Engineer',
    storageKey: 'aieng-roadmap-v1',
    title: 'AI Engineer Roadmap',
    subtitle: 'Python aur API se shuru karke LLM, RAG, evals, agents aur deploy tak. Har phase ke baad ek project jo portfolio me jaaye.',
    duration: '~14 weeks',
    levelsStrip: ['Foundations', 'LLM + RAG', 'Evals + Agents', 'Ship + Hire'],
    phases: aiengPhases,
    research: '',
    goalbox: { title: '🎯 Goal: AI / GenAI Engineer', text: 'Titles: AI Engineer, GenAI Engineer, LLM Application Developer, Applied AI Engineer. Engineering base + RAG + evals + deploy.' },
    footer: 'Demo nahi, measured aur deployed system banao. Numbers dikhao.',
  },
]);

export const getTrack = (id) => tracks.find((t) => t.id === id) ?? tracks[0];
