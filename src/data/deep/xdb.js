import { c, o, g } from './h.js';

// "Databases for SDE" ko deep karne wala extra content (xtra.js se judta hai)
export default {
  more: {
    '1.': [
      '## Database andar se: pages, buffer pool aur WAL',
      'Database ka data disk par **pages** (aam taur par 8 KB) me rakha hota hai. Ek table asal me pages ki file (heap) hai, aur har page me kai rows. Disk bahut dheema hai, isliye DB memory me ek **buffer pool** rakhta hai jisme haal ke pages cache hote hain. Query pehle buffer pool me page dhoondhti hai; na mile to disk se laati hai.',
      'Ab sawal: agar tumne row badli aur server turant crash ho gaya to? Page to abhi sirf memory me badla tha. Iske liye **WAL (Write-Ahead Log)** hota hai: badlav ko pehle ek **sequential log file** me likha jata hai (jo tez hota hai) aur commit tabhi hota hai jab log disk par pahunch chuka ho. Asli data pages baad me aaram se disk par jate hain (**checkpoint**). Crash ke baad DB log padhkar commit hue badlav dobara chalata (**redo**) hai aur adhure transactions wapas karta (**undo**) hai. Yahi **Durability** ka asli raaz hai.',
      g({ title: 'Write kaise safe hota hai (WAL)', n: [['a', 'App|UPDATE', 0, 1, 'client'], ['b', 'Buffer pool|(memory)', 1, 1, 'cache'], ['w', 'WAL log|(sequential, fsync)', 2, 0, 'queue'], ['d', 'Data files|(checkpoint baad)', 2, 2, 'db']], e: [['a', 'b', '1. page badla'], ['b', 'w', '2. log pehle'], ['w', 'a', '3. COMMIT ok', 'd'], ['b', 'd', '4. baad me flush', 'd']], note: 'Commit tab hota hai jab log disk par ho. Page flush baad me hota hai, isliye crash ke baad bhi data nahi khota.' }),
      '## Row store vs column store (OLTP vs OLAP)',
      '- **Row store** (PostgreSQL, MySQL): ek row ka poora data saath-saath. Ek user ka poora record lana ya update karna tez. **OLTP** (orders, payments, login) ke liye.',
      '- **Column store** (ClickHouse, BigQuery, Redshift, Parquet): ek column ka data saath-saath. "Saare orders ka total amount" jaise analytics bahut tez (sirf ek column padhna, compression achha). **OLAP** (reports, dashboards) ke liye.',
      '- Production me aksar dono: OLTP DB me live data, aur raat ko ya stream se **data warehouse** me copy jahan analytics chalti hai (isse live DB par heavy queries ka bojh nahi padta).',
      '## Constraints: data ko galat hone se rokna',
      'Application code me validation kaafi nahi hai (kai services, scripts, manual edits). **Database level constraints** aakhri suraksha hain: `NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`, `DEFAULT`.',
      c(`
CREATE TABLE orders (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  amount_paise BIGINT NOT NULL CHECK (amount_paise >= 0),
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending','paid','shipped','cancelled')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, id)
);`),
      '`ON DELETE RESTRICT` user delete hone par uske orders ko bachata hai (error deta hai); `CASCADE` bacchon ko bhi delete kar deta hai (dhyan se, galti se poora data ud sakta hai); `SET NULL` reference khali kar deta hai.',
      '## Interview me aksar poochhe jaane wale sawal',
      '- DBMS aur file system me farak? ACID ka matlab, har letter ko ek example ke saath.',
      '- Primary key vs unique key vs foreign key? Candidate key kya hai?',
      '- WAL kya hai aur durability kaise milti hai? Commit hone ke baad crash ho to?',
      '- OLTP vs OLAP, row vs column store.',
    ],
    '2.': [
      '## NoSQL ke 4 type aur kab kaun sa',
      'NoSQL ek hi cheez nahi hai. Chaar bade family hain, har ek alag problem ke liye:',
      '- **Key-Value** (Redis, DynamoDB, Memcached): key se value, O(1). Cache, session, counters, feature flags. Query sirf key se.',
      '- **Document** (MongoDB, Firestore, CouchDB): JSON jaise documents, flexible schema. Catalog, user profiles, CMS, jahan har record ki shape alag ho sakti hai aur data aksar ek hi document me saath padha jata ho.',
      '- **Wide-column** (Cassandra, HBase, ScyllaDB): bahut bada write throughput, partition key ke hisaab se data, multi-datacenter. Time-series, logs, messaging (chat history), IoT.',
      '- **Graph** (Neo4j, Neptune): nodes aur relationships, "dost ke dost ke dost" jaisi traversals SQL joins se bahut tez. Social graph, recommendations, fraud detection.',
      '## Ek hi data, do model: orders',
      'Relational me order, order items aur products alag tables hote hain aur join se milte hain. Document DB me order ke saath uske items **embed** kar dete ho taaki ek read me sab mil jaye.',
      c(`
-- Relational: 3 tables, join se
SELECT o.id, p.name, i.qty
FROM orders o JOIN order_items i ON i.order_id = o.id
              JOIN products p   ON p.id = i.product_id
WHERE o.id = 42;

// Document (MongoDB): ek read me sab
{ "_id": 42, "user": "raj",
  "items": [ {"sku": "A1", "name": "Pen", "qty": 2},
             {"sku": "B7", "name": "Book", "qty": 1} ],
  "total": 450 }`),
      'Document model me read tez aur simple, par product ka naam badalne par har order me purani copy rehti hai (jo orders ke liye actually sahi hai: order ke waqt ka naam/price yaad rehna chahiye). Par "kaun se users ne kaun si products khareedi" jaisi cross queries mushkil hoti hain. Relational me data ek jagah rehta hai aur joins flexible hain.',
      '## ACID vs BASE',
      '- **ACID** (relational): strong consistency, transactions. Paisa, inventory, booking.',
      '- **BASE** (kai NoSQL): **B**asically **A**vailable, **S**oft state, **E**ventually consistent. Write turant sab replicas tak nahi pahunchta, thodi der baad sab same ho jate hain. Social likes, view counts, feeds.',
      'Aajkal farak dhundhla hai: MongoDB aur DynamoDB transactions dete hain, aur PostgreSQL JSONB me documents rakh sakta hai. Isliye "SQL ya NoSQL" ki jagah poocho: **access pattern kya hai, consistency kitni chahiye, scale kitna hoga**.',
      '## Chunne ka practical rule',
      '- Default: **PostgreSQL**. Relational data, joins, transactions, aur JSONB se flexible hissa bhi. 90% apps ke liye kaafi hai.',
      '- Scale ya shape alag ho to specialised store add karo: cache (Redis), search (Elasticsearch), analytics (ClickHouse), time-series, graph. Isse **polyglot persistence** kehte hain.',
      '- Galti jo log karte hain: "trendy hai" kehkar MongoDB me relational data daalna aur phir app me joins likhna.',
      '> Interview line: "Main pehle access patterns aur consistency needs puchta hu. Transactions aur relations hon to SQL; bahut bada write scale ya flexible shape ho to NoSQL, aur kabhi dono saath."',
    ],
    '3.': [
      '## Normalization step by step (1NF, 2NF, 3NF)',
      'Normalization ka maqsad **duplicate data hatana** taaki update, insert aur delete me gadbad (anomalies) na ho. Ek ganda table socho:',
      c(`
orders_bad
order_id | customer_name | customer_city | products          | total
101      | Raj           | Delhi         | Pen, Book         | 450
102      | Raj           | Delhi         | Bag               | 900`),
      '- **1NF:** har cell me ek hi value (atomic), koi repeating group nahi. `products` me "Pen, Book" 1NF toot-ta hai, to order_items alag table me har item ek row.',
      '- **2NF:** (composite key ho to) har non-key column poori key par nirbhar ho, uske sirf ek hisse par nahi. order_items(order_id, product_id, product_name, qty) me `product_name` sirf product_id par nirbhar hai, to products table me jao.',
      '- **3NF:** non-key column kisi doosre non-key column par nirbhar na ho (transitive dependency nahi). `customer_city` customer par nirbhar hai, order par nahi, to customers table me.',
      c(`
customers(id PK, name, city)
orders(id PK, customer_id FK, total, created_at)
products(id PK, name, price_paise)
order_items(order_id FK, product_id FK, qty, unit_price_paise, PRIMARY KEY(order_id, product_id))`),
      'Ab Raj ka city badalna ho to ek row badalni padegi (update anomaly gayab), customer ke bina order nahi bhi bana sakte, aur ek order ke saare items alag rows me hain. **BCNF** 3NF ka thoda sakht roop hai (har determinant candidate key hona chahiye); practice me 3NF tak pahunchna kaafi hai.',
      '## Denormalization: jaan-bujhkar rule todna',
      'Normalized data me bahut joins lagte hain. Read-heavy system me kabhi performance ke liye data ki copy rakhte hain: jaise `orders.customer_name`, `posts.like_count` (counter), ya precomputed summary table. Kimat: data ko sync rakhna aapki zimmedari ban jati hai. Pehle normalize karo, measure karo, phir zaroorat ho tabhi denormalize.',
      '## Relationships ko model karna',
      '- **One-to-many:** "many" wali table me foreign key (orders.customer_id).',
      '- **Many-to-many:** beech me **junction table** (student_courses: student_id, course_id, aur extra columns jaise enrolled_on).',
      '- **One-to-one:** ya to ek hi table, ya FK ke saath UNIQUE.',
      g({ title: 'E-commerce ER diagram', n: [['u', 'customers', 0, 1, 'db'], ['o', 'orders', 1, 1, 'db'], ['i', 'order_items|(junction)', 2, 1, 'queue'], ['p', 'products', 3, 1, 'db']], e: [['u', 'o', '1 : N'], ['o', 'i', '1 : N'], ['p', 'i', '1 : N']], note: 'orders aur products ka many-to-many relation order_items junction table se.' }),
      '## Design ke practical faisle',
      '- **ID ka type:** auto-increment (chhota, ordered, par guess karne layak aur sharding me mushkil), **UUID v4** (random, har jagah unique, par index me scatter hota hai), **UUID v7 / ULID / Snowflake** (time-ordered, unique, sharding-friendly: aajkal best).',
      '- **Paisa:** kabhi float me nahi. Integer paise/cents me (`amount_paise BIGINT`) ya `NUMERIC(12,2)`. Float me 0.1 + 0.2 != 0.3.',
      '- **Time:** UTC me `TIMESTAMPTZ` rakho, user ke timezone me app/UI me dikhao.',
      '- **Soft delete:** `deleted_at` column (data bachta hai, par har query me filter yaad rakhna padta hai aur UNIQUE constraints ko partial index se sambhalo).',
      '- **Audit columns:** `created_at`, `updated_at`, kabhi `created_by`.',
      '- **Enum vs lookup table:** status jaise values CHECK constraint ya alag table se; badalte rehte hon to lookup table.',
    ],
    '4.': [
      '## B+ tree: index andar se',
      'Zyada tar relational indexes **B+ tree** hote hain. Ek balanced tree jisme neeche **leaf level** par sorted keys (aur row ka pointer/data) ek linked list me jude hote hain, aur upar ke nodes sirf raasta batane ke liye. Height bahut kam rehti hai (ek node me sau-sau keys), isliye 10 crore rows me bhi lookup sirf 3-4 disk reads leta hai (O(log n)). Leaf linked hone se **range queries** (`BETWEEN`, `ORDER BY`) bahut tez hoti hain.',
      g({ title: 'B+ tree: root se leaf tak 3 steps', n: [['r', 'Root|[50 | 100]', 1, 0, 'lb'], ['a', 'Node|[10 | 30]', 0, 1, 'svc'], ['b', 'Node|[60 | 80]', 1, 1, 'svc'], ['c', 'Node|[110 | 150]', 2, 1, 'svc'], ['l', 'Leaf: 60,65,70|-> 80,85,90 ->', 1, 2, 'db']], e: [['r', 'a', '< 50'], ['r', 'b', '50-99'], ['r', 'c', '>= 100'], ['b', 'l', '']], note: 'Leaf nodes sorted aur linked hote hain: range scan aasaan.' }),
      '## Clustered vs non-clustered',
      '- **Clustered index:** table ka data hi index ke order me rakha hota hai (InnoDB me primary key). Ek table me sirf ek. PK se lookup sabse tez.',
      '- **Non-clustered (secondary):** alag structure jisme key ke saath row ka pointer (InnoDB me primary key). Lookup = index se PK, phir clustered index se row (do hops).',
      '- **Covering index:** query ke saare columns index me hi hon to table tak jaana hi nahi padta (**index-only scan**), bahut tez.',
      '## Composite index aur leftmost prefix',
      '`(country, city, age)` par index sorted hai pehle country, phir city, phir age. Isliye wo in queries me kaam aata hai: `country`, `country + city`, `country + city + age`. Par sirf `city` ya sirf `age` par nahi (leftmost column ke bina). **Equality wale columns pehle, range wala column last.**',
      c(`
CREATE INDEX idx_users_loc ON users (country, city, age);

-- index use hota hai
SELECT * FROM users WHERE country = 'IN' AND city = 'Delhi' AND age > 25;
-- index use NAHI hota (leftmost 'country' nahi hai)
SELECT * FROM users WHERE city = 'Delhi';`),
      '## Index kab kaam NAHI karta',
      '- Column par function: `WHERE LOWER(email) = ...` (function-based index banao ya data pehle se lower rakho).',
      '- Leading wildcard: `LIKE \'%raj\'` (prefix `LIKE \'raj%\'` chalta hai). Full-text search ke liye alag index.',
      '- Type mismatch: string column ko number se compare karna (implicit cast).',
      '- Bahut kam **selectivity**: `gender` jaise column par index (sirf 2 values) aksar bekaar, planner seq scan chunta hai.',
      '- Query bahut saari rows laa rahi ho (jaise 30% table): index se jyada seq scan sasta.',
      '## EXPLAIN padhna',
      'Query slow ho to `EXPLAIN ANALYZE` chalao. Dekho: **Seq Scan** (poori table, bade table par red flag), **Index Scan / Index Only Scan**, estimated vs actual rows (bahut farak = purane statistics, `ANALYZE` chalao), aur kaun si step sabse zyada time le rahi hai.',
      c(`
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42;
-- Index Scan using idx_orders_user on orders  (cost=0.43..8.45 rows=1)
--   Index Cond: (user_id = 42)
-- Execution Time: 0.05 ms`),
      '## Pagination: OFFSET vs keyset',
      '`LIMIT 20 OFFSET 100000` database ko pehle 1,00,020 rows padhwata hai aur 1,00,000 fenk deta hai: page jitna door, utna slow. **Keyset (cursor) pagination** pichhle page ka last value yaad rakhti hai aur index se seedha wahin se shuru karti hai: hamesha tez.',
      c(`
-- OFFSET: slow at deep pages
SELECT * FROM posts ORDER BY id DESC LIMIT 20 OFFSET 100000;
-- Keyset: pichhle page ka last id = 5000 tha
SELECT * FROM posts WHERE id < 5000 ORDER BY id DESC LIMIT 20;`),
      '## N+1 query problem',
      'Ek query se 100 posts layi, phir har post ke author ke liye alag query (100 aur) = 101 queries. ORM me aam galti. Fix: **JOIN** ya `WHERE id IN (...)` se ek hi baar me, ya ORM ka eager loading (`select_related`/`include`).',
      '## Indexes ki kimat',
      'Har index **write dheema** karta hai (INSERT/UPDATE/DELETE par index bhi update) aur **space** leta hai. Isliye sirf wahi indexes rakho jo real queries use karti hain; unused indexes hatao. **Partial index** (`WHERE status = \'active\'`) chhota aur tez hota hai.',
    ],
    '5.': [
      '## Redis ke data structures: har ek ka kaam',
      'Redis sirf key-value nahi, **data structure server** hai. Sahi structure chunne se kai problems 1-2 commands me solve hoti hain:',
      c(`
SET user:1:name "Raj"          # String (cache, counter)
INCR page:views                # atomic counter
HSET user:1 name Raj age 25    # Hash (object ke fields)
LPUSH queue job1 job2          # List (simple queue/stack)
SADD tags:post1 redis db       # Set (unique items, intersections)
ZADD leaderboard 150 raj 200 neha   # Sorted set (score ke hisaab se rank)
ZREVRANGE leaderboard 0 2 WITHSCORES   # top 3
EXPIRE session:abc 3600        # TTL`),
      '- **String:** cache, counters (`INCR`), distributed lock. **Hash:** object ke fields. **List:** queue. **Set:** unique, "common friends" (`SINTER`). **Sorted set:** leaderboard, delay queue, rate limit windows. **Stream:** log jaisa message stream, consumer groups. **Bitmap/HyperLogLog:** daily active users ginna kam memory me.',
      '## Caching patterns',
      '- **Cache-aside (lazy loading):** app pehle cache dekhe; miss par DB se laaye aur cache me daale. Sabse common. Risk: stale data (TTL aur invalidation se control).',
      '- **Write-through:** write cache aur DB dono me ek saath. Cache hamesha fresh, par write dheema.',
      '- **Write-behind:** pehle cache me, DB me baad me async. Fast writes, par crash par data khone ka risk.',
      '## Cache ki teen badi bimariyan',
      '- **Cache stampede (thundering herd):** ek popular key expire hui aur hazaaron requests ek saath DB par. Fix: **lock** (sirf ek request DB se laaye), **TTL me random jitter**, expire hone se pehle background refresh.',
      '- **Cache penetration:** aisi keys jo DB me bhi nahi hain (attack/bug), har baar DB tak. Fix: "not found" ko bhi chhote TTL se cache karo, ya **Bloom filter**.',
      '- **Cache avalanche:** bahut saari keys ek saath expire (ya Redis down). Fix: TTL randomize, replicas/cluster, circuit breaker.',
      '## Eviction aur persistence',
      'Memory bhar jaye to **eviction policy**: `allkeys-lru` (cache ke liye aam), `volatile-ttl`, `noeviction` (write error). Persistence: **RDB** (periodic snapshot, compact, thoda data loss) aur **AOF** (har write log, kam loss, bada file). Cache ke liye aksar persistence zaroori nahi; primary store ke roop me dono.',
      '## Redis se common kaam',
      c(`
# Distributed lock (ek hi worker kaam kare)
SET lock:report abc123 NX PX 30000     # sirf tab set jab pehle se na ho, 30s me expire

# Fixed-window rate limit: 100 req/min per user
INCR rl:user:1:202612240901            # key me minute
EXPIRE rl:user:1:202612240901 60

# Leaderboard
ZINCRBY lb 10 raj ; ZREVRANK lb raj`),
      'Lock me value random token rakho aur release par check karo ki wahi token hai (Lua script se), warna doosre ka lock chhut sakta hai. **Redis Cluster** keys ko **16384 hash slots** me baantta hai; har node kuch slots sambhalta hai. Single Redis ek hi core par commands chalata hai (single-threaded), isliye commands atomic hote hain aur O(1) commands bahut tez; par `KEYS *` jaise O(n) commands production me mat chalao (`SCAN` use karo).',
    ],
  },
  add: [
    {
      title: '6. Transactions aur concurrency: locks, MVCC aur deadlocks',
      def: 'Concurrency control lets many transactions run together without corrupting data: locks block conflicting access while MVCC gives each transaction a consistent snapshot, and the isolation level decides which anomalies (dirty, non-repeatable, phantom reads, lost updates) are allowed.',
      lines: [
        '## Problem: do log ek saath',
        'Maan lo account me 1000 hain aur do requests ek saath 500 nikalti hain. Dono balance 1000 padhti hain, dono 500 likhti hain: balance 500 reh gaya jabki 0 hona chahiye tha. Ye **lost update** hai. Concurrency control isi ko rokta hai.',
        '## Isolation levels aur anomalies',
        '- **Dirty read:** doosre ka **uncommitted** data padh liya, jo baad me rollback ho gaya.',
        '- **Non-repeatable read:** ek transaction me ek row do baar padhi, beech me kisi ne commit kar diya, alag value mili.',
        '- **Phantom read:** same query dobara chalayi to nayi rows aa gayin (kisi ne insert kiya).',
        '- **Lost update / write skew:** do transactions ne ek hi data padhkar apne-apne hisaab se likha.',
        '- **Read Uncommitted:** teeno possible. **Read Committed** (PostgreSQL default): dirty nahi. **Repeatable Read** (MySQL InnoDB default): non-repeatable nahi (PostgreSQL me phantom bhi nahi, snapshot isolation). **Serializable:** koi anomaly nahi, jaise transactions ek-ek karke chale; sabse dheema aur retries ki zaroorat.',
        '## MVCC: readers writers ko block nahi karte',
        '**Multi-Version Concurrency Control:** row update par purani row delete nahi hoti, ek **nayi version** banti hai. Har transaction ko ek **snapshot** milta hai aur wo sirf wahi versions dekhta hai jo uske start ke waqt committed the. Isliye reads kisi lock ke bina chalte hain aur writes ko rokte nahi. Kimat: purani versions jama hoti hain jinhe **VACUUM** (PostgreSQL) / purge saaf karta hai.',
        g({ title: 'Do transactions ek hi row par (MVCC)', t: 'seq', a: ['Tx A (reader)', 'Row', 'Tx B (writer)'], m: [['Tx A (reader)', 'Row', 'BEGIN, snapshot liya'], ['Tx B (writer)', 'Row', 'UPDATE balance = 500'], ['Tx B (writer)', 'Row', 'COMMIT (naya version)'], ['Tx A (reader)', 'Row', 'SELECT balance'], ['Row', 'Tx A (reader)', 'purani value 1000 (snapshot)', 'r']] }),
        '## Locks',
        '- **Shared (S) lock:** padhne ke liye, kai log ek saath. **Exclusive (X) lock:** likhne ke liye, akela.',
        '- **Row-level locks** (aajkal ka default) vs table locks (DDL ya `LOCK TABLE`).',
        '- `SELECT ... FOR UPDATE` row ko padhte hi lock kar deta hai taaki beech me koi aur badal na sake.',
        c(`
BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;   -- row lock
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
COMMIT;

-- Aur behtar: ek hi atomic statement, race hi nahi
UPDATE accounts SET balance = balance - 500
WHERE id = 1 AND balance >= 500;      -- affected rows 0 = paise kam`),
        '## Optimistic vs pessimistic',
        '- **Pessimistic:** pehle lock lo (`FOR UPDATE`), kaam karo. Conflict zyada ho to achha.',
        '- **Optimistic:** lock nahi; row me `version` column rakho. Update me `WHERE id=1 AND version=7` aur version +1. Affected rows 0 aaye to kisi aur ne badal diya, retry karo. Conflict kam ho to tez (web forms, edits).',
        '## Deadlock',
        'Tx A ne row 1 lock ki aur row 2 chahiye, Tx B ne row 2 lock ki aur row 1 chahiye: dono hamesha ke liye atak gaye. DB deadlock detect karke ek ko **victim** bana kar rollback kar deta hai (error). Bachne ke tareeke: **hamesha same order me locks lo** (chhoti id pehle), transactions chhote rakho, aur retry logic rakho.',
        '## Idempotency aur double spend',
        'Network retry se wahi payment request do baar aa sakti hai. Fix: client **idempotency key** bhejta hai, aur DB me `UNIQUE (idempotency_key)` hota hai; dobara aane par INSERT fail ho jata hai aur purana result return hota hai. Ye "exactly once" ka practical tareeka hai.',
        '> Interview line: "Concurrent updates ke liye main pehle atomic UPDATE ya optimistic version column socha, zarurat ho to FOR UPDATE, aur consistent lock order se deadlocks rokta hu."',
      ],
    },
    {
      title: '7. Query kaise chalti hai: joins, planner aur slow query debug',
      def: 'The query planner turns SQL into an execution plan by estimating costs from table statistics and choosing access paths and join algorithms (nested loop, hash join, merge join); EXPLAIN ANALYZE shows the real plan and timings for debugging slow queries.',
      lines: [
        '## SQL likhna vs chalna',
        'SQL **declarative** hai: tum batate ho kya chahiye, kaise nikalna hai wo database ka **optimizer/planner** decide karta hai. Steps: parse -> rewrite -> **plan** (alag-alag plans ka cost estimate, sabse sasta chuno) -> execute. Planner **statistics** (kitni rows, values ka distribution) par nirbhar hai, isliye bade data change ke baad `ANALYZE` zaroori hai.',
        '## Join algorithms',
        '- **Nested loop:** bahar ki har row ke liye andar ki table me dhoondo. Agar andar index ho aur bahar ki rows kam ho to bahut tez; warna O(n x m).',
        '- **Hash join:** chhoti table se memory me hash table banao, badi table ki rows usme probe karo. Equality joins ke liye bahut tez, index ki zaroorat nahi.',
        '- **Merge join:** dono sorted ho to do pointers se merge (module 3 two-pointers jaisa). Pehle se sorted/indexed data par achha.',
        c(`
EXPLAIN ANALYZE
SELECT c.name, SUM(o.total)
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE o.created_at >= '2026-01-01'
GROUP BY c.name;
-- HashAggregate
--   -> Hash Join  (customers.id = orders.customer_id)
--        -> Seq Scan on orders  (Filter: created_at >= ...)   <- index chahiye?
--        -> Hash -> Seq Scan on customers`),
        '## Join ke types',
        '- **INNER:** dono me match. **LEFT:** left ki saari rows, right me match na ho to NULL (jaise "bina orders wale customers": `LEFT JOIN ... WHERE o.id IS NULL`). **FULL:** dono ki saari. **CROSS:** har combination (n x m, bahut badi ho sakti hai).',
        '- Join ke columns par **index** (aksar foreign key par) lagana bahut common fix hai.',
        '## Slow query debug ka checklist',
        '1. `EXPLAIN ANALYZE` chalao, sabse mehnga step dhoondo.',
        '2. **Seq Scan** badi table par? WHERE/JOIN columns par index (composite order ka dhyan).',
        '3. Estimated rows aur actual rows me bada farak? `ANALYZE`, ya extended statistics.',
        '4. `SELECT *` hatao, sirf zaroori columns (covering index ka mauka).',
        '5. OFFSET pagination -> keyset. N+1 -> JOIN/IN. Bade `IN (...)` list -> JOIN.',
        '6. Function par column wrap hua? Rewrite ya function index.',
        '7. Phir bhi slow: caching, read replica, precomputed summary table/materialized view.',
        '## Useful SQL tools jo interview me aate hain',
        c(`
-- Window function: har department me salary ka rank
SELECT name, dept, salary,
       RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
FROM employees;

-- CTE: padhne me aasaan
WITH recent AS (
  SELECT * FROM orders WHERE created_at > now() - interval '7 days'
)
SELECT user_id, COUNT(*) FROM recent GROUP BY user_id HAVING COUNT(*) > 3;`),
        '`WHERE` rows ko group se **pehle** filter karta hai, `HAVING` group ke **baad**. Materialized view query ka result store karke rakhta hai (refresh karna padta hai): dashboards ke liye bahut kaam ka.',
      ],
    },
    {
      title: '8. Replication, partitioning aur sharding',
      def: 'Replication copies data to other nodes for availability and read scaling; partitioning splits one table into parts, and sharding spreads those parts across servers by a shard key to scale writes and storage.',
      lines: [
        '## Ek server kab kam padta hai',
        'Teen limits aati hain: **availability** (server mara to sab band), **read throughput** (bahut reads), aur **write/storage** (data ek disk me nahi aata). Replication pehli do ko, sharding teesri ko sambhalti hai.',
        '## Replication',
        '- **Leader-follower:** writes leader par, followers leader ka log (WAL) apply karte hain, reads followers par bhi. Failover me ek follower leader ban jata hai.',
        '- **Synchronous** replication: leader follower ke confirm ka intezaar karta hai (data safe, write dheema). **Asynchronous:** turant ok (tez), par leader crash par thoda data khoya ja sakta hai aur followers me **replication lag**.',
        '- **Lag ke effects:** user ne post likhi aur turant refresh kiya, follower se padha to post nahi dikhi. Fix: **read-your-writes** (apne recent writes leader se padho, ya session ko kuch der leader par rakho).',
        g({ title: 'Leader-follower replication', n: [['a', 'App', 0, 1, 'svc'], ['l', 'Leader|(writes)', 1, 1, 'db'], ['f1', 'Follower 1|(reads)', 2, 0, 'db'], ['f2', 'Follower 2|(reads)', 2, 2, 'db']], e: [['a', 'l', 'write'], ['l', 'f1', 'WAL stream'], ['l', 'f2', 'WAL stream'], ['f1', 'a', 'read', 'd']] }),
        '## Partitioning vs sharding',
        '- **Partitioning:** ek **hi server** par badi table ko hisson me todna (jaise `orders` ko mahine ke hisaab se). Purane partition drop karna aasaan, queries sirf relevant partition dekhti hain (**partition pruning**).',
        '- **Sharding:** data ko **alag servers** me baantna. Har shard ek independent DB hai. Write aur storage horizontal scale hote hain.',
        '## Shard key chunna (sabse zaroori faisla)',
        '- **Hash(user_id):** barabar baant, par range queries mushkil. **Range (date, id range):** range queries aasaan, par naya data ek hi shard par (**hot shard**). **Directory/lookup:** flexible, par lookup service ek aur dependency.',
        '- Achhi key: high cardinality, access pattern se match (zyada queries ek user ke data par ho to user_id).',
        '- Dikkatein: **cross-shard joins/transactions** mushkil ya mehnge, **resharding** (shards badhana) bahut mehnga, hot keys (celebrity). **Consistent hashing** se shards add karne par kam data hilta hai.',
        c(`
shard = hash(user_id) % 4        # simple, par shards badhane par sab data hilta hai
# Consistent hashing / virtual nodes se sirf ~1/N data move hota hai`),
        '## Backup, PITR aur migrations',
        '- **Backup:** logical (`pg_dump`) aur physical snapshots. Backup tab tak backup nahi jab tak **restore test** na kiya ho.',
        '- **PITR (point-in-time recovery):** base backup + WAL archive se kisi bhi second par wapas jao (galti se `DELETE` ho gaya to).',
        '- **Zero-downtime migration (expand/contract):** pehle naya column **add** karo (nullable), code dono ko likhe, purana data backfill karo, code naye par switch, phir purana **drop**. Bade table par `ALTER` seedha chalane se lock lag sakta hai.',
        '> Pehle optimise karo (index, cache, read replicas); sharding aakhri hathiyar hai kyunki wo complexity permanent badha deta hai.',
      ],
    },
    {
      title: '9. Schema design practice aur interview Q&A',
      def: 'Good schema design starts from access patterns and entities, models relationships with keys and constraints, adds indexes for the main queries, and balances normalization against read performance.',
      lines: [
        '## Process: schema kaise design karein',
        '1. **Entities** (nouns) aur unke attributes likho. 2. **Relationships** (1-N, N-N) aur cardinality. 3. **Main queries** likho (sabse zyada kya poochha jayega). 4. Tables, keys, constraints. 5. **Indexes** un queries ke liye. 6. Scale ka sochkar (partitioning, denormalization) sirf zaroorat par.',
        '## Example 1: Booking system (movie ticket)',
        'Sabse bada khatra: **ek seat do logon ko bik jana** (double booking).',
        c(`
CREATE TABLE shows (id BIGSERIAL PRIMARY KEY, movie_id BIGINT, starts_at TIMESTAMPTZ);
CREATE TABLE seats (id BIGSERIAL PRIMARY KEY, screen_id BIGINT, row_no INT, seat_no INT);
CREATE TABLE bookings (
  id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL,
  show_id BIGINT NOT NULL REFERENCES shows(id),
  seat_id BIGINT NOT NULL REFERENCES seats(id),
  status TEXT NOT NULL CHECK (status IN ('held','confirmed','cancelled')),
  held_until TIMESTAMPTZ,
  UNIQUE (show_id, seat_id)          -- DB hi double booking rokta hai
);`),
        'App me check karne ki jagah `UNIQUE (show_id, seat_id)` constraint: do log ek saath try karein to ek INSERT fail ho jata hai. "Hold" status me `held_until` se seat kuch minute ke liye roki jati hai, payment na ho to background job release kar deta hai.',
        '## Example 2: Chat application',
        'Messages bahut tezi se badhte hain aur zyada tar queries "ek conversation ke latest messages" hoti hain. Isliye `messages(conversation_id, created_at, id, sender_id, body)` par composite index `(conversation_id, created_at DESC)`, aur bade scale par conversation_id se shard/partition (Cassandra jaise store me partition key conversation_id). Read receipts alag table ya compact column me.',
        '## Example 3: URL shortener',
        '`urls(code PK, long_url, user_id, created_at, expires_at)`. Lookup 99% reads, key = code, to key-value jaisa access; cache (Redis) aage. Click analytics alag **append-only** table/stream me (writes bahut), aggregate baad me.',
        '## Interview Q&A (jawab ek-do line me)',
        '- **Normalization kya aur kab todte hain?** Duplicate hatane ke liye (3NF tak); read-heavy performance ke liye measure karke denormalize.',
        '- **Index kaise kaam karta hai?** B+ tree, sorted keys, O(log n) lookup, range scans; write aur space ki kimat.',
        '- **Composite index me order kaise chunte ho?** Equality columns pehle, range last, selectivity aur query patterns dekhkar; leftmost prefix rule.',
        '- **Dirty/non-repeatable/phantom read?** Uncommitted padhna / ek row do baar alag value / same query me nayi rows.',
        '- **MVCC kya hai?** Row ke multiple versions, snapshot reads bina lock ke; purani versions vacuum karna padta hai.',
        '- **Deadlock kaise rokte ho?** Consistent lock order, chhote transactions, timeouts aur retry.',
        '- **Replication lag kya problem deta hai?** Stale reads; read-your-writes ya leader se padhna.',
        '- **Sharding kab?** Jab single node write/storage limit hit kare aur optimisation/replicas kaafi na hon. Shard key ka dhyan.',
        '- **Cache stampede kya hai?** Popular key expire hone par DB par flood; lock, jitter, background refresh se roko.',
        '- **SQL ya NoSQL?** Access pattern, consistency aur scale dekhkar; default PostgreSQL, zaroorat par specialised store.',
        '> Practice: upar ke 3 examples ke liye khud schema aur 3 main queries likho, phir EXPLAIN se check karo ki index use ho raha hai.',
      ],
    },
  ],
};
