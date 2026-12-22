import { c, d, o } from './h.js';

export default {
  title: 'Architecture and Scalability (A to Z)',
  intro: 'High-level design (HLD), microservices, distributed systems, load balancing aur scalability/performance, architecture diagrams ke saath. System design interview ke liye "System Design" guide bhi dekho.',
  chapters: [
    { title: '1. High-Level Design (HLD)', def: 'High-level design describes the overall architecture of a system: its major components, how they communicate, where data is stored and how it scales, without going into class-level detail.',
      lines: [
        '## HLD vs LLD',
        '- **HLD:** services, databases, queues, caches, APIs, data flow, scale (box-and-arrow). **LLD:** ek component ke andar classes aur methods.',
        '## Standard blocks',
        d(`
 Users -> CDN -> Load Balancer -> API Gateway -> [ App servers ] -> Cache (Redis)
                                                      |   |             |
                                                      |   +--> Queue -> Workers
                                                      v
                                                Database (primary + replicas)
                                                Object storage (S3)  |  Search (Elastic)`),
        '## HLD ka process',
        '- 1) **Requirements** (functional + NFR), 2) **Estimate** (users, QPS, storage), 3) **API** design, 4) **Data model**, 5) **High-level diagram**, 6) **Deep dive** (bottleneck), 7) **Trade-offs**, failure, monitoring.',
        '## Example: URL shortener',
        d(`
 Client --POST /shorten--> API --> ID generator (base62)  --> DB (id, long_url, created)
 Client --GET /aZ3k------> API --> Cache(Redis) hit? --no--> DB --> 301 redirect
 Scale: read heavy (100:1) -> cache + read replicas; analytics -> Kafka -> warehouse`),
        '## Estimation (back-of-envelope)',
        c(`
users = 100_000_000 ; daily = 10_000_000 new urls/day
write_qps = daily / 86400            # ~115
read_qps = write_qps * 100           # ~11,500
storage_5y = daily * 365 * 5 * 500   # 500 bytes each ~ 9 TB
print(round(write_qps), round(read_qps), round(storage_5y / 1e12, 1))`),
        o('116 11574 9.1'),
        '## Cross-cutting',
        '- Security (authN/Z, TLS), observability, rate limiting, backup/DR, cost, multi-region.',
        '> Interview: framework yaad rakho (requirements -> estimate -> API -> DB -> diagram -> bottlenecks).',
      ] },
    { title: '2. Microservices Architecture', def: 'A microservices architecture splits an application into small, independently deployable services, each owning one business capability and its own data, communicating over the network.',
      lines: [
        '## Monolith vs microservices',
        d(`
 Monolith:   [ UI | Users | Orders | Payments | Search ] ---- ek DB ---- ek deploy

 Microservices:  [Users]--db   [Orders]--db   [Payments]--db   [Search]--index
                    \\_____________ API Gateway / events _____________/`),
        '- **Fayde:** independent deploy/scale, tech freedom, fault isolation, chhoti teams. **Nuksan:** network latency, distributed data, debugging mushkil, operational complexity. Chhote team/product ke liye **monolith se shuru**.',
        '## Communication',
        '- **Sync:** REST/gRPC (simple, coupling). **Async:** events/queue (Kafka, RabbitMQ; decoupled).',
        '## Patterns',
        '- **API Gateway** (single entry, auth, rate limit), **Service discovery**, **Circuit breaker** (baar baar fail hone wali service ko call karna band), **Retry + backoff**, **Saga** (distributed transaction), **Database per service**, **CQRS/Event sourcing**, **Strangler fig** (monolith ko dheere todna), **Sidecar/service mesh**.',
        '## Circuit breaker',
        c(`
import time
class Breaker:
    def __init__(s, limit=3, cool=10): s.fails, s.limit, s.cool, s.opened = 0, limit, cool, 0
    def call(s, fn):
        if s.fails >= s.limit and time.time() - s.opened < s.cool:
            raise RuntimeError("circuit open")       # fail fast
        try:
            r = fn(); s.fails = 0; return r
        except Exception:
            s.fails += 1
            if s.fails >= s.limit: s.opened = time.time()
            raise`),
        '## Saga (order flow)',
        d(`
 Order created -> Payment reserved -> Stock reserved -> Order confirmed
        failure at Stock => compensate: refund payment -> cancel order`),
        '## Data consistency',
        '- Transaction ek DB tak limit; services ke beech **eventual consistency**, **outbox pattern**, idempotent consumers.',
        '> Interview: monolith vs microservices kab, saga, circuit breaker, service communication, data ownership.',
      ] },
    { title: '3. Distributed Systems', def: 'A distributed system is a group of networked computers that work together as one system. It must deal with partial failures, unreliable networks and the trade-offs between consistency, availability and partition tolerance.',
      lines: [
        '## Challenges',
        '- **Network unreliable** (delay, loss), **partial failure** (ek node gira), **no global clock**, concurrency, data replicate.',
        '## CAP theorem',
        d(`
        Consistency
           /\\
          /  \\     partition (P) hoga hi, isliye
         / CP \\    C ya A mein se ek chuno:
        /______\\   CP: Mongo, HBase, ZooKeeper
   Availability --- Partition tolerance   AP: Cassandra, DynamoDB`),
        '## Consistency models',
        '- **Strong** (sab ko latest), **eventual** (kuch der mein sab sync), **causal**, **read-your-writes**. **PACELC:** partition na ho tab bhi latency vs consistency.',
        '## Replication aur sharding',
        d(`
 Leader-Follower:  writes -> Leader --replicate--> Follower1, Follower2 (reads)
 Sharding (partition): user_id % 3 ->  Shard0 | Shard1 | Shard2
 Consistent hashing: ring par nodes, key clockwise nearest node; node add/remove par kam data move`),
        '## Consensus',
        '- Nodes ko ek value par agree karwana: **Paxos / Raft** (leader election, log replication). etcd, ZooKeeper, Consul.',
        '## Time aur ordering',
        '- Physical clocks drift; **logical clocks (Lamport)**, **vector clocks**. Idempotency aur retries ke liye unique IDs (UUID/Snowflake).',
        c(`
# Consistent hashing chhota sa
import bisect, hashlib
class Ring:
    def __init__(s, nodes, vn=50):
        s.keys, s.map = [], {}
        for n in nodes:
            for i in range(vn):
                h = int(hashlib.md5(f"{n}{i}".encode()).hexdigest(), 16)
                s.keys.append(h); s.map[h] = n
        s.keys.sort()
    def get(s, key):
        h = int(hashlib.md5(key.encode()).hexdigest(), 16)
        return s.map[s.keys[bisect.bisect(s.keys, h) % len(s.keys)]]
print(Ring(["A", "B", "C"]).get("user42"))`),
        '## Failure handling',
        '- Timeouts, retries (backoff + jitter), heartbeats, health checks, replication, graceful degradation, chaos testing.',
        '> Interview: CAP, eventual consistency, leader election, consistent hashing, two-phase commit vs saga.',
      ] },
    { title: '4. Load Balancing', def: 'A load balancer distributes incoming requests across multiple servers to improve capacity, availability and latency, using algorithms such as round robin, least connections and consistent hashing.',
      lines: [
        '## Kyun',
        d(`
 Clients -> [ Load Balancer ] -> Server 1
                              -> Server 2     health check fail => traffic bandh
                              -> Server 3`),
        '- Traffic baantna, **single point of failure** hatana, scale out, rolling deploy.',
        '## Algorithms',
        '- **Round robin**, **weighted round robin**, **least connections**, **least response time**, **IP hash / consistent hash** (same user same server), **random**.',
        c(`
import itertools
servers = ["s1", "s2", "s3"]
rr = itertools.cycle(servers)
print([next(rr) for _ in range(5)])

active = {"s1": 5, "s2": 2, "s3": 9}
print(min(active, key=active.get))     # least connections`),
        o("['s1', 's2', 's3', 's1', 's2']"), o('s2'),
        '## L4 vs L7',
        '- **L4 (TCP/UDP):** IP+port dekhta hai, tez. **L7 (HTTP):** URL/headers/cookies dekhta hai: path routing (`/api` -> A, `/img` -> B), SSL termination, caching.',
        '## Health checks, sticky sessions',
        '- Server ki `/health` check; unhealthy hata do. **Sticky session** (cookie) tab jab server par session state ho; behtar stateless banao.',
        '## Nginx config',
        c(`
upstream app { least_conn; server 10.0.0.1:8000; server 10.0.0.2:8000 max_fails=3 fail_timeout=10s; }
server {
  listen 80;
  location /api/ { proxy_pass http://app; }
}`),
        '## LB khud single point of failure?',
        '- Active-passive pair ya managed LB (AWS ALB/NLB), DNS/anycast, multiple regions (global load balancing).',
        '> Interview: LB algorithms, L4 vs L7, sticky sessions, LB ka HA kaise.',
      ] },
    { title: '5. Scalability aur Performance Optimisation', def: 'Scalability is a system\'s ability to handle growing load by adding resources; performance optimisation reduces latency and resource use. Both start with measuring to find the real bottleneck.',
      lines: [
        '## Vertical vs horizontal',
        '- **Vertical (scale up):** badi machine, simple, limit hai. **Horizontal (scale out):** zyada machines, stateless services + load balancer, practically unlimited.',
        '## Scaling ladder',
        d(`
 1 server -> split DB/app -> add cache -> LB + many app servers
   -> DB read replicas -> CDN for static -> queues/async -> shard DB -> multi-region`),
        '## Latency vs throughput',
        '- **Latency:** ek request ka time (p50, **p95, p99** dekho, average nahi). **Throughput:** requests/sec. Little\'s law: concurrency = throughput x latency.',
        '## Pehle measure',
        '- Profiler, APM (Datadog, New Relic), slow query log, flame graph, load test (k6, JMeter, Locust). Guess mat karo.',
        c(`
# locustfile.py
from locust import HttpUser, task, between
class User(HttpUser):
    wait_time = between(1, 2)
    @task
    def home(self): self.client.get("/api/products")`),
        '## Optimisation checklist',
        '- **DB:** indexes, N+1, caching, replicas, pagination. **App:** algorithm complexity, avoid blocking I/O, async, connection pooling. **Network:** CDN, compression (gzip/brotli), HTTP/2, keep-alive. **Frontend:** code splitting, image optimisation, lazy load. **Async:** queue heavy kaam.',
        '## Caching layers',
        d(`
 Browser cache -> CDN -> API gateway cache -> App cache (Redis) -> DB buffer cache`),
        '## Amdahl\'s law aur bottlenecks',
        '- Jo hissa serial hai wahi speedup limit karta hai; sabse bade bottleneck ko pehle theek karo.',
        '## Capacity planning',
        '- Peak traffic estimate x 2-3 headroom, autoscaling, load test, graceful degradation, backpressure/rate limit.',
        '> Interview: system 10x traffic par kaise scale karoge? Pehle bottleneck dhundo (measure), phir cache/replica/shard/async.',
      ] },
  ],
};
