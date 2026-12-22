import { c, d, o } from './h.js';

// System Design Masterclass, part 2: case studies aur interview playbook (chapters 9-18)
export default [
  { title: '9. Case: URL Shortener (TinyURL)', def: 'A URL shortener maps long URLs to short unique codes and redirects visitors, a read-heavy system built around unique ID generation, a key-value store and heavy caching.',
    lines: [
      '## Requirements',
      '- Functional: long URL se short URL banao, short URL par redirect, optional custom alias, expiry, click analytics. NFR: highly available, redirect < 50 ms, **read:write = 100:1**, short link guess na ho sake.',
      '## Estimation',
      '- 100M new URLs/mahina = ~40 write QPS, ~4000 read QPS (peak 8000). 5 saal x 100M x 12 = 6B URLs x 500 bytes = **~3 TB**. Short code 7 chars base62: 62^7 = 3.5 trillion combinations, kaafi.',
      '## API',
      c(`
POST /api/v1/shorten   {"long_url": "...", "alias": "my-link", "ttl_days": 30}  -> {"short": "https://sho.rt/aZ3k9Q1"}
GET  /{code}           -> 301/302 redirect to long_url`),
      '- **301** permanent (browser cache karta hai, analytics miss) vs **302** temporary (har baar hit, analytics ok).',
      '## Short code kaise banayein',
      '- **Option A: hash (MD5/SHA) ka pehla 7 char:** collision ho sakta hai, check + retry. **Option B: counter + base62:** collision nahi, par predictable (security) aur counter distributed chahiye. **Option C: pehle se key generation service (KGS)** unique keys bana kar DB mein rakhe, app batch le jaye: tez, collision-free.',
      c(`
chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
def b62(n):
    s = ""
    while n:
        n, r = divmod(n, 62)
        s = chars[r] + s
    return s or "0"
print(b62(125), b62(1_000_000_000), 62 ** 7)`),
      o('21 15FTGg 3521614606208'),
      '## Data model',
      d(`
 urls(code PK, long_url, user_id, created_at, expires_at)
 clicks(code, ts, country, device)   <- analytics alag store (Kafka -> warehouse)`),
      '- Access pattern sirf key lookup: **key-value store** (DynamoDB/Cassandra) ya sharded SQL. Shard key = code.',
      '## Architecture',
      d(`
 Client -> CDN/LB -> App servers -> Redis cache (code -> long_url)
                          | miss                |
                          v                     |
                        DB (sharded, replicated) <-+
 App -> Kafka (click event) -> Analytics workers -> warehouse`),
      '## Deep dive',
      '- **Cache:** top 20% links Redis mein (LRU), hit ratio 90%+. **Expiry:** lazy delete read par + cleanup job. **Abuse:** rate limit per IP, malware URL check. **Custom alias:** unique constraint, conflict par error.',
      '> Trade-off: 301 vs 302, KGS ka extra component vs collision handling, strong vs eventual consistency (nayi link turant kaam kare to leader se read).',
    ] },
  { title: '10. Case: Distributed Rate Limiter', def: 'A distributed rate limiter caps how many requests a client may make in a time window across many servers, typically using a shared atomic counter store such as Redis with a token bucket or sliding window.',
    lines: [
      '## Requirements',
      '- Per user/IP/API key limit (e.g. 100 req/min), **bahut kam latency overhead**, distributed servers ke across accurate, fail hone par decision (fail-open ya fail-closed), clear error: **HTTP 429** + Retry-After header.',
      '## Kahan lagayein',
      d(`
 Client -> [API Gateway / middleware: Rate limiter] -> Services
                       |
                    Redis (counters / buckets)
                    Rules store (config: limit per endpoint/tier)`),
      '- Gateway par (centralized, sabse aam) ya har service ke andar (library). Client-side limit trust nahi karte.',
      '## Algorithm chunav',
      '- **Token bucket:** burst allow, memory kam (2 numbers per key). **Sliding window counter:** smooth, boundary burst nahi. **Fixed window:** simple par edge par 2x. Production mein token bucket / sliding window counter.',
      '## Redis mein atomic implementation',
      c(`
-- Lua script (atomic): fixed window counter
local c = redis.call("INCR", KEYS[1])
if c == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end
return c   -- app: if c > limit then reject 429`),
      '- INCR + EXPIRE do alag commands ho to race ho sakti hai; **Lua script ya MULTI** se atomic banao.',
      '## Distributed challenges',
      '- **Race conditions:** atomic ops. **Synchronization:** ek hi Redis cluster, ya local approximate counters + periodic sync (thoda inaccurate par tez). **Multi-region:** per-region limits ya eventual sync.',
      '- **Hot key:** ek bada customer: shard counters ya local pre-aggregation. **Redis down:** fail-open (availability) vs fail-closed (security): business decide kare.',
      '## Response headers',
      c(`
HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
Retry-After: 30`),
      '> Aur jodo: tiers (free/pro limits), allow-list, shadow mode (pehle sirf log karo), dashboards aur alerts.',
    ] },
  { title: '11. Case: Chat System (WhatsApp / Messenger)', def: 'A chat system delivers messages in near real time over persistent connections such as WebSockets, stores history reliably, tracks presence and read receipts, and scales through sharded connection servers.',
    lines: [
      '## Requirements',
      '- 1-to-1 aur group chat (max ~500), online/offline status, message delivery + read receipts (sent/delivered/read), media share, multi-device sync, push notification offline users ko. Latency < 200 ms, messages **lose nahi hone chahiye**, per-chat ordering.',
      '## Estimation',
      '- 500M DAU x 40 msg = 20B msg/din = ~230K QPS. 100 bytes/msg = 2 TB/din text. Concurrent connections ~100M+ -> ek server ~50K connections => 2000+ chat servers.',
      '## Protocol: kyun WebSocket',
      '- HTTP polling wasteful; **WebSocket** ek persistent full-duplex connection: server turant push kar sakta hai. Fallback: long polling.',
      '## Architecture',
      d(`
 Client A <==WebSocket==> Chat Server 1 --+
                                           |--> Message Queue/Kafka --> Chat Server 2 <==WS==> Client B
 Session service (user -> kaunsa chat server)      |
 Presence service (Redis, heartbeat)               +--> Message DB (Cassandra/HBase)
 Push service (APNs/FCM) for offline users         +--> Media -> S3 + CDN`),
      '## Message flow (1-to-1)',
      d(`
 1. A sends msg (id, chat_id, text) -> Chat Server 1
 2. Server ID generate (time-sortable) + DB/queue mein save (durability)
 3. Session service se B ka server dhoondo
 4. B online: usi server se WS push, B ack deta hai (delivered)
 5. B offline: push notification + DB mein unread, reconnect par sync`),
      '## Data model',
      d(`
 messages(chat_id PK, message_id CK(time-sorted), sender_id, body, type, created_at)
   -> partition key chat_id: ek chat ka history ek partition, range scan tez
 chats / group_members(chat_id, user_id), user_inbox for unread counters`),
      '- Cassandra/HBase: heavy writes, time-ordered rows. Recent chats cache mein.',
      '## Group chat',
      '- Chhote group: message ko har member ke inbox/connection par fan-out. Bade group/channel: ek message store, members apna cursor (last_read_id) rakhte hain.',
      '## Presence, ordering, multi-device',
      '- **Presence:** client har ~5 sec heartbeat, Redis TTL key online:user. Last-seen lazily. Bade fan-out se bachne ke liye sirf visible contacts ko batao.',
      '- **Ordering:** per-chat sequence number ya monotonically increasing message_id. **Idempotency:** client message id se duplicate drop. **Multi-device:** har device ka cursor, server sab device ko deliver kare.',
      '- **End-to-end encryption:** Signal protocol; server sirf ciphertext dekhta hai.',
      '> Trade-offs: push model (fan-out on write) vs pull (cursor), ordering vs availability, kitni history server par rakhni (retention/privacy).',
    ] },
  { title: '12. Case: News Feed / Twitter Timeline', def: 'A news feed system assembles a personalised timeline of followed users\' posts, balancing fan-out on write (precompute feeds) and fan-out on read (compute at request time), usually with a hybrid for celebrity accounts.',
    lines: [
      '## Requirements',
      '- Post banao, follow/unfollow, home timeline (reverse chronological ya ranked), media, like/comment. Timeline load < 200 ms, highly available, eventual consistency theek. **Read-heavy** (50-100:1).',
      '## Do approaches',
      d(`
 Fan-out on WRITE (push):  user post kare -> followers ki feed lists mein turant daal do
     + read bahut tez (feed pehle se ready)
     - celebrity (10M followers) ke post par 10M writes: slow, wasteful
 Fan-out on READ (pull):   feed maangne par following ke recent posts merge karo
     + write sasta, celebrity ok
     - read slow (kai users ka merge)
 HYBRID: normal users = push, celebrities = pull (read time par merge)`),
      '## Architecture',
      d(`
 Post Service --> Posts DB (sharded by user_id) + Media (S3/CDN)
       |
       +--> Kafka --> Fan-out workers --> Feed cache (Redis list per user: post ids, latest ~800)
 Feed Service:  feed:user = Redis ids  +  celebrity posts (pull)  -> hydrate (users/posts cache) -> rank -> return
 Graph Service: followers / following (adjacency lists)`),
      '## Fan-out ka hisaab',
      '- Average 200 followers x 4630 posts/sec = ~1M feed writes/sec: async workers + batch Redis pipelines. Celebrity threshold (e.g. > 100K followers) par push band.',
      '## Feed data model',
      '- Redis: LPUSH feed:{user} post_id + LTRIM (sirf latest N). Feed mein **sirf IDs**, post content alag **hydration** (multi-get cache). Pagination **cursor-based** (last_post_id), offset nahi.',
      '## Ranking',
      '- Chronological ya ML ranking: recency, affinity (kitna interact), engagement, content type. Candidate generation -> ranking model -> filtering (blocked/seen).',
      '## Dusre sawal',
      '- **Likes/comments count:** eventual consistent counters (Redis + async DB), sharded counters hot post ke liye. **Delete post:** feed se lazy remove. **Cold start:** naye user ko trending/suggested.',
      '> Interview focus: push vs pull vs hybrid, celebrity problem, cache design, pagination aur consistency trade-off.',
    ] },
  { title: '13. Case: Notification System', def: 'A notification system accepts events from many services and delivers push, SMS, email and in-app messages reliably, respecting user preferences, rate limits and provider failures.',
    lines: [
      '## Requirements',
      '- Channels: mobile push (APNs/FCM), SMS, email, in-app. Soft real-time, **no duplicate/no loss** (as much as possible), user preferences/opt-out, scheduling, millions/din, spike (sale, OTP).',
      '## Architecture',
      d(`
 Services (order, auth, marketing)
        | event / API call
        v
 Notification Service -> validate, template, preferences, dedupe, rate limit
        v
   Kafka topics:  push | sms | email           (channel wise queue)
        v                 v        v
   Push workers     SMS workers   Email workers  -> 3rd party (FCM/APNs, Twilio, SES)
        |
        +--> retry queue / DLQ  +  Delivery log DB (status, timestamps)`),
      '## Important design points',
      '- **Alag queue per channel** aur priority (OTP > marketing): marketing spike OTP ko slow na kare.',
      '- **Idempotency key** per notification: retry par duplicate nahi. **Deduplication window.**',
      '- **User preferences / DND:** quiet hours, channel opt-out, unsubscribe link (law).',
      '- **Templates + localization:** template id + variables; i18n.',
      '- **Third-party failures:** retry exponential backoff, provider fallback (SMS provider A fail -> B), circuit breaker.',
      '- **Rate limiting per user** (spam na ho) aur per provider (quota).',
      '- **Tracking:** sent, delivered, opened, clicked via webhooks -> analytics.',
      '## Data model',
      d(`
 notifications(id, user_id, channel, template_id, payload, status, created_at, sent_at)
 preferences(user_id, channel, enabled, quiet_hours)
 device_tokens(user_id, platform, token, last_seen)   <- invalid token cleanup`),
      '## Scheduling',
      '- Delayed jobs: scheduler (cron / delayed queue / sorted set by timestamp) jo time aate hi queue mein daale.',
      '> Trade-offs: at-least-once + idempotency vs exactly-once, push vs pull (client poll), cost (SMS mehnga) isliye push/email pehle.',
    ] },
  { title: '14. Case: Video Streaming and File Storage (YouTube, Dropbox)', def: 'Video platforms upload, transcode into multiple resolutions and stream via adaptive bitrate through a CDN, while file storage services chunk, deduplicate and sync files across devices.',
    lines: [
      '## YouTube / Netflix: requirements',
      '- Video upload, stream (smooth, buffering kam), search, recommendations, views/likes. **Read-heavy**, storage + bandwidth enormous. Estimation: 500 hours video/min upload, 1B hours/din watch = petabytes + Tbps bandwidth: **CDN zaroori**.',
      '## Upload pipeline',
      d(`
 Client -> (chunked/resumable upload) -> Object storage (raw)
        -> Queue -> Transcoding workers (DAG: split -> encode 240p..4K, H.264/AV1 -> package HLS/DASH, thumbnails, audio)
        -> Processed storage -> CDN  +  Metadata DB (video id, title, status)
 Moderation/copyright check parallel (ML)`),
      '- **Transcoding** parallel chunks mein (fast), multiple resolutions/codecs kyunki devices aur bandwidth alag hain.',
      '## Streaming: adaptive bitrate (ABR)',
      '- Video chhote segments (2-10 sec) mein, har quality ka. **HLS/DASH:** player bandwidth dekh kar segment quality badalta rehta hai: buffering kam. Manifest file segments ki list deti hai.',
      d(`
 Player <-- manifest.m3u8 -- CDN edge (popular videos cached)
        <-- 720p segment_001.ts ... (network slow: 360p par switch)
 Cache miss -> regional cache -> origin storage`),
      '- Popular (head) content CDN edge par, long-tail (kam dekhe) origin se. Peak hours se pehle pre-warm.',
      '## Metadata, search, counts',
      '- Metadata SQL/NoSQL (sharded), search Elasticsearch, view counts approximate/async (Kafka -> aggregate), recommendations offline ML + online serving.',
      '## Dropbox / Google Drive: file storage',
      '- Requirements: upload/download, **sync across devices**, sharing, version history, offline edit, large files, reliability (data kabhi na khoye).',
      d(`
 Client (watcher) -> chunk file (4 MB) -> hash each chunk
        -> sirf naye/badle chunks upload (delta sync) -> Block storage (S3) (dedup by hash)
 Metadata service: file -> [chunk hashes], version, folder tree (SQL, sharded)
 Notification service (long poll/WebSocket): "file X badli" -> other devices sync`),
      '- **Chunking + hashing:** badli hui chunk hi upload (bandwidth bachao), same chunk dobara store nahi (**deduplication**). **Compression + encryption.** **Versioning:** purane chunk-lists rakhna. **Conflict:** do devices ne same file edit ki -> "conflicted copy" bana do.',
      '- Durability: object storage 11 nines (3 copies / erasure coding), cross-region replication. Cold data -> archive tier (sasta).',
      '> Trade-offs: storage cost vs transcode variants, latency vs quality, dedup privacy, strong consistency for metadata vs eventual for blocks.',
    ] },
  { title: '15. Case: Ride Sharing and Nearby Search (Uber, Yelp)', def: 'Proximity services answer "what is near this location" using geospatial indexes such as geohash or quadtrees, and ride-sharing adds real-time location updates, matching and surge pricing on top.',
    lines: [
      '## Nearby search (Yelp) requirements',
      '- Lat/long + radius se businesses dhoondo, filter (rating, open now), read-heavy, businesses kam badalte hain. **Naive:** WHERE lat BETWEEN ... AND long BETWEEN ... full scan jaisa: slow. Chahiye **geospatial index**.',
      '## Geospatial indexes',
      '- **Geohash:** area ko grid cells mein, har cell ka string. Common prefix = nazdeek. Query: user ka geohash + 8 neighbours. Cell ka size precision se (6 char ~ 1.2 km x 0.6 km).',
      '- **Quadtree:** region 4 quadrant mein todta hai jab cell mein > N points; dense city mein gehra, gaon mein shallow. In-memory tree, jaldi range search.',
      d(`
 Quadtree:   [World]
              /  |  |  \\
            NW  NE  SW  SE      (cell mein > 100 businesses to phir 4 mein split)
 Search: user cell dhoondo -> neighbours -> radius ke andar filter -> distance sort`),
      '## Uber: requirements',
      '- Rider ride request, nazdeeki available drivers match, drivers har ~4 sec location bhejte hain, ETA, surge pricing, trip tracking, payments. Latency kam, matching reliable.',
      '## Architecture',
      d(`
 Driver app --(location every 4s)--> Location service -> Redis GEO / in-memory grid (driver_id -> cell)
 Rider request -> Matching service: nearby cells se available drivers -> rank (ETA, rating)
                  -> driver ko offer (timeout 10s) -> accept -> Trip service (state machine)
 Trip states: REQUESTED -> MATCHED -> ARRIVED -> STARTED -> COMPLETED -> PAID
 Maps/ETA service, Pricing (surge), Payment service, Notification, Kafka (events)`),
      '- **Location updates ka load:** 1M drivers / 4 sec = 250K writes/sec: DB mein har update nahi, **in-memory/Redis GEO** mein latest location, history Kafka -> cold storage. Cells ke hisaab se **shard by geography**.',
      '- **Matching:** radius badhate jao (1 km, 2 km...), ek driver ek hi rider ko offer (lock/state), timeout par agla. Double assignment se bachne ke liye atomic state change.',
      '- **Surge pricing:** cell-wise demand/supply ratio streaming job (Flink) se, multiplier cache.',
      '- **ETA:** road graph par Dijkstra/A*, live traffic.',
      '> Trade-offs: freshness vs write load of locations, geohash simplicity vs quadtree adaptiveness, matching speed vs optimal global assignment.',
    ] },
  { title: '16. Case: Typeahead and Web Crawler', def: 'Typeahead suggests completions as a user types using prefix indexes such as tries with precomputed top results, while a web crawler discovers and downloads pages at scale with a URL frontier, deduplication and politeness.',
    lines: [
      '## Typeahead (autocomplete) requirements',
      '- Har keystroke par top 5 suggestions, **< 100 ms**, popular queries ke basis par, bahut high QPS. Updates real-time zaroori nahi (hourly/daily theek).',
      '## Trie + top-K',
      c(`
trie = {}
def add(w, f):
    n = trie
    for ch in w: n = n.setdefault(ch, {})
    n["$"] = f
def top(prefix, k):
    n = trie
    for ch in prefix:
        if ch not in n: return []
        n = n[ch]
    out = []
    def dfs(node, s):
        if "$" in node: out.append((-node["$"], prefix + s))
        for ch, nx in node.items():
            if ch != "$": dfs(nx, s + ch)
    dfs(n, "")
    return [w for _, w in sorted(out)[:k]]
for w, f in [("car", 50), ("card", 80), ("care", 20), ("cat", 90)]: add(w, f)
print(top("ca", 3))`),
      o("['cat', 'card', 'car']"),
      '- Har request par subtree traverse slow. **Optimization:** har node par **top-K suggestions precompute** karke store; prefix lookup = O(prefix length).',
      '## Architecture',
      d(`
 Client (debounce 100-200ms) -> CDN/Cache -> Suggestion service (trie replicas in memory)
 Query logs -> Kafka -> Aggregation job (hourly/daily frequency, filter bad words)
            -> Trie builder -> snapshot -> servers par load (blue-green swap)`),
      '- Trie shard prefix ya first letters se. Browser/CDN caching popular prefixes ("a", "ap"). Personalisation + trending alag layer.',
      '## Web crawler requirements',
      '- Seed URLs se pages download, links nikaalo, repeat. Billions of pages, **polite** (robots.txt, per-host rate limit), duplicate content/URL avoid, traps se bacho, fault tolerant, extensible (images/PDF).',
      d(`
 Seed URLs -> URL Frontier (priority + politeness queues)
      -> Fetcher workers (DNS cache, robots.txt cache) -> HTML
      -> Content dedup (hash / simhash) -> Parser -> new URLs
      -> URL filter + seen check (Bloom filter / hash set) -> back to Frontier
      -> Content storage (S3/HDFS) -> indexer`),
      '- **URL Frontier:** front queues (priority: PageRank/freshness), back queues (ek host = ek queue, taaki ek site par delay ke saath hit). **Seen URLs:** Bloom filter (memory kam, thoda false positive). **Dedup content:** page hash / simhash.',
      '- **Crawler traps:** infinite calendar/session URLs -> max depth, URL length limit, domain budget. **Freshness:** recrawl frequency page change rate ke hisaab se. **Distributed:** hash(host) se crawler node assign.',
      '> Trade-offs: BFS vs priority crawl, Bloom filter false positives, freshness vs politeness vs cost.',
    ] },
  { title: '17. Case: Key-Value Store, Payments aur Ticket Booking', def: 'A distributed key-value store combines partitioning, replication, quorums and anti-entropy; payment and booking systems add idempotency, strong consistency and careful concurrency control to avoid double charges and double bookings.',
    lines: [
      '## Distributed key-value store (Dynamo style)',
      '- Requirements: put/get, **high availability**, partition tolerant, tunable consistency, scale-out, low latency.',
      d(`
 Client -> any node (coordinator)
 Keys ring par (consistent hashing + virtual nodes); har key N=3 replicas (next 3 nodes)
 Write: W=2 replicas ack -> success    Read: R=2 replicas, latest version chuno (W+R>N)
 Failures: hinted handoff (kharab node ka data koi aur temporarily rakhe)
           read repair (read par purane replica theek karo)
           anti-entropy: Merkle trees se replicas compare/sync
 Membership: gossip protocol (heartbeats)   Conflict: vector clocks / last-write-wins`),
      '- Write path: commit log + memtable (LSM), baad mein SSTable flush. **Tombstones** deletes ke liye. CAP: AP system with tunable consistency.',
      '## Payment system',
      '- Requirements: charge, refund, **kabhi double charge nahi**, audit trail, PSP (Stripe/Razorpay) integration, reconciliation. **Correctness > speed.**',
      d(`
 Client -> Payment API (Idempotency-Key header) -> Payment service
        -> payments table (state: CREATED -> PENDING -> SUCCEEDED/FAILED)
        -> PSP call (timeout/retry safe) -> webhook se final status
 Ledger (double-entry: debit + credit), Reconciliation job (PSP vs ledger roz)`),
      '- **Idempotency key:** client retry kare to same key = same result (unique constraint + stored response). **Timeout par status unknown** hota hai: charge dobara mat karo, pehle status query / webhook ka wait. **ACID DB** (SQL), immutable ledger, state machine ke valid transitions hi.',
      '## Ticket booking (BookMyShow, airline): double booking roko',
      '- Problem: 2 users same seat ek saath. Solution: **seat ko hold karo (temporary lock) phir pay karo.**',
      c(`
UPDATE seats
SET status = 'HELD', held_by = :user, held_until = now() + interval '5 minutes'
WHERE id = :seat AND (status = 'FREE' OR held_until < now());
-- rows affected = 1 -> seat mil gayi; 0 -> kisi aur ne le li`),
      '- Ek hi conditional UPDATE atomic hai (optimistic locking): race mein sirf ek jeetega. Payment success par status = BOOKED; timeout par hold expire. Alternatives: pessimistic lock (SELECT ... FOR UPDATE), Redis lock with TTL.',
      '- **Flash sale/spike:** virtual waiting room (queue), rate limiting, inventory counter Redis mein + DB mein final truth, overselling se bachne ke liye atomic decrement.',
      '> Sabse zaroori line: "Distributed system mein exactly-once nahi milta, isliye at-least-once + idempotency + conditional writes."',
    ] },
  { title: '18. Interview playbook aur 20 quick Q&A', def: 'A strong system design answer follows a clear framework, states assumptions, justifies every trade-off, goes deep on the bottleneck and acknowledges failure modes, rather than listing technologies.',
    lines: [
      '## Template (har problem par yehi)',
      d(`
 1. Clarify     scope, users, features (must/should), NFR, scale
 2. Estimate    QPS, storage, bandwidth, read/write ratio
 3. API         endpoints, request/response, auth, pagination
 4. Data model  entities, SQL/NoSQL kyun, indexes, shard key
 5. HLD         boxes + arrows, data flow (1 write + 1 read path)
 6. Deep dive   bottleneck: cache? queue? sharding? consistency?
 7. Failure     SPOF, replication, retry, degrade, monitoring
 8. Trade-offs  alternatives aur kyun chuna, aage kya improve`),
      '## Aam galtiyan',
      '- Bina requirements ke seedha design. Buzzwords (Kafka, Redis, microservices) bina reason ke. Estimation skip. Ek hi DB sab ke liye. Failure/monitoring bhool jana. Interviewer se baat na karna (silence). Over-engineering: chhote scale par 50 services.',
      '## Quick Q&A',
      '- **Q: SQL ya NoSQL?** Joins/transactions/structured = SQL; massive scale, simple access, flexible schema = NoSQL. Pehle access pattern batao.',
      '- **Q: Cache kab na lagayein?** Write-heavy, rarely repeated, strong consistency zaroori data.',
      '- **Q: Read scale kaise?** Cache, read replicas, CDN, denormalization, sharding.',
      '- **Q: Write scale kaise?** Sharding, queue se async batching, LSM-based store, partition by key.',
      '- **Q: Strong vs eventual consistency?** Strong: balance/inventory. Eventual: likes, feed, view counts.',
      '- **Q: Hot partition?** Shard key badlo, key salting, replicate hot key, cache.',
      '- **Q: Duplicate messages?** At-least-once + idempotent consumer (id dedupe).',
      '- **Q: Service down ho to?** Timeout, retry+backoff, circuit breaker, fallback, multi-AZ.',
      '- **Q: Database migrate zero downtime?** Expand-contract: nayi column add, dual write, backfill, switch reads, purani hatao.',
      '- **Q: ID kaise banayein?** Snowflake/UUID/KGS; auto-increment sharded mein problem.',
      '- **Q: Pagination?** Cursor-based (last id), offset badi tables par slow.',
      '- **Q: Websocket vs polling vs SSE?** Bidirectional realtime = WS; server-to-client stream = SSE; simple/legacy = polling.',
      '- **Q: Monolith vs microservices?** Chhoti team = monolith, org/scale grow hone par split. Data ownership aur network cost dhyan.',
      '- **Q: CAP ek line mein?** Partition ke time consistency ya availability chuno.',
      '- **Q: Load balancer ka SPOF?** Redundant LB pair + DNS/anycast.',
      '- **Q: Search kaise?** Inverted index (Elasticsearch), DB se async index, relevance ranking.',
      '- **Q: Large file upload?** Chunked resumable upload + object storage + pre-signed URLs.',
      '- **Q: Idempotent API?** Idempotency-Key + unique constraint, PUT/DELETE naturally idempotent.',
      '- **Q: Observability?** Metrics (golden signals), structured logs, tracing, SLO + alerts.',
      '- **Q: Cost kaise kam?** Caching/CDN, tiered storage, autoscaling, batching, spot instances.',
      '## Practice kaise karein',
      '- Roz ek design: 5 min requirements + 5 min estimate + 20 min diagram, phir khud critique. Is guide ke 9-17 chapters ko bina dekhe dobara banao. Mock partner ke saath bolkar practice (voice par explain karna alag skill hai).',
      '> Last tip: simple design se shuru karo, phir bottleneck dikhne par complexity jodo. "Yeh simple version X par break hoga, isliye Y add karte hain" wali kahani best lagti hai.',
    ] },
];
