import { c, d, o } from './h.js';

// System Design Deep Dive (long-form), part 3: search, microservices, APIs, security, infrastructure
export default [
  { title: 'L11. Search systems aur vector search', def: 'Search engines build an inverted index from analysed text, rank results with scoring functions such as BM25, and shard and replicate the index; vector search adds approximate nearest-neighbour indexes for semantic similarity.',
    lines: [
      '## SQL LIKE se search kyun nahi chalti',
      'Agar tum `WHERE description LIKE "%laptop%"` chalate ho to DB ko har row scan karni padti hai kyunki beech mein wildcard hone par normal index kaam nahi karta. Search engine ka kaam alag hai: millions documents mein se **relevant** documents ko milliseconds mein dhoondna, relevance ke order mein, spelling mistakes aur synonyms ke saath. Iske liye ek khaas data structure chahiye: **inverted index**.',
      '## Inverted index',
      'Normal (forward) index: document -> words. Inverted index ulta: **word -> un documents ki list jisme wo aata hai** (posting list), saath mein position aur frequency. Jaise kitab ke peeche ka index. Query "red running shoes" aaye to teeno words ki posting lists nikalo aur unka **intersection** (AND) ya union (OR) lo. Posting lists sorted doc ids hoti hain isliye intersection merge-style mein tez hoti hai, aur compression (delta encoding, bitmaps) se index chhota rehta hai.',
      d(`
 Doc1: "red running shoes"     Doc2: "blue running shirt"     Doc3: "red shirt"
 Inverted index:
   red     -> [1, 3]
   running -> [1, 2]
   shoes   -> [1]
   blue    -> [2]
   shirt   -> [2, 3]
 Query "red running" (AND): [1,3] ∩ [1,2] = [1]`),
      '## Text analysis pipeline',
      'Index banne aur query dono ke waqt text ek **analyzer** se guzarta hai: **tokenization** (words mein todna), **lowercasing**, **stop words** hatana (the, is, a), **stemming/lemmatization** (running, runs, ran -> run), **synonyms**, aur language-specific rules (Hindi/Chinese ke liye alag tokenizers). Analyzer index aur query par same hona chahiye warna match nahi hoga. **Fuzzy matching** (edit distance, "laptpo" -> "laptop"), **n-grams** aur **edge n-grams** (autocomplete ke liye), aur **phonetic** matching bhi isi stage ya index ke upar hote hain.',
      '## Relevance ranking: TF-IDF se BM25',
      'Match hone ke baad sawal hai kaun upar. **TF (term frequency):** word document mein jitni zyada baar, utna relevant. **IDF (inverse document frequency):** jo word kam documents mein hai (rare, "kubernetes") wo common word ("the") se zyada informative hai. **TF-IDF** inka product hai. **BM25** (aaj ka default) TF ko **saturate** karta hai (10 baar aana 100 baar aane se kuch hi kam important) aur document length ke liye normalize karta hai (bade document mein zyada baar word aana normal hai). Production mein score ke upar **business signals** bhi: popularity, recency, rating, personalization, aur **learning-to-rank** models (click data par train). Field boosting: title mein match body se zyada important.',
      '## Distributed search architecture',
      'Elasticsearch/OpenSearch/Solr Lucene par bane hain. Index ko **shards** mein baanto (har shard ek chhota Lucene index), har shard ki **replicas**. Query par coordinator node saare shards (ya relevant shards) ko scatter karta hai, har shard apne top-K local results bhejta hai, coordinator merge karke global top-K deta hai (**scatter-gather**). Isliye deep pagination (page 10000) mehnga hai: har shard ko 10000+ results nikalne padte hain; **search_after / cursor** use karo. **Near-real-time:** naye documents turant nahi dikhte: Lucene in-memory buffer se chhote **segments** banata hai har ~1 sec mein (refresh), aur segments immutable hote hain (LSM jaisa), background mein **merge** hote hain. Delete asal mein flag hota hai jo merge par jaata hai.',
      '## Search ko source of truth mat banao',
      'Search index ek **derived data** hai. Source of truth DB hai (Postgres/Mongo), aur changes CDC ya events ke zariye index mein pahunchte hain (eventual consistency: DB mein insert hua par search mein 1-2 sec baad dikhega). Index corrupt ya schema badle to **reindex** ki capability honi chahiye: nayi index banao, alias switch karo (zero downtime). Ye ek **dual-write bug** se bachta hai: app directly DB aur ES dono mein likhe to ek fail hone par inconsistency.',
      c(`
# Chhota inverted index + AND query
docs = {1: "red running shoes", 2: "blue running shirt", 3: "red shirt"}
index = {}
for i, text in docs.items():
    for w in text.split():
        index.setdefault(w, set()).add(i)
def search(q):
    sets = [index.get(w, set()) for w in q.split()]
    return sorted(set.intersection(*sets)) if sets else []
print(search("red running"), search("shirt"), search("green"))`),
      o('[1] [2, 3] []'),
      '## Autocomplete aur typo tolerance',
      'Autocomplete ke liye **prefix index**: edge n-grams (shoes -> s, sh, sho, shoe, shoes) ya **trie/FST** (Lucene ka completion suggester). Suggestions ko popularity se rank karo. Typo ke liye **fuzzy query** (Levenshtein automaton) ya "did you mean" (spell-correct model). Latency budget 50-100 ms, isliye suggestions precomputed aur cached.',
      '## Vector search aur semantic similarity',
      'Keyword search "car" aur "automobile" ko alag samajhta hai. **Semantic search** text (ya image/audio) ko ek **embedding** (kai sau numbers ka vector) mein badalta hai jahan milte-julte meaning wale items vector space mein paas hote hain, aur query ke embedding ka **nearest neighbours** dhoondta hai (cosine similarity ya dot product). Exact nearest neighbour millions vectors par slow hai (har vector se compare), isliye **ANN (Approximate Nearest Neighbour)** indexes: **HNSW** (layered graph jisme upar ke layers par lambi chhalang aur neeche pass ke neighbours, bahut tez aur accurate, par memory heavy), **IVF** (vectors ko clusters mein baanto, sirf nazdeeki clusters search karo), aur **PQ (product quantization)** (vectors compress karke memory bachao). Trade-off: **recall vs latency vs memory**. Tools: pgvector, Elasticsearch kNN, Pinecone, Milvus, Qdrant, FAISS.',
      '- **Hybrid search:** keyword (BM25) + vector dono ke scores ko merge (reciprocal rank fusion): exact terms (product codes, names) aur meaning dono pakadta hai. RAG (retrieval-augmented generation) systems isi par bante hain: documents ko chunk karo, embed karo, vector DB mein rakho, query par top-K chunks nikaalo aur LLM ko context ke roop mein do.',
      '> Interview line: "Search ke liye main DB ko source of truth rakhunga, CDC se Elasticsearch mein index karunga, BM25 + business boosts se rank karunga, aur zaroorat par vector search ke saath hybrid banaunga."',
    ] },
  { title: 'L12. Microservices, CQRS aur event sourcing', def: 'Microservice architecture divides a system by business capability with independent data ownership; supporting patterns include service discovery, API gateways, CQRS, event sourcing and sagas, each adding operational complexity that must be justified.',
    lines: [
      '## Microservices kab aur kyun',
      'Microservices ka maqsad technology nahi, **organisation scale** hai: jab 100+ engineers ek hi codebase mein kaam karte hain to deploy conflicts, slow builds aur "ek bug se sab girta hai" problem badhti hai. Services ko **business capability** (Orders, Payments, Catalog, Users) ke hisaab se todte hain (Domain-Driven Design ke **bounded contexts**), aur har service **apna data khud own** karti hai: doosri service uske DB mein seedha nahi ghuste, sirf API ya events se baat karte hain. Agar do services ek hi DB share karti hain to wo asal mein distributed monolith hai. Nuksan jo log bhool jaate hain: network calls (latency, failure), distributed transactions, debugging, deployments ka coordination, aur ek bada **operational overhead** (CI/CD, monitoring, service discovery har service ke liye). Chhoti team ke liye **modular monolith** (ek deployable, andar clean module boundaries) aksar behtar shuruaat hai.',
      '## Service discovery aur communication',
      'Services ke IP badalte rehte hain (autoscaling, deploys). **Client-side discovery:** client registry (Consul, Eureka) se instances ki list leta hai aur khud load balance karta hai. **Server-side discovery:** client ek stable naam (load balancer / Kubernetes Service DNS) se call karta hai. Kubernetes mein `http://orders.default.svc.cluster.local` automatic hota hai. **Sync communication:** REST/gRPC: simple, par caller callee ke up hone par depend (temporal coupling). **Async:** events/queue: decoupled, par eventual consistency aur debugging mushkil. Mixed approach: query ke liye sync, state changes ke liye events.',
      '## API Gateway, BFF aur Service Mesh',
      '**API Gateway** bahar se aane wale traffic ka ek darwaza: routing, authentication, rate limiting, TLS, request aggregation. **BFF (Backend for Frontend):** mobile aur web ke liye alag gateway layer jo us client ki zaroorat ke hisaab se kai services ko call karke response banati hai. **Service mesh** (Istio, Linkerd) har service ke saath ek **sidecar proxy** (Envoy) lagata hai jo service-to-service traffic ke liye **mTLS, retries, timeouts, circuit breaking, traffic splitting (canary), aur telemetry** deta hai bina application code badle. Mesh powerful hai par complexity aur latency add karta hai: tab lo jab services bahut ho.',
      d(`
 Client -> API Gateway -> [Orders] <-sidecar-> [Payments] <-sidecar-> [Inventory]
                              \\__ events (Kafka) __/
 Har service: apna DB, apna deploy, apni team, apna on-call`),
      '## CQRS: read aur write ko alag karna',
      '**Command Query Responsibility Segregation:** write model (commands jo state badalte hain, business rules aur validation ke saath) aur read model (queries ke liye optimized, denormalized views) ko alag rakho. Kyun: reads aur writes ke liye optimal data shapes alag hote hain. Order likhne ke liye normalized tables, par "mere orders ki list with product images aur delivery status" ek denormalized document ya search index se tez milti hai. Write side events publish karti hai aur read side unhe sunke apne views update karti hai (eventual consistency: write ke turant baad read view thoda peeche ho sakta hai, UI mein optimistic update ya "refreshing" se handle). Sab jagah CQRS mat lagao, sirf jahan read aur write load/shape bahut alag ho.',
      '## Event sourcing',
      'Normal systems current **state** store karte hain (balance = 500). **Event sourcing** mein tum **events ka sequence** store karte ho (Deposited 1000, Withdrew 300, Withdrew 200) aur state un events ko replay karke nikalte ho. Fayde: poora **audit trail**, kisi bhi past time ki state reconstruct karna (time travel), bug fix karke events dobara chala kar naye views banana, aur CQRS ke saath natural fit. Challenges: **event schema evolution** (purane events ko naye code ke saath padhna: upcasting), **replay ki slowness** (isliye periodic **snapshots**), eventual consistency, aur queries ke liye projections banane ka extra kaam, aur GDPR ke "right to be forgotten" ke saath tension (encrypt per-user keys, delete key). Banking, ledger, order lifecycle ke liye accha; simple CRUD ke liye overkill.',
      c(`
# Event sourcing: state = events ka replay
events = [("deposit", 1000), ("withdraw", 300), ("withdraw", 200), ("deposit", 50)]
def replay(evts, upto=None):
    bal = 0
    for kind, amt in evts[:upto]:
        bal += amt if kind == "deposit" else -amt
    return bal
print(replay(events), replay(events, 2))   # abhi ka balance, aur 2 events ke baad ka`),
      o('550 700'),
      '## Resilience patterns',
      '**Timeout** har call par. **Retry with exponential backoff + jitter** sirf idempotent par. **Circuit breaker** kharab dependency ko fast-fail. **Bulkhead** resource isolation. **Fallback** (cached ya default jawab). **Rate limiting / load shedding.** **Saga** distributed workflows ke liye. **Idempotency keys.** Netflix ke Hystrix/Resilience4j jaise libraries ye sab dete hain.',
      '## Versioning aur contracts',
      'Services ko independently deploy karne ke liye APIs **backward compatible** rakho: field **add** karna theek, **remove ya rename** karna breaking. **Expand-contract**: naya field add karo, consumers migrate hone do, phir purana hatao. **Consumer-driven contract testing** (Pact): consumer batata hai usko kya chahiye aur provider ke tests wo verify karte hain, taaki integration tests ke bina breaking change pakda jaye. Event schemas ke liye schema registry. Shared libraries se bacho jo services ko tightly couple kar dein.',
      '## Strangler fig: monolith se migration',
      'Poora rewrite risky hai. **Strangler fig pattern:** monolith ke saamne ek proxy/gateway lagao, ek ek feature ko naye service mein banao aur traffic ko dheere dheere naye par route karo (feature flag/percentage), jab tak monolith ka hissa khatam na ho. Data migration ke liye dual-write ya CDC se sync rakho, phir ownership switch karo.',
      '> Design sawal mein "microservices" bolne se pehle justify karo: kitni teams, kya independent scaling chahiye, aur data ownership kaisa hoga. Warna monolith se shuru karna zyada mature jawab hai.',
    ] },
  { title: 'L13. API design: REST, GraphQL, gRPC, webhooks', def: 'Good API design defines resources, idempotent semantics, pagination, versioning and error contracts, and chooses between REST, GraphQL and gRPC depending on clients, payload shape and performance needs.',
    lines: [
      '## REST ko sahi tarah design karna',
      'REST mein **resources** (nouns) URLs hote hain aur HTTP methods verbs: `GET /orders/42`, `POST /orders`, `PUT /orders/42`, `PATCH /orders/42`, `DELETE /orders/42`. Plural nouns, nesting kam (`/users/7/orders` theek, 4 level nahi), aur actions jo CRUD mein fit nahi hote unke liye sub-resource ya action endpoint (`POST /orders/42/cancel`). Response mein sahi **status code** (201 Created + Location header, 204 No Content, 409 Conflict, 422 Validation error), aur consistent **error format** (`{"error": {"code": "INSUFFICIENT_STOCK", "message": "...", "details": [...]}}`). **HATEOAS** (response mein links) theory mein REST ka hissa hai par practically kam use hota hai.',
      '## Idempotency',
      'Network flaky hai: client ko jawab nahi mila to wo retry karega. GET, PUT, DELETE naturally idempotent hain. POST nahi: isliye payment ya order banate waqt **Idempotency-Key** header: client ek unique key (UUID) bhejta hai, server key ko store karke pehli request ka result save karta hai, aur same key ki dobara request aane par naya kaam kiye bina wahi saved result deta hai. Key ko DB mein unique constraint ke saath rakho aur kuch time (24 ghante) baad expire karo.',
      c(`
POST /payments
Idempotency-Key: 7f9c2e1a-5b3d-4c8a-9e21-aa31b2c4d5e6
{"amount": 499, "currency": "INR", "order_id": 42}

-- Server (pseudo):
-- 1. INSERT INTO idempotency(key, status) -> unique violation => replay saved response
-- 2. Process payment
-- 3. Save response against key`),
      '## Pagination',
      '**Offset/limit** (`?page=3&limit=20`): simple, par badi tables par `OFFSET 100000` DB ko 100000 rows skip karwata hai (slow), aur beech mein naye rows aaye to items repeat ya skip hote hain. **Cursor/keyset** (`?after=<last_id>&limit=20`): `WHERE id < :last_id ORDER BY id DESC LIMIT 20`: index se seedha, consistent aur tez. Cursor ko opaque (base64) rakho taaki baad mein badal sako. Infinite scroll feeds mein cursor hi use karo. Response mein `next_cursor` aur `has_more`.',
      '## Filtering, sorting, field selection, bulk',
      'Query params se filter (`?status=paid&from=2025-01-01`), sort (`?sort=-created_at`), aur sparse fields (`?fields=id,name`) payload chhota karte hain. **Bulk endpoints** (ek call mein 100 items) chatty clients ke liye round trips bachate hain, par partial failure ka format socho (207 Multi-Status jaisa har item ka status). Rate-limited APIs mein limits aur remaining headers do. Long-running kaam ke liye **202 Accepted + status URL** (async job pattern): client baad mein poll karta hai ya webhook milta hai.',
      '## Versioning',
      'Breaking change se bacho (additive changes: naye optional fields, naye endpoints). Zaroori ho to **URL versioning** (`/v2/orders`: simple aur visible, sabse common), **header versioning** (`Accept: application/vnd.api+json; version=2`), ya date-based versions (Stripe: har account apni pinned date par). Purane version ko sunset policy ke saath support karo (Sunset header, announcements).',
      '## GraphQL',
      'Client ek **query** mein exactly wahi fields maangta hai jo chahiye, aur ek hi endpoint se kai resources ek saath milte hain. Fayde: **over-fetching aur under-fetching** khatam (REST mein mobile ko 10 calls ya bahut zyada data), strongly typed schema aur introspection (auto docs, tooling), frontend teams ko flexibility. Nuksan: **N+1 query problem** (har item ke liye alag DB call: fix **DataLoader** batching), caching mushkil (sab POST `/graphql`; HTTP caching kam), **query cost/complexity** control chahiye warna client expensive nested query bhej kar server gira sakta hai (depth limit, cost analysis, persisted queries), aur file upload/error handling thoda awkward. Mobile apps aur complex UI ke liye accha, simple CRUD ya public APIs ke liye REST aksar kaafi.',
      '## gRPC',
      'Google ka RPC framework: **Protocol Buffers** (binary, schema-first `.proto`) + **HTTP/2** par. Fayde: kam payload (JSON se 3-10x chhota), tez serialization, **streaming** (server, client, bidirectional), auto-generated clients 10+ languages mein, strongly typed contract. Nuksan: browsers mein directly nahi (grpc-web proxy chahiye), human-readable nahi (debug mushkil), load balancing L7 aware honi chahiye (HTTP/2 long-lived connection ek hi backend par chipak jaata hai). **Internal service-to-service** ke liye behtareen, public APIs ke liye REST/GraphQL.',
      d(`
 REST     simple, cacheable, universal          public APIs, CRUD
 GraphQL  flexible queries, ek endpoint          complex UIs, mobile, BFF
 gRPC     fast, typed, streaming                 internal microservices
 WebSocket/SSE  real-time push                  chat, live data
 Webhook  server -> server event push            payment status, integrations`),
      '## Webhooks',
      'Jab tumhari service ko kisi ghatna ki khabar doosre ko deni ho (payment succeeded) to **webhook**: tum registered URL par HTTP POST karte ho. Reliable webhook design: **signature** (HMAC header) taaki receiver verify kare ki request asli hai, **retries with exponential backoff** (receiver down ho to), **at-least-once** isliye event id aur receiver ki idempotency, **timeout** chhota (receiver jaldi 200 de aur kaam queue mein daale), **replay/dashboards** (delivery log, manually resend), aur fast failing endpoints ko disable karna.',
      '## Authentication in APIs aur safety',
      'API keys (server-to-server, simple), **OAuth2 bearer tokens/JWT** (users aur third-party apps), mTLS (service-to-service). Hamesha HTTPS, input validation, **rate limiting**, request size limits, CORS sahi configure, aur sensitive data URL mein nahi (logs mein aata hai). Response mein internal IDs ya stack traces mat leak karo. **Object-level authorization** check har request par (user 7 sirf apne orders dekhe: IDOR attack top vulnerability hai).',
      '> API ek **contract** hai: ek baar publish ho gaya to use badalna mehnga hai. Pehle use-cases aur access patterns likho, phir resources aur errors design karo.',
    ] },
  { title: 'L14. Authentication, authorization aur security architecture', def: 'Secure system design separates authentication from authorization, uses standards such as OAuth2, OIDC and JWT for delegated access, encrypts data in transit and at rest with managed keys, and applies least privilege and defence in depth.',
    lines: [
      '## AuthN aur AuthZ ka farq',
      '**Authentication (AuthN)** = tum kaun ho (identity prove karna: password, OTP, biometric, passkey). **Authorization (AuthZ)** = tumhe kya karne ki ijazat hai. Dono ko mix karna security bugs ki jad hai. Bahut systems mein identity ek alag **Identity Provider (IdP)** (Auth0, Cognito, Keycloak, Google) sambhalta hai aur baaki services sirf token verify karti hain.',
      '## Sessions vs tokens',
      '**Server-side session:** login par server session id (random, unguessable) banata hai, store karta hai (Redis), aur client ko **HttpOnly, Secure, SameSite cookie** mein deta hai. Fayda: kabhi bhi revoke kar sakte ho, token mein kuch sensitive nahi. Nuksan: har request par session store lookup, aur scaling ke liye shared store. **Stateless token (JWT):** server ek **signed** token deta hai jisme user id, roles, expiry hote hain; koi bhi service signature verify karke bina DB ke user ko jaan leti hai: microservices mein convenient. Nuksan: **revocation mushkil** (token expire hone tak valid), isliye access token chhota (5-15 min) + **refresh token** (lamba, server par revocable, rotation ke saath). Token ko localStorage mein rakhna XSS se chori ho sakta hai; cookies CSRF se (SameSite aur CSRF token se bachao).',
      d(`
 JWT = base64(header) . base64(payload) . signature
 payload: {"sub": "user_42", "roles": ["admin"], "exp": 1760000000, "iss": "auth.example.com"}
 Verify: signature (RS256: public key se) + exp + iss + aud   <- payload encrypted nahi, sirf signed!`),
      '## OAuth 2.0 aur OpenID Connect',
      '**OAuth2** authentication nahi, **delegated authorization** ka framework hai: "ye app mere Google Drive ke files padh sake, mera password diye bina." Roles: Resource Owner (user), Client (app), Authorization Server, Resource Server (API). **Authorization Code flow with PKCE** (web/mobile ke liye standard): app user ko auth server par redirect karta hai, user login aur consent deta hai, auth server ek **authorization code** ke saath wapas bhejta hai, app us code ko (PKCE verifier ke saath) **access token** (aur refresh token) se badalta hai. **Client Credentials** machine-to-machine ke liye. **OpenID Connect (OIDC)** OAuth2 ke upar ek **ID token** (JWT jisme user identity hai) joda hai: isi se "Login with Google" banta hai. Implicit flow aur password flow purane aur insecure hain.',
      '## SSO aur federation',
      '**Single Sign-On:** ek baar login, kai apps. Enterprise mein **SAML** ya OIDC. IdP login karta hai aur har app ko assertion/token deta hai. **MFA** (TOTP, push, hardware key, **passkeys/WebAuthn**) phishing-resistant authentication ke liye.',
      '## Authorization models',
      '**RBAC (role-based):** user ko roles (admin, editor, viewer) aur roles ko permissions: simple, par roles ki bheed (role explosion). **ABAC (attribute-based):** policy attributes par ("doctor apne hospital ke patients ke records dekh sakta hai"): flexible, complex. **ReBAC (relationship-based, Google Zanzibar, SpiceDB):** "user X document Y ka editor hai kyunki wo folder ka owner hai": Google Drive jaisa sharing graph. Policy engines: OPA, Cedar. Principle: **deny by default, least privilege**, aur har request par **server-side** check (UI chhupana security nahi hai).',
      '## Encryption',
      '**In transit:** TLS har jagah, internal traffic mein bhi (**mTLS** services ke beech). **At rest:** disk/DB encryption (AES-256). **Envelope encryption:** data ko ek **data key (DEK)** se encrypt karo aur DEK ko master key (**KMS**: AWS KMS, Cloud KMS, HashiCorp Vault) se encrypt karke saath rakho: master key kabhi bahar nahi aati, key rotation aasan. **Field-level encryption** sensitive columns (card, SSN) ke liye. **Hashing passwords:** kabhi plain ya fast hash (MD5/SHA) nahi, **bcrypt/scrypt/argon2** (slow, salted). **Secrets** (DB passwords, API keys) code ya git mein nahi: secrets manager, environment injection, rotation.',
      '## Common attacks aur bachav',
      '**SQL injection:** parameterized queries/ORM. **XSS:** output escaping, Content-Security-Policy, HttpOnly cookies. **CSRF:** SameSite cookies, CSRF tokens. **SSRF:** server ko user-supplied URL fetch karne se rokna ya allow-list. **IDOR/Broken access control:** har object par authorization check. **DDoS:** CDN/WAF, rate limiting, autoscale, anycast. **Brute force/credential stuffing:** rate limit, lockout, MFA, breached-password check. **Supply chain:** dependency scanning (npm audit, Dependabot), pinned versions, signed images. **Insider/over-privilege:** least privilege, audit logs. OWASP Top 10 ko ek baar poora padho.',
      '## Zero trust aur defence in depth',
      '**Zero trust:** network ke andar hone se bharosa nahi: har request authenticate aur authorize ho (service identity, mTLS, short-lived credentials). **Defence in depth:** kai layers (WAF, network segmentation, app validation, DB permissions, encryption, monitoring) taaki ek layer fail hone par bhi poora system na tute. **Audit logging** (kisne kab kya kiya, tamper-evident), **security monitoring** (anomaly detection, SIEM), aur **incident response plan**.',
      '## Multi-tenancy',
      'SaaS mein kai customers (tenants) ek hi system share karte hain. Isolation levels: **silo** (har tenant ka alag DB/infra: sabse safe, mehnga), **pool** (sab ek DB, har row par tenant_id: sasta, par ek bug se data leak ka risk; Postgres **row-level security** madad karta hai), aur **bridge** (beech ka: schema per tenant). **Noisy neighbour** (ek tenant resources kha jaye) ke liye per-tenant rate limits aur quotas. Compliance (data residency: EU ka data EU mein) bhi design ko affect karta hai.',
      '> Security feature nahi, property hai: har design decision par ek sawal poochho "agar ye component compromise ho jaye to attacker kitna door ja sakta hai?"',
    ] },
  { title: 'L15. Infrastructure: containers, Kubernetes, cloud aur autoscaling', def: 'Modern infrastructure packages applications in containers, schedules them on clusters such as Kubernetes, scales them automatically, and spreads them across availability zones and regions using infrastructure as code and managed cloud services.',
    lines: [
      '## Containers kya hain',
      '**Container** ek process hai jo Linux ke **namespaces** (alag process tree, network, filesystem ka view) aur **cgroups** (CPU/memory limits) se isolated hai, aur host OS ka kernel share karta hai. VM ke muqable halka (MB, seconds mein start) kyunki guest OS nahi. **Image** layers se bana read-only template hai (Dockerfile se), registry mein rakha jaata hai. Fayda: "mere laptop par chalta hai" khatam: dev, test, prod mein wahi image. Design implication: containers **ephemeral** hote hain (kabhi bhi mar ya reschedule ho sakte hain), isliye app **stateless** ho, config environment variables se, logs stdout par, aur persistent data volumes/external DBs mein.',
      '## Kubernetes ke core concepts',
      '**Kubernetes** containers ko cluster par chalata hai aur batata hai "mujhe 5 replicas chahiye" (**declarative desired state**), aur control loop us state ko banaye rakhta hai (crash hone par naya pod). Concepts: **Pod** (ek ya zyada containers jo saath chalte hain, sabse chhoti unit), **Deployment** (pods ki replicas + rolling update + rollback), **Service** (pods ke liye stable IP/DNS + load balancing), **Ingress** (bahar se HTTP routing), **ConfigMap/Secret**, **StatefulSet** (stable identity aur storage: databases), **DaemonSet** (har node par ek: log agent), **Job/CronJob**, **PersistentVolume**, **Namespace** (isolation), aur **Node** (worker machine). Control plane: API server, **etcd** (cluster state, Raft par), scheduler (pod ko node chunta hai), controller manager.',
      d(`
 Ingress -> Service (stable DNS) -> Pods (Deployment: 5 replicas, rolling update)
                                      |  readiness probe: traffic tabhi jab ready
                                      |  liveness probe: atka ho to restart
 HPA: CPU 70% se upar -> replicas badhao      Resources: requests (guarantee) aur limits (cap)`),
      '- **Probes:** readiness (traffic lene ke layak?) aur liveness (zinda hai?). Galat liveness probe poore cluster ko restart loop mein daal sakta hai. **Resource requests/limits** sahi set karo warna noisy neighbours ya OOM kills. **PodDisruptionBudget** maintenance ke dauran kam se kam kuch replicas up rakhta hai. **Anti-affinity** replicas ko alag nodes/zones par rakhta hai.',
      '## Autoscaling',
      '**Horizontal Pod Autoscaler (HPA):** CPU/memory ya custom metrics (queue length, RPS) par replicas badhata-ghatata hai. **Cluster autoscaler / Karpenter:** pods ke liye jagah na ho to naye nodes. **Vertical** autoscaling (pod ka size). **Scheduled scaling** predictable peaks ke liye (sale se pehle). Autoscaling ki hakikat: naye instances ready hone mein **1-5 minute** lagte hain (node boot + image pull + warm-up), isliye spike ke liye reaction slow hota hai: headroom (over-provision 20-30%), pre-warming, aur queues se buffer karo. **Scale-in** careful: connections drain karo (graceful shutdown), warna requests tootengi.',
      c(`
# HPA ka simple formula: desired = ceil(current * currentMetric / targetMetric)
import math
def desired(current, cur_cpu, target_cpu=70):
    return math.ceil(current * cur_cpu / target_cpu)
print(desired(4, 140), desired(10, 35), desired(5, 70))`),
      o('8 5 5'),
      '## Serverless',
      '**Functions-as-a-Service** (AWS Lambda, Cloud Functions): code upload karo, platform scaling aur servers sambhalta hai, tum per-invocation pay karte ho, aur zero traffic par zero cost. Achha: spiky/unpredictable traffic, event-driven glue (S3 upload par thumbnail), cron. Nuksan: **cold start** (pehli call par runtime start, 100 ms se kai seconds), execution time limits (15 min), statelessness, connection management (har function instance DB connection khole to DB tak jaata hai: RDS Proxy), aur steady high traffic mein VMs/containers se mehnga. Vendor lock-in.',
      '## Cloud primitives jo jaanna zaroori hai',
      '**Compute:** VMs (EC2), containers (ECS/EKS/GKE), serverless. **Storage:** **block** (EBS: ek VM se attached disk, DB ke liye), **file** (EFS/NFS: shared filesystem), **object** (S3: unlimited, HTTP API, 11 nines durable, immutable-ish objects: media, backups, data lakes). **Database:** managed RDS/Aurora, DynamoDB, Redis (ElastiCache). **Networking:** **VPC** (private network), subnets (public/private), security groups (stateful firewall), NAT, load balancers (ALB L7, NLB L4), Route 53 DNS, CloudFront CDN. **Messaging:** SQS, SNS, Kinesis/MSK. **Identity:** IAM roles (least privilege). Cloud-agnostic soch: managed service ka fayda operations bachana hai, keemat lock-in aur cost.',
      '## Failure domains: AZ aur Region',
      'Ek **Availability Zone** ek ya zyada alag datacenters hain (alag power, network) ek region ke andar; **Region** bhaugolik area. Design: app ko **kam se kam 2-3 AZs** mein replicate karo (load balancer saari AZ ko traffic deta hai, DB Multi-AZ standby ke saath): AZ ka failure survive. **Multi-region:** region-level outage ke liye aur global users ke liye latency: active-passive (DR) ya active-active (data replication aur conflict ki jatilta). Cross-region data transfer mehnga aur slow (replication lag). Poora region fail bahut rare hai, isliye zyadatar apps ke liye multi-AZ kaafi hai aur multi-region ek business decision hai.',
      '## Infrastructure as Code aur deployment',
      '**IaC** (Terraform, CloudFormation, Pulumi): infrastructure ko code mein likho, version control mein rakho, review karo, aur repeatable banao (manual console clicks nahi). **GitOps:** cluster ki desired state git mein, aur ArgoCD/Flux use apply karte hain. **CI/CD:** har commit par build, test, image scan, deploy. **Deployment strategies:** rolling, **blue-green** (do environments, switch), **canary** (1% -> 10% -> 100% metrics dekhte hue), **feature flags** (code deploy aur feature release alag), aur automatic **rollback** on error-rate spike. **Immutable infrastructure:** server patch nahi, naya image deploy karo.',
      '## Cost ek design constraint hai',
      'Compute (right-size, spot/preemptible instances fault-tolerant kaam ke liye, reserved/savings plans steady load ke liye), storage tiers (hot/warm/cold-archive), **data transfer** (egress mehnga: cross-AZ aur internet), caching/CDN se origin load kam, aur observability ki lagat (logs ka volume). **FinOps:** tags se cost attribution, budgets/alerts. Interview mein cost ka ek vaakya senior signal hai.',
      '> Infra ka sabse bada sabak: apna system **cattle, not pets** ki tarah banao: koi bhi instance replaceable ho, scale automatic ho, aur sab kuch code mein defined ho.',
    ] },
];
