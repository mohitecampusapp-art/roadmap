import { d } from './h.js';

// 70 SDE topics -> [no, topic, [[guideId, chapterIndex], ...]]. Rows clickable hain: guide us chapter par khulta hai.
const L = {"cs":"CS Core for SDE","algo":"Algorithms Deep Dive","oscn":"OS, Networks and Concurrency","db":"Databases for SDE","web":"Web, Backend and APIs","swe":"Software Engineering Practices","arch":"Architecture and Scalability","quality":"Testing, Debugging and Quality","ops":"Production","career":"AI Tools, Projects and Career","git":"Git & GitHub","linux":"Linux & Shell","htmlcss":"HTML + CSS","javascript":"JavaScript","react":"React","restapi":"REST API & HTTP","systemdesign":"System Design","security":"Security Basics","cloud":"Cloud Computing","cicd":"CI/CD","docker":"Docker","kubernetes":"Kubernetes","python":"Python","dsa":"DSA","sql":"SQL"};
const M = [
  [1, "Computer Fundamentals", [["cs",0]]],
  [2, "Programming Fundamentals", [["cs",1]]],
  [3, "Java or Python", [["cs",2],["python",0]]],
  [4, "Object-Oriented Programming (OOP)", [["cs",3]]],
  [5, "Data Structures and Algorithms (DSA)", [["algo",0],["dsa",0]]],
  [6, "Time and Space Complexity", [["cs",4]]],
  [7, "Problem Solving", [["cs",5]]],
  [8, "Git and GitHub", [["git",0]]],
  [9, "Operating Systems", [["oscn",0]]],
  [10, "Computer Networks", [["oscn",1]]],
  [11, "Database Management Systems (DBMS)", [["db",0]]],
  [12, "SQL and NoSQL", [["db",1],["sql",0]]],
  [13, "Linux and Command Line", [["linux",0]]],
  [14, "HTML and CSS", [["htmlcss",0]]],
  [15, "JavaScript", [["javascript",0]]],
  [16, "TypeScript", [["web",0]]],
  [17, "React.js", [["react",0]]],
  [18, "Backend Development", [["web",1]]],
  [19, "REST APIs", [["restapi",0]]],
  [20, "Authentication and Authorization", [["web",2]]],
  [21, "Software Engineering Principles", [["swe",0]]],
  [22, "SOLID Principles", [["swe",1]]],
  [23, "Design Patterns", [["swe",2]]],
  [24, "Low-Level Design (LLD)", [["swe",3]]],
  [25, "High-Level Design (HLD)", [["arch",0]]],
  [26, "System Design", [["systemdesign",0]]],
  [27, "Software Testing", [["quality",0]]],
  [28, "Debugging and Error Handling", [["quality",3]]],
  [29, "Cybersecurity Fundamentals", [["security",0]]],
  [30, "Cloud Computing", [["cloud",0]]],
  [31, "Docker and Kubernetes", [["docker",0],["kubernetes",0]]],
  [32, "CI/CD", [["cicd",0]]],
  [33, "Agile and Scrum", [["swe",7]]],
  [34, "AI-Assisted Development", [["career",0]]],
  [35, "Real-World Projects", [["career",2]]],
  [36, "Open-Source Contributions", [["career",3]]],
  [37, "Portfolio Development", [["career",4]]],
  [38, "Resume Building", [["career",5]]],
  [39, "Technical Interview Preparation", [["career",6]]],
  [40, "Communication and Soft Skills", [["career",7]]],
  [41, "Discrete Mathematics", [["cs",6]]],
  [42, "Memory Management", [["cs",7]]],
  [43, "Recursion and Backtracking", [["algo",1]]],
  [44, "Dynamic Programming", [["algo",2]]],
  [45, "Graph Algorithms", [["algo",3]]],
  [46, "Multithreading and Concurrency", [["oscn",3]]],
  [47, "Asynchronous Programming", [["oscn",4]]],
  [48, "Functional Programming", [["cs",8]]],
  [49, "Data Modelling (ER diagrams)", [["db",2]]],
  [50, "Database Indexing and Optimisation", [["db",3]]],
  [51, "HTTP, HTTPS and DNS", [["oscn",2]]],
  [52, "WebSockets", [["oscn",5]]],
  [53, "GraphQL", [["web",3]]],
  [54, "Caching and Redis", [["db",4]]],
  [55, "Message Queues and Kafka", [["web",4]]],
  [56, "Microservices Architecture", [["arch",1]]],
  [57, "Distributed Systems", [["arch",2]]],
  [58, "Load Balancing", [["arch",3]]],
  [59, "Scalability and Performance Optimisation", [["arch",4]]],
  [60, "API Design and Documentation", [["web",5]]],
  [61, "Unit and Integration Testing", [["quality",1]]],
  [62, "Test-Driven Development (TDD)", [["quality",2]]],
  [63, "Clean Code and Refactoring", [["swe",4]]],
  [64, "Code Reviews", [["swe",5]]],
  [65, "Software Development Life Cycle (SDLC)", [["swe",6]]],
  [66, "Logging and Monitoring", [["ops",0]]],
  [67, "Deployment and Production Management", [["ops",1]]],
  [68, "Secure Coding Practices", [["ops",2]]],
  [69, "AI API Integration", [["career",1]]],
  [70, "Technical Documentation", [["swe",8]]],
];
const row = ([n, t, tg]) => `@ ${n}. ${t}|${tg.map(([id, i]) => `${id}:${i}:${L[id]}, ch ${i + 1}`).join('|')}`;
const slice = (a, b) => M.slice(a, b).map(row);

export default {
  title: 'SDE Topics Map: 70 topics',
  intro: 'SDE ke 70 zaroori topics ek jagah. Har topic ke saamne likha hai ki wo kis guide aur chapter mein hai. Yahan se seedha jao aur padho.',
  chapters: [
    { title: '1. Learning path (kya kab padhein)', def: 'The SDE learning path moves from computer and programming fundamentals through data structures, systems, web and backend, design, quality and production, and finally projects and interview preparation.',
      lines: [
        '## Poora raasta',
        d(`
 Foundations (1-8, 41-42, 48)  ->  CS core: OS, Networks, DBMS (9-13)
        |
        v
 Web + Backend (14-20, 51-53, 60)  ->  Design (21-26, 49-50, 54-59)
        |
        v
 Quality (27-28, 61-64)  ->  Security + Cloud + DevOps (29-32, 66-68)
        |
        v
 Process + AI (33, 34, 65, 69, 70)  ->  Career (35-40)`),
        '## Suggested order (sankshep)',
        '- **Hafte 1-6:** 1-8 (fundamentals, Python/Java, OOP, DSA basics, Git). **7-12:** 9-13 + 41-47 (OS, networks, DBMS, SQL, Linux, algorithms, concurrency).',
        '- **13-20:** 14-20 + 51-53 (frontend + backend + API + auth). **21-28:** 21-26 + 49-50, 54-60 (design, system design, scale).',
        '- **29-36:** 27-33 + 61-68 (testing, security, cloud, CI/CD, production). **37-52:** 34-40 + 69-70 (AI, projects, portfolio, interviews, soft skills).',
        '> Har topic ke saamne aage ke chapters mein guide aur chapter number diya hai. Interview section mein Q&A practice, DSA page mein 16 detailed DSA chapters.',
      ] },
    { title: '2. Foundations (topics 1-13)', def: 'Foundations cover computer fundamentals, programming, OOP, DSA, Git, operating systems, networks, databases and Linux.',
      lines: ['## Topics 1 se 13', ...slice(0, 13)] },
    { title: '3. Web, Backend aur APIs (topics 14-20)', def: 'Web and backend topics cover HTML, CSS, JavaScript, TypeScript, React, backend development, REST APIs and authentication.',
      lines: ['## Topics 14 se 20', ...slice(13, 20)] },
    { title: '4. Engineering aur Design (topics 21-28)', def: 'Engineering and design topics cover principles, SOLID, patterns, LLD, HLD, system design, testing and debugging.',
      lines: ['## Topics 21 se 28', ...slice(20, 28)] },
    { title: '5. Security, Cloud, DevOps, Process, AI, Career (topics 29-40)', def: 'These topics cover security, cloud, containers, CI/CD, Agile, AI-assisted development, projects, open source, portfolio, resume, interviews and soft skills.',
      lines: ['## Topics 29 se 40', ...slice(28, 40)] },
    { title: '6. Advanced CS aur Algorithms (topics 41-48)', def: 'Advanced computer science topics cover discrete maths, memory management, recursion, dynamic programming, graph algorithms, concurrency, async and functional programming.',
      lines: ['## Topics 41 se 48', ...slice(40, 48)] },
    { title: '7. Data, Networking aur Distributed (topics 49-59)', def: 'These topics cover data modelling, indexing, HTTP and DNS, WebSockets, GraphQL, caching, message queues, microservices, distributed systems, load balancing and scalability.',
      lines: ['## Topics 49 se 59', ...slice(48, 59)] },
    { title: '8. Quality, Production aur Docs (topics 60-70)', def: 'These topics cover API design, testing, TDD, clean code, code reviews, SDLC, logging, deployment, secure coding, AI API integration and technical documentation.',
      lines: ['## Topics 60 se 70', ...slice(59, 70)] },
  ],
};
