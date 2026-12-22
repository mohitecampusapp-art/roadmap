import a from './sdl1.js';
import b from './sdl2.js';
import c from './sdl3.js';
import d from './sdl4.js';
import e from './sdl5.js';
import { withViz, vizLong } from './sdviz.js';

export default {
  title: 'System Design Deep Dive (Long-form)',
  intro: 'System design ko jad se samajhne ke liye lamba, paragraph-style guide: internet aur server models, storage engines, transactions, clocks, consensus, replication aur consistency, sharding, caching/CDN, Kafka aur streaming, search aur vector search, microservices/CQRS, API design, security, Kubernetes/cloud, reliability/SRE, data aur ML systems, phir 7 gehre case studies (Google Docs, ad aggregation/monitoring, scheduler/queue, exchange/wallet, Zoom, e-commerce, Maps/booking) aur ek capstone. "System Design Masterclass" ke saath padho: wo points mein hai, ye lambi explanation mein.',
  chapters: withViz([...a, ...b, ...c, ...d, ...e], vizLong),
};
