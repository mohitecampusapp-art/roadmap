import { c, d, o } from './h.js';

export default {
  title: 'AI Tools, Projects and Career for SDE (A to Z)',
  intro: 'AI-assisted development, AI API integration, real-world projects, open source, portfolio, resume, technical interview prep aur soft skills.',
  chapters: [
    { title: '1. AI-Assisted Development', def: 'AI-assisted development uses tools such as code assistants and chat models to write, explain, test and review code faster, while the engineer remains responsible for verifying correctness, security and design.',
      lines: [
        '## Tools',
        '- **Editor assistants** (Copilot, Cursor), **chat** (Claude, ChatGPT), **agents** (Claude Code) jo files padhkar multi-step kaam karte hain.',
        '## Kahan madad karta hai',
        '- Boilerplate, tests likhna, regex/SQL, code samjhana, refactor, docs, bug ka kaaran, naye framework ka quick start.',
        '## Accha prompt',
        c(`
Context : FastAPI app, SQLAlchemy 2.0, Postgres
Task    : add POST /orders that creates an order with items in one transaction
Rules   : follow existing repository pattern in app/repos/, add pydantic schemas, return 201
Output  : diff only + 3 pytest cases (success, empty items, unknown product)`),
        '- Specific context, constraints, example, output format. Bade kaam ko chhote steps mein todo, har step verify.',
        '## Workflow',
        d(`
 Samjho problem -> AI se plan/options -> khud design chuno -> AI se code
        -> TESTS chalao -> khud review (security, edge cases) -> commit`),
        '## Khatre aur verification',
        '- **Hallucination** (jhoothi API/library), outdated code, **security bugs**, license issues, secrets prompt mein mat daalo, copy-paste bina samjhe nahi.',
        c(`
# AI ne likha tha: sahi lagta hai, par?
def get_user(uid): return db.execute(f"select * from users where id={uid}")   # SQL injection!`),
        '- Hamesha: code padho, chalao, tests likho/chalao, docs se confirm karo.',
        '## Skills jo ab zyada zaroori',
        '- Problem framing, code review, system design, debugging, testing, domain knowledge. AI ke saath bhi **fundamentals** (DSA, OS, DB) zaroori hain, warna galti pakad nahi paoge.',
        '> Interview: "Aap AI tools kaise use karte ho aur output kaise verify karte ho?" Honest, process wala jawab do.',
      ] },
    { title: '2. AI API Integration', def: 'Integrating an AI API means calling a hosted model from your application, sending prompts and receiving responses, while handling authentication, structured output, errors, latency, cost and safety.',
      lines: [
        '## Flow',
        d(`
 User -> Your backend -> (prompt build + guardrails) -> AI API -> response
                          ^ keys server par, never frontend ^
        -> validate/parse -> save/log -> user`),
        '## Basic call (Python)',
        c(`
import anthropic
client = anthropic.Anthropic()            # ANTHROPIC_API_KEY env var
msg = client.messages.create(
    model="claude-sonnet-5-5", max_tokens=300,
    system="You are a concise support assistant.",
    messages=[{"role": "user", "content": "Summarise: refund within 7 days, shipping extra."}],
)
print(msg.content[0].text)`),
        '## Structured output',
        c(`
prompt = 'Return ONLY JSON: {"sentiment": "pos|neg|neu", "topics": [str]} for: "Delivery late but support was great"'
import json
data = json.loads(client.messages.create(model="claude-haiku-5-5", max_tokens=200,
       messages=[{"role": "user", "content": prompt}]).content[0].text)`),
        '- Parse ko try/except mein rakho, schema validate (pydantic), retry on invalid JSON.',
        '## Production checklist',
        '- **Timeouts + retries (backoff)**, **rate limits (429)**, **streaming** (tez UX), **caching** same prompt, **cost control** (max_tokens, chhota model, token count), **logging** (PII hata ke), **fallback** jab API fail, **evals** (test set).',
        '## RAG aur tools',
        '- Apna data dene ke liye **RAG** (embeddings + vector search), actions ke liye **tool/function calling**. Detail: "RAG" aur "LLM" guides.',
        '## Security',
        '- API key frontend mein nahi, **prompt injection** (user text instructions badal de) -> input ko data maano, tool permissions kam, output validate, PII masking, per-user rate limit.',
        d(`
 Cost estimate:  requests/day x (input_tokens + output_tokens) x price
 100k req x 1k tokens = 100M tokens/day -> chhota model + cache + shorter prompts`),
        '> Interview: hallucination kaise ghatayen, prompt injection, latency/cost optimise, streaming.',
      ] },
    { title: '3. Real-World Projects', def: 'Real-world projects prove that you can build, ship and maintain software end to end. They should solve a real problem, use a realistic stack and show testing, deployment and documentation.',
      lines: [
        '## Kaisa project',
        '- Tutorial clone nahi; **asli problem**, auth + DB + API + UI, deployed link, tests, README. Chhota par complete > bada adhoora.',
        '## Project ideas (level wise)',
        '- **Beginner:** Todo + auth, URL shortener, Weather app (API), Expense tracker.',
        '- **Intermediate:** E-commerce (cart, orders, payments sandbox), Blog/CMS, Chat app (WebSocket), Job board, Kanban (Trello clone).',
        '- **Advanced:** Rate-limited API platform, Real-time collaboration, Video/file upload pipeline (queue + workers), Search engine, AI-powered RAG chatbot, Multi-tenant SaaS.',
        '## Architecture example: Chat app',
        d(`
 React client <--WebSocket--> Node/FastAPI gateway --> Redis pub/sub --> other gateways
                                    |
                                    +--> PostgreSQL (users, rooms, messages)
                                    +--> S3 (files)      +--> JWT auth
 Docker compose -> deploy on Render/Fly/AWS`),
        '## Project checklist',
        d(`
 [ ] Problem statement (README ke top par)     [ ] Auth + input validation
 [ ] Clean folder structure + git history      [ ] Tests (unit + 1-2 integration) + CI
 [ ] Docker + env config                       [ ] Live demo link + screenshots/GIF
 [ ] Architecture diagram + trade-offs         [ ] Logging, error handling, rate limit`),
        '## README mein kya',
        '- Kya hai, demo, tech stack, features, architecture diagram, local setup (3 commands), API docs, kya seekha, aage kya.',
        '## Interview mein project explain',
        '- Problem -> tumhara role -> design decisions (kyun PostgreSQL?) -> challenge + fix -> scale kaise karoge -> result (users, speed). STAR format.',
        '> 2-3 depth wale projects, 10 chhote nahi.',
      ] },
    { title: '4. Open-Source Contributions', def: 'Contributing to open source means improving public projects through issues, documentation and pull requests, which builds real collaboration experience and a visible track record.',
      lines: [
        '## Fayde',
        '- Real codebase padhna, code review milna, collaboration, public proof of work, networking, resume mein strong line.',
        '## Kaise shuru karein',
        '- 1) Aisa project chuno jo tum use karte ho. 2) **`good first issue`** / `help wanted` label dhundo (goodfirstissues.com, github.com/topics). 3) CONTRIBUTING.md aur Code of Conduct padho. 4) Issue par comment karo ki kaam karna chahte ho.',
        '## Fork -> PR workflow',
        d(`
 Original repo --fork--> tumhara fork --clone--> local
 local: branch -> code -> test -> commit -> push (fork)
 GitHub: Pull Request (fork branch -> original main)
 maintainer review -> changes -> merge`),
        c(`
git clone https://github.com/<you>/project.git && cd project
git remote add upstream https://github.com/<owner>/project.git
git checkout -b fix-typo-readme
# ... changes + tests ...
git commit -m "docs: fix typo in installation steps (#123)"
git push origin fix-typo-readme          # phir GitHub par PR kholo
git fetch upstream && git rebase upstream/main     # purana ho jaye to update`),
        '## Pehle chhote contributions',
        '- Docs/typo, naye tests, error messages, small bug fix, examples, translation. Phir features.',
        '## Achha PR',
        '- Ek PR = ek kaam, issue link, kya/kyun description, tests, style follow, CI green. Feedback par politely update.',
        '## Etiquette',
        '- Sabr rakho, maintainers volunteer hote hain; duplicate issue check, sawal poochne se pehle docs padho, credit do.',
        '## Programs',
        '- Hacktoberfest, GSoC (Google Summer of Code), Outreachy, MLH Fellowship.',
        '> Resume mein: "Merged PRs in X (link)" saaf dikhao.',
      ] },
    { title: '5. Portfolio Development', def: 'A developer portfolio is a personal website and GitHub presence that showcases your best projects, skills and contact details so recruiters can judge your work quickly.',
      lines: [
        '## Kya hona chahiye',
        d(`
 Hero: naam + ek line (kya karte ho) + CTA (Resume / Contact)
 Projects (3-5 best): screenshot/GIF, problem, stack, live + GitHub links, impact
 Skills (grouped)   About (chhota, human)   Experience/Education
 Contact: email, LinkedIn, GitHub   +  Resume PDF download`),
        '## Principles',
        '- **Quality > quantity**, fast load, mobile friendly, clean design (zyada fancy nahi), accessible, deployed (Vercel/Netlify/GitHub Pages), custom domain optional.',
        '## Project card ka format',
        c(`
Project: ShopSphere (E-commerce)
Problem : small sellers need simple online store
Solution: React + FastAPI + PostgreSQL, Stripe sandbox, Docker, CI
Impact  : 40 test users, p95 API < 180ms, 92% test coverage
Links   : Live demo | GitHub | Case study`),
        '## GitHub profile',
        '- Profile README (intro + pinned repos), saaf README har repo mein, regular commits, branches/PRs, kaam ki repos pin karo, kachra repos archive.',
        c(`
# <you>/<you> repo ka README.md
### Hi, I am Asha - Backend developer
- Building: order-service (FastAPI, Kafka)
- Learning: system design, Kubernetes
- Reach me: linkedin.com/in/...`),
        '## LinkedIn',
        '- Headline (role + skills), About, projects, certificates, recommendations, regular posts (kya seekha).',
        '## Simple portfolio code (starter)',
        c(`
<section id="projects">
  <h2>Projects</h2>
  <article class="card">
    <img src="shop.png" alt="ShopSphere dashboard" loading="lazy" />
    <h3>ShopSphere</h3><p>React, FastAPI, PostgreSQL</p>
    <a href="https://demo.example.com">Live</a> <a href="https://github.com/you/shop">Code</a>
  </article>
</section>`),
        '> Recruiter 30 second mein dekhta hai: top par best 2 projects aur clear links.',
      ] },
    { title: '6. Resume Building', def: 'A strong software engineering resume is a concise one-page document that highlights measurable impact, relevant skills and projects in a clean, ATS-friendly format tailored to the role.',
      lines: [
        '## Structure (1 page)',
        d(`
 Name | email | phone | LinkedIn | GitHub | portfolio
 Summary (1-2 line, optional)
 Skills (languages, frameworks, DB, tools, cloud)
 Experience / Internships (reverse chronological)
 Projects (2-3)   Education   Achievements/Open source`),
        '## Bullet formula: Action + Task + Result (numbers)',
        c(`
Weak : Worked on backend APIs
Strong: Built 12 REST endpoints in FastAPI + PostgreSQL, cutting average response time from 420ms to 160ms (-62%)

Weak : Responsible for testing
Strong: Wrote 140 pytest tests (88% coverage) and added GitHub Actions CI, reducing regression bugs by 40%`),
        '- Strong verbs: Built, Designed, Reduced, Optimised, Automated, Led, Shipped. Numbers: users, latency, cost, %.',
        '## Do aur Don\'t',
        '- Do: ATS-friendly simple format (single column, standard fonts, PDF), job description ke keywords, links working, consistent dates, 1 page (freshers).',
        '- Don\'t: photo, rating bars ("Python 80%"), objective paragraph, irrelevant jobs, typos, "responsible for", false claims (interview mein poochhenge).',
        '## Skills section',
        c(`
Languages : Python, Java, JavaScript, TypeScript, SQL
Backend   : FastAPI, Spring Boot, REST, GraphQL, Redis, Kafka
Data      : PostgreSQL, MongoDB
DevOps    : Docker, GitHub Actions, AWS (EC2, S3, RDS)
Core      : DSA, OOP, System Design, Testing (pytest, Jest)`),
        '## Project entry',
        c(`
ShopSphere | React, FastAPI, PostgreSQL, Docker | github.com/you/shop | live link
- Designed order workflow with transactional inventory checks; handled 200 concurrent users in load tests
- Added Redis caching (hit rate 85%) and CI pipeline with automated tests and Docker deploy`),
        '## Tailor karo',
        '- Har job ke liye top bullets aur keywords badlo. Cover letter/referral. Resume ko friend/senior se review.',
        '> ATS checker aur 2-3 reviewers; resume ka har bullet interview mein explain karne layak ho.',
      ] },
    { title: '7. Technical Interview Preparation', def: 'Technical interview preparation combines data structures and algorithms practice, system and low-level design, core CS subjects, projects and behavioural stories, rehearsed through mock interviews.',
      lines: [
        '## Rounds',
        d(`
 Resume screen -> Online assessment (DSA) -> Technical rounds (DSA / CS core / project)
     -> System design (LLD/HLD) -> Hiring manager / Behavioural -> Offer`),
        '## Prep plan (12 hafte)',
        '- **1-4:** DSA arrays/hashing/two pointers/stack/linked list/binary search. **5-8:** trees, heap, graphs, DP, recursion. **9-10:** OS, DBMS, networks, OOP, SQL. **11:** LLD/HLD. **12:** mock interviews + behavioural.',
        '## Coding round tips',
        '- Sawal dohrao, examples/edge cases, brute force bolo, optimise, **loud soch**, clean code, dry run, complexity.',
        c(`
Template while talking:
1. "Input X hai, output Y; kya negative/duplicates ho sakte hain?"
2. "Brute force: O(n^2). Behtar: hash map se O(n), O(n) space."
3. code -> "main ek example par chalata hun" -> edge cases
4. "Time O(n), space O(n)."`),
        '## CS fundamentals',
        '- OS (process/thread, deadlock), DBMS (ACID, normalization, indexes), Networks (TCP/HTTP), OOP + SOLID, SQL queries. Is app ke Interview section mein 50-50 questions hain.',
        '## Behavioural (STAR)',
        c(`
Situation : production mein payments fail ho rahe the
Task      : mujhe 2 ghante mein fix karna tha
Action    : logs se timeout dhundha, retry + circuit breaker, rollback plan
Result    : error rate 8% -> 0.2%, postmortem likha`),
        '- Taiyaar rakho: failure, conflict, leadership, deadline, kuch naya seekha, sabse accha project, "kyun hum aapko hire karein".',
        '## Mock interviews',
        '- Friends/Pramp/Interviewing.io, apni recording sunna, timer ke saath. Weak areas list.',
        '## Interview ke din',
        '- Sleep, resume ka har point, questions taiyaar (team, tech stack, growth), company research. Stuck ho to hint maango, panic nahi.',
        '> Offer negotiate karna seekho (range, total comp), respectful rehna.',
      ] },
    { title: '8. Communication aur Soft Skills', def: 'Soft skills such as clear communication, collaboration, ownership, time management and receiving feedback determine how effective an engineer is on a team, often more than raw coding speed.',
      lines: [
        '## Kyun zaroori',
        '- Code akele nahi, team mein likha jata hai. Senior hone ka matlab zyada communication aur influence.',
        '## Written communication',
        c(`
Bura PR/Slack message: "fixed stuff, pls check"
Accha: "Fix: login 500 when email has uppercase. Cause: case-sensitive lookup. Change: lowercase on write+read, migration backfills. Tested: 3 new tests. Risk: low. Review: auth/service.py"`),
        '- Pehle conclusion, phir detail. Chhote paragraphs, bullets, link/evidence.',
        '## Verbal',
        '- Technical baat non-technical ko simple analogies se. Active listening, sawal poochna, summary dohrana, "mujhe nahi pata, main dekhkar batata hun" bolna theek hai.',
        '## Collaboration',
        '- Standups mein kya kiya/karunga/blocker, help maangna (15-30 min try karke), help karna, credit dena, disagreements data se, "disagree and commit".',
        '## Feedback',
        '- Lena: sunna, sawal, defensive nahi, action. Dena: specific, behaviour par, kind, timely.',
        '## Ownership aur reliability',
        '- Commitment poori karo, deadline risk jaldi batao, mistakes own karo, follow-up, docs likho.',
        '## Time management',
        '- Prioritise (urgent/important), time-box, deep work blocks, estimates mein buffer, ek time par ek kaam, "no" kehna seekho.',
        '## Remote/async',
        '- Written updates, clear PR description, meeting notes, timezone respect, camera/availability.',
        '## Stakeholders',
        d(`
 Manager/PM:  kya, kyun, kab, risk (business language)
 Designer  :  trade-offs, feasibility
 QA        :  repro steps, release notes
 Customer  :  simple, empathy, timeline`),
        '> Interview: conflict, mistake, leadership, mentoring, prioritisation ke STAR stories taiyaar rakho.',
      ] },
  ],
};
