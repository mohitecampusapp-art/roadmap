import { c, d, o } from './h.js';

// System Design Masterclass, part 1: fundamentals aur building blocks (chapters 1-8)
export default [
  { title: '1. Approach, requirements aur numbers', def: 'System design is the process of defining the architecture, components, data flow and trade-offs of a system so that it meets functional requirements and non-functional goals such as scale, latency and availability.',
    lines: [
      '## Interview mein 45 minute ka plan',
      d(`
 0-5 min    Requirements: kya banana hai, kya nahi (scope)
 5-10 min   Estimation: users, QPS, storage, bandwidth
 10-15 min  API aur data model
 15-30 min  High-level diagram, phir data flow
 30-40 min  Deep dive: bottleneck, scaling, failure
 40-45 min  Trade-offs, monitoring, aage kya`),
      '- Pehle **sawal poochho**, seedha diagram mat banao. Interviewer ko dikhana hai ki tum ambiguity sambhalte ho.',
      '## Functional vs non-functional requirements',
      '- **Functional:** system kya kare (post tweet, follow, timeline dekho). **Non-functional (NFR):** kitna tez, kitna available, kitna consistent, kitna scale.',
      '- Hamesha pucho: users kitne (DAU), read-heavy ya write-heavy, latency target, consistency chahiye ya eventual chalega, data kitne saal rakhna hai, global ya ek region.',
      '## Availability: "nines" ka matlab',
      d(`
 Availability   Downtime / saal     Downtime / mahina
 99%     (2 nines)   3.65 din         7.3 ghante
 99.9%   (3 nines)   8.77 ghante      43.8 minute
 99.99%  (4 nines)   52.6 minute      4.4 minute
 99.999% (5 nines)   5.26 minute      26 second`),
      '- Series mein do components 99.9% ke hon to total 99.9% x 99.9% = lagbhag 99.8%. Parallel (redundant) mein availability badhti hai: 1 - (1-0.999)^2 = 99.9999%.',
      '## Latency aur throughput',
      '- **Latency:** ek request ka time (ms). **Throughput:** per second kitni requests (QPS/RPS). Percentiles dekho: p50 average, **p99** worst 1% users ka experience.',
      '## Latency numbers jo yaad rakhne chahiye',
      d(`
 L1 cache reference          ~1 ns
 RAM reference               ~100 ns
 SSD random read             ~100 microsec
 Same datacenter round trip  ~0.5 ms
 HDD seek                    ~10 ms
 Cross-continent round trip  ~150 ms`),
      '- Seekh: memory disk se ~1000x tez, network disk se bhi slow. Isliye cache aur data locality.',
      '## Scalability: vertical vs horizontal',
      '- **Vertical:** bada server (limit hai, single point of failure). **Horizontal:** zyada servers (stateless app + load balancer). Interviews mein horizontal ko prefer karo.',
      '> Tip: har decision ke saath trade-off bolo: "Cache se read tez hoga, par stale data ka risk aur invalidation ki complexity aayegi."',
    ] },
  { title: '2. Back-of-envelope estimation', def: 'Back-of-envelope estimation uses rough arithmetic on users, requests, data size and bandwidth to size a system and justify design choices before building it.',
    lines: [
      '## Yaad rakho',
      d(`
 1 din      = 86,400 sec  (~100K, estimation ke liye)
 1 mahina   = ~2.5 million sec
 1 KB = 10^3, 1 MB = 10^6, 1 GB = 10^9, 1 TB = 10^12 bytes
 1 million  req/day  = ~12 QPS
 1 billion  req/day  = ~11,600 QPS`),
      '## Formula',
      '- **QPS** = users x actions per user per day / 86,400. **Peak QPS** = average x 2 (ya 3).',
      '- **Storage** = naye records per day x size x din x replication factor (aksar 3).',
      '- **Bandwidth** = QPS x response size. **Servers** = peak QPS / ek server ka QPS (maan lo ~1000-5000 app logic ke hisaab se).',
      '## Worked example: Twitter jaisa system',
      c(`
dau = 200_000_000
tweets_per_user = 2
reads_per_user = 100
write_qps = dau * tweets_per_user / 86400
read_qps = dau * reads_per_user / 86400
print(round(write_qps), round(read_qps), round(read_qps * 2))`),
      o('4630 231481 462963'),
      c(`
per_day_gb = 4e8 * 300 / 1e9      # 400M tweets x 300 bytes
year_tb = per_day_gb * 365 / 1000
print(per_day_gb, year_tb)`),
      o('120.0 43.8'),
      '- Nateeja: **read-heavy (50:1)**, ~460K peak read QPS, text ke liye ~44 TB/saal (media alag, object storage mein). Isliye: cache + CDN + read replicas zaroori.',
      '## Media ka estimate',
      '- Agar 10% tweets mein 200 KB image: 4e7 x 200 KB = 8 TB/din. Media ko **object storage (S3) + CDN** mein rakho, DB mein nahi.',
      '## Memory (cache) sizing',
      '- 80/20 rule: 20% data 80% traffic deta hai. Daily read data ka 20% cache kar lo.',
      '> Interview mein exact number nahi, **order of magnitude** aur tumhari reasoning matter karti hai. Assumptions zor se bolo.',
    ] },
  { title: '3. Networking: DNS, CDN, Load Balancer, Gateway', def: 'Traffic enters a large system through DNS, a CDN, a load balancer and an API gateway, which route, secure and distribute requests across many servers.',
    lines: [
      '## Request ka safar',
      d(`
 Browser -> DNS (domain -> IP) -> CDN (static: image/js/video)
         -> Load Balancer -> API Gateway -> App servers -> Cache/DB`),
      '## DNS',
      '- Domain ko IP mein badalta hai. **GeoDNS / latency routing:** user ko nazdeeki region bhejta hai. TTL chhota rakho failover ke liye.',
      '## CDN (Content Delivery Network)',
      '- Edge servers duniya bhar mein static content cache karte hain: user ke nazdeek se serve, origin par load kam. **Pull CDN:** pehli request par origin se laata hai. **Push CDN:** tum upload karte ho. Cache-Control headers aur versioned file names (app.v123.js) se invalidation.',
      '## Load balancer',
'^ img/load-balancer.png | Load balancer kai servers ke aage baithkar clients ki requests baant deta hai | Wikimedia Commons, CC BY-SA 4.0',
      '- Traffic ko servers mein baantta hai + health check karke kharab server hata deta hai.',
      '- **L4 (transport):** IP/port dekhta hai, bahut tez. **L7 (application):** URL, header, cookie dekh kar route (e.g. /api -> service A), SSL termination, sticky sessions.',
      '## Algorithms',
      '- **Round robin:** baari baari. **Weighted:** bade server ko zyada. **Least connections:** jis par kam active connections. **IP hash:** same client same server. **Consistent hashing:** cache/shard servers ke liye (neeche).',
      '## Consistent hashing: kyun?',
      '- Normal `hash(key) % N` mein N badalte hi lagbhag saari keys ka server badal jata hai (cache miss ka toofan). Consistent hashing mein keys ring par hoti hain aur node hatne par sirf uski keys aage waale node par jaati hain.',
      d(`
              0
         A(90)   <- k1(50) yahan A ko
   k4(350)        k2(150) -> B(200)
         C(300)  B(200)
              k3(250) -> C(300)`),
      c(`
import bisect
ring = {90: "A", 200: "B", 300: "C"}
def owner(pos, ring):
    points = sorted(ring)
    i = bisect.bisect_left(points, pos)
    return ring[points[i % len(points)]]
keys = {"k1": 50, "k2": 150, "k3": 250, "k4": 350}
print({k: owner(p, ring) for k, p in keys.items()})
del ring[200]          # node B dies
print({k: owner(p, ring) for k, p in keys.items()})`),
      o("{'k1': 'A', 'k2': 'B', 'k3': 'C', 'k4': 'A'}"),
      o("{'k1': 'A', 'k2': 'C', 'k3': 'C', 'k4': 'A'}"),
      '- B mara to sirf k2 ki jagah badli. Real systems mein har node ke **virtual nodes** (100+) rakhte hain taaki load barabar bante.',
      '## API Gateway',
      '- Single entry point: authentication, rate limiting, routing, request/response transform, logging. Microservices ke saamne lagta hai. **Reverse proxy:** servers ke aage proxy (Nginx).',
      '## Health checks aur failover',
      '- LB har few seconds par /health hit karta hai. Fail hone par server rotation se bahar. LB khud single point of failure na bane: **active-passive pair** ya cloud managed LB.',
    ] },
  { title: '4. Databases: storage, replication, sharding, CAP', def: 'Distributed data design chooses a storage model, replicates data for availability, partitions it for scale and accepts trade-offs between consistency, availability and partition tolerance (CAP).',
    lines: [
      '## SQL ya NoSQL kab?',
      d(`
 SQL (Postgres, MySQL)     joins, transactions (ACID), strong schema, structured
 Key-value (Redis, Dynamo) bahut tez lookup, simple access pattern, cache/session
 Document (MongoDB)        flexible schema, nested data, product catalog
 Wide-column (Cassandra)   huge write throughput, time series, multi-region
 Graph (Neo4j)             relationships: social graph, recommendation
 Search (Elasticsearch)    full-text search, filters, logs`),
      '- Default: **SQL se shuru**, jab scale ya access pattern force kare tab NoSQL. Polyglot persistence bhi common hai.',
      '## Indexing: B-tree vs LSM tree',
      '- **B-tree** (Postgres/MySQL): read tez, in-place update, random write thoda mehnga. **LSM tree** (Cassandra, RocksDB): writes memory (memtable) mein, phir sorted files (SSTable) flush + compaction: write bahut tez, read thoda zyada kaam.',
      '- Index se read tez par har write par index update: zyada index = slow write + zyada storage.',
      '## Replication',
      d(`
 Leader-Follower:   writes -> Leader --async/sync--> Follower1, Follower2
                    reads  -> Followers (read scaling)
 Multi-leader:      do region mein leader, conflict resolve karna padta hai
 Leaderless:        Dynamo/Cassandra: quorum W + R > N`),
      '- **Sync replication:** durable par slow. **Async:** tez par leader marne par data loss ya **replication lag** (stale read). Read-your-writes ke liye apne latest write ke baad leader se padho.',
      '- **Quorum:** N replicas, W writes confirm, R reads. W + R > N to read hamesha latest write dekhta hai (e.g. N=3, W=2, R=2).',
      '## Sharding (partitioning)',
      '- Data ko kai machines mein baantna jab ek DB mein na sama sake.',
      '- **Range:** user_id 1-1M shard1... (range queries tez, par hotspot). **Hash:** hash(key) % N (barabar, par range query mushkil, resharding mushkil -> consistent hashing). **Directory:** lookup service batati hai kaunsa shard.',
      '- Dikkatein: **cross-shard joins/transactions**, **hot keys** (celebrity user), **resharding**. Shard key sochke chuno: high cardinality, even distribution, query pattern ke hisaab se.',
      '## Transactions aur isolation',
      '- **ACID:** Atomicity, Consistency, Isolation, Durability. Isolation levels: Read Committed -> Repeatable Read -> Serializable (zyada safe, zyada slow). Distributed transactions: 2PC (blocking) ya **Saga** (compensating steps).',
      '## CAP theorem',
      '- Network **P**artition ke time tum **C**onsistency ya **A**vailability mein se ek chun sakte ho. CP: partition mein kuch requests reject (banking). AP: stale data par chalte raho (feed, likes).',
      '- **PACELC:** partition nahi bhi ho to **L**atency vs **C**onsistency ka trade-off rehta hai.',
      '## Consistency models',
      '- **Strong:** hamesha latest. **Eventual:** thodi der mein sab replicas same. **Causal / read-your-writes / monotonic reads:** beech ke guarantees.',
      '> Interview line: "Likes count ke liye eventual consistency theek hai, payment balance ke liye strong consistency chahiye."',
    ] },
  { title: '5. Caching in depth', def: 'Caching stores frequently accessed data in fast storage close to the consumer to cut latency and database load, at the cost of staleness and invalidation complexity.',
    lines: [
      '## Cache kahan lagta hai',
      d(`
 Client cache -> CDN -> API gateway cache -> App (local) cache -> Redis/Memcached -> DB`),
      '## Patterns',
      '- **Cache-aside (lazy):** app pehle cache dekhta hai, miss par DB se padh kar cache mein daalta hai. Sabse common.',
      '- **Read-through:** cache layer khud DB se laata hai. **Write-through:** write cache + DB dono mein (consistent, slow write). **Write-back (behind):** cache mein likho, baad mein DB mein (tez, data-loss risk). **Write-around:** DB mein likho, cache skip.',
      d(`
 Cache-aside:
   get(key): v = cache.get(key)
             if v is None: v = db.read(key); cache.set(key, v, ttl)
             return v
   update:   db.write(...); cache.delete(key)    <- delete, update nahi`),
      '## Eviction policies',
      '- **LRU** (least recently used, sabse common), **LFU** (least frequently used), **FIFO**, **TTL** (time se expire).',
      c(`
from collections import OrderedDict
class LRU:
    def __init__(self, cap): self.cap, self.d = cap, OrderedDict()
    def get(self, k):
        if k not in self.d: return None
        self.d.move_to_end(k); return self.d[k]
    def put(self, k, v):
        self.d[k] = v; self.d.move_to_end(k)
        if len(self.d) > self.cap: self.d.popitem(last=False)
c = LRU(2)
c.put("a", 1); c.put("b", 2); c.get("a"); c.put("c", 3)
print(list(c.d), c.get("b"))`),
      o("['a', 'c'] None"),
      '## Famous problems',
      '- **Cache invalidation:** data badalte hi cache purana. Short TTL, write par delete, event-based invalidation.',
      '- **Cache stampede (thundering herd):** popular key expire hote hi hazaaron requests DB par. Fix: lock/single-flight, TTL mein random jitter, background refresh.',
      '- **Cache penetration:** jo key exist hi nahi karti uski baar baar requests. Fix: null value cache karo ya Bloom filter.',
      '- **Hot key:** ek key par load. Fix: local cache, key ko replicate (key#1..#N).',
      '## Redis kya deta hai',
      '- Strings, hashes, lists, sets, **sorted sets** (leaderboard), pub/sub, streams, TTL, atomic INCR (counter, rate limit). Single-threaded, in-memory, optional persistence (RDB/AOF), cluster mode sharding.',
      '> Rule: cache sirf read-heavy, kam badalne wale data ke liye. Source of truth hamesha DB.',
    ] },
  { title: '6. Async: queues, Kafka, delivery guarantees', def: 'Message queues and event logs decouple producers from consumers, smooth traffic spikes and enable asynchronous, reliable processing, at the cost of eventual consistency and the need for idempotent consumers.',
    lines: [
      '## Queue kyun?',
      '- Slow kaam (email, video encode, report) user ko wait karwaye bina background mein. Spike aaye to queue buffer karti hai. Producer aur consumer alag scale hote hain.',
      d(`
 API --> [ Queue ] --> Worker 1
                  \\--> Worker 2        (har message ek worker ko: work queue)

 Publisher --> Topic --> Subscriber A, B, C   (har subscriber ko copy: pub/sub)`),
      '## Kafka (distributed log) basics',
      '- **Topic** -> kai **partitions** (ordered, append-only log). Ek partition ke andar order guaranteed, partitions ke beech nahi. Message ki **key** se partition chunte hain (same user = same partition).',
      '- **Consumer group:** group ke consumers partitions baant lete hain (parallelism = partitions). Har consumer apna **offset** track karta hai, purane messages dobara padh sakte hain (replay). Retention days tak data rehta hai.',
      d(`
 Topic orders:  P0: m1 m4 m7        Consumer group G1:
                P1: m2 m5 m8   -->    C1 <- P0,  C2 <- P1,  C3 <- P2
                P2: m3 m6 m9`),
      '## Delivery semantics',
      '- **At-most-once:** kho sakta hai, duplicate nahi. **At-least-once:** kho nahi, duplicate ho sakta hai (default). **Exactly-once:** practically = at-least-once + **idempotent** processing.',
      '## Idempotency (sabse zaroori)',
      c(`
seen = set()
balance = 0
def handle(msg):
    global balance
    if msg["id"] in seen: return
    seen.add(msg["id"]); balance += msg["amt"]
for m in [{"id": 1, "amt": 50}, {"id": 2, "amt": 30}, {"id": 1, "amt": 50}]:
    handle(m)
print(balance)`),
      o('80'),
      '- Duplicate message (id 1 dobara) ignore hua. Real mein seen-ids DB table mein unique constraint ke saath.',
      '## Reliability patterns',
      '- **Dead letter queue (DLQ):** baar baar fail hone wale messages alag queue mein. **Retry with backoff.** **Outbox pattern:** DB write aur event publish ek hi transaction mein (outbox table), phir relay Kafka mein bheje: dual-write bug se bachata hai.',
      '- **Saga:** multi-service transaction = local transactions ki chain + fail par compensation (refund). Orchestration (ek coordinator) ya choreography (events).',
      '## Kab kya',
      '- RabbitMQ/SQS: task queue, complex routing. Kafka: high-throughput event streaming, replay, analytics, multiple consumers.',
      '- **Backpressure:** consumer slow ho to queue badhti hai: lag monitor karo, consumers badhao, ya producers ko throttle.',
    ] },
  { title: '7. Building-block algorithms (rate limit, IDs, Bloom, geo)', def: 'A handful of reusable algorithms recur in system design: rate limiting, unique ID generation, Bloom filters, geospatial indexing and probabilistic counting.',
    lines: [
      '## Rate limiting algorithms',
      '- **Token bucket:** bucket mein tokens (rate se bharte, capacity tak). Request = 1 token. Burst allow, average rate control. Sabse popular.',
      '- **Leaky bucket:** queue jaisa, fixed rate se nikalta hai (smooth output). **Fixed window counter:** simple par window edge par 2x burst. **Sliding window log:** exact par memory heavy. **Sliding window counter:** dono ka approximate balance.',
      c(`
class TokenBucket:
    def __init__(self, rate, cap):
        self.rate, self.cap = rate, cap
        self.tokens, self.t = cap, 0.0
    def allow(self, now):
        self.tokens = min(self.cap, self.tokens + (now - self.t) * self.rate)
        self.t = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
b = TokenBucket(rate=1, cap=3)      # 1 token/sec, burst 3
print([b.allow(0) for _ in range(5)])
print(b.allow(1.0), b.allow(1.0))`),
      o('[True, True, True, False, False]'),
      o('True False'),
      '- Distributed mein counter **Redis** mein (INCR + EXPIRE ya Lua script atomic).',
      '## Unique ID generation',
      '- Auto-increment ek DB par bottleneck. UUID (128-bit) random, index ke liye bada aur sorted nahi. **Snowflake:** 64-bit = timestamp (41 bit) + machine id (10 bit) + sequence (12 bit): roughly sorted by time, bina coordination ke.',
      c(`
def snowflake(ts_ms, machine, seq):
    return (ts_ms << 22) | (machine << 12) | seq
i = snowflake(1000, 5, 7)
print(i, i >> 22, (i >> 12) & 0x3FF, i & 0xFFF)`),
      o('4194324487 1000 5 7'),
      '## Bloom filter',
      '- Set membership ka chhota probabilistic structure: **"pakka nahi hai"** ya **"shayad hai"**. False positive ho sakta hai, false negative kabhi nahi. Use: DB hit se pehle check (cache penetration), crawler visited URLs, spell check.',
      c(`
size = 16
def hashes(x): return [sum(map(ord, x)) % size, (len(x) * 7) % size]
bits = [0] * size
for w in ["cat", "dog"]:
    for h in hashes(w): bits[h] = 1
print(sorted(h for h in range(size) if bits[h]))
print(all(bits[h] for h in hashes("cat")), all(bits[h] for h in hashes("bird")))`),
      o('[5, 8, 10]'),
      o('True False'),
      '## Geospatial: geohash aur quadtree',
      '- **Geohash:** lat/long ko string mein encode, common prefix = nazdeeki (neighbours bhi check karo). **Quadtree:** map ko 4 mein recursively todta hai jahan density zyada (Uber/Yelp nearby search). **S2/H3:** sphere cells.',
      '## Probabilistic counting',
      '- **HyperLogLog:** unique count (DAU) ~1% error se sirf KB memory mein. **Count-Min Sketch:** frequency/top-K approx. **Heartbeat/Gossip:** nodes ek dusre ko alive batate hain.',
      '## Consensus aur leader election',
      '- Kai nodes ko ek value par agree karna: **Raft / Paxos** (majority quorum). Use: leader election, config store (etcd, ZooKeeper). Majority chahiye: 5 nodes mein 2 fail tak theek.',
    ] },
  { title: '8. Reliability, security aur observability', def: 'Reliable systems assume that components fail and use redundancy, timeouts, retries, circuit breakers, graceful degradation and monitoring so that failures stay contained and recoverable.',
    lines: [
      '## Failure ke liye design',
      '- Hardware, network, deploy, dependency, traffic spike: sab fail honge. **Single point of failure (SPOF)** dhoondo aur redundancy do (multi-AZ, multi-region).',
      '## Timeouts, retries, backoff, jitter',
      '- Har network call par **timeout**. Retry **exponential backoff + jitter** ke saath (nahi to sab ek saath retry karke server gira dete hain). Sirf **idempotent** requests retry.',
      c(`
def delays(base, n, cap):
    return [min(cap, base * 2 ** i) for i in range(n)]
print(delays(0.1, 6, 2))`),
      o('[0.1, 0.2, 0.4, 0.8, 1.6, 2]'),
      '## Circuit breaker aur bulkhead',
      d(`
 CLOSED --(failures > threshold)--> OPEN (fast fail, call nahi)
   ^                                  |
   +--- HALF-OPEN (kuch test calls) <-+  (timeout ke baad)`),
      '- Circuit breaker kharab dependency par calls roak deta hai taaki cascade failure na ho. **Bulkhead:** resources ko pools mein baanto (ek dependency sab threads na kha jaye). **Load shedding:** overload mein kam important requests reject.',
      '## Graceful degradation',
      '- Recommendation service down ho to generic popular list dikhao, page error nahi.',
      '## Multi-region aur disaster recovery',
      '- **RPO** (kitna data kho sakte ho), **RTO** (kitni der mein wapas). Active-passive (sasta, failover) vs active-active (mehnga, conflict handling). Backups ka restore test karo.',
      '## Deployment safety',
      '- **Blue-green:** do environments, traffic switch. **Canary:** pehle 1-5% users. **Feature flags**, tez rollback, DB migrations backward-compatible.',
      '## Observability: logs, metrics, traces',
      '- **Metrics:** golden signals = latency, traffic, errors, saturation. **Logs:** structured + correlation id. **Traces:** request ka poora safar (OpenTelemetry). **SLI** (measured, e.g. success rate), **SLO** (target, 99.9%), **SLA** (contract), **error budget**.',
      '## Security basics',
      '- HTTPS/TLS, authN (OAuth/JWT) aur authZ (RBAC), input validation, secrets manager, encryption at rest, least privilege, rate limit + WAF, audit logs, PII ka dhyan (GDPR).',
      '> Interview: "Failure kaise handle hoga?" poochne par timeouts, retries, circuit breaker, replicas, multi-AZ aur monitoring/alerts ki baat karo.',
    ] },
];
