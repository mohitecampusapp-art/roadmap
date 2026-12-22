import { g } from './h.js';

// System design guides ke liye visual diagrams (SVG). Spec: src/lib/Diagram.jsx.
// Entry: { before: 'heading ya line ka shuruaati text', lines: [g(...)], drop: ['ASCII diagram ka substring'] }

export function withViz(chapters, map) {
  return chapters.map((ch) => {
    const key = Object.keys(map).find((k) => ch.title.startsWith(`${k} `));
    if (!key) return ch;
    let lines = [...ch.lines];
    const entries = map[key];
    entries.forEach((e) => { (e.drop || []).forEach((sub) => { lines = lines.filter((ln) => !(ln.startsWith('~ ') && ln.includes(sub))); }); });
    entries.forEach((e) => {
      const at = lines.findIndex((ln) => ln.startsWith(e.before));
      if (at < 0) lines.push(...e.lines); else lines.splice(at, 0, ...e.lines);
    });
    return { ...ch, lines };
  });
}

const K = 'Kafka';

export const vizMaster = {
  '1.': [
    { before: '## Interview mein 45 minute ka plan', drop: ['0-5 min'], lines: [g({ t: 'bar', title: '45 minute ka batwara (minutes)', i: [['Requirements', 5, '#3b82f6'], ['Estimation', 5, '#8b5cf6'], ['API + data model', 5, '#14b8a6'], ['High-level design', 15, '#10b981'], ['Deep dive', 10, '#f59e0b'], ['Trade-offs', 5, '#ef4444']] })] },
    { before: '## Availability:', drop: ['Downtime / saal'], lines: [g({ t: 'bar', log: true, title: 'Saal bhar mein allowed downtime (minutes, log scale)', i: [['99% (2 nines)', 5256, '#ef4444', '3.65 din'], ['99.9% (3 nines)', 526, '#f59e0b', '8.77 ghante'], ['99.99% (4 nines)', 52.6, '#3b82f6', '52.6 min'], ['99.999% (5 nines)', 5.26, '#10b981', '5.26 min']] })] },
    { before: '## Latency numbers', drop: ['L1 cache reference'], lines: [g({ t: 'bar', log: true, title: 'Latency (log scale): har bar pichle se bahut bada hai', i: [['L1 cache', 1, '#10b981', '1 ns'], ['RAM', 100, '#10b981', '100 ns'], ['SSD random read', 100000, '#3b82f6', '100 us'], ['Same datacenter RTT', 500000, '#3b82f6', '0.5 ms'], ['HDD seek', 10000000, '#f59e0b', '10 ms'], ['Cross-continent RTT', 150000000, '#ef4444', '150 ms']] })] },
  ],
  '3.': [
    { before: '## DNS', drop: ['Browser -> DNS (domain'], lines: [g({ title: 'Request ka safar', n: [['dns', 'DNS|domain se IP', 0, 0, 'ext'], ['br', 'Browser', 1, 0, 'client'], ['cdn', 'CDN|static files', 2, 0, 'cdn'], ['lb', 'Load Balancer', 1, 1, 'lb'], ['gw', 'API Gateway|auth, rate limit', 1, 2, 'lb'], ['app', 'App servers', 1, 3, 'svc'], ['cache', 'Cache|Redis', 0, 3, 'cache'], ['db', 'Database', 2, 3, 'db']], e: [['br', 'dns', '1. resolve'], ['br', 'cdn', '2. static'], ['br', 'lb', '3. dynamic'], ['lb', 'gw'], ['gw', 'app'], ['app', 'cache'], ['app', 'db']] })] },
    { before: '## API Gateway', drop: ['k4(350)'], lines: [g({ t: 'ring', rings: [{ title: 'Normal: 3 nodes', nodes: [['A', 90], ['B', 200], ['C', 300]], keys: [['k1', 50, 'A'], ['k2', 150, 'B'], ['k3', 250, 'C'], ['k4', 350, 'A']] }, { title: 'B mar gaya: sirf k2 ki jagah badli', nodes: [['A', 90], ['B', 200], ['C', 300]], dead: ['B'], keys: [['k1', 50, 'A'], ['k2', 150, 'C'], ['k3', 250, 'C'], ['k4', 350, 'A']] }], note: 'Key ring par clockwise agle node ke paas jaati hai (dotted arc).' })] },
  ],
  '4.': [
    { before: '## Replication', drop: ['Leader-Follower:'], lines: [g({ title: 'Leader-Follower replication', n: [['c', 'Client|(app)', 0, 1, 'client'], ['l', 'Leader|saari writes', 1, 0, 'db'], ['f1', 'Follower 1', 2, 0, 'db'], ['f2', 'Follower 2', 2, 1, 'db']], e: [['c', 'l', 'writes'], ['l', 'f1', 'replication log'], ['l', 'f2', 'replication log'], ['c', 'f2', 'reads']] })] },
    { before: '## Sharding (partitioning)', lines: [g({ title: 'Sharding: key se shard chuno', n: [['c', 'Client', 0, 1, 'client'], ['r', 'Router|hash(key) % N', 1, 1, 'lb'], ['s1', 'Shard 1|users 0-33%', 2, 0, 'db'], ['s2', 'Shard 2|users 33-66%', 2, 1, 'db'], ['s3', 'Shard 3|users 66-100%', 2, 2, 'db']], e: [['c', 'r', 'query'], ['r', 's1'], ['r', 's2'], ['r', 's3']] })] },
    { before: '## CAP theorem', lines: [g({ title: 'CAP: partition ke time ek chuno', n: [['c', 'Consistency|sabko latest data', 1, 0, 'hl', 1], ['a', 'Availability|har request ko jawab', 0, 2, 'hl', 1], ['p', 'Partition tolerance|network toote to bhi', 2, 2, 'hl', 1]], e: [['c', 'a', 'CA: single node', 'b'], ['c', 'p', 'CP: bank, etcd', 'b'], ['a', 'p', 'AP: feed, Cassandra', 'b']], note: 'Real network mein partition hota hai, isliye asli choice CP ya AP hai.' })] },
  ],
  '5.': [
    { before: '## Patterns', drop: ['Client cache -> CDN'], lines: [g({ title: 'Cache kahan kahan lagta hai', n: [['b', 'Browser|cache', 0, 0, 'client'], ['cdn', 'CDN|edge cache', 1, 0, 'cdn'], ['gw', 'API Gateway', 2, 0, 'lb'], ['app', 'App|local cache', 2, 1, 'svc'], ['r', 'Redis|shared cache', 1, 1, 'cache'], ['db', 'Database', 0, 1, 'db']], e: [['b', 'cdn'], ['cdn', 'gw', 'miss'], ['gw', 'app'], ['app', 'r', 'miss'], ['r', 'db', 'miss']] })] },
    { before: '## Eviction policies', drop: ['get(key): v = cache.get'], lines: [g({ t: 'seq', title: 'Cache-aside: pehli aur doosri request', a: ['App', 'Cache', 'Database'], m: [[0, 1, '1. GET user:42'], [1, 0, 'miss', 'r'], [0, 2, '2. SELECT user 42'], [2, 0, 'row', 'r'], [0, 1, '3. SET user:42 (TTL)'], ['#', 'Agli request'], [0, 1, 'GET user:42'], [1, 0, 'hit: turant jawab', 'r']] })] },
  ],
  '6.': [
    { before: '## Delivery semantics', drop: ['Topic orders:'], lines: [g({ title: 'Kafka: topic, partitions aur consumer group', n: [['p', 'Producer|key = user_id', 0, 1, 'client'], ['p0', 'Partition 0|m1 m4 m7', 1, 0, 'queue'], ['p1', 'Partition 1|m2 m5 m8', 1, 1, 'queue'], ['p2', 'Partition 2|m3 m6 m9', 1, 2, 'queue'], ['c1', 'Consumer 1', 2, 0, 'w'], ['c2', 'Consumer 2', 2, 1, 'w'], ['c3', 'Consumer 3', 2, 2, 'w']], g: [[2, 0, 1, 3, 'Consumer group']], e: [['p', 'p0', 'hash(key)'], ['p', 'p1'], ['p', 'p2'], ['p0', 'c1'], ['p1', 'c2'], ['p2', 'c3']], note: 'Ek partition ke andar order guaranteed. Ek group mein ek partition ek hi consumer ko milta hai.' })] },
  ],
  '7.': [
    { before: '## Rate limiting algorithms', lines: [g({ t: 'line', title: 'Token bucket: burst ke baad tokens dheere dheere wapas bharte hain (capacity 3, rate 1/sec)', x: ['burst ke baad', '1s', '2s', '3s', '4s', '5s'], s: [{ n: 'tokens', p: [0, 1, 2, 3, 3, 3], c: '#3b82f6' }], ymax: 4, xl: 'time', yl: 'tokens' })] },
    { before: '## Bloom filter', lines: [g({ t: 'bar', title: 'Snowflake ID: 64 bits ka batwara', i: [['Sign', 1, '#64748b', '1 bit'], ['Timestamp (ms)', 41, '#3b82f6', '41 bits'], ['Machine id', 10, '#10b981', '10 bits'], ['Sequence', 12, '#f59e0b', '12 bits']] })] },
  ],
  '8.': [
    { before: '## Circuit breaker aur bulkhead', drop: ['CLOSED --(failures'], lines: [g({ title: 'Circuit breaker state machine', n: [['cl', 'CLOSED|calls chal rahi hain', 0, 0, 'svc'], ['op', 'OPEN|fast fail, call nahi', 2, 0, 'cache'], ['ho', 'HALF-OPEN|kuch test calls', 1, 1, 'hl']], e: [['cl', 'op', 'failures > threshold'], ['op', 'ho', 'timeout ke baad'], ['ho', 'cl', 'tests pass'], ['ho', 'op', 'test fail', 'c']] }), g({ t: 'line', title: 'Retry backoff: har retry ka wait doguna (cap 2 sec)', x: ['retry 1', '2', '3', '4', '5', '6'], s: [{ n: 'wait (sec)', p: [0.1, 0.2, 0.4, 0.8, 1.6, 2], c: '#f59e0b' }], ymax: 2.5, yl: 'seconds' })] },
  ],
};

export const vizCases = {
  '9.': [
    { before: '## Deep dive', drop: ['Client -> CDN/LB -> App servers'], lines: [g({ title: 'URL shortener architecture', n: [['c', 'Client', 0, 0, 'client'], ['lb', 'CDN / LB', 1, 0, 'lb'], ['app', 'App servers', 2, 0, 'svc'], ['k', 'Kafka|click events', 3, 0, 'queue'], ['r', 'Redis|code to long_url', 2, 1, 'cache'], ['db', 'DB|sharded + replicas', 1, 1, 'db'], ['an', 'Analytics|workers', 3, 1, 'w']], e: [['c', 'lb'], ['lb', 'app'], ['app', 'r', 'lookup'], ['r', 'db', 'miss'], ['app', 'k', 'async'], ['k', 'an']] })] },
  ],
  '10.': [
    { before: '## Algorithm chunav', drop: ['Client -> [API Gateway / middleware'], lines: [g({ title: 'Distributed rate limiter', n: [['c', 'Client', 0, 0, 'client'], ['rl', 'API Gateway|+ Rate limiter', 1, 0, 'lb'], ['s', 'Services', 2, 0, 'svc'], ['r', 'Redis|counters / buckets', 1, 1, 'cache'], ['cfg', 'Rules config|limits per tier', 2, 1, 'db']], e: [['c', 'rl', 'request'], ['rl', 's', 'allowed'], ['rl', 'r', 'INCR / check', 'b'], ['rl', 'cfg', 'rules', 'd'], ['rl', 'c', '429 Too Many Requests', 'C']] })] },
  ],
  '11.': [
    { before: '## Message flow (1-to-1)', drop: ['Client A <==WebSocket==>'], lines: [g({ title: 'Chat architecture', n: [['a', 'Client A', 0, 0, 'client'], ['s1', 'Chat server 1|WebSocket', 1, 0, 'svc'], ['q', 'Kafka|messages', 2, 0, 'queue'], ['b', 'Client B', 0, 1, 'client'], ['s2', 'Chat server 2|WebSocket', 1, 1, 'svc'], ['db', 'Messages DB|Cassandra', 2, 1, 'db']], e: [['a', 's1', 'send', 'b'], ['s1', 'q', 'save + publish'], ['q', 's2', 'route to B server'], ['s2', 'b', 'push', 'b'], ['q', 'db', 'persist']] }), g({ t: 'seq', title: '1-to-1 message ka safar', pitch: 130, a: ['Client A', 'Chat server 1', 'Queue + DB', 'Chat server 2', 'Client B'], m: [[0, 1, '1. msg (WebSocket)'], [1, 2, '2. save + publish'], [2, 3, '3. route'], [3, 4, '4. push'], [4, 3, '5. delivered ack', 'r'], [3, 1, '6. forward ack', 'r'], [1, 0, '7. double tick', 'r']] })] },
  ],
  '12.': [
    { before: '## Architecture', drop: ['Post Service --> Posts DB'], lines: [g({ title: 'News feed: hybrid fan-out', n: [['au', 'Author|post karta hai', 0, 0, 'client'], ['ps', 'Post service', 1, 0, 'svc'], ['k', 'Kafka', 2, 0, 'queue'], ['fo', 'Fan-out workers', 3, 0, 'w'], ['rd', 'Reader|feed kholta hai', 0, 1, 'client'], ['fs', 'Feed service|merge + rank', 1, 1, 'svc'], ['fc', 'Feed cache|Redis: post ids', 2, 1, 'cache'], ['cp', 'Celebrity posts|(pull at read)', 1, 2, 'db']], e: [['au', 'ps', 'post'], ['ps', 'k'], ['k', 'fo'], ['fo', 'fc', 'push ids'], ['rd', 'fs', 'open feed'], ['fc', 'fs', 'ids'], ['fs', 'cp', 'merge celeb']] })] },
  ],
  '13.': [
    { before: '## Important design points', drop: ['Services (order, auth, marketing)'], lines: [g({ title: 'Notification system', n: [['s', 'Services|order, auth, marketing', 0, 1, 'ext'], ['n', 'Notification service|template, prefs|dedupe', 1, 1, 'lb'], ['qp', 'push queue', 2, 0, 'queue'], ['qs', 'sms queue', 2, 1, 'queue'], ['qe', 'email queue', 2, 2, 'queue'], ['wp', 'Push worker|FCM / APNs', 3, 0, 'w'], ['ws', 'SMS worker|Twilio', 3, 1, 'w'], ['we', 'Email worker|SES', 3, 2, 'w']], e: [['s', 'n', 'events'], ['n', 'qp'], ['n', 'qs'], ['n', 'qe'], ['qp', 'wp'], ['qs', 'ws'], ['qe', 'we']] })] },
  ],
  '14.': [
    { before: '## Streaming: adaptive bitrate', drop: ['Client -> (chunked/resumable upload)'], lines: [g({ title: 'Video upload se play tak', n: [['c', 'Uploader', 0, 0, 'client'], ['raw', 'Raw video|object storage', 1, 0, 'db'], ['q', 'Queue', 2, 0, 'queue'], ['tc', 'Transcoders|240p to 4K, HLS', 3, 0, 'w'], ['pr', 'Processed|storage', 3, 1, 'db'], ['cdn', 'CDN|edge cache', 2, 1, 'cdn'], ['pl', 'Viewer|adaptive bitrate', 1, 1, 'client']], e: [['c', 'raw', 'chunked upload'], ['raw', 'q'], ['q', 'tc'], ['tc', 'pr'], ['pr', 'cdn'], ['cdn', 'pl', 'segments']] })] },
    { before: '- **Chunking + hashing:**', drop: ['Client (watcher) -> chunk file'], lines: [g({ title: 'File sync (Dropbox)', n: [['c', 'Device 1|file watcher', 0, 0, 'client'], ['ch', 'Chunk + hash|4 MB blocks', 1, 0, 'svc'], ['s3', 'Block storage|dedup by hash', 2, 0, 'db'], ['m', 'Metadata service|file to chunk hashes', 1, 1, 'db'], ['nt', 'Notification svc', 2, 1, 'w'], ['d2', 'Device 2', 3, 1, 'client']], e: [['c', 'ch'], ['ch', 's3', 'sirf naye chunks'], ['ch', 'm', 'chunk list'], ['m', 'nt'], ['nt', 'd2', 'file badli'], ['d2', 's3', 'download', 'c']] })] },
  ],
  '15.': [
    { before: '- **Location updates ka load:**', drop: ['Driver app --(location every 4s)'], lines: [g({ title: 'Ride sharing core', n: [['r', 'Rider app', 0, 0, 'client'], ['m', 'Matching service', 1, 0, 'svc'], ['t', 'Trip service|state machine', 2, 0, 'svc'], ['d', 'Driver app', 0, 2, 'client'], ['l', 'Location service', 1, 2, 'svc'], ['geo', 'Geo index|Redis GEO / cells', 2, 2, 'cache']], e: [['r', 'm', 'request ride'], ['m', 'geo', 'nearby drivers'], ['m', 'd', 'offer (10s)'], ['m', 't', 'matched'], ['d', 'l', 'GPS every 4s'], ['l', 'geo', 'update cell']] })] },
  ],
  '16.': [
    { before: '## Web crawler requirements', drop: ['Client (debounce 100-200ms)'], lines: [g({ title: 'Typeahead architecture', n: [['c', 'Client|debounce 150ms', 0, 0, 'client'], ['ca', 'CDN / cache', 1, 0, 'cdn'], ['sg', 'Suggestion service|trie in memory', 2, 0, 'svc'], ['lg', 'Query logs', 0, 1, 'ext'], ['k', 'Kafka', 1, 1, 'queue'], ['bd', 'Aggregate +|build trie', 2, 1, 'w']], e: [['c', 'ca', 'prefix'], ['ca', 'sg', 'miss'], ['lg', 'k'], ['k', 'bd', 'hourly'], ['bd', 'sg', 'snapshot']] })] },
    { before: '- **URL Frontier:**', drop: ['Seed URLs -> URL Frontier'], lines: [g({ title: 'Web crawler', n: [['s', 'Seed URLs', 0, 0, 'ext'], ['f', 'URL frontier|priority +|politeness', 1, 0, 'queue'], ['fe', 'Fetchers|DNS + robots cache', 2, 0, 'w'], ['st', 'Content store|S3 / HDFS', 3, 0, 'db'], ['p', 'Parser|extract links', 2, 1, 'svc'], ['bf', 'URL filter|Bloom filter', 1, 1, 'cache']], e: [['s', 'f'], ['f', 'fe'], ['fe', 'st', 'HTML'], ['fe', 'p'], ['p', 'bf', 'new URLs'], ['bf', 'f', 'sirf unseen']] })] },
  ],
  '17.': [
    { before: '## Payment system', drop: ['Client -> any node (coordinator)'], lines: [g({ title: 'Quorum write: N=3, W=2', n: [['c', 'Client', 0, 1, 'client'], ['co', 'Coordinator|any node', 1, 1, 'lb'], ['r1', 'Replica 1', 2, 0, 'db'], ['r2', 'Replica 2', 2, 1, 'db'], ['r3', 'Replica 3|slow / down', 2, 2, 'ext']], e: [['c', 'co', 'put'], ['co', 'r1', 'ack'], ['co', 'r2', 'ack'], ['co', 'r3', 'hinted handoff', 'd']], note: '2 acks mil gaye (W=2) to write success. Read mein R=2 ho to W+R > N, latest value milti hai.' })] },
    { before: '- Ek hi conditional UPDATE', lines: [g({ t: 'seq', title: 'Seat booking: do users, ek seat', pitch: 150, a: ['User A', 'User B', 'Booking service', 'Database'], m: [[0, 2, 'hold seat 12A'], [2, 3, 'UPDATE ... WHERE FREE'], [3, 2, '1 row (A jeeta)', 'r'], [2, 0, 'HELD for 5 min', 'r'], [1, 2, 'hold seat 12A'], [2, 3, 'UPDATE ... WHERE FREE'], [3, 2, '0 rows (ab HELD hai)', 'r'], [2, 1, 'seat unavailable', 'r'], ['#', 'A payment karta hai'], [0, 2, 'pay'], [2, 3, 'status = BOOKED']] })] },
    { before: '> Sabse zaroori line', lines: [g({ t: 'seq', title: 'Payment: Idempotency-Key se double charge nahi', pitch: 150, a: ['Client', 'Payment API', 'Database', 'PSP (bank)'], m: [[0, 1, 'POST /pay (key K)'], [1, 2, 'insert K (unique)'], [1, 3, 'charge'], [3, 1, 'success', 'r'], [1, 2, 'save result + ledger'], [1, 0, '200 OK', 'r'], ['#', 'Client timeout ke baad retry karta hai'], [0, 1, 'POST /pay (same key K)'], [1, 2, 'K already exists'], [2, 1, 'saved response', 'r'], [1, 0, '200 OK (no 2nd charge)', 'r']] })] },
  ],
};

export const vizLong = {
  'L1.': [
    { before: '## HTTP ka evolution', drop: ['Browser -> OS cache -> Resolver'], lines: [g({ t: 'seq', title: 'Ek URL se pehle byte tak: DNS, TCP, TLS, HTTP', pitch: 190, a: ['Browser', 'DNS resolver', 'Server'], m: [[0, 1, 'who is shop.example.com?'], [1, 0, 'IP 203.0.113.9 (TTL 300)', 'r'], ['#', 'TCP handshake: 1 round trip'], [0, 2, 'SYN'], [2, 0, 'SYN-ACK', 'r'], [0, 2, 'ACK'], ['#', 'TLS 1.3 handshake: 1 round trip'], [0, 2, 'ClientHello + key share'], [2, 0, 'ServerHello + certificate', 'r'], [0, 2, 'Finished'], ['#', 'HTTP'], [0, 2, 'GET /cart'], [2, 0, '200 OK', 'r']] })] },
  ],
  'L2.': [
    { before: '## Connection pooling', lines: [g({ t: 'line', title: 'Utilisation badhne par response time kitna badhta hai (service time ka gunak)', x: ['10%', '30%', '50%', '70%', '80%', '90%', '95%'], s: [{ n: 'response time x', p: [1.1, 1.4, 2, 3.3, 5, 10, 20], c: '#ef4444' }], ymax: 22, xl: 'server utilisation', yl: 'x service time' })] },
  ],
  'L3.': [
    { before: '## LSM tree: write-optimised', drop: ['B-tree (fan-out bada'], lines: [g({ title: 'B-tree: 3 level mein billion rows', n: [['r', 'Root page|100 | 500', 1, 0, 'lb'], ['a', 'Leaf: keys < 100', 0, 1, 'db'], ['b', 'Leaf: 100 to 500', 1, 1, 'db'], ['c', 'Leaf: keys > 500', 2, 1, 'db']], e: [['r', 'a', '< 100'], ['r', 'b', '100-500'], ['r', 'c', '> 500']], note: 'Fan-out bada hone se height chhoti rehti hai: lookup = 3-4 page reads.' })] },
    { before: '## Indexes ke types', lines: [g({ title: 'LSM tree: write aur read path', n: [['w', 'Write', 0, 0, 'client'], ['wal', 'WAL|append + fsync', 1, 0, 'db'], ['mem', 'Memtable|sorted, in RAM', 1, 1, 'cache'], ['l0', 'SSTable L0|flush', 2, 1, 'db'], ['l1', 'SSTable L1|compacted', 3, 1, 'db'], ['rd', 'Read', 0, 2, 'client']], e: [['w', 'wal', 'durable'], ['w', 'mem'], ['mem', 'l0', 'flush'], ['l0', 'l1', 'compaction'], ['rd', 'mem', 'pehle yahan'], ['rd', 'l0', 'phir SSTables (Bloom)', 'c']] })] },
  ],
  'L4.': [
    { before: '## Lost update se kaise bachein', lines: [g({ t: 'seq', title: 'Lost update: dono ne 5 padha, dono ne 6 likha', pitch: 170, a: ['Transaction 1', 'Database', 'Transaction 2'], m: [[0, 1, 'read counter = 5'], [2, 1, 'read counter = 5'], [0, 1, 'write 6'], [2, 1, 'write 6 (T1 ka +1 gum)']] })] },
    { before: '## Outbox pattern', drop: ['Saga (orchestrated):'], lines: [g({ title: 'Saga: fail hone par compensation', n: [['o', 'Create order', 0, 0, 'svc'], ['p', 'Charge payment', 1, 0, 'svc'], ['i', 'Reserve stock|FAILS', 2, 0, 'cache'], ['rf', 'Refund payment', 1, 1, 'ext'], ['co', 'Cancel order', 0, 1, 'ext']], e: [['o', 'p', 'T1'], ['p', 'i', 'T2'], ['i', 'rf', 'compensate', 'd'], ['rf', 'co', 'undo', 'd']] })] },
  ],
  'L5.': [
    { before: '## Vector clock:', lines: [g({ t: 'seq', title: 'Lamport clock: receive par max(apna, message) + 1', pitch: 200, a: ['Process A', 'Process B'], m: [[0, 0, 'event: A = 1'], [0, 1, 'send m (A = 2)'], [1, 1, 'local: B = 1'], [1, 1, 'local: B = 2'], [1, 1, 'recv m: max(2, 2) + 1 = 3']] })] },
  ],
  'L6.': [
    { before: '## Leader election aur split brain', drop: ['Client -> Leader: write X'], lines: [g({ t: 'seq', title: 'Raft: write ka commit', pitch: 150, a: ['Client', 'Leader', 'Follower 1', 'Follower 2'], m: [[0, 1, 'write X'], [1, 1, 'append to log'], [1, 2, 'AppendEntries'], [1, 3, 'AppendEntries'], [2, 1, 'ack', 'r'], ['#', 'Majority (2 of 3) = COMMITTED'], [1, 1, 'apply to state machine'], [1, 0, 'OK', 'r'], [3, 1, 'ack (late, koi dikkat nahi)', 'r']] })] },
    { before: '## Failure detection', drop: ['A: lock -> token 33'], lines: [g({ t: 'seq', title: 'Fencing token: purana lock-holder block ho jata hai', pitch: 150, a: ['Client A', 'Lock service', 'Storage', 'Client B'], m: [[0, 1, 'lock'], [1, 0, 'token 33', 'r'], ['#', 'A ka GC pause, lease expire'], [3, 1, 'lock'], [1, 3, 'token 34', 'r'], [3, 2, 'write (token 34)'], [2, 3, 'OK', 'r'], [0, 2, 'write (token 33)'], [2, 0, 'REJECT: 33 < 34', 'r']] })] },
  ],
  'L7.': [
    { before: '## 3. Leaderless', lines: [g({ title: 'Multi-leader: har region ka apna leader', n: [['u1', 'Users|Mumbai', 0, 1, 'client'], ['l1', 'Leader|Mumbai', 0, 0, 'db'], ['l2', 'Leader|Virginia', 2, 0, 'db'], ['u2', 'Users|US', 2, 1, 'client']], e: [['u1', 'l1', 'local writes'], ['u2', 'l2', 'local writes'], ['l1', 'l2', 'async sync (conflicts!)', 'b']] })] },
  ],
  'L8.': [
    { before: '## Request routing', lines: [g({ t: 'bar', title: 'Node 4 se 5 hone par kitni keys move hoti hain', i: [['hash(key) % N', 80, '#ef4444', '80% keys'], ['Consistent hashing', 20, '#10b981', '~20% keys']], note: 'Isliye sharding mein hash % N nahi, consistent hashing ya fixed partitions use karte hain.' })] },
  ],
  'L9.': [
    { before: '## Multi-layer caching', lines: [g({ t: 'line', title: 'Hit ratio badhne par average latency (cache 1 ms, DB 50 ms)', x: ['50%', '70%', '90%', '95%', '99%'], s: [{ n: 'avg latency (ms)', p: [25.5, 15.7, 5.9, 3.5, 1.5], c: '#3b82f6' }], ymax: 28, xl: 'cache hit ratio', yl: 'ms' })] },
    { before: '> Caching ka golden rule', lines: [g({ title: 'CDN: edge, shield, origin', n: [['u', 'User', 0, 0, 'client'], ['e', 'Edge PoP|nazdeeki cache', 1, 0, 'cdn'], ['s', 'Regional shield|cache', 2, 0, 'cdn'], ['o', 'Origin|tumhara server', 3, 0, 'svc']], e: [['u', 'e', 'request'], ['e', 's', 'miss'], ['s', 'o', 'miss']], note: 'Edge par hit to turant jawab. Shield hazaaron edges ko origin tak jaane se rokta hai.' })] },
  ],
  'L10.': [
    { before: '## Delivery guarantees ka sach', drop: ['Topic orders (3 partitions'], lines: [g({ title: 'Kafka: replication ke saath partitions', n: [['pr', 'Producer|acks = all', 0, 1, 'client'], ['p0', 'P0 leader|Broker 1', 1, 0, 'queue'], ['p1', 'P1 leader|Broker 2', 1, 1, 'queue'], ['p2', 'P2 leader|Broker 3', 1, 2, 'queue'], ['c', 'Consumer group|offsets commit', 2, 1, 'w']], e: [['pr', 'p0', 'key hash'], ['pr', 'p1'], ['pr', 'p2'], ['p0', 'c'], ['p1', 'c'], ['p2', 'c']], note: 'Har partition ke followers doosre brokers par hote hain (ISR). Leader mare to ISR se naya leader.' })] },
    { before: '## CDC: database ko stream', lines: [g({ t: 'bar', title: 'Tumbling window (60 sec): events ki ginti', i: [['0-60 sec', 3, '#3b82f6', '3 events'], ['60-120 sec', 1, '#10b981', '1 event'], ['120-180 sec', 1, '#f59e0b', '1 event']] })] },
  ],
  'L11.': [
    { before: '## Search ko source of truth mat banao', lines: [g({ title: 'Search: indexing aur query path', n: [['db', 'Source DB|truth', 0, 0, 'db'], ['cdc', 'CDC|Debezium', 1, 0, 'w'], ['k', 'Kafka', 2, 0, 'queue'], ['ix', 'Indexer', 3, 0, 'w'], ['u', 'User', 0, 1, 'client'], ['api', 'Search API', 1, 1, 'svc'], ['es', 'Elasticsearch|shards + replicas', 3, 1, 'db']], e: [['db', 'cdc', 'WAL / binlog'], ['cdc', 'k'], ['k', 'ix'], ['ix', 'es', 'index'], ['u', 'api', 'query'], ['api', 'es', 'scatter-gather']] })] },
  ],
  'L12.': [
    { before: '## CQRS: read aur write', drop: ['Client -> API Gateway -> [Orders]'], lines: [g({ title: 'Microservices: har service ka apna data', n: [['c', 'Client', 0, 1, 'client'], ['gw', 'API Gateway', 1, 1, 'lb'], ['o', 'Orders', 2, 0, 'svc'], ['p', 'Payments', 2, 1, 'svc'], ['i', 'Inventory', 2, 2, 'svc'], ['od', 'Orders DB', 3, 0, 'db'], ['pd', 'Payments DB', 3, 1, 'db'], ['id', 'Inventory DB', 3, 2, 'db']], e: [['c', 'gw'], ['gw', 'o'], ['gw', 'p'], ['gw', 'i'], ['o', 'od'], ['p', 'pd'], ['i', 'id']] })] },
    { before: '## Event sourcing', lines: [g({ title: 'CQRS: write aur read model alag', n: [['c', 'Client', 0, 1, 'client'], ['cmd', 'Command API|validate + rules', 1, 0, 'svc'], ['wdb', 'Write DB', 2, 0, 'db'], ['k', 'Events|Kafka', 3, 0, 'queue'], ['qry', 'Query API', 1, 2, 'svc'], ['rdb', 'Read DB|denormalized', 2, 2, 'db'], ['pj', 'Projector', 3, 2, 'w']], e: [['c', 'cmd', 'commands'], ['c', 'qry', 'queries'], ['cmd', 'wdb'], ['wdb', 'k', 'events'], ['k', 'pj'], ['pj', 'rdb', 'update views'], ['qry', 'rdb']] })] },
  ],
  'L13.': [
    { before: '## Pagination', lines: [g({ t: 'seq', title: 'Idempotency-Key: retry par dobara kaam nahi', pitch: 170, a: ['Client', 'API', 'Database'], m: [[0, 1, 'POST /payments (key K)'], [1, 2, 'insert K (unique)'], [1, 1, 'charge'], [1, 2, 'save response'], [1, 0, '201 Created', 'r'], ['#', 'Timeout: client retry karta hai'], [0, 1, 'POST /payments (same key K)'], [1, 2, 'K exists?'], [2, 1, 'saved response', 'r'], [1, 0, '201 (2nd charge nahi)', 'r']] })] },
  ],
  'L14.': [
    { before: '## SSO aur federation', lines: [g({ t: 'seq', title: 'OAuth2 Authorization Code + PKCE', pitch: 160, a: ['User (browser)', 'Client app', 'Auth server', 'Resource API'], m: [[0, 1, '1. click Login'], [1, 2, '2. redirect + code_challenge'], [0, 2, '3. user login + consent'], [2, 1, '4. redirect with code', 'r'], [1, 2, '5. code + code_verifier'], [2, 1, '6. access + refresh token', 'r'], [1, 3, '7. API call (Bearer token)'], [3, 1, '8. data', 'r']] })] },
  ],
  'L15.': [
    { before: '## Autoscaling', drop: ['Ingress -> Service (stable DNS)'], lines: [g({ title: 'Kubernetes: Ingress se Pods tak', n: [['in', 'Ingress|HTTP routing', 0, 1, 'lb'], ['sv', 'Service|stable DNS + LB', 1, 1, 'lb'], ['p1', 'Pod 1', 2, 0, 'svc'], ['p2', 'Pod 2', 2, 1, 'svc'], ['p3', 'Pod 3', 2, 2, 'svc'], ['hpa', 'HPA|autoscaler', 1, 2, 'w']], g: [[2, 0, 1, 3, 'Deployment (3 replicas)']], e: [['in', 'sv'], ['sv', 'p1'], ['sv', 'p2'], ['sv', 'p3'], ['hpa', 'p3', 'CPU > 70%: pods badhao', 'd']] })] },
  ],
  'L16.': [
    { before: '## Failures ke types', lines: [g({ t: 'bar', log: true, title: 'Error budget: 28 din mein allowed downtime (minutes)', i: [['SLO 99%', 403, '#ef4444', '6.7 ghante'], ['SLO 99.9%', 40.3, '#f59e0b', '40 min'], ['SLO 99.99%', 4.03, '#3b82f6', '4 min'], ['SLO 99.999%', 0.4, '#10b981', '24 sec']] })] },
    { before: '## Graceful degradation aur fallbacks', drop: ['Retry amplification:'], lines: [g({ title: 'Retry amplification: har layer retry kare to', n: [['u', 'User', 0, 0, 'client'], ['a', 'Service A', 1, 0, 'svc'], ['b', 'Service B', 2, 0, 'svc'], ['c', 'Service C', 3, 0, 'svc'], ['db', 'Database|27 hits!', 3, 1, 'cache']], e: [['u', 'a'], ['a', 'b', '3 retries'], ['b', 'c', '3 retries'], ['c', 'db', '3 retries']], note: '1 failed user request = 3 x 3 x 3 = 27 hits DB par. Fix: sirf edge par retry + circuit breaker + retry budget.' })] },
  ],
  'L17.': [
    { before: '## Warehouse, lake aur lakehouse', drop: ['Sources: [OLTP DBs]'], lines: [g({ title: 'Data pipeline: source se dashboard tak', n: [['o', 'OLTP DBs', 0, 0, 'db'], ['ev', 'Event streams', 0, 1, 'queue'], ['sa', 'SaaS APIs / files', 0, 2, 'ext'], ['ing', 'Ingestion|CDC / batch', 1, 1, 'w'], ['lk', 'Raw lake|S3 / immutable', 2, 1, 'db'], ['wh', 'Warehouse|dbt transforms', 3, 0, 'db'], ['ml', 'ML features', 3, 2, 'w']], e: [['o', 'ing'], ['ev', 'ing'], ['sa', 'ing'], ['ing', 'lk'], ['lk', 'wh', 'transform'], ['lk', 'ml']] })] },
    { before: '## Batch compute:', lines: [g({ title: 'Star schema: fact table ke chaaron taraf dimensions', n: [['d', 'dim_date', 0, 0, 'cache'], ['p', 'dim_product', 2, 0, 'cache'], ['f', 'fact_sales|order, qty, amount', 1, 1, 'db'], ['c', 'dim_customer', 0, 2, 'cache'], ['s', 'dim_store', 2, 2, 'cache']], e: [['d', 'f'], ['p', 'f'], ['c', 'f'], ['s', 'f']] })] },
  ],
  'L18.': [
    { before: '## Approach 2: CRDT', drop: ['U1: insert X at 1'], lines: [g({ t: 'seq', title: 'Operational Transformation: server order decide karta hai', pitch: 190, a: ['Client 1', 'Server', 'Client 2'], m: [[0, 0, 'local: insert X @1 (turant)'], [2, 2, 'local: delete @2 (turant)'], [0, 1, 'op1 (rev 0)'], [2, 1, 'op2 (rev 0)'], ['#', 'Order: op1 pehle. op2 ko op1 ke against transform karo'], [1, 1, 'op2 becomes delete @3'], [1, 2, 'broadcast op1', 'r'], [1, 0, 'broadcast op2 (delete @3)', 'r'], ['#', 'Dono jagah final text: AXB']] })] },
    { before: '- **Persistence:**', drop: ['Client (editor + local pending ops)'], lines: [g({ title: 'Collaborative editing architecture', n: [['a', 'Editor A', 0, 0, 'client'], ['b', 'Editor B', 0, 2, 'client'], ['cs', 'Collab server|1 doc = 1 owner', 1, 1, 'hl'], ['log', 'Operation log|append-only', 2, 0, 'queue'], ['sn', 'Snapshots|object storage', 2, 2, 'db'], ['md', 'Metadata|permissions', 2, 1, 'db']], e: [['a', 'cs', 'WebSocket ops', 'b'], ['b', 'cs', 'WebSocket ops', 'b'], ['cs', 'log', 'durable'], ['cs', 'sn', 'periodic'], ['cs', 'md']] })] },
  ],
  'L19.': [
    { before: '## Mushkil hisse', drop: ['Click servers -> Kafka'], lines: [g({ title: 'Ad click aggregation: stream + batch', n: [['cs', 'Click servers', 0, 0, 'client'], ['k', 'Kafka|partition by ad_id', 1, 0, 'queue'], ['fl', 'Flink|dedupe +|1 min window', 2, 0, 'w'], ['ol', 'OLAP store|ClickHouse / Druid', 3, 0, 'db'], ['dash', 'Dashboard', 3, 1, 'client'], ['s3', 'Raw clicks|S3 Parquet', 1, 1, 'db'], ['sp', 'Spark nightly|reconcile', 2, 1, 'w'], ['bill', 'Billing numbers|final', 2, 2, 'hl']], e: [['cs', 'k'], ['k', 'fl'], ['fl', 'ol', 'counts'], ['ol', 'dash'], ['k', 's3', 'raw sink'], ['s3', 'sp'], ['sp', 'bill']] })] },
    { before: '> Dono systems ka common sabak', drop: ['Agents/Exporters -> Collector'], lines: [g({ title: 'Metrics / monitoring system', n: [['ag', 'Agents|exporters', 0, 0, 'client'], ['co', 'Collector|Kafka', 1, 0, 'queue'], ['in', 'Ingesters|sharded', 2, 0, 'w'], ['ts', 'Time-series DB|blocks + compression', 3, 0, 'db'], ['qf', 'Query frontend|cache', 3, 1, 'svc'], ['gr', 'Dashboards', 2, 1, 'client'], ['ru', 'Ruler|alert rules', 3, 2, 'w'], ['am', 'Alertmanager', 2, 2, 'lb'], ['pg', 'PagerDuty / Slack', 1, 2, 'ext']], e: [['ag', 'co'], ['co', 'in'], ['in', 'ts'], ['ts', 'qf'], ['qf', 'gr'], ['ts', 'ru', 'evaluate', 'c'], ['ru', 'am'], ['am', 'pg']] })] },
  ],
  'L20.': [
    { before: '**Time par trigger kaise dhoondein?**', drop: ['API (create/cancel job) -> Jobs DB'], lines: [g({ title: 'Distributed job scheduler', n: [['api', 'API|create / cancel', 0, 0, 'client'], ['db', 'Jobs DB|next_run_at', 1, 0, 'db'], ['sc', 'Scheduler|partitioned', 2, 0, 'w'], ['q', 'Queue', 3, 0, 'queue'], ['wk', 'Workers|lease + heartbeat', 3, 1, 'w'], ['dl', 'DLQ + alert', 2, 1, 'ext']], e: [['api', 'db'], ['sc', 'db', 'poll due jobs', 'c'], ['sc', 'q'], ['q', 'wk'], ['wk', 'dl', 'N failures'], ['wk', 'db', 'ack + next run', 'C']] })] },
    { before: '**Step 4: performance tricks.**', drop: ['Producer --(key hash)--> Partition leader'], lines: [g({ title: 'Message queue: replication', n: [['p', 'Producer', 0, 0, 'client'], ['l', 'Broker 1|P0 leader', 1, 0, 'queue'], ['f1', 'Broker 2|P0 follower', 2, 0, 'queue'], ['f2', 'Broker 3|P0 follower', 2, 1, 'queue'], ['c', 'Consumer group', 1, 1, 'w']], e: [['p', 'l', 'key hash, acks=all'], ['l', 'f1', 'replicate'], ['l', 'f2', 'replicate'], ['l', 'c', 'fetch (high watermark)']] })] },
  ],
  'L21.': [
    { before: '## Architecture: single-threaded sequencer', drop: ['BIDS (buyers)'], lines: [g({ t: 'bar', title: 'Order book depth: price par kitni quantity', i: [['ASK 100.9', 400, '#ef4444'], ['ASK 100.7', 300, '#ef4444'], ['ASK 100.6 (best)', 150, '#ef4444'], ['BID 100.5 (best)', 200, '#10b981'], ['BID 100.4', 500, '#10b981'], ['BID 100.3', 100, '#10b981']], note: 'Best bid aur best ask ke beech ka gap spread hai. Match tab hota hai jab buy price >= best ask.' })] },
    { before: '- **Event sourcing** ka natural', drop: ['Clients -> Gateway (auth, risk checks'], lines: [g({ title: 'Exchange architecture', n: [['c', 'Traders', 0, 1, 'client'], ['gw', 'Gateway|auth + risk checks', 1, 1, 'lb'], ['sq', 'Sequencer|global order + log', 2, 1, 'hl'], ['me', 'Matching engine|single thread', 3, 1, 'svc'], ['sb', 'Standby engine|replays same log', 3, 0, 'ext'], ['md', 'Market data feed', 3, 2, 'w'], ['cl', 'Clearing|settlement', 2, 2, 'db']], e: [['c', 'gw'], ['gw', 'sq'], ['sq', 'me'], ['sq', 'sb', 'same events', 'd'], ['me', 'md'], ['me', 'cl']] })] },
    { before: '- **Cross-shard transfer**', lines: [g({ t: 'seq', title: 'Wallet transfer: ek DB transaction', pitch: 170, a: ['Client', 'Wallet API', 'Database'], m: [[0, 1, 'transfer 500 (id T1)'], [1, 2, 'BEGIN'], [1, 2, 'insert T1 (unique)'], [1, 2, 'debit A (balance >= 500)'], [1, 2, 'credit B'], [1, 2, 'ledger: -500 / +500'], [1, 2, 'COMMIT'], [1, 0, 'OK', 'r']] })] },
  ],
  'L22.': [
    { before: '## Group calls: mesh, MCU, SFU', drop: ['Client A <--signalling'], lines: [g({ t: 'seq', title: 'WebRTC connection setup', pitch: 150, a: ['Client A', 'Signalling', 'Client B', 'STUN / TURN'], m: [[0, 3, 'my public IP?'], [3, 0, '203.0.113.5:4000', 'r'], [0, 1, 'offer (SDP + ICE)'], [1, 2, 'forward offer'], [2, 1, 'answer (SDP + ICE)', 'r'], [1, 0, 'forward answer', 'r'], ['#', 'Media: UDP, encrypted (SRTP)'], [0, 2, 'direct P2P (ya TURN relay)']] })] },
    { before: '## SFU ke smart tricks', drop: ['Participants -> (1 uplink each'], lines: [g({ title: 'Mesh: N x (N-1) streams', n: [['a', 'User A', 1, 0, 'client'], ['b', 'User B', 0, 1, 'client'], ['c', 'User C', 2, 1, 'client']], e: [['a', 'b', '', 'b'], ['a', 'c', '', 'b'], ['b', 'c', '', 'b']], note: '4-5 se zyada users par har client ka uplink toot jata hai.' }), g({ title: 'SFU: ek upload, server forward karta hai', n: [['a', 'User A', 0, 0, 'client'], ['b', 'User B', 0, 1, 'client'], ['c', 'User C', 0, 2, 'client'], ['sfu', 'SFU|simulcast', 1, 1, 'hl']], e: [['a', 'sfu', '', 'b'], ['b', 'sfu', '', 'b'], ['c', 'sfu', '', 'b']] })] },
    { before: '## DVR, recording, aur VOD', lines: [g({ title: 'Live streaming pipeline', n: [['st', 'Streamer|OBS (RTMP / SRT)', 0, 0, 'client'], ['ig', 'Ingest server', 1, 0, 'svc'], ['tc', 'Transcode|kai resolutions', 2, 0, 'w'], ['pk', 'Packager|HLS segments', 3, 0, 'w'], ['or', 'Origin', 3, 1, 'db'], ['cdn', 'CDN', 2, 1, 'cdn'], ['vw', 'Viewers|adaptive bitrate', 1, 1, 'client']], e: [['st', 'ig'], ['ig', 'tc'], ['tc', 'pk'], ['pk', 'or'], ['or', 'cdn'], ['cdn', 'vw']] })] },
  ],
  'L23.': [
    { before: '## Catalog aur product page', drop: ['Edge: CDN + WAF'], lines: [g({ title: 'E-commerce: browse aur buy paths', n: [['c', 'Client', 0, 1, 'client'], ['gw', 'API Gateway', 1, 1, 'lb'], ['cat', 'Catalog|browse', 2, 0, 'svc'], ['ca', 'Cart', 2, 1, 'svc'], ['ck', 'Checkout|saga orchestrator', 2, 2, 'hl'], ['se', 'Search|Elasticsearch', 3, 0, 'db'], ['inv', 'Inventory|reserve stock', 3, 1, 'db'], ['pay', 'Payment|PSP', 3, 2, 'ext'], ['or', 'Orders', 3, 3, 'db']], e: [['c', 'gw'], ['gw', 'cat'], ['gw', 'ca'], ['gw', 'ck'], ['cat', 'se'], ['ck', 'inv', 'reserve'], ['ck', 'pay', 'charge'], ['ck', 'or', 'create']] })] },
    { before: '## Orders, fulfilment, returns', lines: [g({ t: 'seq', title: 'Checkout saga', pitch: 130, a: ['Client', 'Checkout', 'Inventory', 'Payment', 'Orders'], m: [[0, 1, 'place order'], [1, 2, 'reserve stock (10 min)'], [2, 1, 'ok', 'r'], [1, 3, 'charge (Idempotency-Key)'], [3, 1, 'success', 'r'], [1, 4, 'create order'], [1, 2, 'commit reservation'], [1, 0, 'order confirmed', 'r'], ['#', 'Agar payment fail ho'], [1, 2, 'release reservation (compensate)']] })] },
  ],
  'L24.': [
    { before: '## Location search aur geocoding', lines: [g({ title: 'Maps: routing aur traffic', n: [['ph', 'Phones|GPS probes', 0, 0, 'client'], ['st', 'Probe stream|Kafka + Flink', 1, 0, 'queue'], ['sp', 'Live road speeds', 2, 0, 'cache'], ['us', 'Navigation app', 0, 1, 'client'], ['rt', 'Routing service|contraction|hierarchies', 1, 1, 'svc'], ['gr', 'Road graph|partitioned', 2, 1, 'db'], ['ti', 'Map tiles|CDN', 0, 2, 'cdn']], e: [['ph', 'st', 'anonymous speeds'], ['st', 'sp'], ['us', 'rt', 'A to B?'], ['rt', 'gr'], ['rt', 'sp', 'live weights'], ['rt', 'us', 'route + ETA', 'C'], ['us', 'ti', 'tiles']] })] },
    { before: '**Pricing:** dynamic', lines: [g({ t: 'seq', title: 'Hotel booking: date range par double booking roko', pitch: 150, a: ['Guest A', 'Guest B', 'Booking service', 'Database'], m: [[0, 2, 'book 12-14 Mar'], [2, 3, 'decrement inventory (3 nights)'], [3, 2, '3 rows ok', 'r'], [2, 0, 'HELD (10 min)', 'r'], [1, 2, 'book 13-15 Mar'], [2, 3, 'decrement inventory'], [3, 2, 'fails (13 Mar full)', 'r'], [2, 1, 'not available', 'r'], ['#', 'A pay karta hai'], [0, 2, 'pay'], [2, 3, 'status = CONFIRMED']] })] },
  ],
  'L25.': [
    { before: '## Trade-off catalog', lines: [g({ t: 'bar', log: true, title: 'Scaling ke stages: users ke saath architecture badalta hai', i: [['1 server', 100, '#10b981', '~100 users'], ['DB alag + CDN', 1000, '#14b8a6', '~1K'], ['LB + cache + replicas', 100000, '#3b82f6', '~100K'], ['Multi-AZ + services', 1000000, '#8b5cf6', '~1M'], ['Sharding + multi-region', 100000000, '#ef4444', '~100M']] }), g({ title: 'Ek mature architecture ka naksha', n: [['u', 'Users', 0, 0, 'client'], ['cdn', 'CDN', 1, 0, 'cdn'], ['lb', 'Load balancer', 2, 0, 'lb'], ['gw', 'API gateway', 3, 0, 'lb'], ['sv', 'App services|stateless', 3, 1, 'svc'], ['ca', 'Cache|Redis', 2, 1, 'cache'], ['db', 'DB primary|+ replicas', 1, 1, 'db'], ['q', 'Queue', 3, 2, 'queue'], ['wk', 'Workers', 2, 2, 'w']], e: [['u', 'cdn'], ['cdn', 'lb', 'dynamic'], ['lb', 'gw'], ['gw', 'sv'], ['sv', 'ca'], ['ca', 'db', 'miss'], ['sv', 'q'], ['q', 'wk'], ['wk', 'db']] })] },
  ],
};
