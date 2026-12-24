import { c, o } from './h.js';

// "SQL (A to Z)" ko deep karne wala extra content.
// Examples me do chhoti tables use hui hain (outputs SQLite par chala kar check kiye gaye hain):
// emp(id, name, dept, salary, mgr)  ord(id, cust, amt, day)
const EMP = [
  '> Practice data: `emp` = (1 Asha IT 90 mgr NULL), (2 Ravi IT 70 mgr 1), (3 Neha IT 70 mgr 1), (4 Karan HR 50 NULL), (5 Sita HR 60 mgr 4), (6 Om Ops 40 NULL). Columns: id, name, dept, salary, mgr.',
];

export default {
  more: {
    '2.': [
      '## SQL query asal me kis order me chalti hai',
      'Likhne ka order aur chalne ka order alag hota hai. Isi se samajh aata hai ki `WHERE` me alias kyu nahi chalta aur `HAVING` kyu chahiye.',
      c(`1. FROM / JOIN      -> kaun si tables, rows jodo
2. WHERE            -> row-level filter (aggregate se pehle)
3. GROUP BY         -> groups banao
4. HAVING           -> group-level filter
5. SELECT           -> columns/expressions/aliases nikalo
6. DISTINCT
7. ORDER BY         -> sort (yahan alias chal jata hai)
8. LIMIT / OFFSET   -> top N`),
      '- Isliye `SELECT salary*12 AS yr FROM emp WHERE yr > 100` fail hota hai (alias WHERE ke baad bana), par `ORDER BY yr` chalta hai.',
      '- `SELECT *` production me avoid karo: zyada data, index-only scan band, schema badle to code toote.',
      '- `ORDER BY` bina ke row order ki koi guarantee nahi. Pagination ke liye stable unique sort (jaise `ORDER BY id`) rakho.',
      '- `LIMIT 10 OFFSET 100000` dheema hota hai kyunki database 100010 rows skip karke gina deta hai. Bade tables par keyset: `WHERE id > :last_id ORDER BY id LIMIT 10`.',
    ],
    '3.': [
      '## NULL ka asli matlab (3-valued logic)',
      'NULL = "unknown", zero ya khali string nahi. Kisi bhi comparison me NULL aaye to result `TRUE/FALSE` nahi balki **UNKNOWN** hota hai, aur `WHERE` sirf TRUE rows rakhta hai.',
      c(`SELECT NULL = NULL;        -- NULL (true nahi!)
SELECT NULL IS NULL;       -- 1
SELECT 1 + NULL;           -- NULL
SELECT NULL AND 0;         -- 0  (false AND unknown = false)
SELECT NULL OR 1;          -- 1  (true OR unknown = true)
SELECT COALESCE(NULL, NULL, 'x');   -- 'x'`),
      ...EMP,
      c(`SELECT name FROM emp WHERE mgr IS NULL;
SELECT COUNT(*), COUNT(mgr), COUNT(DISTINCT dept) FROM emp;`),
      o('Asha\nKaran\nOm\n\n6 | 3 | 3'),
      '- `COUNT(*)` saari rows, `COUNT(col)` sirf non-NULL, isliye 6 vs 3.',
      '- **NOT IN ka jaal:** `x NOT IN (1, 2, NULL)` hamesha UNKNOWN deta hai (koi row nahi aati). Subquery me NULL ho sakta ho to `NOT EXISTS` use karo.',
      '- `ORDER BY` me NULL ki jagah DB par depend karti hai (PostgreSQL me ASC me last, MySQL me first). `NULLS LAST` ya `ORDER BY col IS NULL, col` se control karo.',
      '- **LIKE:** `%` kuch bhi, `_` ek character. `LIKE \'a%\'` index use kar sakta hai, `LIKE \'%a\'` nahi (full scan). Case-insensitive ke liye `ILIKE` (PostgreSQL) ya `LOWER(col)`.',
      '- **BETWEEN** dono sire shamil karta hai. Dates ke liye `>= start AND < next_day` safe hota hai, kyunki time part wali rows chhoot sakti hain.',
    ],
    '4.': [
      '## Data likhna safely: transaction, upsert, bulk',
      '- `UPDATE`/`DELETE` bina `WHERE` ke **poori table** badal deta hai. Pehle wahi `WHERE` ke saath `SELECT` chalake dekho, phir `UPDATE` me badlo.',
      '- Production me risky change `BEGIN; ... ; ROLLBACK;` me test karo, theek lage to `COMMIT`.',
      c(`BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;      -- dono ya koi nahi (atomic)`),
      '- **Upsert** (insert ya update):',
      c(`-- PostgreSQL / SQLite
INSERT INTO users (email, name) VALUES ('a@x.com', 'Asha')
ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name;
-- MySQL
INSERT INTO users (email, name) VALUES ('a@x.com', 'Asha')
ON DUPLICATE KEY UPDATE name = VALUES(name);`),
      '- **Bulk insert:** ek hi `INSERT ... VALUES (...),(...),(...)` ya `COPY`/`LOAD DATA`, ek-ek row ke alag statement se kaafi tez.',
      '- `INSERT ... RETURNING id` (PostgreSQL) naya id turant deta hai. Bade delete ko chhote batches me karo taaki lock/log na phule.',
      '- **Soft delete:** `deleted_at` column rakho aur queries me `WHERE deleted_at IS NULL`; audit aur undo ke liye achha.',
    ],
    '5.': [
      '## Aggregates ke saath common galtiyan',
      ...EMP,
      c(`SELECT COUNT(*) AS n, SUM(salary) AS total, AVG(salary) AS avg_sal,
       MIN(salary) AS lo, MAX(salary) AS hi
FROM emp;`),
      o('6 | 380 | 63.333333333333336 | 40 | 90'),
      '- Aggregate NULL ko **ignore** karte hain (`AVG` sirf non-NULL par). Agar NULL ko 0 maanna ho to `AVG(COALESCE(col, 0))`.',
      '- Khali table par `SUM` = NULL (0 nahi), `COUNT` = 0. Report me `COALESCE(SUM(x), 0)`.',
      '- Integer division ka jaal: PostgreSQL me `5 / 2 = 2`; decimal chahiye to `5 / 2.0` ya `CAST`.',
      '- `COUNT(DISTINCT col)` unique values gintA hai, bade data par mehnga.',
      '- Aggregate `WHERE` me nahi aate (`WHERE SUM(x) > 5` galat), unke liye `HAVING`.',
    ],
    '6.': [
      '## GROUP BY + HAVING practice',
      ...EMP,
      c(`SELECT dept, COUNT(*) AS n, AVG(salary) AS avg_sal
FROM emp
GROUP BY dept
HAVING COUNT(*) > 1;`),
      o('HR | 2 | 55\nIT | 3 | 76.66666666666667'),
      '- **Rule:** `SELECT` me jo column aggregate nahi hai wo `GROUP BY` me hona chahiye (strict DB me error, MySQL purane mode me chhup kar galat/random value deta hai).',
      '- `WHERE` pehle rows hataata hai (sasta), `HAVING` baad me groups. Jo condition row par laga sakte ho use `WHERE` me rakho.',
      c(`-- Duplicate dhundo
SELECT salary, COUNT(*) FROM emp GROUP BY salary HAVING COUNT(*) > 1;
-- Customer ke hisab se total, top 2
SELECT cust, SUM(amt) AS t FROM ord GROUP BY cust ORDER BY t DESC LIMIT 2;`),
      o('70 | 2\n\n3 | 300\n1 | 300'),
      '- Multi-column grouping (`GROUP BY dept, mgr`), `ROLLUP`/`CUBE`/`GROUPING SETS` (subtotal aur grand total ek query me).',
      '- Conditional aggregate (pivot jaisa): `SUM(CASE WHEN dept = \'IT\' THEN 1 ELSE 0 END)` ya PostgreSQL me `COUNT(*) FILTER (WHERE dept = \'IT\')`.',
    ],
    '7.': [
      '## JOIN ko picture se samjho, aur 4 sawdhaniyan',
      '~ INNER: sirf dono me match         |  LEFT: left ki saari + match (warna NULL)',
      '~ A: [1 2 3]   B: [2 3 4]            |  A LEFT JOIN B -> 1(NULL) 2 3',
      '~ RIGHT: right ki saari + match      |  FULL: dono ki saari rows, na match -> NULL',
      '~ A RIGHT JOIN B -> 2 3 4(NULL)      |  A FULL JOIN B -> 1 2 3 4',
      '- **Self join** (ek hi table ko do baar): employee aur uska manager.',
      ...EMP,
      c(`SELECT e.name AS emp, m.name AS boss
FROM emp e
LEFT JOIN emp m ON e.mgr = m.id;`),
      o('Asha  | NULL\nRavi  | Asha\nNeha  | Asha\nKaran | NULL\nSita  | Karan\nOm    | NULL'),
      '- **Galti 1 (LEFT JOIN ko INNER bana dena):** `LEFT JOIN b ... WHERE b.col = 1` NULL rows hata deta hai. Right table ki condition `ON` me rakho.',
      '- **Galti 2 (row explosion):** one-to-many join ke baad `SUM` karoge to values dohri ho sakti hain (order ki har row par customer ka amount dohra). Pehle subquery me aggregate karo phir join.',
      '- **Galti 3 (ON bhoolna):** condition na ho to **cross join** (A x B rows) ban jata hai.',
      '- **Anti-join** (jinki koi match nahi): `LEFT JOIN b ON ... WHERE b.id IS NULL` ya `NOT EXISTS`. **Semi-join** (jinki match hai, duplicates bina): `EXISTS`.',
      c(`-- Un customers ko dhundo jinka koi order nahi
SELECT c.id FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM ord o WHERE o.cust = c.id);`),
      '- Join order/algorithms (nested loop, hash, merge) ka chapter "Databases for SDE" me hai. Join columns par **index** hona zaroori hai.',
    ],
    '8.': [
      '## Subquery ke prakaar, correlated, EXISTS vs IN',
      ...EMP,
      c(`-- 2nd highest salary
SELECT MAX(salary) FROM emp
WHERE salary < (SELECT MAX(salary) FROM emp);

-- Apne dept ke average se zyada kamane wale (correlated)
SELECT name FROM emp e
WHERE salary > (SELECT AVG(salary) FROM emp WHERE dept = e.dept);`),
      o('70\n\nAsha\nSita'),
      '- **Scalar** (1 value), **row/column list** (`IN`), **table** (`FROM (...) t`), **correlated** (bahar ki row par depend, har row ke liye dobara chalti hai, optimizer kabhi join me badal deta hai).',
      '- `EXISTS` pehla match milte hi ruk jata hai, bade subquery me `IN` se aksar tez aur NULL-safe. `IN` chhoti fixed list ke liye achha.',
      '- `ANY` (koi ek) / `ALL` (sab): `salary > ALL (SELECT salary FROM emp WHERE dept = \'HR\')`.',
      '- **UNION** duplicate hatata hai (sort/hash ka kharcha), **UNION ALL** nahi hatata aur tez hai. Jab duplicates ka darr na ho to `UNION ALL`. Dono me columns ki sankhya aur type match hone chahiye.',
      '- **INTERSECT**, **EXCEPT** (MINUS Oracle me) set operations ke liye.',
    ],
    '9.': [
      '## Window functions: gehri samajh',
      'Window function rows ko collapse nahi karta (GROUP BY ki tarah), har row ke saath ek calculated value jodta hai. Syntax: `func() OVER (PARTITION BY ... ORDER BY ... frame)`.',
      ...EMP,
      c(`SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC, id) AS rn,
       RANK()       OVER (ORDER BY salary DESC)     AS r,
       DENSE_RANK() OVER (ORDER BY salary DESC)     AS dr
FROM emp;`),
      o('Asha  90 | 1 | 1 | 1\nRavi  70 | 2 | 2 | 2\nNeha  70 | 3 | 2 | 2\nSita  60 | 4 | 4 | 3\nKaran 50 | 5 | 5 | 4\nOm    40 | 6 | 6 | 5'),
      '- **ROW_NUMBER** tie par bhi unique, **RANK** tie par same aur agla number chhodta hai (2,2,4), **DENSE_RANK** bina gap (2,2,3).',
      c(`-- Har dept me sabse zyada salary wala (top-1 per group)
SELECT name, dept, salary FROM (
  SELECT *, DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
  FROM emp
) t WHERE r = 1;`),
      o('Sita | HR | 60\nAsha | IT | 90\nOm   | Ops | 40'),
      c(`-- Running total aur pichli row se difference
SELECT day, SUM(amt) AS s,
       SUM(SUM(amt)) OVER (ORDER BY day) AS running
FROM ord GROUP BY day;

SELECT id, amt, LAG(amt) OVER (ORDER BY id) AS prev,
       amt - LAG(amt) OVER (ORDER BY id) AS diff
FROM ord;`),
      o('2026-01-01 | 100 | 100\n2026-01-02 | 350 | 450\n2026-01-05 |  50 | 500\n2026-01-06 | 300 | 800\n\n1 | 100 | NULL | NULL\n2 | 150 | 100 | 50\n3 | 200 | 150 | 50\n4 |  50 | 200 | -150\n5 | 300 |  50 | 250'),
      '- **LAG/LEAD** pichli/agli row, **FIRST_VALUE/LAST_VALUE**, **NTILE(4)** quartile, **PERCENT_RANK**.',
      '- **Frame:** `ROWS BETWEEN 1 PRECEDING AND CURRENT ROW` = moving average. Dhyan: `ORDER BY` dene par default frame "start se current tak" hota hai (running total isi se bana).',
      '- Window function `WHERE` me nahi chalte (SELECT ke baad evaluate hote hain); filter ke liye subquery ya CTE me daalo (upar wala top-1 example).',
      '## CTE (WITH)',
      c(`WITH t AS (
  SELECT cust, SUM(amt) AS tot FROM ord GROUP BY cust
)
SELECT cust, tot FROM t WHERE tot > (SELECT AVG(tot) FROM t);`),
      o('1 | 300\n3 | 300'),
      '- CTE query ko readable chhote steps me todta hai. **Recursive CTE** hierarchy (org chart, category tree) ke liye: `WITH RECURSIVE tree AS (anchor UNION ALL recursive_part JOIN tree) SELECT ...`.',
    ],
    '10.': [
      '## View, stored procedure aur function ka farak',
      '- **View** = saved SELECT (virtual table). Complex join chhupane aur column-level access dene ke liye. **Materialized view** result store karta hai (tez, par `REFRESH` karna padta hai).',
      '- **Stored procedure** logic DB me chalata hai (network round trip kam, par version control/testing/portability mushkil). **Function** value return karta hai aur query ke andar use ho sakta hai.',
      c(`CREATE VIEW v_dept_stats AS
SELECT dept, COUNT(*) AS n, AVG(salary) AS avg_sal FROM emp GROUP BY dept;
SELECT * FROM v_dept_stats WHERE n > 1;`),
      '- **Trigger** event (insert/update/delete) par apne aap chalta hai, audit log ke liye achha par hidden logic hone se debug mushkil.',
      '- Date kaam: `DATE_TRUNC(\'month\', d)` (PostgreSQL), `DATE_FORMAT` (MySQL), `CURRENT_DATE`, interval arithmetic `d + INTERVAL \'7 days\'`. Time zone ke liye `TIMESTAMPTZ` use karo.',
    ],
    '12.': [
      '## Constraints ko design ka hathiyar banao',
      '- Constraints data ki sachchai **database level** par lagate hain: app me bug ho tab bhi galat data andar nahi jata.',
      c(`CREATE TABLE orders (
  id          BIGINT PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status      TEXT   NOT NULL DEFAULT 'new' CHECK (status IN ('new','paid','shipped','cancelled')),
  amount_paise BIGINT NOT NULL CHECK (amount_paise >= 0),
  coupon      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, coupon)         -- ek user ek coupon ek hi baar
);`),
      '- **PRIMARY KEY** = NOT NULL + UNIQUE (ek hi per table, composite bhi ho sakti). **UNIQUE** me NULL multiple ho sakte hain (zyadatar DB me).',
      '- **FOREIGN KEY actions:** `ON DELETE CASCADE` (parent hata to child bhi), `SET NULL`, `RESTRICT`/`NO ACTION` (rok do). Cascade soch-samajh kar, galti se poora data ud sakta hai.',
      '- FK column par index khud lagao (PostgreSQL apne aap nahi lagata), warna parent delete/join dheema.',
      '- Paise `DECIMAL(12,2)` ya integer paise me, `FLOAT` me kabhi nahi.',
    ],
    '13.': [
      '## Index sahi se lagana aur EXPLAIN padhna',
      '- Index = sorted structure (B-tree) jo `WHERE`, `JOIN`, `ORDER BY` ko full scan se bachata hai. Cost: write dheema, disk zyada. Isliye har column par nahi, sirf query patterns ke hisab se.',
      c(`CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);
-- Ye query index use karegi:
SELECT * FROM orders WHERE user_id = 7 ORDER BY created_at DESC LIMIT 20;`),
      '- **Composite index ka leftmost-prefix rule:** index `(a, b, c)` `a`, `a,b`, `a,b,c` par kaam karta hai, sirf `b` ya `c` par nahi. Equality columns pehle, range column baad me.',
      '- **Index kab kaam nahi karta:** column par function (`WHERE LOWER(email) = ...`; iske liye functional index), type mismatch, `LIKE \'%x\'`, `OR` me bina index ka part, kam selectivity wala column (jaise gender/boolean).',
      '- **Covering index:** query ke saare columns index me ho to table tak jana nahi padta (index-only scan).',
      c(`EXPLAIN ANALYZE
SELECT * FROM orders WHERE user_id = 7;
-- Seq Scan on orders  (cost=0.00..1500.00 rows=20 ...)      <- poori table padhi, index chahiye
-- Index Scan using idx_orders_user_created ...              <- achha`),
      '- `EXPLAIN` me dekho: Seq Scan vs Index Scan, estimated vs actual rows (bahut alag => stats purane, `ANALYZE` chalao), Sort, Nested Loop/Hash Join.',
      '- **Auto increment** me gap normal hai (rollback ke baad). Distributed system me UUID/ULID/Snowflake id; random UUID primary key index fragmentation badhata hai.',
    ],
    '14.': [
      '## SQL Injection: kaise hota hai aur kaise rokte hain',
      'Jab user ka input seedha SQL string me jod diya jata hai, attacker query ka matlab badal deta hai.',
      c(`-- Galat (string jodna)
query = "SELECT * FROM users WHERE email = '" + email + "' AND pass = '" + pw + "'"
-- email = ' OR 1=1 --      to password check hi ud jata hai:
-- SELECT * FROM users WHERE email = '' OR 1=1 --' AND pass = ''`),
      c(`# Sahi: parameterized query (value alag se bhejte hain, SQL me code ban hi nahi sakti)
cur.execute("SELECT * FROM users WHERE email = %s AND pass_hash = %s", (email, pw_hash))`),
      '- **Bachav:** (1) prepared statements/ORM parameters, (2) least privilege DB user (app ko DROP/ALTER ka haq mat do), (3) input validate (type/length), (4) error messages me SQL/stack mat dikhao, (5) passwords **hash** (bcrypt/argon2) karke rakho.',
      '- Table/column ke naam parameter nahi ban sakte; unke liye allow-list se map karo (`sort_by` sirf `["name","created_at"]` me se).',
      '- Types: in-band (UNION based), blind (true/false ya time delay se data nikalna), second-order (pehle store, baad me execute).',
    ],
    '18.': [
      '## Interview me SQL kaise solve karein',
      '- Pehle table schema aur sample data samjho, phir output ke columns likho, phir kaun sa pattern hai (group, join, window, subquery) socho.',
      '- Tie aur NULL ke baare me puchho ("2nd highest" me duplicate salary count hota hai ya nahi?).',
      '- Bolkar samjhao: "pehle dept ke hisab se group karunga, phir HAVING me filter..." Sahi approach ke saath performance (index) bhi bolo.',
    ],
  },
  add: [
    {
      title: '19. 20 SQL interview problems (query + output)',
      def: 'Common SQL interview problems reduce to a few patterns: top-N per group with window functions, nth highest with DENSE_RANK or subquery, duplicates with GROUP BY HAVING, anti-joins with NOT EXISTS, running totals, and self joins for hierarchies.',
      lines: [
        ...EMP,
        '> Dusri table `ord` = (1 cust1 100 2026-01-01), (2 cust1 150 2026-01-02), (3 cust2 200 2026-01-02), (4 cust1 50 2026-01-05), (5 cust3 300 2026-01-06).',
        '## Salary aur ranking wale',
        '- **Q1. 2nd highest salary** (duplicates ignore karke):',
        c(`SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1;
-- ya
SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp);`),
        o('70'),
        '- **Q2. N-th highest (general):**',
        c(`SELECT salary FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r FROM emp
) t WHERE r = :n GROUP BY salary;`),
        '- **Q3. Har dept ka highest-paid:** upar chapter 9 ka PARTITION BY + DENSE_RANK wala query (output: Sita HR 60, Asha IT 90, Om Ops 40).',
        '- **Q4. Dept se zyada kamane wale (avg ke upar):** correlated subquery (output: Asha, Sita).',
        '- **Q5. Dept-wise count aur sort:**',
        c(`SELECT dept, COUNT(*) FROM emp GROUP BY dept ORDER BY 2 DESC, 1;`),
        o('IT  | 3\nHR  | 2\nOps | 1'),
        '## Duplicates aur missing',
        '- **Q6. Duplicate dhundo (kisi bhi column par):** `GROUP BY col HAVING COUNT(*) > 1`.',
        '- **Q7. Duplicate rows delete karo, ek rakho (PostgreSQL):**',
        c(`DELETE FROM emp WHERE id NOT IN (
  SELECT MIN(id) FROM emp GROUP BY name, dept
);`),
        '- **Q8. Jinke koi order nahi (customers table ke saath):** `NOT EXISTS` ya `LEFT JOIN ... WHERE o.id IS NULL`.',
        '- **Q9. Same salary wale pair (self join):**',
        c(`SELECT a.name, b.name FROM emp a
JOIN emp b ON a.salary = b.salary AND a.id < b.id;`),
        o('Ravi | Neha'),
        '- **Q10. Bina manager wale:** `WHERE mgr IS NULL` -> Asha, Karan, Om.',
        '## Time series aur window',
        '- **Q11. Running total (din ke hisab se):** chapter 9 ka query (100, 450, 500, 800).',
        '- **Q12. Pichle din se change:** `LAG` (diff: NULL, 50, 50, -150, 250).',
        '- **Q13. Moving average (2 rows):**',
        c(`SELECT id, amt,
       AVG(amt) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS ma
FROM ord;`),
        o('1 | 100 | 100\n2 | 150 | 125\n3 | 200 | 175\n4 |  50 | 125\n5 | 300 | 175'),
        '- **Q14. Customers jinke 2 ya zyada orders hain:**',
        c(`SELECT cust FROM ord GROUP BY cust HAVING COUNT(*) >= 2;`),
        o('1'),
        '- **Q15. Customer jinka total sab ke average se zyada:** CTE wala query (cust 1 aur 3, total 300).',
        '## Case, pivot, aur retention jaise patterns',
        '- **Q16. Salary band (CASE):**',
        c(`SELECT name,
  CASE WHEN salary >= 80 THEN 'High'
       WHEN salary >= 60 THEN 'Mid'
       ELSE 'Low' END AS band
FROM emp;`),
        o('Asha High\nRavi Mid\nNeha Mid\nKaran Low\nSita Mid\nOm Low'),
        '- **Q17. Pivot (rows ko columns):** `SELECT SUM(CASE WHEN dept=\'IT\' THEN salary END) AS it_total, SUM(CASE WHEN dept=\'HR\' THEN salary END) AS hr_total FROM emp;` -> 230 aur 110.',
        '- **Q18. Consecutive days (streak) dhundna:** `date - ROW_NUMBER() OVER (PARTITION BY user ORDER BY date)` same value deta hai jo consecutive hain; usi par group karo (gaps-and-islands trick).',
        '- **Q19. Month-over-month growth:** monthly `SUM` ek CTE me, phir `LAG(total)` se `(total - prev) * 100.0 / prev`.',
        '- **Q20. Org chart (manager chain):** recursive CTE: anchor = jinka `mgr IS NULL`, recursive part = `JOIN tree ON emp.mgr = tree.id`, level badhate jao.',
        '> Har problem ko pehle haath se output soch kar likho, phir DB me chalao. Practice ke liye SQLite ya db-fiddle jaise online tools kaafi hain.',
      ],
    },
    {
      title: '20. Query optimization aur SQL ke bade sawal',
      def: 'SQL performance depends on selective predicates, proper composite indexes, avoiding functions on indexed columns, reading EXPLAIN plans, and knowing the difference between logical execution order and the physical plan the optimizer chooses.',
      lines: [
        '## Slow query ko theek karne ka routine',
        '- 1) `EXPLAIN (ANALYZE)` chalao. 2) Seq Scan on bade table? Filter/join column par index lagao. 3) Estimated vs actual rows alag? `ANALYZE` se stats update. 4) Sort/hash disk par? query chhoti karo ya memory badhao. 5) N+1 ho to ek join/`IN` query me badlo.',
        c(`-- Pehle (function ki wajah se index nahi chalta)
SELECT * FROM orders WHERE DATE(created_at) = '2026-01-05';
-- Baad me (range, index chalta hai)
SELECT * FROM orders
WHERE created_at >= '2026-01-05' AND created_at < '2026-01-06';`),
        c(`-- Pehle: row-by-row subquery
SELECT name FROM emp e WHERE salary > (SELECT AVG(salary) FROM emp WHERE dept = e.dept);
-- Baad me: ek baar aggregate, phir join
SELECT e.name FROM emp e
JOIN (SELECT dept, AVG(salary) AS a FROM emp GROUP BY dept) d ON d.dept = e.dept
WHERE e.salary > d.a;`),
        o('Asha\nSita'),
        '- `SELECT` me sirf zaroori columns, `LIMIT` lagao, bade `IN (...)` list ki jagah join/temp table, `UNION ALL` jahan ho sake.',
        '- Bahut saare chhote queries (N+1) ko batch karo; connection pool use karo; read-heavy par cache/replica.',
        '## Concept sawal (short answers)',
        '- **DELETE vs TRUNCATE vs DROP:** DELETE rows hataata hai (WHERE chalta, rollback ho sakta, log hota), TRUNCATE saari rows turant (DDL, WHERE nahi, tez), DROP poori table (structure sahit).',
        '- **WHERE vs HAVING:** WHERE group se pehle row filter; HAVING group ke baad aggregate filter.',
        '- **INNER vs LEFT JOIN:** INNER sirf match; LEFT left ki saari rows, na-match par right ke columns NULL.',
        '- **Primary vs Unique key:** PK ek per table, NULL nahi; Unique kai ho sakte hain aur NULL allow (DB ke hisab se).',
        '- **Clustered vs non-clustered index:** clustered me table ki rows khud index order me store hoti hain (ek hi); non-clustered alag structure jo row ka pointer rakhta hai.',
        '- **ACID:** Atomicity (sab ya kuch nahi), Consistency (constraints bane rahe), Isolation (parallel transactions ek-doosre se bache), Durability (commit ke baad crash se bhi data safe).',
        '- **Normalization vs denormalization:** normalization duplication hataata hai (update anomalies kam), denormalization read tez karne ke liye jaan-boojh kar duplicate karta hai.',
        '- **Isolation levels aur anomalies:** READ COMMITTED (dirty read nahi), REPEATABLE READ (same row dobara padhne par wahi), SERIALIZABLE (sabse safe, sabse dheema). Detail "Databases for SDE" ke Transactions chapter me.',
        '- **RANK vs DENSE_RANK vs ROW_NUMBER:** tie par RANK gap chhodta hai, DENSE_RANK nahi, ROW_NUMBER hamesha unique.',
        '- **UNION vs UNION ALL:** UNION duplicates hataata hai (dheema), UNION ALL nahi (tez).',
        '- **CHAR vs VARCHAR, DELETE vs soft delete, OLTP vs OLAP:** OLTP chhote fast transactions (row store), OLAP bade analytical queries (column store, warehouse).',
        '> Answer ka format: definition (1 line) -> ek chhota example -> trade-off/gotcha. Interviewer ko wahi sunna hota hai.',
      ],
    },
  ],
};
