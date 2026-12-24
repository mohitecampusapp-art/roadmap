import { c, o, g } from './h.js';

// "Web (TypeScript, Backend, Auth, GraphQL, Kafka, API design)" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## TypeScript: types ka practical use',
      'TypeScript = JavaScript + static types. Compile time par galtiyan pakadta hai, runtime par sab JS hi hai (types hat jate hain). Isliye **external data (API/JSON) ko runtime par bhi validate karo** (Zod).',
      c(`type Role = "admin" | "user";                       // union / literal
interface User { id: number; name: string; role: Role; email?: string }   // ? optional

function greet(u: User): string { return "Hi " + u.name; }

// Generics: ek function, kai types
function first<T>(arr: T[]): T | undefined { return arr[0]; }
const n = first([1, 2, 3]);          // number | undefined

// Narrowing: type check ke baad compiler jaanta hai type
function len(x: string | string[]) {
  return typeof x === "string" ? x.length : x.length;
}

// Utility types
type Draft = Partial<User>;                 // sab optional
type Pub = Pick<User, "id" | "name">;       // kuch fields
type NoEmail = Omit<User, "email">;
type Dict = Record<string, number>;`),
      '- **interface vs type:** objects ke liye dono chalte hain (interface extend/merge hota hai); union/tuple/mapped ke liye `type`.',
      '- **unknown vs any:** `any` type checking band kar deta hai (bachao). `unknown` ko use karne se pehle check karna padta hai (safe).',
      '- **Discriminated union:** `type Res = { ok: true; data: User } | { ok: false; error: string }`; `if (r.ok)` karte hi compiler sahi branch ka type jaan leta hai.',
      '- `tsconfig`: `"strict": true` hamesha on. `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` aur strictness ke liye. `as` (type assertion) se bacho, ye compiler ko jhooth bolna hai.',
      c(`import { z } from "zod";
const UserSchema = z.object({ id: z.number(), name: z.string().min(1), email: z.string().email().optional() });
type User = z.infer<typeof UserSchema>;       // type schema se
const user = UserSchema.parse(await res.json());   // runtime validation, galat data par error`),
    ],
    '2.': [
      '## Backend ka architecture: layers aur request lifecycle',
      g({ title: 'Layered backend', n: [['r', 'Router|(HTTP)', 20, 80, 'client'], ['m', 'Middleware|auth, log, CORS', 170, 80, 'lb'], ['h', 'Controller|handler', 340, 80, 'svc'], ['s', 'Service|business logic', 500, 80, 'svc'], ['d', 'Repository|DB access', 660, 80, 'db']], e: [['r', 'm', '', {}], ['m', 'h', '', {}], ['h', 's', '', {}], ['s', 'd', '', {}]], note: 'Har layer ka ek kaam: controller me HTTP, service me rules, repository me SQL.' }),
      '- **Controller** request parse/validate karke service ko deta hai aur response banata hai. **Service** me business rules (transaction yahin). **Repository** me sirf DB queries. Isse testing aur badlaav aasaan.',
      '- **Middleware:** request/response ke beech common kaam (logging, auth, CORS, compression, rate limit, error handler).',
      c(`// Node + Express: structure
import express from "express";
const app = express();
app.use(express.json());
app.use((req, res, next) => { req.id = crypto.randomUUID(); next(); });   // middleware

app.get("/users/:id", async (req, res, next) => {
  try {
    const user = await userService.get(Number(req.params.id));
    if (!user) return res.status(404).json({ error: "not found" });
    res.json(user);
  } catch (e) { next(e); }            // error middleware tak
});

app.use((err, req, res, next) => {    // centralized error handler (4 args)
  console.error(req.id, err);
  res.status(500).json({ error: "internal", request_id: req.id });
});`),
      '- **Config (12-factor):** env vars se, stateless processes, logs stdout par, dev/prod same jaisa. **Graceful shutdown:** SIGTERM par naye connection lena band, chalte requests poore, phir DB pool close.',
      '- **Background jobs:** email, report, image resize queue me (BullMQ/Celery) taaki request fast rahe. **Connection pooling** DB ke liye zaroori.',
      '- Monolith se shuru karo (modular), microservices tab jab team/scale ki sachchi zaroorat ho.',
    ],
    '3.': [
      '## Auth system banane ke patterns (end to end)',
      c(`Register: email+password -> validate -> argon2 hash -> users table -> (email verify link)
Login:    email+password -> verify hash -> access token (15m) + refresh token (7d, httpOnly cookie)
Request:  Authorization: Bearer <access>  -> middleware verify -> req.user
Refresh:  refresh cookie -> naya access (+ refresh rotate, purana revoke)
Logout:   refresh token DB se delete + cookie clear
Reset:    random token -> hash karke store (30 min) -> email link -> naya password`),
      c(`// Express auth middleware
function auth(required = true) {
  return (req, res, next) => {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : null;
    if (!token) return required ? res.sendStatus(401) : next();
    try { req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] }); next(); }
    catch { res.sendStatus(401); }
  };
}
const can = role => (req, res, next) => req.user?.role === role ? next() : res.sendStatus(403);
app.delete("/users/:id", auth(), can("admin"), deleteUser);`),
      '- **OAuth/OIDC (Google login):** user ko provider par bhejo (`state` + PKCE), `code` wapas aaye, backend token exchange karke profile le, apna session/JWT banao. **Auth0/Clerk/Cognito/Supabase Auth** jaise managed services par vichar karo: auth khud banana risky hai.',
      '- **SSO/SAML** companies ke liye. **API keys** machine clients ke liye (hash karke store, prefix dikhao).',
      '- Checklist: HTTPS, rate limit login par, email verification, MFA option, account enumeration nahi, sessions list/revoke, audit log.',
    ],
    '4.': [
      '## GraphQL: schema, resolvers aur problems',
      c(`# Schema
type User { id: ID!  name: String!  posts(limit: Int = 10): [Post!]! }
type Post { id: ID!  title: String!  author: User! }
type Query { user(id: ID!): User  posts: [Post!]! }
type Mutation { createPost(title: String!): Post! }

# Client sirf jo chahiye wahi maangta hai
query { user(id: "7") { name posts(limit: 2) { title } } }`),
      '- **Fayde:** over-fetching/under-fetching nahi, ek endpoint, strongly typed schema, mobile ke liye achha. **Nuksan:** HTTP caching mushkil (sab POST /graphql), query complexity (attacker deep nested query bheje), file upload, N+1.',
      '- **N+1 problem:** 20 posts ke liye har post ka author alag query. Fix: **DataLoader** (ek tick ke requests ko batch karke `WHERE id IN (...)`).',
      c(`// Resolver + DataLoader (Node)
const userLoader = new DataLoader(async ids => {
  const rows = await db.users.findMany({ where: { id: { in: [...ids] } } });
  const byId = new Map(rows.map(u => [u.id, u]));
  return ids.map(id => byId.get(id));          // order wahi jo ids ka tha
});
const resolvers = { Post: { author: (post) => userLoader.load(post.authorId) } };`),
      '- **Security:** query depth/complexity limit, persisted queries, introspection prod me band (ya auth), field-level authorization resolver me, rate limit by cost.',
      '- REST vs GraphQL: public simple CRUD API ke liye REST kaafi; complex, nested data aur kai clients ke liye GraphQL. Subscriptions real-time ke liye.',
    ],
    '5.': [
      '## Kafka aur queues: kab, kaise, aur guarantees',
      g({ title: 'Kafka topic, partitions, consumer group', n: [['p', 'Producer', 20, 90, 'client'], ['t', 'Topic: orders|P0  P1  P2', 200, 90, 'queue', 160, 70], ['c1', 'Consumer 1|(group A)', 420, 30, 'svc'], ['c2', 'Consumer 2|(group A)', 420, 130, 'svc'], ['c3', 'Analytics|(group B)', 600, 90, 'svc']], e: [['p', 't', 'key se partition', {}], ['t', 'c1', 'P0, P1', {}], ['t', 'c2', 'P2', {}], ['t', 'c3', 'sab, alag offset', { d: 1 }]], note: 'Ek group me ek partition ek hi consumer padhta hai; alag group ko poora stream milta hai.' }),
      '- **Queue (SQS/RabbitMQ):** message ek consumer ko, process hone par delete. **Log (Kafka):** message disk par rehta hai (retention), kai groups apni-apni **offset** se padh sakte hain, replay possible.',
      '- **Partition:** parallelism ki unit. Same **key** (jaise `user_id`) hamesha same partition me jata hai, isliye us key ke events ka **order** bachta hai (partition ke andar hi order guarantee).',
      '- **Delivery guarantees:** at-most-once (message kho sakta hai), **at-least-once** (duplicate ho sakta hai, sabse common), exactly-once (Kafka transactions, mehnga). Isliye consumer ko **idempotent** banao (event id se dedupe).',
      '- **Offset commit:** process karne ke **baad** commit karo. Pehle commit kiya aur crash hua to message kho jayega.',
      c(`# Python consumer (kafka-python style)
for msg in consumer:                       # group_id="billing"
    event = json.loads(msg.value)
    if already_processed(event["id"]):     # idempotency
        continue
    handle(event)
    mark_processed(event["id"])
    consumer.commit()`),
      '- **Dead letter queue (DLQ):** baar-baar fail hone wale message ko alag topic me bhejo, taaki baaki ruk na jaye. **Retry** with backoff. **Consumer lag** (kitna peeche) monitor karo.',
      '- **Kab use karo:** async kaam (email), services ke beech events, analytics pipeline, spikes ko smooth (buffer). Har cheez ke liye nahi: simple request-response par queue complexity badhati hai.',
    ],
    '6.': [
      '## API design aur documentation: checklist',
      '- Resource-oriented URLs, sahi methods aur status codes, consistent errors, pagination, versioning (REST API guide me detail).',
      '- **Contract-first:** pehle OpenAPI likho, frontend/backend dono us par kaam karein, mock server se parallel development, generated types/SDK.',
      c(`# openapi se TypeScript types / client generate
npx openapi-typescript openapi.yaml -o src/api.d.ts`),
      '- **Backward compatibility rules:** naya optional field theek; field hatana/rename, type badalna, required banana = breaking. Breaking ho to naya version aur purane ko deprecate (Sunset header + changelog).',
      '- **Developer experience:** quickstart (5 min me pehli call), examples har endpoint par, error messages jo batayein kya karna hai, sandbox environment, idempotency aur rate-limit docs.',
      '- **Webhooks:** event payload version, HMAC signature, retries with backoff, delivery log aur manual replay.',
    ],
  },
  add: [
    {
      title: '7. Node/TypeScript backend: mini project ka blueprint',
      def: 'A maintainable TypeScript backend validates input at the edge with a schema library, keeps business rules in services, isolates database access in repositories, centralizes errors and config, and ships with tests and a container.',
      lines: [
        '## Stack',
        '- Node 20+, TypeScript (strict), Express/Fastify, Zod (validation), Prisma/Drizzle (DB), PostgreSQL, Vitest + Supertest (tests), Docker, GitHub Actions.',
        '## Folder structure',
        c(`src/
  index.ts            # server start, graceful shutdown
  app.ts              # express app (test me import hota hai)
  config.ts           # env parse (zod)
  modules/tasks/
    tasks.routes.ts
    tasks.service.ts
    tasks.repo.ts
    tasks.schema.ts
  middleware/ auth.ts error.ts validate.ts
tests/tasks.test.ts`),
        c(`// config.ts: env galat ho to app start hi na ho
import { z } from "zod";
export const env = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
}).parse(process.env);

// middleware/validate.ts
export const validate = (schema: z.ZodTypeAny) => (req, res, next) => {
  const r = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!r.success) return res.status(422).json({ errors: r.error.flatten() });
  Object.assign(req, r.data);
  next();
};

// tasks.schema.ts
export const createTask = z.object({ body: z.object({ title: z.string().min(1).max(120), due: z.coerce.date().optional() }) });

// tasks.routes.ts
router.post("/", auth(), validate(createTask), async (req, res) => {
  const task = await taskService.create(req.user.sub, req.body);
  res.status(201).location("/tasks/" + task.id).json(task);
});`),
        c(`// tests/tasks.test.ts
import request from "supertest";
import { app } from "../src/app";
test("title ke bina 422", async () => {
  const r = await request(app).post("/tasks").set("Authorization", "Bearer " + token).send({});
  expect(r.status).toBe(422);
});
test("bina token 401", async () => {
  expect((await request(app).get("/tasks")).status).toBe(401);
});`),
        '## Production checklist',
        '- Health + readiness endpoints, structured logs (pino) with request id, rate limit, helmet (security headers), CORS allow-list, DB migrations, graceful shutdown, Dockerfile (multi-stage, non-root), CI: lint + typecheck + test + build.',
        '- Monitoring: error tracking (Sentry), metrics (latency p95, error rate), alerts. Secrets env me, kabhi code me nahi.',
        '> Is blueprint ko apne idea (notes/tasks/expense tracker) par implement karo, README me architecture diagram aur curl examples likho.',
      ],
    },
  ],
};
