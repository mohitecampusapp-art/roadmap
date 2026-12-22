import { c, d, o } from './h.js';

export default {
  title: 'Databases for SDE (A to Z)',
  intro: 'DBMS, SQL vs NoSQL, ER diagram aur data modelling, indexing/optimisation aur caching (Redis).',
  chapters: [
    { title: '1. DBMS kya hai', def: 'A database management system stores, retrieves and manages data reliably, providing transactions, constraints, indexing, concurrency control and security.',
      lines: [
        '## File system vs DBMS',
        '- File mein duplicate, inconsistent, concurrent access mushkil. DBMS deta hai: **integrity (constraints), concurrency, security, backup/recovery, query language (SQL)**.',
        d(`
 App --SQL--> [ Query processor -> Optimizer -> Storage engine ] --> Disk
                  |                 |               |
               parser           plan/index      buffer, log`),
        '## Keys',
        '- **Primary key** (unique, not null), **foreign key** (dusri table ka PK), **candidate key**, **composite key**, **unique key**.',
        '## ACID',
        '- **Atomicity** (sab ya kuch nahi), **Consistency** (rules na tootein), **Isolation** (transactions ek dusre ko disturb na karein), **Durability** (commit ke baad safe, WAL log).',
        c(`
BEGIN;
UPDATE accounts SET bal = bal - 500 WHERE id = 1;
UPDATE accounts SET bal = bal + 500 WHERE id = 2;
COMMIT;      -- fail ho to ROLLBACK: dono wapas`),
        '## Isolation levels aur anomalies',
        '- Read Uncommitted (dirty read) -> Read Committed -> Repeatable Read (phantom ho sakta) -> Serializable (sabse safe, dheema). **MVCC** se readers writers ko block nahi karte.',
        '## Normalization',
        '- **1NF** atomic values, **2NF** partial dependency nahi, **3NF** transitive dependency nahi, **BCNF**. Duplicate kam, anomalies kam. Reporting mein kabhi kabhi **denormalize**.',
        d(`
 Bura:  orders(id, cust_name, cust_city, product, price)   <- customer data baar baar
 Accha: customers(id, name, city)  <--  orders(id, customer_id, product_id)  -->  products(id, name, price)`),
        '## Joins aur views, procedures',
        '- INNER/LEFT/RIGHT/FULL. **View** saved query. **Stored procedure/trigger** DB ke andar logic.',
        '> Interview: ACID, normalization, isolation levels, primary vs foreign key, clustered index.',
      ] },
    { title: '2. SQL aur NoSQL', def: 'SQL databases store structured data in related tables with a fixed schema and ACID guarantees, while NoSQL databases (document, key-value, column, graph) trade some of that for flexible schemas and horizontal scale.',
      lines: [
        '## SQL ek jhalak',
        c(`
CREATE TABLE users (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT);
INSERT INTO users(email, name) VALUES ('a@x.com', 'Asha');
SELECT name FROM users WHERE email = 'a@x.com';
SELECT c.name, COUNT(*) AS orders
FROM customers c JOIN orders o ON o.customer_id = c.id
GROUP BY c.name HAVING COUNT(*) > 3 ORDER BY orders DESC;`),
        '## NoSQL ke 4 type',
        d(`
 Key-Value : Redis, DynamoDB      user:42 -> {...}
 Document  : MongoDB, Firestore   {"_id":1,"name":"Asha","tags":["a","b"]}
 Wide-col  : Cassandra, HBase     row key -> many columns (time series)
 Graph     : Neo4j                (user)-[FOLLOWS]->(user)`),
        c(`
// MongoDB (document)
db.users.insertOne({ name: "Asha", skills: ["java", "sql"], address: { city: "Delhi" } });
db.users.find({ skills: "sql", "address.city": "Delhi" });
db.users.aggregate([{ $group: { _id: "$address.city", n: { $sum: 1 } } }]);`),
        '## SQL vs NoSQL',
        '- **SQL:** relations, joins, strong consistency, mature, fixed schema. Banking, orders, inventory. **NoSQL:** flexible schema, horizontal scale, kuch jagah fast. Catalogs, logs, sessions, feeds, IoT.',
        '- Scaling: SQL zyadatar vertical + read replicas (sharding mushkil); NoSQL naturally sharded.',
        '## CAP aur BASE',
        '- Network partition mein consistency aur availability mein se ek chunna padta hai. NoSQL aksar **BASE** (basically available, soft state, eventually consistent).',
        '## Polyglot persistence',
        '- Ek app mein kai DB: orders -> PostgreSQL, cache/session -> Redis, search -> Elasticsearch, analytics -> warehouse.',
        '> Interview: kab SQL, kab NoSQL, CAP theorem, document model mein relations kaise.',
      ] },
    { title: '3. Data Modelling aur ER Diagram', def: 'Data modelling designs how data is structured. An ER (entity-relationship) diagram shows entities, their attributes and the relationships and cardinalities between them, which become tables and foreign keys.',
      lines: [
        '## Steps',
        '- 1) Requirements, 2) **Entities** (noun: User, Order), 3) **Attributes**, 4) **Relationships** + cardinality (1:1, 1:N, M:N), 5) Keys, 6) Normalize, 7) Tables/indexes.',
        '## ER diagram: E-commerce',
        d(`
 +-----------+ 1     N +-----------+ 1     N +--------------+ N     1 +-----------+
 | CUSTOMER  |---------|   ORDER   |---------|  ORDER_ITEM  |---------|  PRODUCT  |
 |-----------|  places |-----------| contains|--------------| refers  |-----------|
 | PK id     |         | PK id     |         | PK id        |         | PK id     |
 | name      |         | FK cust_id|         | FK order_id  |         | name      |
 | email     |         | status    |         | FK product_id|         | price     |
 +-----------+         | created   |         | qty, price   |         | FK cat_id |
                       +-----------+         +--------------+         +-----+-----+
                                                                            | N
                                                                            | 1
                                                                      +-----+-----+
                                                                      | CATEGORY  |
                                                                      +-----------+`),
        '- **Customer 1:N Order**, **Order 1:N OrderItem**, **Product 1:N OrderItem**. **Order aur Product ka M:N** relation ko **junction table (OrderItem)** se tod diya.',
        '## ER diagram: College (M:N + 1:1)',
        d(`
 STUDENT  N ------ M  COURSE        (enrollment junction: student_id, course_id, grade)
 STUDENT  1 ------ 1  ID_CARD
 TEACHER  1 ------ N  COURSE`),
        '## ER se SQL',
        c(`
CREATE TABLE customers (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL);
CREATE TABLE products  (id SERIAL PRIMARY KEY, name TEXT NOT NULL, price NUMERIC(10,2) CHECK (price >= 0));
CREATE TABLE orders    (id SERIAL PRIMARY KEY,
                        customer_id INT NOT NULL REFERENCES customers(id),
                        status TEXT DEFAULT 'new', created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE order_items (order_id INT REFERENCES orders(id) ON DELETE CASCADE,
                          product_id INT REFERENCES products(id),
                          qty INT NOT NULL CHECK (qty > 0), unit_price NUMERIC(10,2) NOT NULL,
                          PRIMARY KEY (order_id, product_id));`),
        '- `unit_price` order_items mein rakha taaki product ka price badalne par purane orders na badlein (**snapshot**).',
        '## Modelling tips',
        '- Soft delete (`deleted_at`), audit columns (`created_at/updated_at`), UUID vs auto-int, enum vs lookup table, money ke liye NUMERIC (float nahi), time UTC mein.',
        '- **Document DB mein modelling:** embed (ek saath padhna ho, chhota) vs reference (bada, alag badalta ho).',
        '> Interview: "Uber/Instagram/Library ka schema banao": entities, relations, keys, indexes, aur scale par kya badlega batao.',
      ] },
    { title: '4. Database Indexing aur Optimisation', def: 'An index is a data structure, usually a B+ tree, that lets the database find rows without scanning the whole table. Optimisation uses EXPLAIN plans, good indexes and well-shaped queries.',
      lines: [
        '## Index kya hai',
        '- Book ke index jaisa: full scan O(n) ki jagah O(log n). Cost: write slow, extra storage.',
        d(`
 B+ tree index on users(email)
            [ m | s ]
          /     |     \\
   [a..l] -> [m..r] -> [s..z]      <- leaves linked (range scan tez)
     |          |          |
   row ptrs   row ptrs   row ptrs`),
        '## Types',
        '- **Clustered** (data khud index order mein, table mein ek), **non-clustered**, **composite** (a, b), **unique**, **partial**, **covering** (query ke saare columns index mein), **hash** (sirf =), **full-text**.',
        '## Composite index aur leftmost prefix',
        c(`
CREATE INDEX idx_orders ON orders (customer_id, created_at);
-- Use hoga:  WHERE customer_id = 5            ; WHERE customer_id = 5 AND created_at > ...
-- Use NAHI:  WHERE created_at > ...           (leftmost column nahi)`),
        '## EXPLAIN padhna',
        c(`
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;
-- Seq Scan (bura, badi table par)  vs  Index Scan / Index Only Scan (accha)`),
        '## Slow query ke common kaaran aur fix',
        '- `SELECT *` -> sirf zaroori columns. `WHERE LOWER(email)=...` function index tod deta hai -> expression index. `LIKE %abc` index nahi -> prefix ya full-text. **N+1 queries** -> JOIN/batch. Missing index. Bahut bade OFFSET -> keyset pagination.',
        c(`
-- keyset pagination (OFFSET 100000 se tez)
SELECT * FROM orders WHERE id > :last_id ORDER BY id LIMIT 20;`),
        '## Aur techniques',
        '- **Partitioning** (badi table ko hisson mein), **read replicas**, **connection pooling**, **caching**, **materialized view**, **denormalization**, **VACUUM/ANALYZE** (stats).',
        '> Rule: pehle measure (EXPLAIN, slow query log), phir index. Har column par index mat lagao.',
      ] },
    { title: '5. Caching aur Redis', def: 'Caching keeps frequently used data in fast storage such as memory so repeated reads avoid slow work. Redis is an in-memory data store used for caches, sessions, queues and rate limiting.',
      lines: [
        '## Cache kyun',
        '- Database/API dheeme aur mehenge; memory (Redis) 100x tez. Latency aur DB load dono kam.',
        d(`
 Client -> App -> [Cache hit?] --yes--> return
                      |no
                      v
                   Database -> store in cache -> return`),
        '## Patterns',
        '- **Cache-aside** (app khud check/fill, sabse common), **read-through**, **write-through** (cache aur DB dono), **write-back** (pehle cache, baad mein DB; fast par risky).',
        c(`
import json, redis
r = redis.Redis()
def get_user(uid):
    key = f"user:{uid}"
    if (v := r.get(key)): return json.loads(v)          # hit
    user = db_query(uid)                                 # miss
    r.setex(key, 300, json.dumps(user))                  # 5 min TTL
    return user`),
        '## Invalidation aur eviction',
        '- "Cache invalidation sabse mushkil." TTL, update par delete/refresh. **Eviction:** LRU, LFU, FIFO jab memory bhar jaye.',
        '## Problems',
        '- **Cache stampede** (key expire, hazaron requests DB par) -> lock/jitter. **Penetration** (jo key hai hi nahi baar baar) -> null cache/Bloom filter. **Avalanche** (sab keys ek saath expire) -> random TTL. **Stale data**.',
        '## Redis data types',
        c(`
SET page:views 0 ; INCR page:views                       # counter
HSET user:1 name Asha age 25 ; HGETALL user:1             # hash
LPUSH jobs "email:5" ; RPOP jobs                          # list (queue)
SADD tags go python ; SMEMBERS tags                       # set
ZADD leaderboard 100 asha 80 ravi ; ZREVRANGE leaderboard 0 2 WITHSCORES   # sorted set
SET lock:order42 1 NX EX 10                               # simple distributed lock`),
        '## Use cases',
        '- Cache, session store, rate limiter, leaderboard, pub/sub, queue, distributed lock. **Persistence:** RDB snapshot / AOF log. **Scale:** replication, Redis Cluster (sharding).',
        '> Interview: cache-aside, TTL, LRU, stampede, Redis vs Memcached, write-through vs write-back.',
      ] },
  ],
};
