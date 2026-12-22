import { c, d, o } from './h.js';

// System Design Deep Dive (long-form), part 4: reliability, data/ML systems aur 3 gehre case studies
export default [
  { title: 'L16. Reliability engineering: SLO, failures, capacity aur incidents', def: 'Reliability engineering defines availability targets as SLOs with error budgets, anticipates cascading failures with timeouts, load shedding and isolation, plans capacity from measured load, and learns from incidents through blameless postmortems.',
    lines: [
      '## SLI, SLO, SLA aur error budget',
      '**SLI (Service Level Indicator)** ek measured number hai: "successful requests ka percentage", "p99 latency". **SLO (Objective)** us SLI ka target hai: "28 din mein 99.9% requests success". **SLA** ek business contract hai (SLO se dheela, penalty ke saath). **Error budget** = 100% - SLO: 99.9% SLO ka matlab 0.1% budget, yaani mahine mein ~43 minute downtime ki ijazat. Ye budget engineering aur product ke beech ka paisa hai: budget bacha hai to jaldi features deploy karo, khatam ho gaya to naye features rok kar reliability par kaam. Isse "zero downtime" ki impossible maang ki jagah ek data-driven conversation hoti hai. Hamesha **user-facing SLIs** chuno (jo user feel karta hai), CPU 80% SLI nahi hai.',
      c(`
slo = 0.999
minutes_28d = 28 * 24 * 60
budget = (1 - slo) * minutes_28d
print(round(budget, 1), "minutes of allowed downtime")
# burn rate: agar 1 ghante mein 0.5% errors aa rahe hain (budget 0.1%)
print("burn rate:", round(0.005 / (1 - slo), 1))`),
      o('40.3 minutes of allowed downtime'),
      o('burn rate: 5.0'),
      '## Failures ke types',
      '**Hardware:** disks (har saal ~1-3% fail), RAM, power, network switches. **Software:** bugs, memory leaks, deadlocks, bad deploys (outages ka sabse bada kaaran aksar **change** hota hai). **Dependency:** third-party API ya internal service ka down hona ya dheema hona. **Capacity:** traffic spike. **Human error:** galat config, galat command. **Gray failure:** system poori tarah down nahi, par dheema ya kuch requests fail (sabse mushkil detect karna). Isliye health checks sirf "process zinda hai" nahi, "kaam kar raha hai" check karein (dependency ping + synthetic transaction).',
      '## Cascading failure aur retry storm',
      'Sabse khatarnak pattern: ek service dheemi hui, uske callers ki requests atakne lagin (threads bhar gaye), callers ne retry kiya (load 3x), jisse service aur dheemi hui, aur ye phail kar poora system gira deta hai. Rokne ke liye saare layers par: **timeouts** (caller ka timeout callee ke SLO se thoda zyada, aur upar wale ka timeout neeche wale se bada: timeout budget), **retries bounded** (max 2-3, **exponential backoff + jitter**, aur **retry budget**: kul requests ka 10% se zyada retries nahi), **circuit breakers**, **load shedding** (overload mein sabse kam important requests drop, priority queues), **bulkheads** (alag thread pools har dependency ke liye), aur **queue ko bounded** rakhna. Retries sirf **idempotent** operations par aur sirf **ek layer** par (har layer retry kare to 3 layers = 27x amplification).',
      d(`
 Retry amplification:  A --3 retries--> B --3 retries--> C --3 retries--> DB
 Ek failed user request = 3 x 3 x 3 = 27 hits DB par!
 Fix: sirf edge par retry, andar fail-fast + circuit breaker + retry budget`),
      '## Graceful degradation aur fallbacks',
      'Poora system tab down na ho jab ek feature fail ho: recommendations nahi aa rahi to generic trending dikhao, search down hai to cached results, payment provider A fail to B, personalisation down to default. Is ke liye **feature flags / kill switches** (ek click se non-critical feature band) aur **dependency ki classification** (critical vs best-effort) pehle se karo. Static fallback pages CDN par.',
      '## Capacity planning',
      'Traffic ka **baseline, peak aur growth** measure karo. Ek instance ki **load test se nikli capacity** (kitne RPS par latency SLO toot-ti hai) jaano, **headroom** (N+1 ya N+2: ek ya do instance/AZ fail hone par bhi peak sambhale) rakho. Launch events, festivals, aur marketing campaigns se pehle **load testing** (k6, Gatling, Locust) production-jaise data ke saath. **Autoscaling reactive hai**, predictable peaks ke liye pehle se scale karo. Hidden limits dhoondo: DB connections, file descriptors, API rate limits, third-party quotas, DNS, ephemeral ports, aur certificate/keys quotas.',
      '## Observability: pata kaise chale ki kuch galat hai',
      '**Metrics** (RED: Rate, Errors, Duration har service ke liye; USE: Utilisation, Saturation, Errors har resource ke liye; **four golden signals**: latency, traffic, errors, saturation). **Logs:** structured JSON, correlation/trace id har log line mein, sensitive data mask. **Traces:** distributed tracing (OpenTelemetry, Jaeger) ek request ka poora call graph aur har span ka time dikhata hai: yahin se pata chalta hai kaun si service latency ka kaaran hai. **Alerting** symptom par karo (users ko error aa raha hai), cause par nahi (CPU high): noise kam aur on-call healthy. **Multi-window burn-rate alerts** SLO ke liye: tez burn par turant page, dheemi burn par ticket. **Dashboards** per service, aur ek top-level "system health" page.',
      '## Chaos engineering aur game days',
      'Failure ko production mein hone se pehle jaanbujh kar inject karo (Netflix **Chaos Monkey**: random instance band; **Chaos Kong**: poora region): dekhne ke liye ki system sach mein survive karta hai ya nahi, aur ki alerts aur runbooks kaam karte hain ya nahi. Chhote blast radius se shuru karo, hypothesis likho ("ek AZ girne par error rate 1% se zyada nahi badhega"), aur staging ke baad production. **Game days:** team ke saath planned failure drill. **Disaster recovery drills:** backup se restore sach mein try karo, "backup hai" aur "restore hota hai" alag baat hai.',
      '## Incident response aur postmortem',
      'Incident mein roles: **Incident Commander** (decisions), **Communications** (status page/stakeholders), **Operations** (fix). Pehla goal **mitigate** (rollback, failover, feature off), root cause baad mein. **Runbooks** har alert ke liye "kya check karein, kya karein". Incident ke baad **blameless postmortem**: timeline, impact, root causes (5 whys; aam taur par kai factors milkar), kya achha gaya, kya nahi, aur **action items** owner aur deadline ke saath. Blameless isliye ki log sach bolein: "engineer ne galti ki" root cause nahi hai, "system ne ek galti ko production tak pahunchne diya" hai.',
      '## Backup, restore aur data safety',
      'Replication backup nahi hai (galat DELETE sab replicas par replicate ho jata hai). **Backups:** periodic snapshots + **point-in-time recovery** (WAL archive), alag account/region mein, immutable (ransomware se), encrypted, aur **restore test** regularly. **RPO** (kitna data kho sakte ho) aur **RTO** (kitni jaldi wapas chahiye) business se tay karwao, phir uske hisaab se strategy (backup/restore sasta aur slow, warm standby, active-active mehnga aur fast). Soft deletes aur retention windows accidental deletes ke liye.',
      '> Reliability ek feature hai jiska budget hota hai. 99.99% ke liye 99.9% se 10x mehnat aur paisa lagta hai, isliye pehle poochho: is service ko kitni reliability sach mein chahiye?',
    ] },
  { title: 'L17. Data pipelines, warehouse aur ML system design', def: 'Analytical systems move data from operational stores through ETL or ELT pipelines into columnar warehouses and lakes, while ML systems add feature stores, training pipelines, low-latency model serving and monitoring for drift.',
    lines: [
      '## OLTP vs OLAP',
      '**OLTP** (Online Transaction Processing): ek user ke chhote reads/writes (order daalo, profile dekho), milliseconds, row-oriented DB (Postgres/MySQL), high concurrency. **OLAP** (Analytical): bade scans aur aggregations ("pichle saal ka region-wise revenue"), seconds se minutes, column-oriented warehouse, kam concurrent users par bahut data. Dono workloads ek hi DB par chalane se analytics query production ko slow kar deti hai: isliye data ko alag analytics system mein copy karte hain.',
      '## Data pipeline: ETL aur ELT',
      '**ETL:** Extract (source se), Transform (cleaning, joins, aggregation), Load (warehouse mein): purana tareeka jab warehouse compute mehnga tha. **ELT:** pehle raw data warehouse/lake mein load, transformation warehouse ke andar SQL (dbt) se: aaj ka standard kyunki cloud warehouses scalable hain aur raw data rakhne se baad mein dobara transform kar sakte ho. Sources: operational DBs (CDC/Debezium), event streams (Kafka), SaaS APIs (Fivetran/Airbyte), files. **Orchestration:** Airflow/Dagster/Prefect jo tasks ka **DAG** (dependencies) schedule karte hain, retries aur backfills sambhalte hain. Pipelines ko **idempotent** banao (dobara chalane par duplicate nahi) aur **backfill-able** (kisi bhi date range ko dobara process).',
      d(`
 Sources: [OLTP DBs] [Event streams] [SaaS APIs] [Files]
       |  CDC / batch / streaming ingestion
       v
 Raw layer (S3 / lake, immutable)  -->  Cleaned (silver)  -->  Business marts (gold)
       v                                      v                      v
   Data quality checks              Warehouse (BigQuery, Snowflake)  BI dashboards, ML features
 Orchestrator (Airflow) + Lineage + Catalog + Access control`),
      '## Warehouse, lake aur lakehouse',
      '**Data warehouse** (Snowflake, BigQuery, Redshift): structured, schema-on-write, columnar, SQL, compute-storage separation. **Data lake** (S3/ADLS par Parquet/ORC/JSON files): sab type ka data sasta, schema-on-read, par governance aur reliability kamzor ("data swamp"). **Lakehouse** (Delta Lake, Apache Iceberg, Hudi): lake ke upar table format jo **ACID transactions, schema evolution, time travel** deta hai: warehouse aur lake ka mel. **Columnar formats** (Parquet): column-wise compression aur predicate pushdown, scan 10-100x kam.',
      '## Data modelling for analytics',
      '**Star schema:** ek bada **fact table** (events/transactions: order_id, date_key, product_key, customer_key, quantity, amount) aur chhote **dimension tables** (date, product, customer) jo fact se foreign key se jude hain. Queries simple joins aur group-by hote hain. **Slowly changing dimensions (SCD type 2):** customer ka address badla to purani row band karke nayi row (valid_from, valid_to) taaki past reports sahi rahein. **Partitioning** (date se) aur **clustering** query cost kam karte hain. **Denormalization** analytics mein theek hai (OLTP ke ulta).',
      c(`
-- Star schema query: region aur category ke hisaab se revenue
SELECT d.year, c.region, p.category, SUM(f.amount) AS revenue
FROM fact_sales f
JOIN dim_date d     ON f.date_key = d.date_key
JOIN dim_customer c ON f.customer_key = c.customer_key
JOIN dim_product p  ON f.product_key = p.product_key
WHERE d.year = 2025
GROUP BY d.year, c.region, p.category
ORDER BY revenue DESC;`),
      '## Batch compute: MapReduce se Spark',
      '**MapReduce** ne idea diya: data ko partitions mein baanto, har partition par **map** (parallel), phir key ke hisaab se **shuffle** karke **reduce**. Spark ne ye memory mein tez kiya (DataFrames, lazy evaluation, DAG optimizer). Bade performance gotchas: **shuffle** (network par data move: sabse mehnga), **data skew** (ek key par bahut data: ek task atakta hai; fix: salting), small files problem, aur partitioning ki sahi sankhya. **Data quality:** schema checks, null/duplicate/range tests (Great Expectations, dbt tests), freshness SLAs, aur lineage (ye number kahan se aaya).',
      '## ML system design: model akela chhota hissa hai',
      'Real ML systems mein model code ka sirf ~5% hota hai; baaki data, serving aur monitoring. Pipeline: **data collection -> labeling -> feature engineering -> training -> evaluation -> deployment -> monitoring -> retraining.** **Feature store** (Feast, Tecton): features ek baar define aur **training aur serving dono mein same** (**training-serving skew** se bachne ke liye: agar training mein feature alag tarah se compute hua aur serving mein alag to model production mein kharab chalta hai). **Offline store** (warehouse, training ke liye history) aur **online store** (Redis/DynamoDB, low-latency lookup).',
      '## Model serving',
      '**Online inference:** request par prediction, latency budget (50-200 ms): model ko container/GPU par serve (TorchServe, Triton, TF Serving, vLLM LLMs ke liye), **batching** (kai requests ek saath GPU par throughput badhane ke liye), model quantization/distillation, caching common inputs, aur autoscaling. **Batch inference:** raat ko sab users ke predictions precompute karke store (recommendations): sasta aur simple, par fresh nahi. **Streaming/near-real-time** beech mein. Deployment: **shadow mode** (naya model predictions karta hai par use nahi hota, sirf compare), **canary**, **A/B test** (online metrics: CTR, conversion se asli impact; offline metric aur online metric alag hote hain).',
      '## Recommendation system ka typical architecture',
      'Teen stages ka **funnel**: **Candidate generation** (millions se ~1000 chunna: collaborative filtering, two-tower embeddings + ANN search, popularity), **Ranking** (heavy model jo 1000 candidates ko score karta hai: user, item, context features), **Re-ranking** (diversity, business rules, freshness, already-seen filter). Har stage ka latency budget aur model complexity alag. Cold start (naya user/item): content-based aur popularity. Feedback loop: user ke clicks naye training data hain, par popularity bias aur filter bubble ka khayal.',
      '## Monitoring aur drift',
      'Model production mein **decay** karta hai kyunki duniya badalti hai. **Data drift** (input distribution badli), **concept drift** (input-output ka rishta badla), prediction distribution, aur business metrics monitor karo. Ground truth (labels) late aate hain (fraud ka confirm hone mein hafte), isliye proxy metrics bhi. **Retraining triggers:** schedule ya drift alert. **Model registry** (versions, metadata, reproducibility), experiment tracking (MLflow), aur rollback plan. **LLM systems** mein: prompts versioning, evaluation sets, guardrails, cost aur latency (tokens), caching, RAG retrieval quality ka monitoring.',
      '> Interview mein ML design par hamesha pucho: business metric kya hai, latency budget, data kahan se aayega, aur model fail ho to fallback kya hai (rule-based / popularity).',
    ] },
  { title: 'L18. Case: Google Docs (real-time collaborative editing)', def: 'Real-time collaborative editors let many users edit one document concurrently by transforming or merging operations with Operational Transformation or CRDTs, synchronised over WebSockets with a server as the ordering authority.',
    lines: [
      '## Problem',
      'Do users ek hi document par ek saath type kar rahe hain, offline bhi ho sakte hain, aur sabke screen par thodi der mein **same final text** dikhna chahiye, kisi ka kaam gum nahi hona chahiye, aur typing ka feel instant ho (**latency kam**, local edit turant). Ye sabse tricky consistency problems mein se hai. Naive approach "last save wins" kaam nahi karta: A aur B dono ne alag jagah likha to ek ka kaam overwrite ho jayega. Aur **locking** (jo edit kar raha hai wo lock le) real-time collaboration ka experience tod deta hai.',
      '## Requirements aur scale',
      '- Multiple concurrent editors (typically 2-50, max ~100+ per doc), **real-time sync < 100-200 ms**, cursors aur presence (kaun kahan likh raha hai), **version history**, offline editing, comments/suggestions, access control, aur **kabhi data loss nahi**.',
      '- Scale: lakhon documents, par ek document par concurrent users kam. Matlab load **document ke hisaab se partition** hota hai: har doc ke saare editors ek hi server (session) par jaayein to ordering aasan.',
      '## Core idea: operations bhejo, poora text nahi',
      'Har edit ko ek **operation** banao: `insert("hello", pos=5)`, `delete(pos=3, len=2)`. Operations chhote hote hain aur network par tez jaate hain. Samasya: concurrency. Maan lo document "ABC" hai. User 1 pos 1 par "X" insert karta hai (AXBC) aur User 2 ek saath pos 2 ka character "C" delete karta hai. Agar dono operations ko doosre ke document par seedha apply karein to results alag aayenge (dono ka final text alag): **divergence**.',
      '## Approach 1: Operational Transformation (OT)',
      'Google Docs (original Wave) ne OT use kiya. Idea: jab ek operation doosre concurrent operation ke baad apply hona ho to use **transform** karo taaki uska intent preserve ho. Upar ke example mein: user 1 ka insert pos 1 par hua (delete ke pos 2 se pehle), to user 2 ka delete **pos 2 se pos 3** shift ho jana chahiye jab wo user 1 ke document par apply ho. Server ek **central authority** hai jo operations ka ek **total order** decide karta hai: client apne local operation ko turant apply karta hai (optimistic), server ko bhejta hai; server order mein rakhta hai, jo concurrent operations pehle aaye unke against transform karta hai, sab clients ko broadcast karta hai; client apne pending (un-acked) operations ko incoming operations ke against transform karta hai. **Revision numbers** se server track karta hai har client kis version par hai. OT correct implement karna **bahut mushkil** hai (transformation functions ke edge cases), par central server ke saath mature hai.',
      d(`
 Doc = "ABC"
 U1: insert X at 1        U2: delete char at 2 ("C")   (dono ek hi version par)
 Server order: U1 pehle, phir U2
 U2 ko transform karo (U1 ke against): delete at 2 -> delete at 3  (kyunki X ne sab shift kiya)
 Final dono jagah: "AXB"  (converged)`),
      c(`
# OT ka chhota demo: insert vs delete ka transform
def apply(doc, op):
    kind, pos, val = op
    return doc[:pos] + val + doc[pos:] if kind == "ins" else doc[:pos] + doc[pos + 1:]
def transform_del_against_ins(d, i):
    # d ko i ke baad apply karna hai: agar insert delete se pehle (ya barabar) hua to delete aage khisko
    return ("del", d[1] + (1 if i[1] <= d[1] else 0), None)
doc = "ABC"
ins = ("ins", 1, "X")      # A|X|BC
dele = ("del", 2, None)    # "C" hatao
path1 = apply(apply(doc, ins), transform_del_against_ins(dele, ins))
print(path1)`),
      o('AXB'),
      '## Approach 2: CRDT',
      'CRDT mein har character ko ek **unique, immutable id** do (e.g. (siteId, counter)) aur har character ko ye pata ho ki wo kis character ke **baad** insert hua. Isse position (index) nahi balki **identity** par kaam hota hai, isliye operations commute karte hain: kisi bhi order mein apply karo, result same. Delete ek **tombstone** (character hataya nahi, mark kiya). Algorithms: **RGA, Logoot, LSEQ, Yjs, Automerge**. Fayda: **server ke bina bhi peer-to-peer ya offline merge** ho sakta hai, decentralized. Nuksan: metadata badi (har character ka id aur tombstones: memory/storage bloat, garbage collection chahiye), aur kuch intent-preservation semantics. Figma multiplayer ek hybrid use karta hai (server authoritative, CRDT-jaisa per-property last-writer-wins).',
      '## Architecture',
      d(`
 Client (editor + local pending ops) <==WebSocket==> Collaboration server (1 doc = 1 session owner)
      |                                                   |-- op ordering/transform, broadcast
      | HTTP (open doc, history, share)                   |-- presence (cursors, selections)
      v                                                   v
 API / Metadata (permissions, doc list)         Operation log (append-only, Kafka/DB) + Snapshots (S3/DB)
                                                          |-- periodic snapshot + replay se doc load
 Routing: doc_id -> hash -> server (consistent hashing), sticky; doc server fail -> log se rebuild`),
      '- **Persistence:** har operation durable log mein (WAL jaisa) acknowledge hone se pehle. Document ka **snapshot** har N operations par, taaki load karte waqt snapshot + chhota log replay ho. **Version history** = snapshots + log: kisi bhi time par wapas ja sakte ho.',
      '- **Routing:** ek document ke saare editors ek hi collaboration server se judte hain (**partition by document id**, consistent hashing). Server fail hone par doosra server log se doc state rebuild karke session sambhalta hai, clients reconnect hote hain aur apne un-acked ops dobara bhejte hain (ops ko **idempotent** banao: har op ka client id + sequence).',
      '- **Presence aur cursors:** ephemeral, durable nahi: memory/Redis pub/sub mein, thoda lossy chalega, throttle (cursor updates har 50-100 ms).',
      '- **Offline:** client local mein ops queue karta hai aur reconnect par bhejta hai; OT mein server unhe transform karta hai, CRDT mein seedha merge.',
      '- **Scale:** active editing sessions memory mein, idle documents sirf storage mein (**lazy load**). Bade documents ko sections/blocks mein todo taaki ek poora doc load na karna pade.',
      '## Trade-offs',
      '- OT: compact, mature, central server chahiye, correctness mushkil. CRDT: decentralized/offline-friendly, simple math, par metadata bhari aur sabse popular libraries abhi bhi evolve ho rahi hain. Dono mein **eventual consistency** hai par **strong convergence** (same ops set = same final state).',
      '- Real-time ke liye **optimistic local apply** (UI turant) + server reconciliation; latency feel instant, correctness baad mein converge.',
      '> Interview mein key points: operations (not state) bhejna, concurrency conflict ka example, OT vs CRDT trade-off, document-wise partitioning, log + snapshots, aur reconnect/idempotency.',
    ] },
  { title: 'L19. Case: Ad click aggregation aur Metrics/Monitoring system', def: 'High-volume event aggregation systems ingest clicks or metrics through a durable log, aggregate them in time windows with stream processing, store pre-aggregated results for fast queries, and reconcile with batch jobs for accuracy.',
    lines: [
      '## Ad click aggregation: problem',
      'Ad platform (Google/Facebook Ads) mein har ad click ka record hota hai aur advertisers ko dashboard chahiye: "ad X ko pichle 1 minute/1 ghante/1 din mein kitne clicks mile, country-wise", aur billing ke liye **bilkul sahi** counts. Scale: 1 billion ad clicks/din = ~10,000 QPS average, peak 50,000 QPS. Requirements: **accuracy** (paisa judha hai, duplicate clicks nahi gine jaane chahiye aur koi click lost nahi), **near real-time** (1-2 minute delay theek), flexible aggregation windows, late/out-of-order events handle, fault tolerance aur **replay** (bug fix ke baad dobara compute).',
      '## Data model',
      '- **Raw event:** (ad_id, click_id, user_id, timestamp, ip, country, device). Raw data **kabhi nahi hatate** (audit aur reprocessing): S3/HDFS mein Parquet.',
      '- **Aggregated:** (ad_id, minute_bucket, country, count). Dashboard queries seedhe is pre-aggregated table par: raw data scan nahi hota. Different granularities (minute, hour, day) alag tables ya roll-ups.',
      '## Architecture',
      d(`
 Click servers -> Kafka (topic: clicks, partition by ad_id)  <- durable buffer, replay possible
        |                                            |
        |                                            +--> Raw sink -> S3 (Parquet)   (batch/reconcile)
        v
 Stream processor (Flink): dedupe(click_id) -> window 1 min (event time + watermark)
        -> aggregate count by (ad_id, country) -> write
        v
 Aggregation store (ClickHouse / Druid / Pinot / Cassandra) -> Query API -> Advertiser dashboard
 Batch job (Spark, nightly): raw se dobara compute -> reconciliation -> billing ka final number`),
      '## Mushkil hisse',
      '**Duplicates:** same click_id do baar aa sakta hai (client retry, at-least-once pipeline). **Dedup:** stream processor ke state mein recent click_ids (TTL ke saath, Bloom filter ya RocksDB state) ya DB mein unique key. **Exactly-once:** Flink checkpoints + Kafka transactions ya idempotent sink (key = (ad_id, window, country), value overwrite: dobara chalane par same result).',
      '**Late events:** mobile offline hokar baad mein click bhejta hai: **event time** par window rakho (processing time par nahi), **watermark** (e.g. 15 sec ka allowed lateness) se window close karo, aur bahut late events ko **side output** mein daalo jo nightly batch correct kar de.',
      '**Hot ads (hot partition):** ek viral ad par saare clicks ek partition par. Fix: partition key mein random suffix (ad_id + salt) se pehle partial aggregation, phir final merge; ya partition by click_id aur downstream mein ad_id ke hisaab se aggregate (two-stage aggregation: local pre-aggregate, phir global).',
      '**Fraud/bot clicks:** rate per IP/user, anomaly detection, click farms: separate pipeline jo clicks ko flag kare; billing se pehle filter.',
      '**Correctness vs speed (Lambda-like):** stream real-time dashboard ke liye (approximate chalega), aur **batch reconciliation** billing ke liye (authoritative). Dono ka diff monitor karo.',
      c(`
# 2-stage aggregation: hot key ko salt se baanto
import random
from collections import Counter
random.seed(1)
clicks = ["adA"] * 90 + ["adB"] * 10
stage1 = Counter((ad, random.randrange(3)) for ad in clicks)   # (ad, salt) -> partial count
stage2 = Counter()
for (ad, _), n in stage1.items(): stage2[ad] += n
print(dict(stage2))`),
      o("{'adA': 90, 'adB': 10}"),
      '## Metrics / Monitoring system (Prometheus, Datadog jaisa)',
      'Ek aur aggregation-heavy system. Requirements: lakhon servers har 10-15 sec mein metrics (CPU, latency, error count) bhejte hain, user dashboards aur **alerts** (rule: error_rate > 5% for 5 min). Scale: 10M metric time-series x har 10 sec = ~1M data points/sec write. **Read pattern:** recent data zyada query hota hai, purana kam.',
      '- **Data model:** **time series**: (metric_name, labels/tags {host, region, service}, timestamp, value). Labels se filtering aur grouping. **High cardinality** (user_id jaisa label) time-series ki sankhya phod deta hai: sabse bada operational danger.',
      '- **Storage:** time-series DB (Prometheus TSDB, InfluxDB, VictoriaMetrics, M3, Thanos/Cortex long-term): data **time-based blocks** mein, **delta-of-delta + XOR compression** (Gorilla): 1.37 bytes/point tak. **Downsampling:** purana data kam resolution par (1s -> 1m -> 1h) aur **retention** (raw 15 din, 1m resolution 1 saal).',
      '- **Collection:** **pull** (Prometheus server har target ko scrape karta hai: service discovery, target health clear) ya **push** (agent/StatsD: short-lived jobs aur firewalls ke liye). Kafka beech mein buffer ke roop mein bade scale par.',
      '- **Alerting:** rule evaluator periodically queries chalata hai, threshold ya burn rate par alert state machine (pending -> firing -> resolved), **dedup, grouping, silencing, routing** (Alertmanager) PagerDuty/Slack tak. Alerting path monitored system se **independent** ho (warna wahi gira to alert bhi nahi jayega).',
      '- **Query:** PromQL jaisi language: rate(), sum by (service), histogram_quantile() p99 ke liye. Dashboards (Grafana) cache aur query limits ke saath.',
      d(`
 Agents/Exporters -> Collector/Kafka -> Ingesters (sharded by metric hash) -> TSDB blocks (SSD) -> object storage (long term)
 Query frontend (cache, split by time) -> Dashboards     Ruler -> Alertmanager -> PagerDuty/Slack`),
      '> Dono systems ka common sabak: raw events ko durable log mein rakho, pre-aggregate karo query speed ke liye, event time + watermark se late data sambhalo, aur accuracy-critical numbers ke liye batch reconciliation.',
    ] },
  { title: 'L20. Case: Distributed job scheduler aur message queue banana', def: 'A distributed job scheduler stores jobs durably, triggers them at the right time using leases and partitioned workers with at-least-once execution, while a distributed message queue combines an append-only log, replication and consumer offset tracking.',
    lines: [
      '## Distributed job scheduler (cron at scale)',
      'Problem: million jobs (recurring: "roz subah 9 baje report", one-off: "24 ghante baad reminder bhejo"), jo **time par chalein**, na miss hon na duplicate, aur scheduler ya worker mare to bhi kaam ho. Examples: Airflow, Quartz, AWS EventBridge Scheduler, Sidekiq, Temporal. Requirements: schedule add/cancel/modify, **at-least-once** execution (exactly-once effect idempotent jobs se), retries with backoff, priorities, per-job timeouts, observability (history, status), aur horizontal scale.',
      d(`
 API (create/cancel job) -> Jobs DB (job_id, schedule/cron, next_run_at, payload, status, owner)
        |
 Scheduler nodes (partitioned by job_id hash):  har node har kuch seconds mein
        SELECT jobs WHERE next_run_at <= now() AND status='READY' (apne partition ke)  -> queue mein daalo
        |
 Queue (Kafka/SQS, priority queues) -> Worker fleet -> execute -> ack -> next_run_at update (recurring)
        |-- fail: retry with backoff, N baar ke baad DLQ + alert
 Lease/heartbeat: worker job "claim" karta hai (lease), heartbeat se renew; mar gaya to lease expire -> koi aur le`),
      '**Time par trigger kaise dhoondein?** Naive: har second saari jobs scan: slow. Approaches: (1) **DB index on next_run_at** aur polling (simple, chhote scale par theek: `WHERE next_run_at <= now() ORDER BY next_run_at LIMIT 1000 FOR UPDATE SKIP LOCKED`), (2) **time-bucketed queues / delay queues** (jobs ko minute bucket mein daalo, bucket ka time aane par us bucket ko dispatch), (3) **hierarchical timing wheel** in-memory (O(1) insert, Kafka aur Netty ke andar use hota hai), (4) **Redis sorted set** (score = run timestamp, ZRANGEBYSCORE se due jobs nikalo). Bahut door ke jobs DB mein, nazdeek (agle 10 min) memory/queue mein: **two-tier**.',
      c(`
-- Safe job claiming (kai scheduler/worker ek saath, duplicate nahi)
UPDATE jobs
SET status = 'RUNNING', locked_by = :worker, lease_until = now() + interval '30 seconds'
WHERE id IN (
  SELECT id FROM jobs
  WHERE status = 'READY' AND next_run_at <= now()
  ORDER BY next_run_at
  LIMIT 100
  FOR UPDATE SKIP LOCKED
)
RETURNING *;`),
      '- **SKIP LOCKED** se concurrent workers alag alag jobs uthate hain bina ek doosre ko block kiye. **Lease** expire hone par stuck job wapas READY (worker crash). **Idempotency:** job do baar chal sakti hai, isliye har job ke effect ko idempotent banao (job_id + run_id se dedupe).',
      '- **Misfire policy:** scheduler down tha aur 10 runs miss hue: sab chalao, sirf latest chalao, ya skip? Job ke hisaab se configure.',
      '- **Scaling:** jobs ko hash se partitions mein baanto, har partition ka ek owner scheduler (leader election ya consistent hashing), owner mare to ownership move. **Thundering herd** (sab jobs 9:00:00 par): jitter ya spread.',
      '- **Workflows (DAG)** ke liye Temporal/Airflow: step state durable, retries, timers, long-running (din-mahine) workflows ko code mein likhna, aur worker crash par wahin se resume (durable execution).',
      '## Distributed message queue banana (Kafka/SQS ki tarah)',
      'Interview mein poochha jaata hai: "ek message queue design karo." Requirements: producers messages bhejein, consumers padhein, **durable**, high throughput, scalable, ordering (kam se kam partition level), at-least-once. Chalo build-up dekhte hain.',
      '**Step 1: ek machine.** Ek append-only **log file**: producer message likhta hai (sequential disk write: fast), consumer **offset** se padhta hai. Message ka position hi id. Consumer ka offset store hota hai (consumer ke paas ya broker par) taaki restart par wahin se. Retention: time/size se purane segments delete.',
      '**Step 2: scale (partitioning).** Topic ko partitions mein baanto, har partition ek log. Producer key hash se partition chunta hai (ordering per key), ya round-robin. Partitions alag brokers par: write aur read throughput linearly scale. **Consumer groups:** ek partition ek group mein ek hi consumer ko, parallelism = partitions.',
      '**Step 3: fault tolerance (replication).** Har partition ki N replicas: leader aur followers. Producer ack levels: acks=0 (fire and forget), 1 (leader ne likha), all (ISR ne likha). Leader fail: controller (ZooKeeper/KRaft) ISR mein se naya leader chunta hai. **High watermark:** wahi offset jo sab ISR par pahunch chuka, consumers sirf use tak padhte hain (committed data hi dikhta hai).',
      '**Step 4: performance tricks.** Sequential I/O, **OS page cache** (khud cache nahi), **zero-copy** (sendfile: disk se seedha network, user space copy nahi), **batching** aur **compression** producer par, binary protocol, aur partition files segments mein.',
      '**Step 5: delivery semantics aur extras.** Consumer offset commit (at-least-once), idempotent producer (sequence numbers se broker dedupe), **dead letter queue**, delayed/scheduled messages (delay topics ya timing wheel), **priority** (alag topics), **ordering** (key), **backpressure** (consumer lag), aur **metadata service** (kaun topic kahan, brokers membership).',
      d(`
 Producer --(key hash)--> Partition leader (Broker 1) --replicate--> followers (B2, B3)  [ISR]
 Segment files: 000000.log 001000.log ...   Index: offset -> file position (sparse)
 Consumer group G: C1 reads P0 from offset 120; commits offset -> internal topic / store
 Controller: broker health, leader election, metadata`),
      c(`
# Mini append-only log + consumer offsets
class Log:
    def __init__(self): self.msgs = []
    def append(self, m): self.msgs.append(m); return len(self.msgs) - 1   # offset
    def read(self, offset, n=10): return self.msgs[offset:offset + n]
log = Log()
for m in ["a", "b", "c", "d"]: log.append(m)
offsets = {"billing": 0, "analytics": 2}          # alag consumers, alag progress
print(log.read(offsets["billing"], 2), log.read(offsets["analytics"], 2))
offsets["analytics"] = 4                          # commit
print(log.read(offsets["analytics"]))`),
      o("['a', 'b'] ['c', 'd']"),
      o('[]'),
      '> Dono systems mein recurring theme: durable log + leases/offsets + at-least-once + idempotent effects. Jab bhi koi naya distributed system design karo to in 4 building blocks se shuru karo.',
    ] },
];
