import { c, o, g } from './h.js';

// "REST API" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Ek request ke andar kya hota hai',
      g({ title: 'Ek API request ka safar', n: [['c', 'Client|(browser/app)', 20, 90, 'client'], ['dns', 'DNS', 190, 20, 'ext'], ['lb', 'Load|Balancer', 190, 90, 'lb'], ['api', 'API|server', 360, 90, 'svc'], ['db', 'Database', 530, 90, 'db']], e: [['c', 'dns', '1 naam -> IP', {}], ['c', 'lb', '2 HTTPS request', {}], ['lb', 'api', '3 forward', {}], ['api', 'db', '4 query', {}], ['db', 'api', '5 rows', { d: 1 }], ['api', 'c', '6 JSON response', { d: 1, c: 1 }]], note: 'DNS lookup, TCP+TLS handshake, request, processing, response: har step latency jodta hai.' }),
      '- **Request** = method + URL + headers + (optional) body. **Response** = status code + headers + body. HTTP **stateless** hai: har request me server ko poori jaankari (token) chahiye.',
      c(`POST /api/v1/orders HTTP/1.1
Host: shop.example.com
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{"item_id": 7, "qty": 2}

HTTP/1.1 201 Created
Location: /api/v1/orders/991
Content-Type: application/json

{"id": 991, "status": "new"}`),
      '- **Idempotent** = ek hi request kai baar bhejne par result same (GET, PUT, DELETE). **Safe** = data nahi badalta (GET). Ye retry aur caching ke liye zaroori hai.',
      '- API ke prakaar: REST (resource + HTTP), GraphQL (client batata hai kya fields chahiye), gRPC (binary, tez, service-to-service), WebSocket (real-time), webhook (server khud tumhe call kare).',
    ],
    '2.': [
      '## Methods ka sahi use aur idempotency',
      c(`GET    /users          -> list
GET    /users/42       -> ek user
POST   /users          -> naya banao (201 + Location)
PUT    /users/42       -> poora replace (idempotent)
PATCH  /users/42       -> sirf kuch fields badlo
DELETE /users/42       -> hatao (idempotent: dobara karo to 404/204 dono chalte)`),
      '- **PUT vs PATCH:** PUT me poora object bhejte hain (jo na bheja wo reset), PATCH me sirf badle hue fields.',
      '- **POST idempotent nahi hai:** network timeout par client retry kare to double order ban sakta hai. Fix: **Idempotency-Key** header; server same key par pehla result hi return kare.',
      c(`POST /payments
Idempotency-Key: 7f3c-9a21-...
{"amount": 500}
# server: key pehle dekhi? haan -> purana response de do, nahi -> process karke key+response save karo`),
      '- GET me body mat bhejo, aur GET se kabhi data mat badlo (crawler/prefetch use chala denge, CSRF risk).',
      '- Bulk/action ke liye: `POST /orders/991/cancel` jaisa action endpoint theek hai jab CRUD se na bane (kabhi-kabhi pragmatic).',
      '- **OPTIONS** CORS preflight ke liye, **HEAD** sirf headers.',
    ],
    '3.': [
      '## Status codes ko galti-mukt use karo',
      '- **2xx:** 200 OK, 201 Created (+`Location`), 202 Accepted (kaam queue me, baad me hoga), 204 No Content (DELETE/PUT, body nahi).',
      '- **3xx:** 301 permanent redirect, 302/307 temporary, **304 Not Modified** (cache valid, ETag match).',
      '- **4xx (client ki galti):** 400 bad request/validation, **401** (tum kaun ho? login/token nahi), **403** (pehchaan hai par ijazat nahi), 404 not found, 405 method not allowed, 409 conflict (duplicate/version), 410 gone, 413 too large, 415 unsupported type, **422** validation (semantics galat), **429** too many requests (+`Retry-After`).',
      '- **5xx (server ki galti):** 500 internal, 502 bad gateway (upstream ne galat diya), 503 unavailable (overload/maintenance), 504 gateway timeout.',
      '- **Anti-pattern:** hamesha 200 bhejna aur body me `{"success": false}`. Monitoring, retries aur caches status code par chalte hain.',
      '- **Important headers:** `Content-Type`, `Accept`, `Authorization`, `Cache-Control`, `ETag`/`If-None-Match`, `Location`, `Retry-After`, `X-Request-Id` (tracing), `Idempotency-Key`.',
      c(`GET /products/5
If-None-Match: "v12"
-> 304 Not Modified   (body nahi, bandwidth bachi)`),
    ],
    '4.': [
      '## Resource design: URL, naming, relations',
      '- URL me **noun (plural)**, verb nahi: `/users`, `/users/42/orders` (galat: `/getUsers`, `/createOrder`). Nesting 2 level tak; zyada ho to `/orders?user_id=42`.',
      '- Naming ek jaisi: snake_case ya camelCase me se ek chuno, poore API me wahi. Date `ISO 8601` UTC (`2026-07-15T10:30:00Z`). Paise integer me (`amount_paise: 49900`), float me nahi.',
      '- **Filtering/sorting/fields:** `GET /products?category=shoes&min_price=500&sort=-price&fields=id,name`.',
      '- **Envelope vs bare:** list ke saath metadata chahiye to `{ "data": [...], "next_cursor": "..." }`; ek resource seedha object.',
      c(`{
  "id": 42,
  "name": "Asha",
  "email": "asha@x.com",
  "created_at": "2026-07-15T10:30:00Z",
  "links": { "orders": "/api/v1/users/42/orders" }
}`),
      '- **Richardson maturity:** L0 ek URL, L1 resources, L2 HTTP verbs + status codes (zyadatar "REST" yahin), L3 HATEOAS (response me agle links).',
      '- Request me sirf zaroori fields lo (mass assignment se bacho: client `is_admin: true` bhej de to ignore ho). Response me secrets (password hash) kabhi nahi.',
    ],
    '5.': [
      '## Authentication ke tarike, tulna aur flow',
      '- **Authentication** = tum kaun ho. **Authorization** = tum kya kar sakte ho.',
      '- **API Key:** simple, service-to-service ya public data; leak hui to badalna padta hai, user-level identity nahi.',
      '- **Session cookie:** server me session, client me cookie (`HttpOnly; Secure; SameSite`). Browser apps ke liye achha; CSRF se bachna padta hai.',
      '- **JWT (Bearer token):** signed token `header.payload.signature`; server stateless verify karta hai. Chhoti expiry (15 min) + **refresh token** (long, revokable, httpOnly cookie ya secure storage).',
      '- **OAuth 2.0 / OIDC:** "Login with Google" jaise. Authorization Code flow + PKCE: user provider par login -> tumhe `code` -> backend token le leta hai. Password tumhe kabhi nahi milta.',
      c(`# JWT ka payload (decode hota hai, secret nahi hai!)
{ "sub": "42", "role": "user", "exp": 1767225600, "iat": 1767224700 }
# server har request par signature + exp check karta hai`),
      '- **JWT ki sachchai:** payload encrypted nahi, sirf signed hai, isliye usme secret/PII mat daalo. Logout par token invalidate karna mushkil (blocklist ya short expiry). `alg: none` aur weak secret ki galtiyan avoid karo.',
      '- Passwords **bcrypt/argon2** se hash (salt ke saath), plain ya MD5/SHA1 nahi. Login par rate limit aur generic error ("email ya password galat").',
      '- **Authorization models:** RBAC (role: admin/editor), ABAC (attributes), ownership check (`order.user_id == current_user.id`). Har endpoint par **server side** check; sirf UI chhupana security nahi hai (IDOR bug).',
    ],
    '6.': [
      '## Pagination, versioning aur error format',
      c(`# Offset: simple, par bade offset par dheema aur beech me insert hone par duplicate/skip
GET /posts?limit=20&offset=40
# Cursor/keyset: tez aur stable (infinite scroll ke liye)
GET /posts?limit=20&after=eyJpZCI6MTIzfQ
# response: { "data": [...], "next_cursor": "eyJpZCI6MTQzfQ" }`),
      '- Cursor ke peeche SQL: `WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT 20` (index par chalta hai). Max `limit` (jaise 100) enforce karo.',
      '- **Versioning:** URL (`/v1/`, sabse simple), header (`Accept: application/vnd.app.v2+json`). Backward compatible changes (naya optional field) me version nahi badalte; field hatane/rename par badalte hain. Purane version ko deprecation date ke saath `Sunset` header se batao.',
      '- **Consistent error format** (RFC 7807 problem+json jaisa):',
      c(`HTTP/1.1 422 Unprocessable Entity
{
  "type": "validation_error",
  "title": "Invalid input",
  "status": 422,
  "request_id": "a1b2c3",
  "errors": [
    { "field": "email", "message": "valid email chahiye" },
    { "field": "age", "message": "18 se zyada hona chahiye" }
  ]
}`),
      '- Error me stack trace/SQL mat dikhao; log me `request_id` rakho taaki support wahi se dhundh sake.',
    ],
    '7.': [
      '## Rate limiting algorithms aur caching layers',
      '- **Kyun:** abuse/brute-force, DDoS, fair use, cost. Limit user/API-key/IP ke hisab se, aur response me `429` + `Retry-After` + `X-RateLimit-Remaining`.',
      '- **Fixed window:** har minute ka counter (simple, par boundary par burst 2x). **Sliding window:** smooth. **Token bucket:** bucket me tokens bharte rehte hain, har request ek token leti hai (burst allow + average rate control). **Leaky bucket:** fixed rate par bahar.',
      c(`# Redis se fixed window (atomic)
key = f"rl:{user_id}:{int(time.time()//60)}"
n = redis.incr(key)
if n == 1: redis.expire(key, 60)
if n > 100: return 429`),
      '- **Caching layers:** browser (`Cache-Control: max-age=60`), CDN, reverse proxy, app cache (Redis), DB query cache. Private data par `Cache-Control: private/no-store`.',
      c(`Cache-Control: public, max-age=300, stale-while-revalidate=60
ETag: "v12"
# client agli baar If-None-Match: "v12" bheje -> 304`),
      '- **Performance checklist:** pagination, sirf zaroori fields, gzip/brotli compression, DB index, N+1 query hatao, connection pooling, async/queue lamba kaam (202 Accepted + status endpoint), HTTP/2 keep-alive.',
      '- **Timeouts aur retries:** client par timeout zaroor, retry sirf idempotent par aur **exponential backoff + jitter** ke saath (sab clients ek saath retry na karein).',
    ],
    '8.': [
      '## API security checklist (OWASP API Top 10 ke hisab se)',
      '- **BOLA/IDOR (sabse common):** `GET /orders/991` par check karo ki order isi user ka hai. Sequential id ki jagah UUID kuch madad karta hai par authorization check ka badal nahi.',
      '- **Broken auth:** weak passwords, token kabhi expire nahi, login par rate limit nahi.',
      '- **Excessive data exposure:** response me poora DB row mat bhejo, DTO/serializer se sirf allowed fields.',
      '- **Mass assignment:** client ke bheje saare fields model me mat daalo (allow-list).',
      '- **Rate limit / resource exhaustion:** payload size limit, query depth limit (GraphQL), pagination max.',
      '- **Security misconfiguration:** debug mode off, CORS `*` + credentials nahi, unused endpoints band, HTTPS only (HSTS).',
      '- **Injection:** parameterized queries, input validation, output encoding.',
      '- **SSRF:** server user ke diye URL ko fetch kare to internal IPs (169.254.169.254 metadata) block karo.',
      c(`# CORS: sirf apne frontend ko allow karo
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true
# '*' ke saath credentials allowed nahi hote, aur '*' public API ke liye hi theek hai`),
      '- Secrets env/secret manager me, logs me token/password mask, dependencies update, audit logs.',
    ],
    '9.': [
      '## API ka documentation aur testing',
      '- **OpenAPI (Swagger):** API ka machine-readable contract (YAML/JSON). Isse docs UI, client SDK, mock server aur validation sab bante hain. FastAPI ye khud generate karta hai (`/docs`).',
      c(`openapi: 3.0.3
info: { title: Shop API, version: 1.0.0 }
paths:
  /orders/{id}:
    get:
      parameters:
        - { name: id, in: path, required: true, schema: { type: integer } }
      responses:
        "200": { description: OK }
        "404": { description: Not found }`),
      '- **Tools:** Postman/Insomnia/Bruno (manual + collections), `curl`, HTTPie. Newman/CI me collection chalao.',
      c(`curl -i -X POST https://api.example.com/v1/orders \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"item_id":7,"qty":2}'`),
      '- **Test pyramid:** zyada unit tests (logic), kuch integration (API + test DB), thode contract/E2E. Har endpoint ke liye: success, validation error (400/422), unauthenticated (401), forbidden (403), not found (404).',
      '- **Contract testing** (Pact) se frontend aur backend ek-doosre ko tode nahi. Load test: k6 / Locust (p95 latency, error rate dekho).',
    ],
    '10.': [
      '## REST API interview Q&A',
      '- **REST kya hai?** Architectural style: resources URLs se, HTTP verbs se operations, stateless, cacheable, uniform interface.',
      '- **PUT vs PATCH vs POST?** PUT poora replace (idempotent), PATCH partial, POST create/action (idempotent nahi).',
      '- **401 vs 403?** 401 pehchaan nahi (login chahiye), 403 pehchaan hai par ijazat nahi.',
      '- **REST vs GraphQL vs gRPC?** REST simple/cacheable; GraphQL flexible fields (over/under-fetching kam, par caching/complexity ka kharcha); gRPC binary aur tez, internal microservices.',
      '- **Stateless ka fayda?** Kisi bhi server instance par request chal sakti hai, to horizontal scaling aasaan.',
      '- **API ko scale kaise karoge?** LB + stateless servers, cache, DB replicas/index, async queue, rate limit, CDN.',
      '- **Idempotency kaise implement karoge?** Idempotency-Key + stored response (unique constraint par).',
      '- **Pagination ka best tareeka?** Cursor/keyset, kyunki offset bade data par dheema aur unstable.',
      '- **JWT vs session?** JWT stateless par revoke mushkil; session server-side control deta hai par shared store (Redis) chahiye.',
      '- **Webhook ko secure kaise karoge?** HMAC signature verify, timestamp (replay roko), HTTPS, idempotent handler.',
    ],
  },
  add: [
    {
      title: '11. Ek complete API design: Orders service (worked example)',
      def: 'Designing an API means modeling resources, choosing methods and status codes, defining pagination, errors and auth rules, and documenting idempotency for unsafe operations such as order creation and payment.',
      lines: [
        '## Requirement',
        'Shop ke liye Orders API: user order banaye, dekhe, cancel kare; admin sab dekhe. Payment sirf ek baar charge ho.',
        '## Endpoints',
        c(`POST   /v1/orders                 (auth: user)  create, Idempotency-Key required -> 201 + Location
GET    /v1/orders?status=&limit=&after=   user ke apne orders (admin: sab)
GET    /v1/orders/{id}             owner ya admin, warna 404 (403 se existence leak hota hai)
PATCH  /v1/orders/{id}             address badlo jab tak status=new
POST   /v1/orders/{id}/cancel      status new/paid ho to cancel; shipped par 409
GET    /v1/orders/{id}/items       order ke items`),
        '## Request / Response',
        c(`POST /v1/orders
Idempotency-Key: 3b1f...
{ "items": [{ "product_id": 7, "qty": 2 }], "address_id": 12 }

201 Created
Location: /v1/orders/991
{ "id": 991, "status": "new", "total_paise": 99800, "items": [...], "created_at": "..." }

409 Conflict           # cancel on shipped
{ "type": "invalid_state", "title": "Order ship ho chuka hai", "status": 409 }`),
        '## Design decisions (jo interview me bolne hain)',
        '- **State machine:** `new -> paid -> shipped -> delivered`, side: `cancelled`. Invalid transition par 409.',
        '- **Total server calculate karta hai**, client ka bheja price nahi maanta (tamper-proof).',
        '- **Stock:** order banate waqt transaction me `UPDATE stock SET qty = qty - :q WHERE id = :p AND qty >= :q`; 0 rows affected to "out of stock" 409. Race condition yahin bachti hai.',
        '- **Payment:** async. `POST /payments` Idempotency-Key ke saath; gateway ka webhook order ko `paid` karta hai (HMAC verify, idempotent handler).',
        '- **Auth:** JWT me `sub` aur `role`; har query me `WHERE user_id = :sub` (BOLA se bacho).',
        '- **Pagination:** cursor on `(created_at, id)`, max limit 100. **Rate limit:** 60/min per user, create par 10/min.',
        '- **Observability:** `X-Request-Id` har response me, structured logs, metrics (latency p95, 5xx rate), alerts.',
        '- **Versioning/compat:** naye fields optional, field hataane par `/v2`.',
        c(`-- Schema ka ek hissa
CREATE TABLE orders (
  id BIGINT PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','paid','shipped','delivered','cancelled')),
  total_paise BIGINT NOT NULL CHECK (total_paise >= 0),
  idem_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, idem_key)
);
CREATE INDEX ON orders (user_id, created_at DESC, id DESC);`),
        '> Is poore design ko 5 minute me bolna practice karo: resources -> endpoints -> status codes -> auth -> idempotency/consistency -> scale.',
      ],
    },
  ],
};
