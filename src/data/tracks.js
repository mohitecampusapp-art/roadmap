import fdePhases from './fde.json';
import sdePhases from './sde.json';
import dsPhases from './ds.json';
import aimlPhases from './aiml.json';
import qaPhases from './qa.json';
import fdeResearch from './research-fde.html?raw';
import sdeResearch from './research-sde.html?raw';

// Har track ki saari jankari yahin hai. Naya track jodna ho to yahan ek object badhao.
export const tracks = [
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
    duration: '~32 weeks',
    levelsStrip: ['Foundations', 'Deep Learning', 'GenAI', 'ML Engineer'],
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
];

export const getTrack = (id) => tracks.find((t) => t.id === id) ?? tracks[0];
