import { c, d, o } from './h.js';

export default {
  title: 'Software Engineering Practices (A to Z)',
  intro: 'Software engineering principles, SOLID, design patterns, low-level design (LLD), clean code, code review, SDLC, Agile/Scrum aur technical documentation, diagrams aur examples ke saath.',
  chapters: [
    { title: '1. Software Engineering Principles', def: 'Software engineering applies disciplined principles such as DRY, KISS, YAGNI, separation of concerns and high cohesion with low coupling to build maintainable software.',
      lines: [
        '## Core principles',
        '- **DRY** (Don\'t Repeat Yourself): ek logic ek jagah. **KISS:** simple rakho. **YAGNI:** jo abhi zaroori nahi wo mat banao. **Separation of concerns:** har hissa ek kaam. **High cohesion, low coupling:** module andar se juda, bahar se kam nirbhar.',
        '## Abstraction aur modularity',
        c(`
# Bura: UI, business rule aur DB sab ek function mein
def checkout(req):
    price = db.query("...") ; total = price * 1.18; print("Total", total)

# Accha: alag layers
def tax(price): return price * 1.18                  # pure business rule
def checkout(repo, view, item_id):
    view(tax(repo.price(item_id)))`),
        '## Technical debt',
        '- Jaldi ke chakkar mein shortcut = udhaar. Byaaj: dheema development, bugs. Plan karke chukao (refactor), debt list rakho.',
        '## Trade-offs',
        '- Speed vs quality, simple vs flexible, build vs buy, consistency vs availability. **Decision likho (ADR)** taaki baad mein kaaran pata ho.',
        '## Non-functional requirements',
        '- Performance, scalability, reliability, security, maintainability, observability, cost. Functional = "kya kare", NFR = "kitna accha kare".',
        '## Boy Scout rule aur "Make it work, right, fast"',
        '- Pehle chale, phir saaf, phir tez. Jis file ko chhuo use thoda saaf chhodo.',
        '> Interview: DRY vs KISS, coupling/cohesion ka example, technical debt kya hai.',
      ] },
    { title: '2. SOLID Principles', def: 'SOLID is five object-oriented design principles: Single responsibility, Open/closed, Liskov substitution, Interface segregation and Dependency inversion, which keep code flexible and testable.',
      lines: [
        '## S: Single Responsibility',
        '- Ek class ke badalne ki ek hi wajah ho.',
        c(`
class Report:                       # bura: data + format + email
    def build(self): ...
    def to_pdf(self): ...
    def send_email(self): ...
# accha: Report, PdfExporter, EmailSender alag classes`),
        '## O: Open/Closed',
        '- Extend karne ke liye khula, modify ke liye band: naya type aaye to purana code na badlo.',
        c(`
class Discount:
    def apply(self, p): raise NotImplementedError
class Festival(Discount):
    def apply(self, p): return p * 0.8
class Student(Discount):
    def apply(self, p): return p * 0.9
def final(p, d: Discount): return d.apply(p)       # naya discount = nayi class`),
        '## L: Liskov Substitution',
        '- Child ko parent ki jagah dalo to program sahi chale. Bura: `Square` ko `Rectangle` se inherit karke width/height ka rule tod dena; `Penguin.fly()` exception.',
        '## I: Interface Segregation',
        '- Bade interface ke bajay chhote. Class ko wo methods implement na karne padein jo use nahi karti (`Printer`, `Scanner` alag).',
        '## D: Dependency Inversion',
        '- High-level module low-level detail par nahi, **abstraction** par depend kare. Dependency bahar se inject karo.',
        d(`
 Bura :  OrderService --> MySqlRepo          (tight)
 Accha:  OrderService --> Repository(interface) <-- MySqlRepo / InMemoryRepo (test mein)`),
        c(`
class OrderService:
    def __init__(self, repo): self.repo = repo        # inject
    def place(self, o): self.repo.save(o)

class InMemoryRepo:
    def __init__(self): self.data = []
    def save(self, o): self.data.append(o)

svc = OrderService(InMemoryRepo()); svc.place("o1")   # test aasan`),
        '> Interview: har principle ka ek real example do; DIP vs DI vs IoC ka fark.',
      ] },
    { title: '3. Design Patterns', def: 'Design patterns are proven, reusable solutions to recurring software design problems, grouped into creational, structural and behavioural patterns.',
      lines: [
        '## 3 families',
        d(`
 Creational : object kaise banta hai   (Singleton, Factory, Builder)
 Structural : objects kaise jude       (Adapter, Decorator, Facade, Proxy)
 Behavioural: objects kaise baat karein (Observer, Strategy, Command, State)`),
        '## Singleton (ek hi instance)',
        c(`
class Config:
    _i = None
    def __new__(cls):
        if cls._i is None: cls._i = super().__new__(cls)
        return cls._i
print(Config() is Config())`),
        o('True'),
        '- Use: config, logger, connection pool. Dhyan: global state, testing mushkil, thread safety.',
        '## Factory',
        c(`
def notifier(kind):
    return {"email": EmailNotifier, "sms": SmsNotifier}[kind]()`),
        '## Builder',
        c(`
class Pizza:
    def __init__(s): s.parts = []
class PizzaBuilder:
    def __init__(s): s.p = Pizza()
    def cheese(s): s.p.parts.append("cheese"); return s
    def olives(s): s.p.parts.append("olives"); return s
    def build(s): return s.p
print(PizzaBuilder().cheese().olives().build().parts)`),
        o("['cheese', 'olives']"),
        '## Strategy',
        c(`
class Cart:
    def __init__(s, pay): s.pay = pay           # algorithm badal sakte hain
    def checkout(s, amt): return s.pay(amt)
print(Cart(lambda a: f"UPI {a}").checkout(100), Cart(lambda a: f"Card {a}").checkout(100))`),
        '## Observer (publish-subscribe)',
        c(`
class Subject:
    def __init__(s): s.subs = []
    def subscribe(s, f): s.subs.append(f)
    def emit(s, ev): [f(ev) for f in s.subs]
s = Subject(); s.subscribe(lambda e: print("email:", e)); s.subscribe(lambda e: print("log:", e))
s.emit("order placed")`),
        o('email: order placed'), o('log: order placed'),
        '## Decorator, Adapter, Facade',
        '- **Decorator:** object ko wrap karke behaviour jodo (logging, cache, auth). **Adapter:** incompatible interface ko match. **Facade:** complex subsystem ke upar simple interface.',
        '## Kab nahi',
        '- Pattern zabardasti mat lagao (over-engineering). Problem pehle, pattern baad mein.',
        '> Interview: Singleton thread-safe, Factory vs Abstract Factory, Strategy vs State, Observer ka real example.',
      ] },
    { title: '4. Low-Level Design (LLD)', def: 'Low-level design turns requirements into classes, interfaces, relationships and methods using OOP, SOLID and design patterns, usually shown with class diagrams.',
      lines: [
        '## Approach',
        '- 1) Requirements/use cases, 2) **Entities (nouns -> classes)**, 3) **Behaviour (verbs -> methods)**, 4) Relationships (has-a, is-a), 5) Patterns, 6) Edge cases, 7) Extensibility.',
        '## Example: Parking Lot',
        d(`
 +------------+ 1     N +-----------+ 1     N +-------------+
 | ParkingLot |---------|   Floor   |---------| ParkingSpot |
 +------------+         +-----------+         +------+------+
 | +park(v)   |                                | type | free |
 | +unpark(t) |                                +------+------+
 +-----+------+                                  ^         ^
       |                                    Compact       Large
       v
 +------------+      +---------+
 |   Ticket   |----->| Vehicle |<|-- Car, Bike, Truck
 +------------+      +---------+`),
        c(`
from enum import Enum
import time
class Size(Enum): SMALL = 1; LARGE = 2
class Spot:
    def __init__(s, id, size): s.id, s.size, s.vehicle = id, size, None
class ParkingLot:
    def __init__(s, spots): s.spots, s.tickets = spots, {}
    def park(s, plate, size):
        spot = next((x for x in s.spots if not x.vehicle and x.size.value >= size.value), None)
        if not spot: return None
        spot.vehicle = plate
        s.tickets[plate] = (spot, time.time()); return spot.id
    def unpark(s, plate):
        spot, t0 = s.tickets.pop(plate); spot.vehicle = None
        return round(max(1, (time.time() - t0) / 3600)) * 20       # Rs 20/hour

lot = ParkingLot([Spot(1, Size.SMALL), Spot(2, Size.LARGE)])
print(lot.park("DL1", Size.SMALL), lot.park("DL2", Size.LARGE), lot.park("DL3", Size.SMALL))`),
        o('1 2 None'),
        '## Sequence diagram (park)',
        d(`
 User      ParkingLot      Spot       Ticket
  |--park(v)-->|             |           |
  |            |--find free->|           |
  |            |<--spot------|           |
  |            |---------create--------->|
  |<---ticket--|                         |`),
        '## Common LLD questions',
        '- Parking lot, Library management, BookMyShow, Elevator, Vending machine, Splitwise, LRU cache, Tic-tac-toe, Chess, Rate limiter, Notification system, ATM.',
        '## Tips',
        '- Pehle scope poochho, classes/interfaces draw karo, SOLID aur patterns (Strategy for pricing, Observer for notifications, State for vending machine), concurrency aur extensibility discuss karo.',
        '> LLD = code level structure. System-level architecture ke liye "HLD" chapter dekho.',
      ] },
    { title: '5. Clean Code aur Refactoring', def: 'Clean code is code that is easy to read, understand and change: meaningful names, small focused functions, no duplication and clear structure. Refactoring improves this structure without changing behaviour.',
      lines: [
        '## Rules',
        '- **Naam meaningful** (`days_since_login`, `d` nahi). **Chhote functions** (ek kaam). **Kam arguments** (<=3). **Comments** "kyun" batayein, "kya" nahi. **Magic numbers** constants banao. **Early return**, deep nesting nahi.',
        c(`
# Bura
def p(l):
    r = []
    for i in l:
        if i % 2 == 0:
            if i > 10:
                r.append(i * 3.14)
    return r

# Accha
PI = 3.14
def circumference_factor(numbers):
    big_evens = (n for n in numbers if n % 2 == 0 and n > 10)
    return [n * PI for n in big_evens]`),
        '## Code smells',
        '- Long method, duplicate code, large class, long parameter list, feature envy, primitive obsession, dead code, deep nesting, magic numbers.',
        '## Refactoring moves',
        '- **Extract function**, rename, **replace conditional with polymorphism**, introduce parameter object, remove duplication, inline temp.',
        c(`
# Conditional -> polymorphism/dict
def area(shape, x):
    if shape == "sq": return x * x
    if shape == "ci": return 3.14 * x * x
# ->
AREA = {"sq": lambda x: x * x, "ci": lambda x: 3.14 * x * x}`),
        '## Safe refactoring',
        '- **Pehle tests**, chhote steps, har step ke baad tests chalao, behaviour mat badlo, alag commit. Linters/formatters (ruff, black, ESLint, Prettier) automate karo.',
        '## Error handling',
        '- Exceptions ko chhupao mat (`except: pass` nahi), meaningful messages, resources close karo.',
        '> Interview: ek bura code dikhakar refactor karwate hain. Naming, SRP aur duplication par bolo.',
      ] },
    { title: '6. Code Reviews', def: 'A code review is a peer check of a change before merge to catch bugs, improve design, share knowledge and keep standards consistent, done with clear, kind and specific feedback.',
      lines: [
        '## Kyun',
        '- Bugs jaldi pakde, knowledge sharing, consistent quality, bus factor kam. Review "code" ka hota hai, "insaan" ka nahi.',
        '## Author ke liye',
        '- **Chhota PR** (<400 lines), clear title/description (kya, kyun, kaise test kiya), screenshot/GIF UI ke liye, self-review pehle, tests, CI green.',
        '## Reviewer checklist',
        d(`
 [ ] Correctness: logic, edge cases, error handling
 [ ] Design: simple? SOLID? duplication?
 [ ] Tests: naye behaviour ke tests?
 [ ] Security: input validation, secrets, auth
 [ ] Performance: N+1, bade loops, memory
 [ ] Readability: naam, comments, formatting
 [ ] Compatibility: breaking change, migration`),
        '## Feedback kaise dein',
        '- Specific + kaaran + suggestion. Labels: `nit:` (chhota), `question:`, `blocking:`. Achhi cheez ki tareef bhi karo.',
        c(`
Bura : "ye galat hai"
Accha: "blocking: yahan user_id None ho to line 42 par crash hoga. Guard laga sakte ho? (e.g. if not user_id: return 400)"`),
        '## PR workflow',
        d(`
 branch -> commits -> push -> Pull Request -> CI + review -> changes -> approve -> squash merge`),
        '## Receiver ke liye',
        '- Defensive mat bano, sawal poochho, discuss karo, ya follow-up ticket. Review turnaround 24h ke andar.',
        '> Interview: "Aap review mein kya dekhte ho?", "Disagreement kaise handle karte ho?".',
      ] },
    { title: '7. SDLC: Software Development Life Cycle', def: 'The SDLC is the structured process for building software through requirements, design, implementation, testing, deployment and maintenance, implemented through models such as Waterfall, Agile and DevOps.',
      lines: [
        '## Phases',
        d(`
 1 Requirements -> 2 Design -> 3 Implementation -> 4 Testing -> 5 Deployment -> 6 Maintenance
        ^                                                                           |
        +---------------------------- feedback ------------------------------------+`),
        '- **Requirements:** BRD/SRS, user stories. **Design:** HLD/LLD, DB. **Implement:** code, review. **Test:** unit to UAT. **Deploy:** release. **Maintain:** bugs, updates.',
        '## Models',
        '- **Waterfall:** step by step, requirements fixed (government/hardware). **V-model:** har phase ka test. **Iterative/Spiral:** risk. **Agile:** chhote iterations, feedback. **DevOps:** dev+ops, CI/CD, continuous.',
        '## Waterfall vs Agile',
        '- Waterfall: plan upfront, change mehenga, ant mein delivery. Agile: har 1-4 hafte mein working software, change swagat.',
        '## Artefacts',
        '- SRS, user stories, wireframes, architecture doc, test plan, release notes, runbook.',
        '## Roles',
        '- Product owner, BA, developer, QA, DevOps, designer, scrum master, engineering manager.',
        '## Metrics',
        '- Lead time, deployment frequency, change failure rate, MTTR (**DORA metrics**).',
        '> Interview: SDLC ke phases, Waterfall vs Agile, kab kaunsa model.',
      ] },
    { title: '8. Agile aur Scrum', def: 'Agile is an iterative way of delivering software in small increments with frequent feedback. Scrum is a framework with sprints, roles (Product Owner, Scrum Master, Developers) and ceremonies.',
      lines: [
        '## Agile values',
        '- Individuals > process, working software > heavy docs, customer collaboration > contract, responding to change > following plan.',
        '## Scrum ka cycle',
        d(`
 Product Backlog -> Sprint Planning -> [ Sprint 1-4 weeks: Daily Standup ] -> Review + Retrospective
                         ^                                                          |
                         +----------------------- next sprint <--------------------+`),
        '## Roles',
        '- **Product Owner:** kya banana hai, backlog priority. **Scrum Master:** process, rukawat hatana. **Developers/Team:** banana aur estimate.',
        '## Ceremonies',
        '- **Sprint planning**, **Daily standup** (15 min: kal kya kiya, aaj kya, blockers), **Sprint review** (demo), **Retrospective** (kya accha, kya sudhare), backlog refinement.',
        '## User story aur acceptance criteria',
        c(`
As a  customer
I want to  reset my password by email
So that  I can log in if I forget it

Acceptance criteria (Given/When/Then):
  Given I am on the login page
  When I request a reset for a registered email
  Then I receive a link valid for 15 minutes`),
        '## Estimation',
        '- **Story points** (Fibonacci 1,2,3,5,8), planning poker; **velocity** = ek sprint mein points. **Definition of Done** (code, tests, review, deployed).',
        '## Kanban',
        '- Board: To Do -> In Progress -> Review -> Done, **WIP limit**, flow par focus. Scrum vs Kanban: sprints fixed vs continuous.',
        '## Tools',
        '- Jira, Trello, Linear, Azure Boards. Burndown chart, velocity chart.',
        '> Interview: Scrum roles, sprint ceremonies, story points, velocity, Scrum vs Kanban.',
      ] },
    { title: '9. Technical Documentation', def: 'Technical documentation explains how software works and how to use, run and contribute to it. Good docs are accurate, task-focused, written for a specific reader and kept in the repository.',
      lines: [
        '## Kaun si docs',
        '- **README** (kya, kaise chalayein), **API docs** (OpenAPI), **Architecture/Design doc**, **ADR** (decision record), **Runbook** (incident mein kya karein), **Onboarding guide**, **Changelog**, **Code comments/docstrings**.',
        '## README template',
        c(`
# Project Name
One-line description.

## Features
## Quick start
  git clone ... && cd ... && make setup && make run
## Configuration (env vars table)
## Architecture (diagram link)
## Testing:  make test
## Deployment
## Contributing / License`),
        '## Design doc structure',
        d(`
 1. Context / Problem        4. Detailed design (diagram, API, DB)
 2. Goals and Non-goals      5. Alternatives considered + trade-offs
 3. Proposed solution        6. Risks, rollout, monitoring, open questions`),
        '## ADR (Architecture Decision Record)',
        c(`
# ADR-007: Use PostgreSQL for orders
Status: Accepted (2026-03-02)
Context: need transactions + relational reports
Decision: PostgreSQL 16 on managed RDS
Consequences: strong consistency; horizontal scale needs sharding/replicas`),
        '## Writing tips',
        '- Reader ko pehchano, pehle "kyun" aur example, chhote paragraphs, headings, code samples chalne wale, diagrams (Mermaid/PlantUML draw.io), docs ko code ke saath version karo aur update karo.',
        c(`
\`\`\`mermaid
sequenceDiagram
  Client->>API: POST /orders
  API->>DB: insert
  API-->>Client: 201
\`\`\``),
        '## Docstring',
        c(`
def transfer(src, dst, amount):
    """Move money between accounts atomically.

    Raises InsufficientFunds if src balance < amount.
    """`),
        '> Interview/job: achhi documentation senior engineers ki pehchan hai. Docs-as-code, PR mein docs update.',
      ] },
  ],
};
