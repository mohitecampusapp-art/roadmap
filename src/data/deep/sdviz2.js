import { g } from './h.js';

// "System Design (A to Z)" ke liye SVG diagrams. Merge: withViz (sdviz.js).
export const vizAtoZ = {
  '3.': [
    { before: '## Stateless servers', lines: [g({ title: 'Load balancer + health checks + auto scaling', n: [['u', 'Users', 0, 0, 'client'], ['lb', 'Load|balancer', 1, 0, 'lb'], ['a', 'App 1', 2, 0, 'svc'], ['b', 'App 2', 2, 1, 'svc'], ['c', 'App 3 (down)', 2, 2, 'ext'], ['r', 'Redis|(session)', 3, 0, 'cache'], ['d', 'DB', 3, 1, 'db']], e: [['u', 'lb', ''], ['lb', 'a', ''], ['lb', 'b', ''], ['lb', 'c', 'health fail', 'd'], ['a', 'r', ''], ['b', 'r', ''], ['b', 'd', '']], note: 'App servers stateless hain: session Redis me, isliye koi bhi server request le sakta hai.' })] },
  ],
  '4.': [
    { before: '## Cache levels', lines: [g({ title: 'Cache-aside: read path', t: 'seq', a: ['App', 'Cache', 'DB'], m: [['App', 'Cache', 'GET key'], ['Cache', 'App', 'miss', 'r'], ['App', 'DB', 'SELECT'], ['DB', 'App', 'row', 'r'], ['App', 'Cache', 'SET key (TTL)'], ['#', 'Next read: cache hit, DB ko touch nahi'], ['App', 'Cache', 'GET key'], ['Cache', 'App', 'hit', 'r']] })] },
  ],
  '6.': [
    { before: '## Sharding', lines: [g({ title: 'Leader-follower replication', n: [['app', 'App', 0, 1, 'svc'], ['l', 'Leader|(writes)', 1, 1, 'db'], ['f1', 'Follower 1|(reads)', 2, 0, 'db'], ['f2', 'Follower 2|(reads)', 2, 2, 'db']], e: [['app', 'l', 'write'], ['l', 'f1', 'replicate'], ['l', 'f2', 'replicate'], ['f1', 'app', 'read', 'd']] })] },
    { before: '## CAP theorem', lines: [g({ title: 'Sharding: shard key se router chunta hai', n: [['app', 'App', 0, 1, 'svc'], ['rt', 'Router|hash(user_id) % 3', 1, 1, 'lb'], ['s0', 'Shard 0', 2, 0, 'db'], ['s1', 'Shard 1', 2, 1, 'db'], ['s2', 'Shard 2', 2, 2, 'db']], e: [['app', 'rt', ''], ['rt', 's0', 'id%3=0'], ['rt', 's1', 'id%3=1'], ['rt', 's2', 'id%3=2']], note: 'Hot shard aur cross-shard join sabse badi dikkat hain.' })] },
  ],
  '7.': [
    { before: '## Concepts', lines: [g({ title: 'Queue se producer aur consumer decouple', n: [['p', 'Producer|(API)', 0, 1, 'svc'], ['q', 'Queue /|Kafka topic', 1, 1, 'queue'], ['c1', 'Consumer 1', 2, 0, 'w'], ['c2', 'Consumer 2', 2, 1, 'w'], ['dl', 'Dead letter|queue', 2, 2, 'ext']], e: [['p', 'q', 'publish'], ['q', 'c1', ''], ['q', 'c2', ''], ['q', 'dl', 'fail x3', 'd']], note: 'Spike aaye to queue absorb karti hai; consumers apni speed se process karte hain.' })] },
  ],
  '9.': [
    { before: '## Service communication', lines: [g({ title: 'Microservices + API gateway', n: [['u', 'Client', 0, 1, 'client'], ['gw', 'API gateway|(auth, limit)', 1, 1, 'lb'], ['o', 'Order svc', 2, 0, 'svc'], ['pm', 'Payment svc', 2, 1, 'svc'], ['us', 'User svc', 2, 2, 'svc'], ['bus', 'Event bus', 3, 1, 'queue'], ['db1', 'Order DB', 3, 0, 'db'], ['db2', 'User DB', 3, 2, 'db']], e: [['u', 'gw', ''], ['gw', 'o', ''], ['gw', 'pm', ''], ['gw', 'us', ''], ['o', 'db1', ''], ['us', 'db2', ''], ['pm', 'bus', 'event', 'd']], note: 'Har service ka apna database; baat-cheet REST/gRPC ya events se.' })] },
  ],
  '11.': [
    { before: '## Rate limiter', lines: [g({ title: 'URL shortener: shorten aur redirect', n: [['u', 'User', 0, 1, 'client'], ['lb', 'LB', 1, 1, 'lb'], ['a', 'App servers', 2, 1, 'svc'], ['ca', 'Redis cache', 3, 0, 'cache'], ['db', 'DB (code->url)', 3, 2, 'db'], ['q', 'Analytics|queue', 3, 1, 'queue']], e: [['u', 'lb', 'GET /abc'], ['lb', 'a', ''], ['a', 'ca', '1. lookup'], ['a', 'db', '2. miss', 'd'], ['a', 'q', 'click event', 'd']], note: 'Read-heavy (100:1) isliye cache pehle; response 302 redirect.' })] },
    { before: '## Distributed cache', lines: [g({ title: 'Rate limiter (token bucket) Redis me', t: 'seq', a: ['Client', 'Gateway', 'Redis'], m: [['Client', 'Gateway', 'request'], ['Gateway', 'Redis', 'Lua: refill + take token'], ['Redis', 'Gateway', 'tokens left?', 'r'], ['Gateway', 'Client', '200 OK (token mila)', 'r'], ['#', 'Bucket khali ho to'], ['Client', 'Gateway', 'request'], ['Gateway', 'Client', '429 Too Many Requests', 'r']] })] },
  ],
  '12.': [
    { before: '## News feed', lines: [g({ title: 'Chat: WebSocket gateway se message flow', n: [['a', 'User A', 0, 0, 'client'], ['b', 'User B', 0, 2, 'client'], ['g1', 'WS gateway 1', 1, 0, 'lb'], ['g2', 'WS gateway 2', 1, 2, 'lb'], ['cs', 'Chat service', 2, 1, 'svc'], ['db', 'Message store|(Cassandra)', 3, 1, 'db'], ['rs', 'Redis|user->gateway', 3, 0, 'cache']], e: [['a', 'g1', 'send', 'b'], ['b', 'g2', 'recv', 'b'], ['g1', 'cs', ''], ['cs', 'g2', 'deliver'], ['cs', 'db', 'save'], ['cs', 'rs', 'lookup', 'd']] })] },
    { before: '## Video streaming', lines: [g({ title: 'News feed: fan-out on write', n: [['u', 'Poster', 0, 1, 'client'], ['ps', 'Post service', 1, 1, 'svc'], ['q', 'Fan-out|queue', 2, 1, 'queue'], ['w', 'Fan-out workers', 3, 1, 'w'], ['f1', 'Follower 1 feed', 4, 0, 'cache'], ['f2', 'Follower 2 feed', 4, 1, 'cache'], ['f3', 'Follower 3 feed', 4, 2, 'cache']], e: [['u', 'ps', ''], ['ps', 'q', ''], ['q', 'w', ''], ['w', 'f1', ''], ['w', 'f2', ''], ['w', 'f3', '']], note: 'Celebrity (lakhon followers) ke liye fan-out on read hybrid use hota hai.' })] },
    { before: '## Notification system', lines: [g({ title: 'Video streaming pipeline', n: [['u', 'Upload', 0, 1, 'client'], ['s3', 'Object|storage', 1, 1, 'db'], ['q', 'Transcode|queue', 2, 1, 'queue'], ['w', 'Transcoders|(240p..4K)', 3, 1, 'w'], ['cd', 'CDN', 4, 1, 'cdn'], ['v', 'Viewer|(HLS/DASH)', 5, 1, 'client']], e: [['u', 's3', ''], ['s3', 'q', ''], ['q', 'w', ''], ['w', 'cd', 'chunks'], ['cd', 'v', 'adaptive bitrate']] })] },
  ],
};
