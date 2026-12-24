import { c, d, o } from './h.js';

// System Design Deep Dive (long-form), part 1: neev ki cheezein jinke bina design adhoora hai
export default [
  { title: 'L1. Internet ke neeche: DNS, TCP, TLS aur HTTP ka poora safar', def: 'When a browser requests a page, it resolves a name via DNS, opens a TCP connection, negotiates TLS, and exchanges HTTP messages; each step adds latency and failure modes that system design must account for.',
    lines: [
      '## Ek URL type karne par kya hota hai',
      'Jab tum browser mein https://shop.example.com/cart likhte ho to poora system ek lambi chain mein kaam karta hai, aur system design ka bada hissa isi chain ke har link ki latency aur failure ko samajhna hai. Pehla kaam hai **DNS resolution**: browser ko domain ka IP address chahiye. Wo pehle apna cache dekhta hai, phir OS cache, phir configured resolver (ISP ya 8.8.8.8) ko poochta hai. Resolver agar jaanta nahi to **root server** se poochta hai (wo batata hai .com ka server kaun hai), phir **TLD server** (wo batata hai example.com ka authoritative server kaun hai), aur aakhir mein **authoritative server** se IP milta hai. Har jawab ke saath ek **TTL** aata hai jitne time tak cache karna hai. Isliye DNS badalne par poori duniya mein turant effect nahi hota, aur failover ke liye TTL chhota (30-60 sec) rakhte hain.',
      'DNS sirf naam se IP nahi deta, wo ek **traffic steering tool** bhi hai. **Round-robin DNS** ek naam ke peeche kai IP deta hai. **GeoDNS** user ke location ke hisaab se nazdeeki region ka IP deta hai. **Weighted/latency routing** (Route 53 jaise) health check ke saath kharab region ko list se hata deta hai. Limit ye hai ki DNS caching ki wajah se failover seconds se minutes tak le sakta hai, isliye serious systems **Anycast** (ek hi IP kai jagah se advertise, network khud nazdeeki par bheje) aur load balancer ka combination use karte hain.',
      d(`
 Browser -> OS cache -> Resolver -> Root -> .com TLD -> Authoritative -> IP (TTL ke saath)
 phir:  TCP handshake (1 RTT) -> TLS handshake (1-2 RTT) -> HTTP request/response
 Cold start total: ~3-4 round trips pehle byte aane se pehle`),
      '## TCP: reliable stream ki keemat',
      'TCP ek **reliable, ordered byte stream** deta hai, par uski keemat hai pehle **3-way handshake** (SYN, SYN-ACK, ACK = 1 round trip). Agar server doosre continent mein hai aur RTT 150 ms hai to connection kholne mein hi 150 ms chala gaya, data bheja bhi nahi. Isliye **connection reuse (keep-alive)**, **connection pooling** aur **CDN/edge** (user ke nazdeek hi connection terminate) itne zaroori hain. TCP packet lost hone par retransmit karta hai aur **congestion control** (slow start, AIMD) se rate adjust karta hai: naya connection shuru mein dheema chalta hai aur dheere dheere speed badhata hai, isliye chhote chhote naye connections bar bar kholna wasteful hai.',
      'TCP ki ek aur limitation hai **head-of-line blocking**: ek packet lost ho jaye to uske baad ke sab packets ruk jaate hain jab tak wo dobara na aa jaye, chahe wo alag requests ke hon. UDP mein ye reliability nahi hoti par blocking bhi nahi, isliye video calls, gaming aur DNS UDP use karte hain, aur **QUIC** (HTTP/3 ki neev) UDP ke upar apni reliability banata hai.',
      '## TLS: security ki keemat',
      'HTTPS mein TCP ke baad **TLS handshake** hota hai: client aur server cipher suites par agree karte hain, server apna **certificate** (CA se signed) bhejta hai, client verify karta hai ki certificate us domain ka hai aur trusted CA ne sign kiya hai, phir dono **key exchange** (ECDHE) se ek shared session key banate hain jisse baaki sab data symmetric encryption (AES) se jata hai. TLS 1.2 mein ye 2 round trips tha, **TLS 1.3 mein 1 round trip** aur resumption par **0-RTT** bhi. Production design mein ye jaano: **TLS termination** aksar load balancer par hota hai (andar ka traffic plain ya mTLS), certificates expire hote hain (auto-renew zaroori, ye outage ka common reason hai), aur **HSTS** browser ko hamesha HTTPS par bhejta hai.',
      '## HTTP ka evolution',
      '**HTTP/1.1:** text protocol, ek connection par ek time mein ek request (pipelining practically fail raha), isliye browsers ek domain par 6 parallel connections kholte the aur developers ne **domain sharding**, **sprite images**, **bundling** jaise hacks kiye. **HTTP/2:** binary framing, ek hi connection par **multiplexing** (kai requests parallel), header compression (HPACK), server push. Par TCP level ka head-of-line blocking raha. **HTTP/3:** QUIC (UDP) ke upar, per-stream loss recovery, connection migration (WiFi se mobile data par jaane par connection nahi tootta), 0-RTT. Design mein iska matlab: static assets CDN se HTTP/2 ya 3 par, aur API calls mein connection reuse.',
      '## HTTP methods aur semantics jo design ko affect karte hain',
      'GET safe aur idempotent hai (cache ho sakta hai), PUT aur DELETE idempotent hain (do baar karne par wahi result), POST na safe na idempotent (isliye payment jaise POST par idempotency key chahiye). **Status codes** ki family yaad rakho: 2xx success, 3xx redirect (301 permanent, 302/307 temporary), 4xx client galti (400 bad request, 401 unauthenticated, 403 forbidden, 404, 409 conflict, 429 too many requests), 5xx server galti (500, 502 bad gateway, 503 unavailable, 504 gateway timeout). Client ko 5xx par retry karna chahiye (backoff ke saath), 4xx par nahi. **Caching headers** (Cache-Control, ETag, If-None-Match) se browser aur CDN bina server tak gaye jawab de dete hain, ye sabse sasta performance win hai.',
      '## Long-lived connections',
      'Real-time ke liye teen options hain. **Short polling** (client har kuch second mein poochta hai): simple par wasteful. **Long polling** (server jawab tab bhejta hai jab data ho): thoda behtar. **WebSocket** (HTTP upgrade ke baad full-duplex persistent connection) chat, gaming, trading ke liye. **Server-Sent Events (SSE)** sirf server se client stream ke liye (notifications, live scores), simple aur HTTP par chalta hai, auto-reconnect built-in. Persistent connections ka design implication: server ke andar **state** (kaun kis connection par hai) hota hai, isliye scale karne ke liye ek **session/connection registry** (Redis) aur sticky routing ya pub/sub se message sahi server tak pahunchana padta hai.',
      '> Interview mein jab bhi "latency kam kaise karein" poochha jaye, round trips gino: DNS, TCP, TLS, HTTP. CDN, keep-alive, HTTP/2-3, TLS 1.3 aur edge termination in sab ka matlab round trips kam karna hi hai.',
    ] },
  { title: 'L2. Concurrency, server models aur backpressure', def: 'A server handles many simultaneous clients through thread-per-request, event-loop or hybrid models; understanding blocking versus non-blocking I/O, connection pools and backpressure explains where throughput and tail latency come from.',
    lines: [
      '## Ek server kitni requests sambhal sakta hai?',
      'Ye sawal system design mein har estimation ka aadhar hai: "ek app server kitne QPS handle karega?" Iska jawab depend karta hai ki server ek request par kya karta hai aur wo **CPU-bound** hai ya **I/O-bound**. Agar request mein 1 ms CPU lagta hai aur 50 ms DB ka wait, to ek thread 50 ms tak khaali baitha rahega. Agar server **thread-per-request** model use karta hai (classic Java servlet, Apache prefork) to har concurrent request ke liye ek thread chahiye. Thread ka stack ~1 MB hota hai aur context switching mehngi hai, isliye 10,000 concurrent connections par server ghutne tek deta hai. Isko **C10K problem** kehte hain, aur isi ne event-driven servers (Nginx, Node.js, Netty) ko janm diya.',
      '## Event loop model',
      'Event-loop mein ek (ya kuch) thread hota hai jo OS ki **epoll/kqueue** jaisi mechanism se ek saath hazaaron sockets dekhta hai. Jab koi socket ready ho (data aaya, ya write possible) to us ke liye callback chalta hai. Koi bhi I/O call **non-blocking** hoti hai: DB ko query bhejo, thread aage badh jaye, jawab aane par callback. Fayda: thoda memory aur bahut zyada concurrent connections. Nuksan: agar callback ke andar koi **CPU-heavy ya blocking kaam** kar diya (bada JSON parse, sync file read, infinite loop) to poora loop atak jata hai aur sab requests slow ho jaati hain. Isliye Node.js mein CPU kaam worker threads ya alag service mein jaata hai. Modern runtimes (Go goroutines, Java virtual threads, Kotlin coroutines, Python asyncio) lightweight threads/tasks dete hain: code synchronous jaisa likhte ho par underneath event-driven scheduling hoti hai.',
      d(`
 Thread-per-request:  1 request = 1 thread   (simple, memory heavy, ~1000s concurrent)
 Event loop:          1 thread, 100,000s sockets   (efficient, blocking = disaster)
 Hybrid (Go, Netty):  chhote tasks M:N threads par  (scalable + readable code)`),
      '## Little ka law: concurrency ka hisaab',
      'Queueing theory ka sabse kaam ka formula: **L = lambda x W**. L = system mein average kitni requests ek saath hain, lambda = arrival rate (requests/sec), W = ek request ka average time. Agar 1000 requests/sec aa rahi hain aur har ek 200 ms leti hai to system mein average 1000 x 0.2 = **200 requests ek saath** hain, matlab tumhe kam se kam 200 concurrent workers/connections chahiye. Agar DB slow hokar 200 ms se 2 sec ho gaya to wahi traffic ab 2000 concurrent requests banata hai: thread pool bhar jayega, queue badhegi, latency aur badhegi, aur ek **death spiral** shuru. Isiliye timeouts aur load shedding zaroori hain.',
      '## Utilisation aur tail latency',
      'Server jab 50% busy hota hai tab response time lagbhag service time ke barabar hota hai, par jaise jaise utilisation 80-90% par jaata hai, queueing delay **exponentially** badhti hai (M/M/1 queue mein wait ~ 1/(1-rho)). Isliye bade systems ko 60-70% utilisation par chalate hain aur autoscale karte hain, 95% par nahi. Aur **tail latency** (p99) ka ek gotcha hai: agar ek user request 100 backend calls karti hai aur har call ka p99 10 ms hai, to us user ko kam se kam ek slow call milne ki probability 1 - 0.99^100 = lagbhag 63% hai. Isko **tail at scale** problem kehte hain. Fixes: hedged requests (dheema ho to doosre replica ko bhi bhejo, jo pehle aaye wo lo), timeouts, fan-out kam karna, aur slow nodes ko pehchan kar hataana.',
      c(`
# Little's law: kitne concurrent workers chahiye?
rps = 1000
latency_s = 0.2
print("concurrent:", rps * latency_s)
# agar dependency 10x slow ho jaye
print("concurrent after slowdown:", rps * latency_s * 10)
# p99 ka compounding: 100 calls, har ka p99 = 1%
print(round(1 - 0.99 ** 100, 3))`),
      o('concurrent: 200.0'),
      o('concurrent after slowdown: 2000.0'),
      o('0.634'),
      '## Connection pooling',
      'Har request par DB connection khol-band karna mehnga hai (TCP + auth + TLS). Isliye app ek **connection pool** rakhta hai (e.g. 20-50 connections) aur request ko pool se connection udhaar deta hai. Pool ka size sochna padta hai: DB ek limit tak hi concurrent connections sambhal sakta hai (Postgres mein har connection ek process, isliye 100-500 ke aas-paas limit), aur agar 100 app servers har ek 50 connection kholein to 5000 connections DB par ho jaate hain. Solution: **PgBouncer** jaisa connection pooler, ya chhote pool + queue. Pool bhar jane par naye requests ko **wait** karna padta hai: yahin se timeouts aur cascading failure shuru hote hain, isliye pool wait par bhi timeout lagao.',
      '## Backpressure',
      'Jab producer consumer se tez ho to kaam kahin jama hota hai. Agar jama hone ki jagah unbounded queue hai to memory khatam ho jati hai aur latency infinite ho jati hai. **Backpressure** ka matlab hai pressure ko peeche ki taraf bhejna: bounded queue rakho, bhar jaye to naye kaam ko **reject karo (load shedding, HTTP 429/503)** ya producer ko dheema karo. TCP ka window, Kafka ka consumer lag, reactive streams ka request(n) sab backpressure ke hi roop hain. Ek achha system overload mein **gracefully degrade** karta hai (kam important requests drop, important chalti rahein), crash nahi karta.',
      '> Yaad rakho: system ki capacity ek number nahi hoti, wo ek curve hoti hai jahan utilisation badhne par latency toot kar badhti hai. Design ka kaam hai us curve ke ghutne se pehle scale out karna aur load shed karna.',
    ] },
  { title: 'L3. Storage engines: DB ke andar kya hota hai', def: 'A storage engine organises data on disk using structures such as B-trees or LSM trees, protects it with a write-ahead log and serves concurrent readers through MVCC; knowing these internals explains database performance trade-offs.',
    lines: [
      '## Disk aur memory ka sach',
      'Database ki saari design is ek fact par tiki hai: **disk memory se hazaaron guna slow hai, aur sequential access random access se bahut tez hai** (HDD par 100x, SSD par bhi kaafi). Isliye storage engines data ko **pages** (aam taur par 4-16 KB ke blocks) mein rakhte hain, memory mein ek **buffer pool** (page cache) hota hai jahan hot pages rehte hain, aur poori koshish hoti hai ki writes sequential hon. Aaj ke do bade families hain: **B-tree** wale (PostgreSQL, MySQL InnoDB, Oracle, SQL Server) aur **LSM-tree** wale (Cassandra, RocksDB, LevelDB, HBase, ScyllaDB).',
      '## Write-Ahead Log (WAL)',
      'Maan lo DB ne memory mein ek page badla aur abhi disk par nahi likha, aur tabhi power chali gayi: data kho gaya. Isse bachne ke liye har change pehle **WAL** (ek append-only file) mein likha jata hai aur **fsync** se disk par pakka kiya jata hai, aur tab hi client ko "commit ho gaya" bola jata hai. Crash ke baad restart par DB WAL ko dobara chalata hai (**replay/redo**) aur data wapas aa jata hai. WAL sequential append hai isliye tez bhi hai. Replication bhi isi par bani hai: leader apna WAL followers ko bhejta hai aur wo use apply karte hain. **fsync ka cost** real hai: har commit par fsync ho to latency badhti hai, isliye **group commit** (kai transactions ek saath fsync) use hota hai.',
      '## B-tree: read-optimised, in-place update',
'^ img/btree-search.png | B-tree node me keys ke beech ki ranges tay karti hain search kis child me jayega (k=9: 5 aur 13 ke beech) | Wikimedia Commons, CC BY-SA 3.0',
      'B-tree ek sorted, balanced tree hai jisme har node ek disk page hota hai aur usme bahut saari keys hoti hain (fan-out 100-500). Isliye 1 billion rows ka tree bhi sirf 3-4 level gehra hota hai: kisi bhi key ko dhoondne ke liye 3-4 page reads, aur upar ke levels memory mein cached rehte hain, to practically 1 disk read. Update **in-place** hota hai: page dhoondo, badlo, WAL mein likho. Page full ho jaye to **split** hota hai. Fayda: point lookups aur range scans dono tez, predictable read latency. Nuksan: random writes (page disk par kahin bhi), write amplification (ek chhota change poora page likhwata hai), aur fragmentation.',
      d(`
 B-tree (fan-out bada, height chhota):
              [ 100 | 500 ]
             /      |       \\
     [10 40 70]  [200 300 400]  [600 800 900]   <- leaf pages: rows ya row pointers
 Lookup 300: root -> beech child -> leaf  = ~3 page reads`),
      '## LSM tree: write-optimised',
      'LSM (Log-Structured Merge) tree ka idea ulta hai: random write ko sequential bana do. Write aaya to (1) WAL mein, (2) memory ki sorted structure **memtable** mein. Memtable bhar jaye to use ek immutable sorted file **SSTable** ki tarah disk par flush kar do. Isse writes bahut tez hain (sirf append). Par ab ek key ke purane versions kai SSTables mein bikhre hain, isliye read ke liye pehle memtable, phir newest se oldest SSTable dekhna padta hai: read slow ho sakta hai. Isko bachane ke liye har SSTable ke saath ek **Bloom filter** hota hai (batata hai key is file mein pakka nahi hai), aur background mein **compaction** chalta hai jo chhote SSTables ko merge karke purane versions aur deleted keys (**tombstones**) hata deta hai.',
      '- **Write amplification:** compaction ki wajah se ek logical write ke peeche disk par kai baar likhna padta hai. **Read amplification:** ek read ke liye kai files. **Space amplification:** purane versions jab tak compact na ho. Leveled vs size-tiered compaction in teeno ke beech trade-off hai. LSM time-series, logs, messaging aur heavy-write workloads ke liye bahut achha hai; B-tree mixed read-heavy OLTP ke liye.',
      '## Indexes ke types',
      '**Primary/clustered index:** table ka data khud index ke order mein rakha hota hai (InnoDB). **Secondary index:** alag tree jo column value se primary key (ya row location) tak le jata hai, to ek lookup do tree traverse maangta hai. **Composite index** (a, b, c) sirf **leftmost prefix** queries mein kaam aata hai (a; a,b; a,b,c) aur b ya c akele par nahi. **Covering index** mein query ke saare columns index mein hi hote hain to table ko touch nahi karna padta. **Hash index** sirf equality ke liye. **Inverted index** full-text search ke liye. **Spatial index** (R-tree, geohash) location ke liye. Har extra index ek aur structure hai jo har write par update hoga: isliye index tabhi banao jab query pattern ke liye zaroori ho, aur low-cardinality columns (gender, boolean) par akele index aksar bekaar hota hai.',
      '## MVCC: readers writers ko block na karein',
      'Agar har read lock le to reads aur writes ek doosre ko rokte rahenge. **MVCC (Multi-Version Concurrency Control)** mein row ka ek update purani copy ko mitata nahi, balki naya **version** banata hai (transaction id ke saath). Har transaction ko ek **snapshot** milta hai: wo sirf wahi versions dekhta hai jo uske shuru hone se pehle commit ho chuke the. Isse readers kabhi writers ko block nahi karte. Purane versions ko baad mein **vacuum/garbage collection** saaf karta hai (PostgreSQL mein VACUUM; isse na karo to table bloat hota hai). Ye hi reason hai ki lambe chalne wale transactions khatarnak hain: wo purane versions ko saaf hone se rokte hain.',
      '## Row store vs column store',
      '**Row store** ek row ke saare columns saath rakhta hai: ek user ka poora record padhna tez (OLTP). **Column store** ek column ke saare values saath rakhta hai: "average order value" jaisi query jo sirf ek column chhuti hai usme bahut tez, aur same type ka data hone se compression kamaal ka (10x). Analytics (Redshift, BigQuery, ClickHouse, Parquet files) column-oriented hain. Ek system mein aksar dono hote hain: OLTP DB mein writes, aur use column-store warehouse mein copy karke analytics.',
      c(`
-- Composite index (user_id, created_at): ye queries index se chalengi
SELECT * FROM orders WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;
-- ye nahi (leftmost column nahi hai):
SELECT * FROM orders WHERE created_at > '2025-01-01';
-- EXPLAIN se hamesha verify karo
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42;`),
      '> Interview insight: "Is DB ko kyun chuna?" ke jawab mein bolo: access pattern read-heavy hai to B-tree (Postgres), write-heavy aur time-ordered hai to LSM (Cassandra), analytics hai to columnar warehouse.',
    ] },
  { title: 'L4. Transactions, isolation levels aur distributed transactions', def: 'A transaction groups operations into an atomic unit; isolation levels trade consistency anomalies against concurrency, and across services atomicity requires protocols such as two-phase commit or compensating sagas.',
    lines: [
      '## ACID ko sahi se samjho',
      '**Atomicity:** transaction ya poora hota hai ya bilkul nahi (beech mein fail to rollback). **Consistency:** transaction DB ko ek valid state se doosri valid state mein le jata hai (constraints, foreign keys: ye asal mein application aur DB dono ki zimmedari hai). **Isolation:** ek saath chalte transactions ek doosre ko aise dikhte hain jaise ek ke baad ek chale ho. **Durability:** commit ke baad data crash mein bhi nahi khota (WAL + fsync + replication). Isolation sabse mushkil aur sabse zyada galat samjha jaane wala hissa hai, kyunki perfect isolation (serializable) slow hai aur isliye zyada tar databases default mein kamzor level par chalte hain.',
      '## Anomalies: kya galat ho sakta hai',
      '**Dirty read:** doosre ka uncommitted data padh liya jo baad mein rollback ho gaya. **Non-repeatable read:** ek transaction mein ek hi row do baar padhi aur alag value mili kyunki beech mein kisi ne commit kar diya. **Phantom read:** ek hi query do baar chalayi aur naye rows aa gaye. **Lost update:** do transactions ne same value padhi, dono ne +1 kiya, aur ek ka update gum ho gaya (counter 5 se 6 hona tha par 7 nahi 6 hi hua dono ke baad ki jagah). **Write skew:** do transactions alag rows badalte hain par dono ne ek shared condition par bharosa kiya jo ab toot gayi. Classic example: hospital mein do doctors on-call hain aur rule hai "kam se kam ek on-call rahe". Dono ek saath check karte hain "doosra on-call hai" aur dono apna naam hata dete hain: ab koi on-call nahi. Ye dono ne alag rows update kiye isliye lock conflict bhi nahi hua.',
      d(`
 Isolation level        Dirty  Non-repeatable  Phantom  Lost update  Write skew
 Read Uncommitted        haan      haan          haan      haan         haan
 Read Committed          nahi      haan          haan      haan*        haan
 Repeatable Read/Snap.   nahi      nahi          kuch DB   nahi (kuch)  haan
 Serializable            nahi      nahi          nahi      nahi         nahi
 (* DB par depend, "Repeatable Read" ka matlab MySQL/Postgres mein alag alag hai)`),
      '## Lost update se kaise bachein',
      'Teen common tareeke hain. Pehla, **atomic operation** use karo: `UPDATE counters SET n = n + 1` (read-modify-write DB ke andar ek step mein). Doosra, **explicit lock**: `SELECT ... FOR UPDATE` row ko lock kar deta hai jab tak transaction khatam na ho. Teesra, **optimistic concurrency control (OCC)**: row mein ek `version` column rakho aur update tabhi karo jab version wahi ho jo padha tha: `UPDATE ... SET balance=?, version=version+1 WHERE id=? AND version=?`. Agar 0 rows affected hui to kisi aur ne beech mein badal diya, retry karo. OCC tab achha hai jab conflicts kam hote hain (e-commerce profile edit), aur pessimistic lock tab jab conflicts aam hon (ek hi seat ke liye bahut log).',
      c(`
-- Optimistic locking
UPDATE accounts
SET balance = 900, version = version + 1
WHERE id = 7 AND version = 12;
-- 1 row affected  -> kamyab
-- 0 rows affected -> kisi aur ne badla, dobara padho aur retry karo`),
      '## Serializable kaise milta hai',
      'Teen tareeke: (1) sach mein **serial execution** (VoltDB, Redis: ek thread mein ek transaction at a time, agar transactions chhote aur in-memory hon), (2) **Two-Phase Locking (2PL)**: padhne par shared lock, likhne par exclusive lock, aur commit tak chhodna nahi: safe par bahut contention aur deadlock, (3) **SSI (Serializable Snapshot Isolation)** (PostgreSQL): snapshot isolation par chalta hai aur conflicts detect karke kisi ek transaction ko abort kar deta hai: optimistic. Deadlock tab hota hai jab do transactions ek doosre ke locks ka intezaar karein: DB detect karke ek ko abort karta hai, isliye application ko transaction **retry** karna aana chahiye.',
      '## Distributed transactions: jab data kai DBs mein ho',
      'Ek hi DB mein transaction aasaan hai. Par microservices mein "order banao" (Order DB), "payment lo" (Payment DB), "stock ghatao" (Inventory DB) teen alag systems mein hai, aur ek saath atomic chahiye. **Two-Phase Commit (2PC)**: ek **coordinator** pehle sab participants ko "prepare?" bhejta hai (phase 1: sab apna kaam taiyaar karke lock rakhte hain aur haan/na bolte hain), sab haan bolein to "commit" bhejta hai (phase 2). Problem: coordinator phase 1 aur 2 ke beech mar jaye to participants **locks ke saath atke** rehte hain (blocking), latency badhti hai, aur availability girti hai. Isliye internet-scale microservices mein 2PC kam use hota hai.',
      '## Saga: compensating transactions',
      '**Saga** ek lambe transaction ko local transactions ki chain mein todta hai, har step ka ek **compensating action** (undo) hota hai. Order banao -> payment lo -> stock ghatao. Agar stock fail ho gaya to payment ko **refund** (compensate) karo aur order **cancel**. Do styles: **Choreography** (har service event publish karti hai aur doosri sunti hai: decoupled par flow samajhna mushkil) aur **Orchestration** (ek orchestrator batata hai ab kaunsa step: flow saaf, par orchestrator ek central cheez hai). Saga ki keemat: beech mein system **temporarily inconsistent** dikhta hai (payment ho gaya, stock abhi nahi), isliye UI mein "processing" states chahiye, aur har step **idempotent** hona chahiye kyunki retries honge. Compensation hamesha possible nahi hota (email bhej di to wapas nahi le sakte), isliye aisa step aakhir mein rakho.',
      d(`
 Saga (orchestrated):   CreateOrder -> ChargePayment -> ReserveStock -> ConfirmOrder
 Failure at ReserveStock:   <- RefundPayment <- CancelOrder   (compensations ulte order mein)`),
      '## Outbox pattern: dual-write ka ilaaj',
      'Ek aam galti: service DB mein order save karti hai aur phir Kafka par event publish karti hai. Agar save ke baad aur publish se pehle crash ho gaya to event kabhi nahi gaya aur baaki services ko pata hi nahi. **Outbox pattern:** event ko usi DB transaction mein ek `outbox` table mein likho (order aur event atomic), aur ek alag relay process (ya CDC tool jaise Debezium) outbox table padhkar Kafka mein bhejta hai. Isse at-least-once publishing guaranteed hai, aur consumers idempotent hone chahiye.',
      '> Rule of thumb: jahan tak ho sake ek hi DB transaction mein kaam rakho (data ko ek service mein co-locate karo). Jab services todni hi padein to saga + outbox + idempotency use karo, aur 2PC sirf chhote controlled setups mein.',
    ] },
  { title: 'L5. Time, clocks aur ordering: distributed systems ki sabse tedhi cheez', def: 'Distributed nodes have no shared clock, so systems use logical clocks such as Lamport and vector clocks, hybrid logical clocks or bounded-uncertainty time to establish event ordering and detect concurrency.',
    lines: [
      '## Wall-clock par bharosa kyun nahi kar sakte',
      'Ek computer ki ghadi crystal oscillator se chalti hai jo thodi tez ya dheemi hoti hai (**clock drift**), aur NTP use karke time sync hota hai par sync **accuracy milliseconds se lekar seconds tak** ki ho sakti hai, kabhi ghadi peeche bhi kood jaati hai (NTP correction ya leap second). Isliye do alag machines ke timestamps ko compare karke ye nahi keh sakte ki "pehle kya hua". Sochiye ek chat ka last-write-wins conflict resolution: do replicas par same key ke do writes hue, timestamp bada wala jeetega. Agar ek machine ki ghadi 2 second aage hai to uska purana write naye write ko overwrite kar dega aur data silently kho jayega. Ye theory nahi, real production bug hai (Cassandra ke LWW ke saath famous hai).',
      '## Do alag cheezein: physical time aur logical order',
      'Humein aksar exact time nahi chahiye, humein sirf **order** chahiye: kya event A, event B se pehle hua ya nahi, ya wo **concurrent** the (ek doosre ko jaante hi nahi). Leslie Lamport ne 1978 mein ye seekha: **happens-before** relation define karo. Agar ek hi process mein A pehle B baad mein, to A -> B. Agar A message bhejna hai aur B uska receive, to A -> B. Aur transitive: A -> B aur B -> C to A -> C. Jo dono mein se kisi ke bhi happens-before mein nahi aate wo **concurrent** hain.',
      '## Lamport clock',
      'Har process ek counter rakhta hai. Har local event par counter +1. Message bhejte waqt counter message ke saath bhejo. Message receive par counter = max(apna, message wala) + 1. Isse guarantee milti hai: **agar A -> B to L(A) < L(B)**. Par ulta sach nahi: L(A) < L(B) ka matlab ye nahi ki A, B se pehle hua, wo concurrent bhi ho sakte hain. To Lamport clock total order deti hai par concurrency detect nahi kar sakti.',
      c(`
# Lamport clock simulation
class P:
    def __init__(self): self.t = 0
    def event(self): self.t += 1; return self.t
    def send(self): self.t += 1; return self.t
    def recv(self, mt): self.t = max(self.t, mt) + 1; return self.t
a, b = P(), P()
a.event()              # a: 1
m = a.send()           # a: 2  (message ke saath 2)
b.event(); b.event()   # b: 1, 2
print(b.recv(m))       # b: max(2, 2) + 1`),
      o('3'),
      '## Vector clock: concurrency pakadne ke liye',
      'Vector clock mein har process ek **vector** rakhta hai: N processes ke liye N counters. Apna event hone par apna counter +1. Message ke saath poora vector jata hai, aur receive par har position ka max liya jata hai (phir apna +1). Do events ke vectors compare karo: agar A ka har entry <= B ka aur kam se kam ek strictly kam, to A pehle hua. Agar na A <= B na B <= A, to wo **concurrent** hain, aur ye hi **conflict** hai jise application ko resolve karna padega. Amazon Dynamo ne shopping cart mein yahi use kiya: concurrent versions dono rakho aur read par merge karo (cart mein union, taaki item gum na ho). Nuksan: vector ka size processes ke saath badhta hai, isliye real systems mein pruning hoti hai.',
      d(`
 Vector clock [A, B, C]:
   v1 = [2,0,0]   v2 = [2,1,0]    -> v1 < v2 (v2 ne v1 ko dekha tha)
   v2 = [2,1,0]   v3 = [2,0,1]    -> concurrent (kisi ne doosre ko nahi dekha) = CONFLICT`),
      '## Hybrid Logical Clock (HLC)',
      'Logical clocks ka nuksan ye hai ki wo real time se door hote hain (debug karna, "pichle 5 minute ka data" jaise queries mushkil). **HLC** physical timestamp aur ek chhote logical counter ko mila kar deta hai: wo physical time ke bahut nazdeek rehta hai aur saath mein causality bhi nibhata hai. CockroachDB aur YugabyteDB HLC use karte hain.',
      '## TrueTime aur bounded uncertainty',
      'Google Spanner ne hardware se problem solve ki: har datacenter mein **GPS receivers aur atomic clocks** lagayi, aur API `TT.now()` ek time **interval [earliest, latest]** deti hai jo hamesha sahi hota hai (uncertainty ~7 ms). Commit karte waqt Spanner uncertainty ke barabar **wait** karta hai (**commit wait**) taaki agla transaction jo baad mein shuru ho uska timestamp pakka bada ho. Isse **externally consistent (linearizable) global transactions** milte hain. Seekh: jahan strong global ordering chahiye wahan ya to hardware se time ko trustworthy banao ya consensus (Raft/Paxos) se order decide karo.',
      '## Practical nuskhe',
      '- Last-write-wins sirf tab jab thoda data loss manzoor ho; nahi to **version vectors ya CRDTs**.',
      '- Event ordering ke liye **per-partition sequence number ya offset** (Kafka) wall clock se zyada bharose ka hai.',
      '- ID mein timestamp ho (Snowflake) to **clock going backwards** ka case handle karo: wait karo ya error do.',
      '- Lease/lock expiry mein clock skew ka margin rakho; **fencing token** use karo (L6 mein).',
      '- Logs aur traces ko merge karne ke liye NTP + monotonic clocks, aur durations ke liye hamesha **monotonic clock** (wall clock nahi).',
      '> Is chapter ka sabse bada sabak: distributed system mein "ab" ka koi ek matlab nahi hota. Order ko time se nahi, causality aur consensus se nikalo.',
    ] },
];
