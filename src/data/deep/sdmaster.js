import a from './sdm1.js';
import b from './sdm2.js';
import { withViz, vizMaster, vizCases } from './sdviz.js';

export default {
  title: 'System Design Masterclass',
  intro: 'System design interview aur real kaam ke liye deep guide: approach aur estimation, DNS/CDN/load balancer, databases (replication, sharding, CAP), caching, Kafka/queues, rate limit/ID/Bloom jaise algorithms, reliability, phir 9 case studies (+ interview playbook) (URL shortener, rate limiter, chat, news feed, notifications, YouTube/Dropbox, Uber, typeahead/crawler, key-value store/payments/booking) diagrams ke saath. "System Design (A to Z)" basics ke liye hai, ye uska deep version hai.',
  chapters: [...withViz(a, vizMaster), ...withViz(b, vizCases)],
};
