import { c, d, o } from './h.js';

// System Design Deep Dive (long-form), part 5: aur case studies aur capstone
export default [
  { title: 'L21. Case: Stock exchange (order matching) aur Digital wallet', def: 'An exchange matches buy and sell orders by price-time priority in a single-threaded in-memory order book with a durable sequenced log, while a digital wallet requires an immutable double-entry ledger, idempotent transfers and strict consistency.',
    lines: [
      '## Stock exchange: problem',
      'Traders **buy** aur **sell** orders bhejte hain, exchange unhe **match** karta hai aur trade execute karta hai. Requirements: **bahut kam latency** (microseconds se milliseconds), **deterministic** (same inputs = same outputs), **fairness** (jo pehle aaya usse pehle), high throughput (lakhon orders/sec peak), **kabhi order lost ya duplicate nahi**, auditable aur high availability. Ye aam web system se alag hai: yahan correctness aur latency sabse upar hain aur throughput kam size ke data par hai.',
      '## Order book',
      'Har stock ke liye ek **order book** hota hai: **bids** (khareedne wale, price ke hisaab se descending) aur **asks** (bechne wale, ascending). Best bid aur best ask ka gap **spread** hai. Order types: **Limit** (is price ya behtar par), **Market** (jo best price mile abhi), **Stop**, **IOC/FOK** (immediate or cancel / fill or kill). **Matching rule:** **price-time priority**: behtar price pehle, same price par jo pehle aaya wo pehle (FIFO).',
      d(`
 BIDS (buyers)                ASKS (sellers)
 price  qty                   price  qty
 100.5  200   <- best bid     100.6  150   <- best ask
 100.4  500                   100.7  300
 100.3  100                   100.9  400
 Naya BUY limit 100.7 qty 250 aate hi: 100.6 ki 150 match, phir 100.7 ki 100 match, bacha 0
 Naya SELL limit 100.5 qty 50: best bid 100.5 se match (trade price 100.5)`),
      c(`
import heapq
class Book:
    def __init__(self): self.bids, self.asks, self.seq = [], [], 0      # bids: (-price, seq, qty)
    def buy(self, price, qty):
        trades = []
        while qty and self.asks and self.asks[0][0] <= price:
            p, s, q = heapq.heappop(self.asks); fill = min(qty, q); qty -= fill
            trades.append((p, fill))
            if q > fill: heapq.heappush(self.asks, (p, s, q - fill))
        if qty: self.seq += 1; heapq.heappush(self.bids, (-price, self.seq, qty))
        return trades
    def sell(self, price, qty):
        self.seq += 1; heapq.heappush(self.asks, (price, self.seq, qty))
b = Book()
b.sell(100.6, 150); b.sell(100.7, 300)
print(b.buy(100.7, 250))`),
      o('[(100.6, 150), (100.7, 100)]'),
      '## Architecture: single-threaded sequencer',
      'Matching engine ko **single-threaded** rakhte hain (har symbol ke liye ya poora): locks ki zaroorat nahi, deterministic, cache-friendly, aur ek core par bhi million orders/sec. Parallelism **symbol ke hisaab se sharding** se: alag stocks alag engines par (ek order sirf ek symbol ke book ko chhuta hai).',
      d(`
 Clients -> Gateway (auth, risk checks, rate limit) -> SEQUENCER (har order ko ek global sequence number, log mein likhta hai)
     -> Matching engine (in-memory order book, single thread, event-sourced)
     -> outputs: trade events, order acks, market data feed (multicast UDP / WebSocket)
 Sequencer log -> replicated (Raft/Aeron) -> standby engines same events replay karte hain (hot standby)
 Downstream: Clearing & settlement, risk, reporting, market data distribution`),
      '- **Event sourcing** ka natural use: engine ki poori state sequenced input log ka replay hai. Crash par standby wahi log chalakar **exact same state** pa leta hai (deterministic). **Failover** milliseconds mein, kyunki standby already up-to-date hai.',
      '- **Low latency tricks:** kernel bypass networking (DPDK), memory pre-allocation, no GC (C++/Rust/tuned Java), CPU pinning, colocation (traders ke servers exchange ke datacenter mein), aur binary protocols (FIX/SBE).',
      '- **Pre-trade risk checks** (buying power, position limits) gateway par taaki engine tez rahe. **Market data:** trades aur book updates sabko **fairly** (ek saath) multicast.',
      '- **Idempotency / exactly-once:** client order id se dedupe, sequence numbers se gaps detect. **Audit:** poora log immutable, regulators ke liye.',
      '## Digital wallet (Paytm/PhonePe/Venmo)',
      'Requirements: balance, **P2P transfer**, top-up (bank/card se), withdrawal, transaction history, **paisa kabhi gum ya double nahi**, high availability, audit/compliance (KYC, AML), aur reconciliation bank ke saath. Correctness > sab kuch.',
      '**Ledger (double-entry bookkeeping):** balance ko ek mutable number ki tarah **mat** rakho. Har movement ek **immutable ledger entry** hai: debit aur credit ek saath (sum = 0). Balance = entries ka sum (ya cached derived value). Isse audit, bug-tracing aur reconciliation possible. Entries kabhi update/delete nahi: galti ho to **reversing entry**.',
      c(`
-- Atomic transfer (ek DB transaction, ek hi shard par)
BEGIN;
  -- idempotency: ye transfer pehle ho chuka?
  INSERT INTO transfers(id, from_acct, to_acct, amount) VALUES (:tid, :a, :b, 500);   -- unique(id)
  UPDATE accounts SET balance = balance - 500 WHERE id = :a AND balance >= 500;       -- 0 rows = insufficient funds
  UPDATE accounts SET balance = balance + 500 WHERE id = :b;
  INSERT INTO ledger(transfer_id, account, delta) VALUES (:tid, :a, -500), (:tid, :b, +500);
COMMIT;`),
      '- **Cross-shard transfer** (A aur B alag shards par): 2PC ya **saga**: pehle A se debit + "pending" hold, phir B ko credit, phir confirm; fail par A ko wapas credit (compensation). Har step idempotent aur state machine (INITIATED -> DEBITED -> CREDITED -> COMPLETED / REVERSED). Ya bahut zyada transfers wale accounts ko co-locate karo.',
      '- **Hot account** (merchant jisme laakhon payments aate hain): ek row par lock contention. Fix: merchant balance ko **sub-accounts/buckets** mein baanto aur sum karo, ya ledger insert-only rakho aur balance async aggregate karo.',
      '- **Idempotency key** har request par (client retry, timeout par unknown outcome). **External rails** (bank, UPI) se baat async: status webhooks, aur roz **reconciliation** (apna ledger vs bank statement: mismatch par alert/manual fix).',
      '- **Security/compliance:** KYC limits, fraud detection (velocity checks, device fingerprint, ML), encryption, immutable audit logs, rate limits, 2FA/PIN, PCI-DSS scope (card data alag vault mein).',
      '> Finance ki golden rules: float kabhi nahi (integer paise ya decimal), immutable ledger, idempotency, state machines, reconciliation, aur "exactly-once" ke bajaye at-least-once + dedupe.',
    ] },
  { title: 'L22. Case: Video conferencing (Zoom) aur Live streaming', def: 'Real-time video conferencing uses WebRTC with signalling servers, STUN/TURN for NAT traversal and SFU media servers that forward selected streams, while live streaming favours scalable HLS-style delivery with higher latency through CDNs.',
    lines: [
      '## Problem: real-time aur streaming alag hain',
      'Video **call** (Zoom/Meet): do-tarfa, latency **< 200-300 ms** warna baat karna mushkil, 2 se 100+ participants. Video **live streaming** (Twitch, YouTube Live, IPL): ek se laakhon/crore viewers, latency 2-30 seconds chalegi. Dono ka architecture bilkul alag hai kyunki ek **latency** ke liye aur doosra **scale** ke liye optimized hai.',
      '## WebRTC basics',
      '**WebRTC** browsers ka built-in real-time communication stack hai (audio/video/data). Ye **UDP** par chalta hai (late packet ka koi faayda nahi, wait mat karo), **SRTP** se encrypted, adaptive bitrate aur **congestion control** ke saath, aur Opus (audio) / VP8, VP9, H.264, AV1 (video) codecs. Connection banane ke liye **signalling** chahiye: ek WebSocket/HTTP server jo peers ke beech **SDP** (session description: codecs, capabilities) aur **ICE candidates** (network addresses) exchange karwata hai. Media khud signalling server se nahi guzarta.',
      '## NAT traversal: STUN, TURN, ICE',
      'Zyadatar devices **NAT** ke peeche hain (private IP), seedha connect nahi ho sakte. **STUN server** device ko uska public IP:port batata hai (hole punching se peer-to-peer ban jaata hai ~80-85% cases mein). Jab direct nahi ban paata (symmetric NAT, strict firewalls) to **TURN server** media ko **relay** karta hai (bandwidth mehnga, par reliable). **ICE** wo framework hai jo saare candidate paths (host, STUN, TURN) try karke best chunta hai.',
      d(`
 Client A <--signalling (WebSocket: SDP/ICE)--> Signalling server <--> Client B
 Media:   A <== direct UDP (P2P via STUN hole punch) ==> B
          A <== TURN relay (jab P2P fail) ==> B`),
      '## Group calls: mesh, MCU, SFU',
      '**Mesh (P2P):** har participant har doosre ko apna stream bhejta hai: N participants par har client N-1 upload: 4-5 se zyada par bekaar. **MCU (Multipoint Control Unit):** server sab streams ko decode karke ek composite stream bana kar bhejta hai: client simple par server par bhaari CPU aur latency. **SFU (Selective Forwarding Unit):** aaj ka standard: har client **ek stream upload** karta hai, SFU use bina decode kiye sabko **forward** karta hai (jo dekhna ho wahi). Server par kam CPU, flexible layout client mein. Zoom, Meet, Teams, LiveKit, Jitsi sab SFU-based hain.',
      '## SFU ke smart tricks',
      '**Simulcast:** sender ek hi video ko 3 qualities (high/medium/low) mein encode karke bhejta hai; SFU har receiver ki bandwidth aur window size ke hisaab se sahi quality forward karta hai (thumbnail ko low, active speaker ko high). **SVC (scalable video coding)** ek stream mein layers. **Active speaker detection:** audio levels se, sirf top 3-4 speakers ki video high quality mein. **Bandwidth estimation** (GCC/REMB) aur adaptive bitrate: network kharab to resolution ghatao par audio chalta rahe. **Packet loss recovery:** NACK (retransmit), FEC (extra redundancy), jitter buffer, aur Opus ka in-band FEC. **Audio ko priority:** video ruk sakta hai par audio nahi.',
      d(`
 Participants -> (1 uplink each, simulcast 3 layers) -> SFU cluster -> (per-receiver downlink, quality chunke) -> Participants
 Region-wise SFUs; bade meeting mein cascading SFUs (SFU -> SFU) ya ek SFU per region
 Recording: SFU se ek recorder participant ya server-side compositing -> object storage -> transcoding`),
      '## Scale aur routing',
      'Ek meeting ek SFU instance par pin hoti hai (state: participants ke streams). **Meeting router** user ko nazdeeki region ke least-loaded SFU par bhejta hai (latency + capacity). Ek SFU ~500-2000 streams handle karta hai (bandwidth/CPU bound), isliye large webinar ke liye **cascading** ya streaming mode. **Control plane** (join/leave, permissions, chat, hand-raise) normal microservices + WebSocket, **media plane** specialised UDP servers (kam hops, public IP, high bandwidth NIC). Stateful media servers autoscale karne mein mushkil: drain (naye meetings na do, purani khatam hone do).',
      '## Live streaming (one-to-many)',
      'Pipeline: **Ingest** (streamer OBS se RTMP/SRT/WebRTC bhejta hai nazdeeki ingest server par) -> **Transcode** (real-time kai resolutions) -> **Packaging** (HLS/DASH segments 2-6 sec) -> **Origin** -> **CDN** -> viewers ka player (adaptive bitrate). Latency kya hai: segment length x buffer segments (3) + CDN + encode: HLS ~ 10-30 sec, **Low-Latency HLS / LL-DASH** (partial chunks) 2-5 sec, **WebRTC** sub-second (par scale mehnga). Trade-off: latency vs scale vs cost. Live chat alag system hai (WebSocket pub/sub, bade rooms mein sampling/rate limit). **Thundering herd** jab bada event shuru ho (CDN pre-warm, origin shield, manifest caching).',
      '## DVR, recording, aur VOD',
      'Stream ke segments object storage mein bhi likhte jao: viewers **rewind (DVR)** kar sakte hain aur baad mein poori recording VOD ban jaati hai (re-package/transcode). Moderation (ML se live content check), DRM (premium content), aur analytics (concurrent viewers: HyperLogLog/sampled counters).',
      '> Interview line: "Calls ke liye WebRTC + SFU + simulcast, TURN fallback, region-wise media servers; live streaming ke liye RTMP ingest, transcode, HLS via CDN; dono ka latency/scale trade-off alag."',
    ] },
  { title: 'L23. Case: E-commerce platform (Amazon/Flipkart) end-to-end', def: 'An e-commerce platform decomposes into catalog, search, cart, inventory, pricing, checkout, payment, order and fulfilment services, with inventory reservations, idempotent checkout and eventual consistency across read-heavy browsing and write-critical purchasing.',
    lines: [
      '## Do alag duniya: browse aur buy',
      'E-commerce ke do bahut alag workloads hain. **Browsing** (home, search, product page): **bahut zyada read traffic** (99%), cache-friendly, eventual consistency chalegi (price 2 sec purana dikhe to chalega... ya nahi, price par thoda dhyan), availability sabse upar. **Buying** (cart, checkout, payment, inventory, order): kam traffic par **correctness-critical**: overselling nahi, double charge nahi, order kho nahi. Isliye architecture mein read path aur write path ko alag optimise karte hain (CQRS-jaisa soch).',
      '## Services ka naksha',
      d(`
 Edge: CDN + WAF + API Gateway (auth, rate limit)
 Browse path (read-heavy):   Catalog svc -> product DB/doc store + cache      Search svc (Elasticsearch)
                              Pricing/Promotions svc    Reviews svc    Recommendations svc    Personalisation
 Buy path (write-critical):  Cart svc (Redis/DynamoDB) -> Checkout svc (orchestrator)
                              -> Inventory svc -> Payment svc -> Order svc -> Fulfilment/Shipping svc -> Notification
 Events (Kafka): OrderPlaced, PaymentCaptured, StockReserved, Shipped ... -> analytics, search index, emails`),
      '## Catalog aur product page',
      'Product data (title, description, images, attributes, variants) rarely badalta hai aur bahut padha jaata hai: **document store / SQL + cache + CDN**. Attributes alag alag categories mein alag hain (mobile ke specs vs shirt ka size): flexible schema (JSON column ya document DB, EAV avoid). **Product page** ek aggregation hai kai services se (price, stock, reviews, recommendations): ek **BFF/aggregator** parallel calls karke assemble kare, aur har non-critical hissa (recommendations, reviews) fail ho to page phir bhi dikhe (graceful degradation). Images CDN par multiple sizes ke saath. **Search** (L11) catalog ka index: CDC se sync.',
      '## Cart',
      'Cart ka data temporary aur per-user hai: **Redis ya DynamoDB** (key = user/session id). Guest cart (cookie/session) login par merge. Cart mein prices **store mat karo** (sirf item id + qty): checkout par current price lo. Cart high availability chahiye par strong consistency nahi (Amazon Dynamo ka original use-case: "always accept add-to-cart").',
      '## Inventory: sabse tricky hissa',
      'Problem: 1 piece bacha hai aur 100 log ek saath khareedna chahte hain: **overselling nahi hona chahiye**, par zyada strict locking se sale slow ho jaati hai. Approaches: **(1) Atomic conditional decrement:** `UPDATE stock SET qty = qty - 1 WHERE sku = :s AND qty >= 1` (rows affected = 1 to mila). Simple aur correct, par hot SKU par ek row ka contention. **(2) Reservation (soft hold):** checkout shuru hote hi stock **reserve** (time-limited, 10-15 min), payment success par **commit**, fail ya timeout par **release**. Isse cart mein daalne wala aur payment mein atka dono handle. **(3) Hot SKU (flash sale):** Redis mein stock counter (atomic DECR/Lua), sirf jeetne walon ko DB tak jaane do, **queue + virtual waiting room**, aur DB mein baad mein async settle (Redis aur DB ke beech reconciliation). **(4) Inventory sharding by warehouse:** nazdeeki warehouse se allocate. Aur **available vs on-hand vs reserved** alag track karo.',
      c(`
-- Reservation pattern
-- Reserve (checkout start):
UPDATE inventory SET available = available - :q, reserved = reserved + :q
WHERE sku = :sku AND available >= :q;                       -- 0 rows => out of stock
INSERT INTO reservations(id, sku, qty, expires_at) VALUES (:rid, :sku, :q, now() + interval '10 minutes');
-- Commit (payment success): reserved -= q ; sold += q ; reservation = COMMITTED
-- Release (timeout/cancel): available += q ; reserved -= q ; reservation = EXPIRED  (cleanup job)`),
      '## Checkout flow (saga)',
      'Checkout ek **orchestrated saga** hai: (1) cart validate + latest price/promotions lagao, (2) address/shipping, tax, (3) inventory **reserve**, (4) **payment authorize/capture** (idempotency key ke saath), (5) **order create** (status PLACED), (6) reservation commit, (7) events publish (outbox), (8) notification/email. Kisi step ke fail par compensations: payment fail -> reservation release; order fail -> payment refund. Payment ka result unknown (timeout) ho to dobara charge mat karo: status query/webhook. **Order state machine:** CREATED -> PAID -> PACKED -> SHIPPED -> DELIVERED, aur CANCELLED/RETURNED branches: har transition validated aur audit-logged.',
      '## Orders, fulfilment, returns',
      'Order DB **sharded by user_id** (user ke saare orders ek jagah: order history tez). Seller/warehouse ke liye alag views (CQRS). Ek order mein kai sellers ho sakte hain: **sub-orders** har seller/warehouse ke liye alag fulfilment lifecycle ke saath. **Fulfilment** mein warehouse management, picking/packing, courier integration (tracking events webhooks se), delivery ETA, aur **returns/refunds** (reverse logistics, partial refunds, ledger entries). Notifications (SMS/email/push) events se.',
      '## Pricing, promotions, recommendations',
      '**Pricing service** base price + discounts + coupons + dynamic pricing: rules engine, aur final price **checkout par recompute** (product page ka price sirf indication). **Promotions** (flash sale, buy-1-get-1) ka time-based activation aur usage limits (coupon ek baar, global cap: atomic counters). **Recommendations:** "customers also bought", personalized home: offline batch (collaborative filtering) + online ranking (L17), cache results, fallback to trending.',
      '## Reviews, ratings, Q&A',
      'Write kam, read bahut zyada: reviews alag service/DB, product ke saath **pre-aggregated rating (avg, count)** store (har page view par poora aggregate nahi), moderation pipeline (spam/fake review ML), aur verified-purchase flag.',
      '## Peak events (Big Billion Days, Prime Day)',
      'Traffic 10-50x. Tayyari: **capacity planning + load tests** mahino pehle, **autoscaling + pre-scaling**, **CDN aur caching aggressive**, non-critical features **band karne ke flags**, **queues/waiting room** checkout ke liye, DB **read replicas** aur connection limits, **rate limiting** bots par, **graceful degradation** (recommendations off, simple search), dependency timeouts tight, aur war-room monitoring. Third-party payment gateways ki limits pehle se confirm.',
      '> E-commerce interview ka pattern: browse vs buy path alag, inventory reservation + atomic decrement, checkout saga with idempotency, search via CDC, aur peak-event readiness.',
    ] },
  { title: 'L24. Case: Google Maps aur Hotel/Airbnb booking', def: 'Mapping systems store road networks as partitioned graphs with precomputed routing hierarchies and tiled map data served through CDNs, while booking platforms prevent double booking with date-range inventory, holds and idempotent payments.',
    lines: [
      '## Google Maps: teen alag problems',
      'Maps ek system nahi balki teen: (1) **Map rendering** (nakshe ki images/vector tiles dikhana), (2) **Routing/navigation** (A se B ka best raasta, ETA), (3) **Location ya geocoding/search** (naam se jagah dhoondna: "Taj Mahal", reverse geocoding), aur (4) **Real-time traffic**. Scale: 1B+ users, kai petabytes map data.',
      '## Map tiles',
      'Duniya ko **zoom levels** par grid tiles mein baanto (zoom 0: 1 tile, zoom 1: 4, ... zoom z: 4^z tiles; zoom 20 par trillion+). Har tile ek chhoti image (raster) ya **vector tile** (geometry + labels, client render karta hai: kam bandwidth, smooth zoom/rotate). Tile ka URL deterministic: `/{z}/{x}/{y}`. Isliye tiles **pre-generate** karke object storage mein rakhte hain aur **CDN** se serve (cache hit ratio bahut high: log wahi shehar dekhte hain). Map data badalne par sirf affected tiles regenerate. Client sirf viewport ke tiles maangta hai aur cache karta hai (offline maps = tiles download).',
      '## Road network ek graph hai',
      'Intersections **nodes**, road segments **edges**, edge weight = travel time (distance, speed limit, traffic, turn restrictions, one-way). Shortest path ke liye Dijkstra/A* theek hai par poore desh/duniya ke graph (billions of edges) par bahut slow. **Optimizations:** **A*** (heuristic: straight-line distance se goal ki taraf bias), **bidirectional search** (start aur goal dono se), aur sabse important: **precomputation**: **Contraction Hierarchies (CH)**: nodes ko importance ke order mein "contract" karo aur shortcuts add karo (highway-jaise), query par sirf upar ki hierarchy traverse hoti hai: millisecond mein continental routes. Doosra: **graph partitioning** (geographic cells, har cell ki boundary nodes ke beech precomputed distances; Google/OSRM approaches) taaki ek bada routing problem chhote chhote mein tute.',
      d(`
 Long route: A (local streets) -> on-ramp -> highway network -> off-ramp -> B (local streets)
 Hierarchy: chhote roads (level 0) .. highways (level top). Query dono taraf se upar chadho, beech mein milo.
 Precompute: shortcuts jaise "Delhi -> Jaipur highway = 4h" ek edge ban jaye`),
      '- **Traffic-aware ETA:** edge weights live badalte hain. Static CH ke saath dynamic weights mushkil (customizable CH/CRP use hote hain). **Traffic data:** phones se anonymized location/speed probes -> streaming pipeline (Kafka+Flink) -> road segment ka current speed (aggregated windows) -> routing weights; historical patterns (Monday 9 AM ka usual speed) se **predicted traffic** (ML), aur incidents (accident reports). Route **alternatives** aur re-routing jab traffic badle.',
      '- **Navigation (turn-by-turn):** device par GPS location + map matching (noisy GPS ko road par snap), route follow, off-route detect par re-route request. ETA service batch mein: ek hi request mein kai origin-destination pairs (ride-hailing ke liye).',
      '## Location search aur geocoding',
      'Places ka **search index** (Elasticsearch jaisa) naam, category, address, popularity, aur **geographic bias** (user ke nazdeek ke results upar). Address parsing/normalization, **geocoding** (address -> lat/lng: hierarchical: country > city > street > number, aur interpolation), **reverse geocoding** (lat/lng -> address: spatial index S2/H3 cells ya R-tree se nazdeeki polygon/road). Places data ke sources: licensed data, OpenStreetMap, aur crowd-sourced edits (review + moderation pipeline).',
      '## Data pipeline',
      'Raw sources (satellite imagery, street view, govt data, user reports) -> **ML extraction** (roads, buildings, signs) -> conflation/merge -> tile generation, routing graph build, places index: batch pipelines (Spark/Flume) alag alag consumers ke liye, versioned map releases aur **incremental updates**. Map ka ek version routing aur tiles dono ke liye consistent chahiye.',
      '## Hotel / Airbnb booking',
      'Requirements: search (location, dates, guests, filters, price), listing detail, **booking without double booking**, payments, reviews, host calendar. Read-heavy (search 100x booking), par booking correctness-critical.',
      '**Search:** geo + date availability + filters + ranking. Search index (Elasticsearch/Solr) mein listing ke attributes aur location, par **availability dates** ka kya? Do designs: (a) index mein har listing ke available date ranges rakho (updates bahut), (b) search pehle location+filters se candidates nikaale, phir **availability service** se dates check kare (cached/bulk), aur ranking. Results ko cache (popular city + dates). **Ranking:** relevance, price, rating, host quality, personalization, aur conversion data.',
      '**Availability inventory model:** har listing ke liye **date-wise inventory**: `inventory(listing_id, date, available_rooms, price)`. Hotel mein room types x dates, Airbnb mein 1 unit x dates. Booking ek **date range** par: saari dates available honi chahiye aur sab ek saath ghat-ti hain (atomic).',
      c(`
-- Double booking roko: range ki saari dates par conditional decrement (ek transaction)
BEGIN;
  UPDATE inventory SET available = available - 1
  WHERE listing_id = :l AND date >= :checkin AND date < :checkout AND available >= 1;
  -- rows affected must equal number of nights, warna ROLLBACK (koi date full thi)
  INSERT INTO bookings(id, listing_id, guest_id, checkin, checkout, status, hold_expires)
  VALUES (:bid, :l, :g, :checkin, :checkout, 'HELD', now() + interval '10 minutes');
COMMIT;`),
      '**Booking flow:** (1) availability dobara verify aur **hold** (10-15 min) taaki payment ke dauran koi aur na le, (2) payment (**idempotency key**, hold expire hone se pehle), (3) payment success par booking **CONFIRMED**, hold timeout par dates release (cleanup job). Distributed setup mein **ek listing ke saare dates ek hi shard par** (shard by listing_id) taaki transaction local rahe. **Overbooking:** airlines/hotels jaan-boojhkar thoda overbook karte hain (no-show expected) = business policy, design mein configurable capacity. **Calendar sync** (iCal) external platforms (Booking.com) ke saath: do jagah se booking aane par conflict: channel manager, aur webhook/poll se turant block.',
      '**Pricing:** dynamic (season, demand, events), cancellation policies (flexible/strict refund rules), taxes, host payouts (booking ke baad, escrow jaisa: guest ka paisa platform ke paas, check-in ke baad host ko). **Reviews:** dono taraf se, booking complete hone ke baad hi (verified), **double-blind** (dono likhne ke baad dikhe).',
      '> Maps ka sabak: precomputation + hierarchy + CDN se ek bahut bade problem ko millisecond mein badal do. Booking ka sabak: date-range inventory par atomic conditional update + hold + idempotent payment.',
    ] },
  { title: 'L25. Capstone: 1 user se 100M tak, trade-off catalog aur seekhne ka plan', def: 'Systems evolve in stages from a single server to a globally distributed architecture, and mastery of system design means recognising which bottleneck appears next, choosing the simplest sufficient remedy, and articulating the trade-offs.',
    lines: [
      '## Scaling ki kahani: ek server se duniya tak',
      'Har bada system ek single server se shuru hua. System design ka asli hunar ye jaanna hai ki **agla bottleneck kya aayega** aur **sabse sasta fix kya hai**. Is kahani ko yaad rakhna interview aur real kaam dono mein kaam aata hai.',
      '**Stage 1: 1-100 users.** Ek server par sab kuch: web app + DB (ek VM ya PaaS). Simple, sasta, tez develop. Koi load balancer nahi. Dhyan: backups aur monitoring se shuru karo.',
      '**Stage 2: ~1,000 users.** DB ko alag server par (web aur DB alag scale ho sakein), connection pooling, indexes, **CDN** static files ke liye, managed DB (backups/failover). Abhi bhi ek app server.',
      '**Stage 3: ~10,000-100,000 users.** App ko **stateless** banao (session Redis mein) aur **2+ app servers + load balancer** (health checks). **Cache** (Redis) hot reads ke liye. DB par **read replicas**. Background kaam (email, reports) **queue + workers** mein. Basic autoscaling, CI/CD, aur proper logging/metrics/alerts.',
      '**Stage 4: ~1M users.** **Multi-AZ** (AZ failure survive). DB sharding/partitioning ki soch (ya bade DB size, vertical scale + archiving), **search** alag (Elasticsearch), **message queue/Kafka** services ke beech, **CDN aur edge caching aggressive**, rate limiting, services ka decomposition jahan teams bandhi hain (monolith toot kar kuch services). Observability mature (tracing).',
      '**Stage 5: ~10M-100M users.** **Sharded databases**, polyglot persistence (har kaam ke liye sahi store), **multi-region** (latency aur DR), global load balancing (GeoDNS/Anycast), data pipelines aur warehouse, ML personalisation, **chaos engineering**, platform team, cost optimisation (FinOps), aur strict SLOs. Yahan tak pahunchne mein saalon lagte hain aur har stage par naya bottleneck naya solution maangta hai.',
      d(`
 1 server  ->  DB alag + CDN  ->  LB + stateless apps + cache + replicas + queues
       ->  multi-AZ + search + microservices (jahan zaroori)
       ->  sharding + multi-region + data/ML platform + SRE culture
 Har arrow ke peeche ek measured bottleneck hai. Bina measure kiye scale mat karo (premature scaling).`),
      '## Trade-off catalog (yaad karne wali table)',
      d(`
 Choice A                      vs   Choice B                     Kab kaunsa
 SQL (ACID, joins)             vs   NoSQL (scale, flexible)      access pattern simple + scale bada => NoSQL
 Strong consistency            vs   Eventual consistency        paisa/inventory => strong; feed/likes => eventual
 Sync call (REST/gRPC)         vs   Async (queue/events)         user ko turant jawab => sync; decoupled kaam => async
 Cache (tez)                   vs   Freshness (sahi)             read-heavy, slow-changing => cache + TTL
 Push (fan-out on write)       vs   Pull (fan-out on read)       normal users push, celebrities pull
 Monolith                      vs   Microservices                chhoti team => monolith; bade org => services
 Vertical scale                vs   Horizontal scale             pehle vertical (simple), phir horizontal
 Normalize                     vs   Denormalize                  OLTP normalize; reads/analytics denormalize
 Build                         vs   Buy (managed)                core differentiator build; baaki managed
 Latency                       vs   Throughput                  batching throughput badhata, latency badhata
 Availability                  vs   Consistency (partition)      CAP: bank=CP, social=AP
 Cost                          vs   Redundancy/Perf              SLO se cost ka rishta jodo`),
      '## Estimation ki cheat numbers',
      c(`
# Aksar kaam aane wale hisaab
sec_per_day = 86400
print("1M req/day  ->", round(1e6 / sec_per_day, 1), "QPS avg")
print("100M req/day->", round(1e8 / sec_per_day), "QPS avg")
print("1B req/day  ->", round(1e9 / sec_per_day), "QPS avg")
# storage: 1 KB x 1B rows
print("1 KB x 1B rows =", 1e3 * 1e9 / 1e12, "TB")
# bandwidth: 10k QPS x 100 KB response
print("10k QPS x 100KB =", 1e4 * 1e5 / 1e9, "GB/s")`),
      o('1M req/day  -> 11.6 QPS avg'),
      o('100M req/day-> 1157 QPS avg'),
      o('1B req/day  -> 11574 QPS avg'),
      o('1 KB x 1B rows = 1.0 TB'),
      o('10k QPS x 100KB = 1.0 GB/s'),
      '## Common mistakes jo seniors pakadte hain',
      '- Bina requirement ke technology (Kafka/Kubernetes) ka naam lena. Scale ka number bina pooche design karna. **Single point of failure** chhod dena. Failure aur monitoring bhool jana. Ek hi consistency model sab par laga dena. Cache lagana par invalidation na sochna. Sharding bolna par shard key na batana. Sabse mehnga: **over-engineering** (10,000 users ke liye 20 microservices).',
      '## Seekhne ka 12-hafte ka plan',
      '**Hafte 1-2:** neev (L1-L5): networking, concurrency, storage engines, transactions, clocks. **Hafte 3-4:** distributed core (L6-L10): consensus, replication, sharding, caching, Kafka. **Hafte 5-6:** building blocks (L11-L15): search, microservices, APIs, security, infra. **Hafte 7:** reliability aur data/ML (L16-L17). **Hafte 8-12:** roz ek case study (guide ke chapters 9-17 aur L18-L24): pehle khud bina dekhe design karo, phir compare. Har hafte ek bar kisi dost ke saath **mock interview** (bolkar samjhana alag skill hai) aur ek **chhota real project** (URL shortener ya chat app) deploy karo cache, queue aur monitoring ke saath: jo khud banao wo hamesha yaad rehta hai.',
      '## Padhne layak sources',
      '- **Kitaabein:** Designing Data-Intensive Applications (Martin Kleppmann: sabse zaroori, is guide ke L3-L10 ka mool), System Design Interview Vol 1 & 2 (Alex Xu), Site Reliability Engineering (Google, free online), Database Internals (Alex Petrov), Building Microservices (Sam Newman), Release It! (Michael Nygard: resilience patterns).',
      '- **Papers (padhne mein mazedaar aur influential):** Google File System, MapReduce, Bigtable, Spanner, Amazon Dynamo, Kafka, Raft ("In Search of an Understandable Consensus Algorithm"), Facebook TAO aur Scaling Memcache, Time Clocks and the Ordering of Events (Lamport).',
      '- **Engineering blogs:** Netflix TechBlog, Uber Engineering, Meta Engineering, Cloudflare blog, High Scalability, aur AWS Architecture Blog. Har company ka real production system ka kahani seekhne ka sabse accha tareeka hai.',
      '## Interview ke din ka mantra',
      'Pehle **sawal poochho**, phir **numbers** nikaalo, phir **simple design** banao jo kaam kare, phir **bottleneck dhoondo** aur use theek karo, har decision ke saath **trade-off** bolo, aur aakhir mein **failure aur monitoring** touch karo. Jo tum nahi jaante use honestly bolo aur reasoning se aage badho: interviewer tumhari **soch** dekhta hai, pura jawab nahi.',
      '> Ye guide yahan khatam hoti hai par system design kabhi khatam nahi hota. Har naya system ek nayi trade-off ki kahani hai: ab jab bhi koi app use karo, sochna shuru karo "isne ye kaise banaya hoga?"',
    ] },
];
