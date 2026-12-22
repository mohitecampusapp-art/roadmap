import { c, d, o } from './h.js';

export default {
  title: 'Web, Backend and APIs for SDE (A to Z)',
  intro: 'TypeScript, backend development, authentication/authorization, GraphQL, message queues/Kafka aur API design/documentation. REST ke liye alag "REST API" guide hai.',
  chapters: [
    { title: '1. TypeScript', def: 'TypeScript is JavaScript with static types. It catches type errors at compile time, improves editor tooling and compiles down to plain JavaScript.',
      lines: [
        '## Kyun TypeScript',
        '- JS ke upar **types**: galtiyan chalne se pehle pakdi jati hain, autocomplete behtar, bade projects mein refactor safe. Browser/Node `.js` chalate hain, isliye `tsc` compile karta hai.',
        c(`
let n: number = 5
let name: string = "Asha"
let tags: string[] = ["a", "b"]
let pair: [string, number] = ["age", 25]       // tuple
function add(a: number, b: number): number { return a + b }
add(1, "2")        // ERROR: string number nahi hai`),
        '## interface vs type',
        c(`
interface User { id: number; name: string; email?: string }   // ? = optional
type Status = "active" | "blocked"                             // union
type Admin = User & { role: "admin" }                          // intersection
const u: User = { id: 1, name: "Asha" }`),
        '## Generics',
        c(`
function first<T>(arr: T[]): T | undefined { return arr[0] }
const x = first([1, 2, 3])        // number | undefined
interface ApiResponse<T> { data: T; error?: string }`),
        '## Narrowing aur unknown',
        c(`
function show(v: string | number) {
  if (typeof v === "string") return v.toUpperCase()   // yahan v string hai
  return v.toFixed(2)
}
function safe(x: unknown) { if (typeof x === "string") console.log(x) }   // any se behtar`),
        '## Utility types',
        c(`
type U = { id: number; name: string; age: number }
type Preview = Pick<U, "id" | "name">
type Edit = Partial<U>              // sab optional
type Ro = Readonly<U>
type Dict = Record<string, number>`),
        '## Setup',
        c(`
npm i -D typescript
npx tsc --init          # tsconfig.json ("strict": true rakho)
npx tsc                 # compile`),
        '> React ke saath: props ke types, `useState<User | null>(null)`. Interview: any vs unknown, interface vs type, generics, enums.',
      ] },
    { title: '2. Backend Development', def: 'Backend development builds the server side of an application: it receives requests, applies business logic, talks to databases and other services, and returns responses, while handling security, errors and scale.',
      lines: [
        '## Layers',
        d(`
 Client -> [ Routes/Controllers ] -> [ Services (business logic) ] -> [ Repositories/DAO ] -> DB
              validate input           rules, transactions              queries
              auth middleware          calls other services
              <-- response (JSON) <-----------------------------------------`),
        '## Ek chhota API (FastAPI)',
        c(`
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
app = FastAPI()
db = {}
class Item(BaseModel):
    name: str
    price: float
@app.post("/items/{item_id}", status_code=201)
def create(item_id: int, item: Item):
    if item_id in db: raise HTTPException(409, "exists")
    db[item_id] = item; return item
@app.get("/items/{item_id}")
def read(item_id: int):
    if item_id not in db: raise HTTPException(404, "not found")
    return db[item_id]`),
        '## Node/Express me same',
        c(`
const express = require("express");
const app = express(); app.use(express.json());
const db = new Map();
app.post("/items/:id", (req, res) => { db.set(req.params.id, req.body); res.status(201).json(req.body); });
app.get("/items/:id", (req, res) => db.has(req.params.id) ? res.json(db.get(req.params.id)) : res.sendStatus(404));
app.listen(3000);`),
        '## Zaroori concepts',
        '- **Routing, middleware** (logging, auth, CORS), **validation**, **error handling** (consistent error JSON), **config** (env vars, 12-factor), **ORM** (SQLAlchemy/Prisma/Hibernate), **migrations**, **background jobs** (Celery/queues), **file upload**, **pagination**.',
        '## Frameworks',
        '- Python: FastAPI, Django, Flask. JS: Express, NestJS. Java: Spring Boot. Go: Gin. .NET: ASP.NET Core.',
        '## Production checklist',
        '- Input validation, auth, rate limit, logging, health endpoint (`/health`), graceful shutdown, DB connection pool, timeouts, tests, Docker.',
        '> Interview: request lifecycle, middleware kya hai, ORM ke fayde/nuksan, stateless server kyun.',
      ] },
    { title: '3. Authentication aur Authorization', def: 'Authentication proves who a user is; authorization decides what that user is allowed to do. Common mechanisms are sessions, JWTs, OAuth 2.0 and role- or permission-based access control.',
      lines: [
        '## Fark',
        '- **AuthN:** "tum kaun ho?" (login). **AuthZ:** "tum kya kar sakte ho?" (permission). Pehle 401 (login nahi), phir 403 (permission nahi).',
        '## Password kaise store karein',
        c(`
import bcrypt
hashed = bcrypt.hashpw(b"secret123", bcrypt.gensalt())     # salt + slow hash
print(bcrypt.checkpw(b"secret123", hashed))`),
        o('True'),
        '- Kabhi plain text ya MD5/SHA1 nahi. bcrypt/argon2 use karo (slow + salt).',
        '## Session vs JWT',
        d(`
 Session:  login -> server session store (id) -> cookie(sessionid) -> har request par server lookup
 JWT:      login -> signed token (header.payload.signature) -> client bhejta (Authorization: Bearer)
                    server sirf signature verify karta hai (stateless)`),
        c(`
import jwt, time
token = jwt.encode({"sub": "42", "role": "admin", "exp": time.time() + 900}, "SECRET", algorithm="HS256")
data = jwt.decode(token, "SECRET", algorithms=["HS256"])
print(data["sub"], data["role"])`),
        o('42 admin'),
        '- JWT ke dhyan: chhota expiry (15 min) + **refresh token**, secret safe, token localStorage mein XSS risk -> httpOnly cookie behtar, revoke mushkil.',
        '## OAuth 2.0 / OpenID Connect ("Login with Google")',
        d(`
 User -> App -> redirect -> Google login + consent
 Google -> redirect back with  code
 App --code--> Google token endpoint --> access_token (+ id_token)
 App uses access_token to call APIs`),
        '## Authorization models',
        '- **RBAC** (roles: admin/editor/viewer), **ABAC** (attributes/policies), **ACL**. Least privilege.',
        c(`
def require(role):
    def deco(fn):
        def wrap(user, *a, **k):
            if role not in user["roles"]: raise PermissionError("403")
            return fn(user, *a, **k)
        return wrap
    return deco

@require("admin")
def delete_user(user, uid): return f"deleted {uid}"`),
        '## Aur',
        '- MFA/2FA, rate limit login (brute force), account lockout, CSRF (cookie auth), SSO, API keys, password reset flow (single-use expiring token).',
        '> Interview: session vs JWT, 401 vs 403, password hashing, OAuth flow, refresh tokens.',
      ] },
    { title: '4. GraphQL', def: 'GraphQL is a query language and runtime for APIs where the client asks for exactly the fields it needs from a single endpoint, backed by a typed schema.',
      lines: [
        '## REST vs GraphQL',
        d(`
 REST:    GET /users/1         (sab fields)      GET /users/1/posts    (alag call)
 GraphQL: POST /graphql  { user(id:1){ name posts{ title } } }   (ek call, sirf jo chahiye)`),
        '- Fayde: **over-fetching/under-fetching nahi**, ek endpoint, strongly typed schema, mobile ke liye accha. Nuksan: caching mushkil, query complexity/N+1, learning curve.',
        '## Schema',
        c(`
type User { id: ID!  name: String!  posts: [Post!]! }
type Post { id: ID!  title: String!  author: User! }
type Query    { user(id: ID!): User   posts(limit: Int): [Post!]! }
type Mutation { addPost(title: String!, authorId: ID!): Post! }`),
        '## Query aur mutation',
        c(`
query {
  user(id: 1) { name posts { title } }
}
mutation {
  addPost(title: "Hello", authorId: 1) { id title }
}`),
        '## Resolver (server)',
        c(`
const resolvers = {
  Query: { user: (_, { id }, ctx) => ctx.db.users.find(id) },
  User:  { posts: (user, _, ctx) => ctx.db.posts.byAuthor(user.id) },
  Mutation: { addPost: (_, args, ctx) => ctx.db.posts.create(args) },
};`),
        '## N+1 problem aur DataLoader',
        '- 100 users ke posts ke liye 100 queries? **DataLoader** batching: ek query `WHERE author_id IN (...)`.',
        '## Aur',
        '- **Subscriptions** (real-time, WebSocket), **fragments**, **variables**, pagination (cursor/Relay), **depth/complexity limits** (security), persisted queries, Apollo/Relay clients.',
        '> Interview: GraphQL vs REST, N+1, schema first, caching ke challenges.',
      ] },
    { title: '5. Message Queues aur Kafka', def: 'A message queue lets services communicate asynchronously by putting messages in a broker; consumers process them later. Kafka is a distributed, durable log for high-throughput event streaming.',
      lines: [
        '## Kyun queue',
        d(`
 Sync:  Order API --> Email --> Inventory --> Payment   (ek fail = sab fail, dheema)
 Async: Order API --> [ Queue ] --> Email worker
                              \\--> Inventory worker      (decoupled, retry, spike absorb)`),
        '- Fayde: **decoupling, load smoothing, retry, scalability**. Kaam: email, image processing, notifications, order pipeline.',
        '## Queue vs Pub/Sub',
        '- **Queue:** ek message ek consumer ko (work distribution): RabbitMQ, SQS. **Pub/Sub:** ek message kai subscribers ko: Kafka topics, SNS, Redis pub/sub.',
        '## Delivery guarantees',
        '- **At-most-once** (kho sakta), **at-least-once** (duplicate ho sakta, sabse common -> consumer **idempotent** banao), **exactly-once** (mushkil, Kafka transactions).',
        '## RabbitMQ chhota example',
        c(`
import pika
conn = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
ch = conn.channel(); ch.queue_declare("emails", durable=True)
ch.basic_publish("", "emails", b"send welcome to asha", pika.BasicProperties(delivery_mode=2))`),
        '## Kafka concepts',
        d(`
 Topic "orders" (3 partitions)
 P0: [m0][m1][m4]...     <- ordered log, offset se padhte hain
 P1: [m2][m5]...
 P2: [m3][m6]...
 Consumer group A (3 consumers): har partition ek consumer ko
 Consumer group B alag copy padhta hai`),
        c(`
from kafka import KafkaProducer, KafkaConsumer
p = KafkaProducer(bootstrap_servers="localhost:9092")
p.send("orders", key=b"user42", value=b'{"order":1}')      # same key -> same partition (order)
c = KafkaConsumer("orders", group_id="billing", bootstrap_servers="localhost:9092")
for msg in c: print(msg.partition, msg.offset, msg.value)`),
        '- Kafka mein messages **delete nahi hote** (retention tak), consumers apna **offset** track karte hain, replay kar sakte ho. Throughput bahut zyada.',
        '## Patterns',
        '- **Dead letter queue** (baar baar fail hone wale), **retry with backoff**, **outbox pattern** (DB aur message ek saath consistent), **event sourcing**, **CQRS**.',
        '> Interview: queue kyun, at-least-once aur idempotency, Kafka partition/offset/consumer group, ordering guarantee.',
      ] },
    { title: '6. API Design aur Documentation', def: 'Good API design makes an API predictable, consistent, secure and easy to evolve; documentation such as OpenAPI lets others discover and use it without reading the code.',
      lines: [
        '## Design principles',
        '- **Resources = nouns**: `/users`, `/users/42/orders`. HTTP verbs = actions. Consistent naming (plural, snake/camel). Sahi **status codes**. **Idempotent** PUT/DELETE. Versioning (`/v1/`). Pagination, filtering, sorting.',
        c(`
GET    /v1/orders?status=paid&sort=-created_at&limit=20&cursor=abc
POST   /v1/orders                      -> 201 + Location header
PATCH  /v1/orders/42                   -> 200 (partial update)
DELETE /v1/orders/42                   -> 204`),
        '## Error format (consistent)',
        c(`
{ "error": { "code": "VALIDATION_FAILED", "message": "email is invalid",
             "details": [{ "field": "email", "issue": "format" }], "request_id": "9f2c" } }`),
        '## Pagination',
        '- **Offset** (simple, bade page par slow), **cursor/keyset** (tez, stable). Response mein `next_cursor` do.',
        '## Idempotency key',
        '- Payment jaise POST mein retry se double charge na ho: client `Idempotency-Key: uuid` bhejta hai, server same key par same result deta hai.',
        '## Rate limiting, security, versioning',
        '- 429 + `Retry-After`, auth, input validation, HTTPS, CORS. Breaking change = nayi version; additive change safe.',
        '## OpenAPI (Swagger) docs',
        c(`
openapi: 3.0.3
info: { title: Shop API, version: 1.0.0 }
paths:
  /v1/orders/{id}:
    get:
      summary: Get an order
      parameters: [{ name: id, in: path, required: true, schema: { type: integer } }]
      responses:
        "200": { description: OK }
        "404": { description: Not found }`),
        '- FastAPI/Spring/NestJS docs apne aap generate kar dete hain (`/docs`). Postman collection, examples, auth steps, changelog bhi rakho.',
        '## Contract-first aur testing',
        '- Pehle OpenAPI likho, mock server, client SDK generate, contract tests (Pact).',
        '> Interview: REST best practices, PUT vs PATCH, idempotency, pagination types, API versioning.',
      ] },
  ],
};
