import { c, d, o } from './h.js';

// System Design Deep Dive (long-form), part 2: consensus, replication, partitioning, caching, streaming
export default [
  { title: 'L6. Consensus, leader election aur distributed locks', def: 'Consensus algorithms such as Paxos and Raft let a cluster of unreliable nodes agree on a single sequence of decisions using majority quorums, forming the basis of leader election, configuration stores and replicated state machines.',
    lines: [
      '## Consensus kyun chahiye',
      'Maan lo tumhare paas 3 replicas hain aur ek decision lena hai: "kaun leader hai?" ya "ye transaction commit hui ya nahi?". Agar do nodes alag alag jawab de dein (**split brain**: network partition ki wajah se do groups apne aap ko leader samajhne lagein) to data corrupt ho jata hai: dono sides par alag writes. **Consensus** wo problem hai jisme kai nodes, jinme se kuch fail ho sakte hain aur messages late ya lost ho sakte hain, phir bhi ek hi value par agree karte hain. Do properties zaroori hain: **safety** (kabhi do alag values decide na ho) aur **liveness** (aakhir mein decision ho jaye). FLP impossibility result kehta hai ki fully asynchronous network mein agar ek bhi node fail ho sakta hai to dono guarantees ek saath nahi mil sakti, isliye practical algorithms timeouts use karte hain: safety hamesha, liveness tab jab network thodi der ke liye theek ho.',
      '## Majority quorum ka jaadu',
      'Sab algorithms ka bunyaadi idea hai **majority**. N=5 nodes mein 3 ka majority. Koi bhi do majorities mein kam se kam ek node common hota hai, isliye agar ek majority ne kuch decide kiya aur doosri majority baad mein kuch decide karna chahe to wo common node bata dega ki pehle kya hua. Isse ek hi value chuni jaati hai. Ek cluster **f** failures tak chal sakta hai agar uske paas 2f+1 nodes hon: 3 nodes = 1 failure, 5 nodes = 2 failures. Isliye consensus clusters hamesha **odd** size ke hote hain (4 nodes 3 se behtar nahi: majority phir bhi 3).',
      '## Raft: samajhne layak consensus',
      'Raft ko Paxos ka aasaan vikalp bana kar design kiya gaya. Teen role: **Leader, Follower, Candidate**. Time ko **terms** (epochs) mein baanta jata hai. Normal operation mein ek leader hota hai jo saari client writes leta hai, unhe apne **log** mein append karta hai aur followers ko replicate karta hai. Jab **majority** ne entry apne log mein likh li, entry **committed** ho gayi: leader state machine par apply karke client ko jawab deta hai. Followers leader ko heartbeat se jaante hain. Agar follower ko election timeout (randomised, e.g. 150-300 ms) tak heartbeat na mile to wo candidate ban jata hai, apna term badhata hai aur sabse vote maangta hai. Jise majority ka vote mile wo naya leader. Ek term mein ek node sirf ek vote deta hai, isliye ek term mein do leaders nahi ban sakte. Candidate ko vote tabhi milta hai jab uska log kam se kam voter jitna up-to-date ho, isse committed data kabhi kho nahi sakta.',
      d(`
 Client -> Leader: write X
 Leader: log mein append [term 3, idx 7: X]
 Leader -> F1, F2 (AppendEntries)
 F1 ack (majority = leader + F1 = 2 of 3) -> COMMIT -> apply -> client ko OK
 F2 slow ho to koi dikkat nahi, baad mein catch up kar lega
 Leader mar gaya -> F1/F2 mein election timeout -> naya term 4 -> naya leader (jiska log latest ho)`),
      '- **Log compaction (snapshots):** log hamesha badhta rehta hai, isliye periodically state ka snapshot lekar purana log kaat dete hain. **Membership change:** nodes jodna ya hatana carefully hota hai (joint consensus) taaki do alag majorities na ban sakein. **Read consistency:** follower se padhne par stale data mil sakta hai, linearizable read ke liye leader se (read index ya lease) padho.',
      '- Kahan use hota hai: **etcd** (Kubernetes ka brain), **Consul**, **CockroachDB, TiDB** (har data range ka apna Raft group), **Kafka KRaft** (controller metadata), **MongoDB** replica set election. Paxos: Google Chubby, Spanner. ZooKeeper **Zab** use karta hai jo Raft jaisa hi hai.',
      '## Leader election aur split brain',
      'Kaafi systems mein ek single leader (primary DB, scheduler, cron runner) chahiye hota hai. Isko chunne ka reliable tareeka hai kisi consensus store (etcd/ZooKeeper) mein **ephemeral key ya lease** banana: jo node key bana le wo leader, aur leader ko periodically lease **renew** karni padti hai. Agar leader mar jaye ya network se kat jaye to lease expire hoti hai aur koi aur le leta hai. Danger: purana leader **GC pause ya network delay** ki wajah se samajh sakta hai ki wo ab bhi leader hai jabki lease expire ho chuki. Ye problem **fencing token** se solve hoti hai.',
      '## Distributed locks aur fencing tokens',
      'Maan lo client A ne lock liya (lease 30 sec), phir uska process 40 sec ke liye GC pause mein chala gaya. Lease expire hui, client B ne lock le liya aur resource (file/DB) mein likha. Ab A jaag kar sochta hai "mere paas lock hai" aur apna purana write bhi kar deta hai: **data corrupt**. Isse bachne ke liye lock server har lock grant ke saath ek **monotonically badhta fencing token** (33, 34, 35...) deta hai, aur **resource khud** (storage) token check karta hai: "mujhe 34 mil chuka hai, ab 33 wala write reject." Yani sirf client-side lock kaafi nahi, protected resource ko bhi token samajhna chahiye.',
      d(`
 A: lock -> token 33 ... (long GC pause) ...
 B: lock -> token 34 -> write(token=34)  storage: OK (max seen = 34)
 A: jaagta hai -> write(token=33)        storage: REJECT (33 < 34)`),
      '- **Redis ka Redlock** (5 independent Redis par lock) ek famous bahas ka vishay hai: Martin Kleppmann ne argue kiya ki clock aur pause assumptions ki wajah se ye strong safety nahi deta. Rule: efficiency ke liye (duplicate kaam bachana) simple Redis lock theek hai; **correctness** ke liye (paise, data integrity) consensus-based lock (etcd/ZooKeeper) + fencing token, ya better, DB ki conditional writes/unique constraints.',
      '- Alternative jo aksar behtar hai: lock ki jagah **idempotency + unique constraint + conditional update** use karo, ya **single-writer principle** (ek partition ka ek hi owner).',
      '## Failure detection',
      'Node mara ya sirf slow hai, ye pata lagana hi mushkil hai. **Heartbeat + timeout:** chhota timeout = false positives (zinda node ko mara samajh liya), bada = detection slow. **Phi-accrual failure detector** (Cassandra, Akka) heartbeat intervals ke statistics se ek suspicion level nikalta hai instead of binary alive/dead. **Gossip protocol:** har node roz kuch random peers se membership info ka exchange karta hai, to information poore cluster mein O(log N) rounds mein phail jati hai bina kisi central coordinator ke (Cassandra, Consul, DynamoDB-style).',
      '> Kab consensus use karein aur kab nahi: metadata, config, leader election, aur low-volume critical state ke liye. Heavy data path (har write) par consensus rakhoge to throughput limit ho jayegi (leader bottleneck), isliye data ko partition karo aur har partition ka alag group rakho (multi-Raft).',
    ] },
  { title: 'L7. Replication aur consistency models ka poora spectrum', def: 'Replication copies data across nodes for durability and availability, and the choice of leader-based, multi-leader or leaderless schemes determines which consistency model, from linearizable to eventual, the system can offer.',
    lines: [
      '## Replication kyun',
      'Data ko kai machines par copy karne ke teen maqsad hain: **durability** (ek disk mara to data safe), **availability** (ek node gira to doosra serve kare), aur **read scalability / low latency** (users ke nazdeeki replica se padho). Mushkil hissa hai badalte data ko sab copies par sahi rakhna. Teen bade architectures hain.',
      '## 1. Single-leader (primary-replica)',
      'Saari writes ek **leader** par, wo changes ka **replication log** followers ko bhejta hai, reads leader ya followers se. **Synchronous** replication mein leader tab tak jawab nahi deta jab tak follower ne ack na kiya (durable, par ek follower slow/dead to write ruk jaye), isliye practical mein **semi-synchronous** hota hai: ek follower sync, baaki async. **Asynchronous** mein leader turant jawab deta hai: tez, par leader mara aur follower peeche tha to **committed data lost**. **Replication lag** ka matlab hai follower thoda peeche hai: usse padhne par stale data. Teen annoying anomalies: **read-your-writes** (maine post kiya aur refresh par gayab: fix, apna data leader se padho ya timestamp track karo), **monotonic reads** (pehle naya data dekha phir refresh par purana: fix, ek user ko ek hi replica par sticky karo), **consistent prefix reads** (reply pehle dikhe question baad mein: causally related writes ek hi partition mein rakho).',
      '**Failover** mein follower ko leader promote karna padta hai: detect karo ki leader mara, naya leader chuno (sabse latest data wala), clients ko naye leader par route karo, aur purana leader wapas aaye to use follower banao (warna **split brain**). Async replication mein failover par kuch writes lost ho sakti hain, aur agar purane leader ke unreplicated writes naye leader ke saath conflict karein to dikkat. Ye sab manual karne ki jagah Patroni, MHA, RDS Multi-AZ ya consensus-based election se hota hai.',
      '## 2. Multi-leader',
      'Har datacenter/region mein ek leader jo local writes leta hai aur doosre regions ke leaders se async sync hota hai. Fayda: writes local aur tez, region fail hone par bhi baaki chalte hain, offline-capable clients (phone calendar, Google Docs) ek tarah ke multi-leader hi hain. Nuksan: **write conflicts**: do regions mein ek hi record ek saath badla. Conflict resolution ke tareeke: **Last-write-wins** (simple par data loss), **per-replica priority**, **application-level merge** (user ko dono versions dikhao), **CRDTs** ya **operational transformation**. Conflicts avoid karna sabse achha: ek user ka data hamesha ek hi home region mein likho.',
      '## 3. Leaderless (Dynamo-style)',
      'Koi leader nahi: client (ya coordinator) write ko **N replicas** mein se **W** ko bhejta hai aur read **R** replicas se karta hai. Agar **W + R > N** to read set aur write set mein kam se kam ek replica common hota hai, isliye read latest write dekh leta hai (quorum). N=3, W=2, R=2 sabse common. Jo replica down tha wo wapas aane par **read repair** (read ke time purane replica ko naya data de do) aur **anti-entropy** (background mein Merkle trees se replicas ko compare karke sync) se theek hota hai. **Hinted handoff:** down node ka write koi doosra node temporarily rakh leta hai aur node wapas aane par de deta hai, taaki availability bani rahe (**sloppy quorum**). Fayda: koi failover event nahi, high availability, tunable consistency. Nuksan: quorum ke bavjood stale reads possible (sloppy quorum, concurrent writes, clock issues), conflict resolution app ko karni padti hai.',
      c(`
N, W, R = 3, 2, 2
print("strong read?", W + R > N)            # quorum overlap
print("fast writes/slow reads: W=1, R=3 ->", 1 + 3 > N)
print("fast reads/slow writes: W=3, R=1 ->", 3 + 1 > N)
print("eventual only: W=1, R=1 ->", 1 + 1 > N)`),
      o('strong read? True'),
      o('fast writes/slow reads: W=1, R=3 -> True'),
      o('fast reads/slow writes: W=3, R=1 -> True'),
      o('eventual only: W=1, R=1 -> False'),
      '## Consistency models: kamzor se mazboot tak',
      'Ye ek **spectrum** hai aur har step par performance aur availability ki keemat badhti hai. **Eventual consistency:** agar naye writes ruk jayein to aakhir mein sab replicas same ho jayenge: bas itna hi guarantee (beech mein kuch bhi dikh sakta hai). **Read-your-writes, monotonic reads, consistent prefix** (session guarantees): eventual se thoda mazboot, user ko sensible experience. **Causal consistency:** jo events causally related hain unka order sab ko same dikhta hai, par concurrent events ka order alag ho sakta hai (aur ye available rehte hue mil sakti hai, ye bahut powerful sweet spot hai). **Sequential consistency:** sab processes ko ek hi total order dikhta hai jo har process ke apne order ko respect karta hai, par real time se matlab nahi. **Linearizability (strong consistency):** system aise behave karta hai jaise ek hi copy ho aur har operation ek instant par atomic hota ho, aur real-time order respect hota hai: agar write complete ho gaya to uske baad shuru hua koi bhi read use dekhega. Ye mehnga hai (consensus ya sync replication chahiye, partition mein availability jaati hai: CAP ka C).',
      d(`
 Mazboot  ^  Linearizable        <- ek copy jaisa, real-time order      (etcd, Spanner)
          |  Sequential          <- total order, real-time nahi
          |  Causal              <- sirf cause-effect order            (available reh sakta hai)
          |  Session guarantees  <- read-your-writes, monotonic reads
 Kamzor   v  Eventual            <- sab aakhir mein same               (Dynamo, Cassandra)`),
      '## CAP aur PACELC ko dobara gehrai se',
      '**CAP** ka matlab ye nahi ki teen mein se do chuno. Network partition **hota hai** (P zaroori), to choice sirf ye hai: partition ke dauran **C** (linearizable, kuch requests reject) ya **A** (har node jawab de, par stale ya conflicting). Ye choice sirf partition ke time hai. **PACELC** kehta hai: **P**artition ho to A ya C; **E**lse (normal time) mein bhi **L**atency ya **C**onsistency ka trade-off hai kyunki replicas ko sync karne mein time lagta hai. Dynamo/Cassandra: PA/EL. Spanner/etcd: PC/EC. MongoDB default: PA/EC jaisa. Interview mein isko sahi bolna differentiator hai.',
      '## CRDT: conflict-free replicated data types',
      'CRDT aise data structures hain jinhe alag alag replicas par independently badla ja sakta hai aur merge karne par **hamesha same result** aata hai, bina coordination ke. Examples: **G-Counter** (sirf badhne wala counter: har replica apna count rakhta hai, merge = har position ka max, total = sum), **PN-Counter** (do G-Counters: increments aur decrements), **LWW-Register**, **OR-Set** (add/remove set jo "add wins" semantic deta hai), aur text editing ke liye sequence CRDTs (Yjs, Automerge). Redis Enterprise, Riak, Figma aur kai collaborative editors CRDT use karte hain. Merge function **commutative, associative aur idempotent** honi chahiye.',
      c(`
# G-Counter: 3 replicas, har ek apna count badhata hai
def merge(a, b): return [max(x, y) for x, y in zip(a, b)]
r1 = [3, 0, 0]      # replica 1 ne 3 increments dekhe
r2 = [0, 2, 0]      # replica 2 ne 2
r3 = [0, 0, 4]
m = merge(merge(r1, r2), r3)
print(m, sum(m))
print(merge(r1, r2) == merge(r2, r1))   # commutative`),
      o('[3, 2, 4] 9'),
      o('True'),
      '> Design decision: har data type ke liye puchho "agar yahan do replicas par ek saath change hua to kya hona chahiye?" Balance mein linearizable; like count mein eventual/CRDT; shopping cart mein merge (union).',
    ] },
  { title: 'L8. Partitioning (sharding) ka poora design', def: 'Partitioning splits a dataset across nodes by key range, hash or directory, and requires careful choice of shard key, handling of hot spots, secondary indexes, rebalancing and request routing.',
    lines: [
      '## Kab sharding ki zaroorat padti hai',
      'Sharding mehnga aur complex hai, isliye tab tak mat karo jab tak zaroori na ho. Pehle try karo: indexes aur query tuning, bada machine (vertical scaling), read replicas, caching, aur purana data archive karna. Sharding tab aati hai jab (1) data ek machine ke disk mein nahi sama sakta, ya (2) write throughput ek leader se zyada hai, ya (3) working set memory mein nahi aata. Sharding ke baad cross-shard joins, transactions, unique constraints aur schema changes sab mushkil ho jaate hain.',
      '## Partitioning strategies',
      '**Key range partitioning:** keys ko sorted ranges mein baanto (A-F, G-M...). Fayda: range queries tez (ek shard se), data locality. Nuksan: **hot spots**: agar key timestamp hai to saari nayi writes ek hi (latest) shard par jaati hain. Fix: key ke aage kuch prefix lagao (sensor_id + timestamp). **Hash partitioning:** hash(key) ke hisaab se shard: load barabar, par range queries tut jaati hain (sab shards se poochna padta hai: **scatter-gather**). Cassandra jaisa compromise: **compound key**: pehla hissa hash (partition key), doosra hissa sorted (clustering key): ek partition ke andar range scan, partitions ke beech hash. **Directory-based:** ek lookup service batati hai kis key ka kaunsa shard: flexible (kisi bhi key ko kahin bhi le jao), par lookup service bottleneck/SPOF ban sakti hai.',
      d(`
 Range:      [A-F] [G-M] [N-S] [T-Z]       range query tez, hotspot ka dar
 Hash:       hash(k) % 4 -> 0..3           barabar load, range query slow
 Compound:   (user_id HASH, ts RANGE)      ek user ka timeline ek partition mein sorted`),
      '## Shard key kaise chunein',
      'Ye sabse important decision hai aur badalna bahut mehnga. Achhi shard key: (1) **high cardinality** (bahut saari distinct values: country jaisi 200 value wali key se 200 se zyada shard nahi ban sakte), (2) **even distribution** (koi value dominate na kare), (3) **query pattern ke saath align** (zyada tar queries ek shard par hi pahunchein), (4) **monotonically increasing na ho** (auto-increment id ya timestamp hash ke bina ek shard par load daalta hai). Multi-tenant SaaS mein tenant_id aksar achha shard key hai (ek tenant ka data saath), par ek bahut bada tenant hot shard ban sakta hai: use alag shard de do. Social app mein user_id par shard karne se user ka data saath rahega par "celebrity" ka profile hot hoga.',
      '## Hot keys aur skew',
      'Hash partitioning bhi **skewed workload** se nahi bachata: ek celebrity ke tweet par laakhon reads/writes ek hi key par. Solutions: (1) hot key ko **replicate** karke reads kai nodes par baanto (cache mein bhi), (2) writes ke liye key mein random **suffix** (key#0..key#9) lagao aur read par saari 10 ko merge karo, (3) application-level detection se hot keys ko alag treat karo. Cloud databases (DynamoDB) **adaptive capacity** se hot partitions ko khud split karte hain.',
      '## Secondary indexes ki dikkat',
      'Primary key se to shard pata hai, par agar tum users ko email ya city se dhoondna chahte ho? Do tareeke. **Local (document-partitioned) index:** har shard apne data ka index rakhta hai. Write sasta (ek shard), par read ko **saare shards** se poochna padta hai (scatter-gather, tail latency kharab). **Global (term-partitioned) index:** index khud alag partition hota hai (e.g. email ka index email ke hisaab se shard). Read tez (ek shard), par ek write ko kai shards update karne padte hain aur aksar async hota hai (index thoda stale). Elasticsearch/MongoDB local style, DynamoDB GSI global style (eventually consistent).',
      '## Rebalancing: shards ko badalna',
      'Naya node jodne ya data badhne par partitions ko nodes ke beech ghumana padta hai. Kabhi `hash % N` mat use karo kyunki N badalte hi lagbhag saari keys move hoti hain. Behtar tareeke: **fixed number of partitions** (e.g. 1000 partitions pehle se, har node par kuch partitions; naya node aaye to har purane node se kuch partitions le leta hai: Elasticsearch, Riak, Couchbase), **dynamic splitting** (partition ek size cross kare to do mein toot jaye: HBase, MongoDB, CockroachDB), aur **consistent hashing with virtual nodes** (Cassandra, Dynamo). Rebalancing ke dauran load bahut badhta hai, isliye usse throttle karo aur ise automatic se zyada **operator-triggered** rakhna aksar safe hai (galat failure detection se rebalancing storm ban sakta hai).',
      c(`
# hash % N ka problem: N badalne par kitni keys move hoti hain?
keys = range(10000)
before = {k: k % 4 for k in keys}
after = {k: k % 5 for k in keys}
moved = sum(1 for k in keys if before[k] != after[k])
print(moved, "of", len(list(keys)), "keys moved")`),
      o('8000 of 10000 keys moved'),
      '## Request routing: client ko shard kaise pata chale',
      'Teen tareeke: (1) client kisi bhi node se poochhe aur wo forward kare (Cassandra gossip, Redis cluster redirects), (2) ek **routing tier / proxy** (mongos, Vitess, Twemproxy) jo mapping jaanta hai, (3) client library ko mapping pata ho (smart client). Mapping ka source of truth aksar **ZooKeeper/etcd** hota hai, aur proxies uske changes subscribe karte hain.',
      '## Cross-shard queries aur transactions',
      'Join jo do shards ke beech ho, ya transaction jo do shards chhuta ho, mehnga hai (scatter-gather, 2PC). Design tricks: data ko **denormalize** karo taaki jo saath padha jaye wo saath rahe, **co-locate** related data ek hi shard key par (user ka profile, posts, settings), aur cross-shard aggregations ke liye alag analytics store (warehouse) rakho. NewSQL databases (Spanner, CockroachDB, TiDB, Vitess) distributed transactions deti hain par latency ki keemat par.',
      '> Interview mein sharding bolte hi teen cheezein zaroor bolo: shard key aur kyun, hot key/rebalancing ka plan, aur cross-shard queries ka tareeka.',
    ] },
  { title: 'L9. Caching aur CDN: andar ki baatein', def: 'Effective caching layers data at the browser, CDN, application and database tiers, and relies on carefully chosen invalidation, expiration and consistency strategies to avoid stale data and thundering herds.',
    lines: [
      '## Locality ka principle',
      'Caching isliye kaam karta hai kyunki access patterns **skewed** hote hain: **temporal locality** (jo abhi use hua wo jaldi dobara use hoga) aur **spatial locality** (aas-paas ka data bhi chahiye hoga). Real workloads mein thoda sa data (hot set) zyada tar traffic deta hai (Zipf distribution). Isliye 5-10% data cache karke 80-95% hit ratio mil jata hai. **Hit ratio** hi cache ki quality ka number hai: average latency = hit_ratio x cache_latency + (1 - hit_ratio) x backend_latency. 99% hit ratio aur 90% hit ratio mein DB load 10x ka farq hota hai (1% vs 10% requests DB par).',
      c(`
cache_ms, db_ms = 1, 50
for hit in (0.90, 0.95, 0.99):
    avg = hit * cache_ms + (1 - hit) * db_ms
    db_load = round((1 - hit) * 100)
    print(f"hit={hit}  avg latency={avg:.2f} ms  db sees {db_load}% of traffic")`),
      o('hit=0.9  avg latency=5.90 ms  db sees 10% of traffic'),
      o('hit=0.95  avg latency=3.45 ms  db sees 5% of traffic'),
      o('hit=0.99  avg latency=1.49 ms  db sees 1% of traffic'),
      '## Multi-layer caching',
      'Ek request kai layers se guzarti hai aur har layer par cache ho sakta hai: **Browser cache** (Cache-Control, ETag), **CDN** (static aur kabhi kabhi API responses), **Reverse proxy / API gateway cache** (Varnish, Nginx), **Application in-process cache** (Caffeine, local LRU: sabse tez par har instance ka alag aur inconsistent), **Distributed cache** (Redis/Memcached: sab instances share karte hain), aur **DB ka buffer pool** (khud DB ka). Jitna client ke nazdeek cache hit, utna latency aur load kam, par invalidation utni mushkil kyunki control kam hai.',
      '## Invalidation: computer science ki do mushkil cheezon mein se ek',
      'Teen strategies. **TTL (time-based):** data ek time ke baad khud expire. Simple aur robust, par staleness TTL tak. **Explicit invalidation:** data badalte hi cache se delete (cache-aside mein update par `DELETE key`). Update ki jagah **delete** isliye kyunki race mein stale value cache mein reh sakti hai: do concurrent updates ka order cache aur DB mein alag ho sakta hai. **Event-driven:** DB changes ko CDC (Debezium) ya event stream se sunke cache invalidate karo: decoupled aur reliable. Practical combination: **TTL (safety net) + delete-on-write**.',
      '## Cache-aside ki race condition',
      'Reader: cache miss, DB se value V1 padhi. Writer: DB mein V2 likha, cache se key delete ki. Reader (late): V1 ko cache mein daal diya. Ab cache mein **stale V1** hai jab tak TTL na ho. Probability kam hai par real hai. Ilaaj: chhota TTL, **delayed double delete** (write ke baad thodi der baad dobara delete), ya versioned keys / compare-and-set. Facebook ne memcache ke liye **leases** banaye: miss par cache ek lease token deta hai aur sirf wahi client value set kar sakta hai jiske paas valid lease ho; invalidation lease ko cancel kar deti hai (isse stale set bhi rukta hai aur stampede bhi).',
      '## Stampede aur hot key ke deeper solutions',
      'Popular key expire hote hi hazaaron requests DB par gir sakti hain. Solutions: **request coalescing / single-flight** (ek hi request DB jaye, baaki us ka result ka intezaar karein), **probabilistic early expiration** (TTL ke aakhri hisse mein kuch requests random chance se refresh kar dein, sabke ek saath expire hone se pehle), **stale-while-revalidate** (expire hone par bhi purana value turant do aur background mein refresh karo), aur TTL mein **jitter** (har key ka TTL 300 +/- 30 sec taaki ek saath expire na ho). Cache **warm-up** bhi zaroori: naya cache khaali ho to launch par DB gir sakta hai.',
      '## Cache sizing aur eviction',
      'Memory limited hai to eviction chahiye. **LRU** recency dekhta hai, **LFU** frequency, **TinyLFU/W-TinyLFU** (Caffeine) dono ko smartly mila kar scan-resistant hai (ek baar ka bada scan hot data ko nahi nikalta). Redis ka approximated LRU sample leta hai. Memory estimate: items x (key + value + overhead ~50-100 bytes). 100M keys x 200 bytes = 20 GB: ek Redis node. **Negative caching** (nahi mile ka result bhi cache, chhote TTL ke saath) penetration rokta hai.',
      '## Redis aur Memcached',
      '**Memcached:** simple string key-value, multi-threaded, sirf cache. **Redis:** rich data structures (hash, list, set, **sorted set** leaderboard/rate limiter, bitmap, HyperLogLog, geo, stream), single-threaded command execution (atomic ops), persistence (RDB snapshot, AOF log), replication, **Redis Cluster** (16384 hash slots shard hote hain), Lua scripting, pub/sub. Redis ko primary database banane se pehle durability aur memory limit sochna: AOF everysec mein 1 sec tak data loss possible.',
      '## CDN internals',
      'CDN ke **PoPs (points of presence)** duniya bhar mein hote hain. User ka DNS/Anycast request nazdeeki PoP par bhejta hai. Wahan **edge cache**: hit to turant, miss par request **origin shield / regional cache** se hoti hai (taaki hazaaron edges ek saath origin par na girein) aur phir origin se. Cache key mein URL + selected headers (Accept-Encoding, device type) shamil hote hain; query strings ka dhyan (har unique query = alag object, cache-busting). **Invalidation:** CDN purge API (dheemi aur mehngi) ke bajaye **versioned/hashed file names** (app.8f3a1c.js) rakho aur HTML ko short TTL do. **Dynamic content bhi CDN se:** short TTL (1-5 sec) micro-caching, ya edge compute (Cloudflare Workers, Lambda@Edge) mein logic. CDN DDoS protection aur TLS termination bhi deta hai. Video ke liye segment files ka cache aur origin shield zaroori.',
      '> Caching ka golden rule: pehle measure karo (hit ratio, eviction rate, latency), phir cache lagao. Cache ek aur system hai jo fail hota hai: DB ko is tarah design karo ki cache down hone par bhi (dheema) chal sake, ya cache layer par replicas rakho.',
    ] },
  { title: 'L10. Messaging aur stream processing: Kafka ke andar se analytics tak', def: 'Event logs such as Kafka provide durable, partitioned, replayable streams; stream processors compute windows and aggregates over them, and patterns like CDC, Lambda and Kappa connect operational databases to analytics and search.',
    lines: [
      '## Queue vs log: do alag soch',
      'Traditional **message queue** (RabbitMQ, SQS, ActiveMQ): message consumer ko deliver hua aur ack ke baad **delete** ho jata hai. Multiple consumers ek queue se kaam baantte hain (work queue). Complex routing (exchanges, topics, priorities), per-message acks. **Log-based broker** (Kafka, Pulsar, Kinesis): messages ek **append-only log** mein rehte hain aur retention period (din/hafte) tak delete nahi hote. Consumers apna **offset** (kahan tak padha) khud track karte hain aur chahe to purane offset se dobara padh sakte hain (**replay**). Isse naye consumers (naya analytics job) purana data bhi process kar sakte hain, aur ek hi data kai alag teams alag speed se padhti hain. Throughput log model mein bahut zyada hai (sequential disk I/O, batching, zero-copy).',
      '## Kafka ke internals',
      '**Topic** ko kai **partitions** mein baanta jata hai. Har partition ek ordered log hai jo disk par **segment files** (e.g. 1 GB) mein hoti hai: sirf append, aur purane segments retention par delete (ya **log compaction** mein har key ka sirf latest value rakho). Message ka **key** hash hokar partition chunta hai: same key hamesha same partition = us key ke events ka **order guaranteed**. Partitions ke beech koi global order nahi. Har partition ke kai **replicas** hote hain: ek **leader** (reads/writes), baaki **followers** jo leader se fetch karte hain. **ISR (in-sync replicas)** wo followers hain jo leader se kuch limit tak peeche nahi hain. Producer `acks=all` rakhe to write tab ack hota hai jab saare ISR ne likh liya; `min.insync.replicas=2` ke saath ye durability deta hai (ek replica mare tab bhi data safe, aur ISR 2 se kam ho jaye to writes reject hoti hain: C par A kurbaan).',
      d(`
 Topic orders (3 partitions, replication factor 3):
   P0: [m1 m4 m7 ...]  leader=Broker1  followers=B2,B3
   P1: [m2 m5 m8 ...]  leader=Broker2  followers=B1,B3
   P2: [m3 m6 m9 ...]  leader=Broker3  followers=B1,B2
 Consumer group "billing": C1<-P0, C2<-P1, C3<-P2   (ek partition = ek consumer group member)
 Consumer group "analytics": alag offsets, alag speed, wahi data`),
      '- **Parallelism limit:** ek group mein consumers ki useful sankhya = partitions ki sankhya. Partitions pehle se sochkar rakho (badhana ho sakta hai par key-to-partition mapping badal jati hai, ordering toot sakti hai). **Rebalance:** consumer join/leave par partitions dobara baante jate hain: us dauran processing ruk sakti hai (cooperative rebalancing isse kam karta hai).',
      '- **Consumer lag:** latest offset aur consumer ke offset ka farq: sabse important health metric. Badh raha hai to consumers kam hain ya slow.',
      '## Delivery guarantees ka sach',
      '**At-most-once:** consumer pehle offset commit kare phir process: crash par message lost. **At-least-once:** pehle process phir commit: crash par duplicate. **Exactly-once:** Kafka mein **idempotent producer** (producer id + sequence number se broker duplicate drop karta hai) aur **transactions** (read-process-write atomic: consumed offsets aur produced messages ek transaction mein) milkar Kafka-to-Kafka pipelines mein exactly-once processing dete hain. Par jab bahar ke system (DB, email, payment) mein side effect ho to exactly-once nahi hota, wahan **idempotent consumer** (dedupe key ya unique constraint) hi rasta hai.',
      '## Delivery ke dusre tools',
      '**Dead letter queue** poison messages ke liye. **Retry topics** with delay (retry-1m, retry-10m) taaki ek bad message poori partition ko na roke (**head-of-line blocking**). **Schema registry** (Avro/Protobuf) taaki producer aur consumer ke beech schema compatible rahe (backward/forward compatibility rules). **Message size** chhota rakho; bade payload S3 mein aur reference message mein.',
      '## Stream processing',
      'Batch processing mein tum bounded data (kal ka poora log) ek baar process karte ho. **Stream processing** unbounded data ko continuously process karta hai (Flink, Kafka Streams, Spark Structured Streaming). Concepts: **Event time vs processing time** (event kab hua vs kab hamare paas pahucha: mobile offline hokar baad mein events bhejta hai). **Windows:** tumbling (fixed, non-overlapping, e.g. har 1 min), hopping/sliding (overlapping), session (user inactivity gap se). **Watermark:** system ka estimate ki "is event time tak ka data lagbhag aa chuka hai", jisse window close ki ja sake; **late events** ke liye allowed lateness ya side output. **State:** counts, joins ke liye processor local state rakhta hai (RocksDB) aur **checkpoints** se fault tolerance (crash par last checkpoint se resume, offsets ke saath exactly-once state).',
      c(`
# Tumbling window counts (event-time, 60 sec)
events = [(5, "a"), (20, "b"), (59, "c"), (61, "d"), (130, "e")]   # (second, id)
from collections import Counter
w = Counter(t // 60 for t, _ in events)
print(dict(w))`),
      o('{0: 3, 1: 1, 2: 1}'),
      '## CDC: database ko stream mein badalna',
      '**Change Data Capture** DB ke WAL/binlog ko padhkar har insert/update/delete ko event bana deta hai (Debezium). Use cases: search index (Elasticsearch) ko sync rakhna, cache invalidate, data warehouse load, microservices ke beech data replicate, aur **outbox pattern**. Isse **dual write** (app dono DB aur Kafka mein likhe) ka bug khatam hota hai: source of truth ek (DB), baaki sab uske derived views.',
      '## Lambda aur Kappa architecture',
      '**Lambda:** do paths: **batch layer** (poora data, accurate, slow) aur **speed layer** (real-time, approximate), serving layer dono merge karti hai. Nuksan: do code bases. **Kappa:** sirf stream processing; reprocess karna ho to Kafka ke log ko shuru se dobara chalao. Aaj modern stack mein Flink/Spark Streaming ke saath Kappa-jaisa common hai, aur lakehouse (Delta/Iceberg) batch aur stream ko ek table par laate hain.',
      '> Design tip: jahan "kaun si event kab hui aur kisne dekhi" ka itihaas zaroori hai wahan log (Kafka) rakho. Jahan sirf "ye kaam karo" hai wahan simple queue (SQS) kaafi hai aur operationally sasta.',
    ] },
];
