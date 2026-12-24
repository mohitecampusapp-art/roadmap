import { c, o, g } from './h.js';

// "OS, Networks and Concurrency" ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Process vs thread, aur context switch',
      '**Process** ek chalta hua program hai jiska apna alag memory space (code, heap, stack) hota hai aur OS use isolate rakhta hai. **Thread** process ke andar ka execution path hai; ek process ke saare threads **heap aur globals share** karte hain par har thread ka apna **stack** aur registers hote hain. Isliye threads sasti (banane aur switch me) hain par ek thread ki galti poore process ko gira sakti hai, aur shared data par race conditions aati hain.',
      'CPU ek time par ek hi thread chalata hai (per core). OS har thread ko thodi der chalata hai phir **context switch** karta hai: current thread ke registers/program counter ko **PCB/TCB** me save karo, doosre ke load karo. Isme direct cost microseconds ki hai par asli cost **cache aur TLB ka thanda ho jana** hai. Isliye zarurat se zyada threads banana tez nahi, dheema karta hai.',
      '- **Process states:** New -> Ready -> Running -> Waiting (I/O ya lock ka intezaar) -> Ready -> ... -> Terminated.',
      '- **User mode vs kernel mode:** apps user mode me chalte hain; file, network, memory jaise kaam ke liye **system call** (read, write, fork, mmap) se kernel ko bulate hain. System call ka thoda overhead hota hai.',
      '## Virtual memory aur paging',
      'Har process ko lagta hai ki poori memory uski apni hai (**virtual address space**). OS aur hardware (MMU) virtual addresses ko physical RAM me **page table** se map karte hain. Memory **pages** (aam taur par 4 KB) me baanti hai. Faayde: **isolation** (ek process doosre ki memory nahi padh sakta), RAM se zyada memory ka bhram (kuch pages disk par), aur shared libraries ek baar load.',
      g({ title: 'Virtual address -> physical address', n: [['c', 'CPU|virtual addr', 0, 1, 'client'], ['t', 'TLB|(cache of mappings)', 1, 0, 'cache'], ['p', 'Page table', 1, 2, 'db'], ['r', 'RAM|physical page', 2, 1, 'svc'], ['d', 'Disk|(swap)', 3, 1, 'ext']], e: [['c', 't', '1. dhoondo'], ['t', 'r', 'hit: seedha'], ['c', 'p', 'miss', 'd'], ['p', 'r', '2. mapping'], ['p', 'd', 'page fault', 'd']] }),
      '- **TLB** chhota hardware cache hai jisme haal ke translations rehte hain; hit par translation lagbhag free.',
      '- **Page fault:** page RAM me nahi hai. OS use disk se laata hai (hazaaron guna dheema). **Thrashing:** RAM kam hone par OS pages ko bar-bar in/out karta rehta hai aur system ghisat jata hai.',
      '## Page replacement: FIFO vs LRU (ek chhota hisaab)',
      'RAM me 3 frames hain aur page requests aise aayin: `7 0 1 2 0 3 0 4 2 3`. Frame full ho to kise nikalen?',
      c(`
def faults(refs, frames, policy):
    mem, order, f = [], [], 0          # order: FIFO me aane ka, LRU me recent use ka
    for p in refs:
        if p in mem:
            if policy == "lru":
                order.remove(p); order.append(p)   # recent bana do
            continue
        f += 1
        if len(mem) == frames:
            victim = order.pop(0)
            mem.remove(victim)
        mem.append(p); order.append(p)
    return f
refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3]
print(faults(refs, 3, "fifo"), faults(refs, 3, "lru"))`),
      o('9 8'),
      'LRU kam faults deta hai kyunki recent use hua page jaldi dobara use hone ka chance zyada hai (**locality of reference**). Asli OS LRU ka approximation (clock algorithm) use karte hain. FIFO me **Belady anomaly** bhi hoti hai: frames badhane par faults badh bhi sakte hain.',
      '## CPU scheduling algorithms',
      'Scheduler decide karta hai ki Ready threads me se agla kaun chale. Metrics: **turnaround time** (aane se khatam), **waiting time**, **response time**, throughput, fairness.',
      '- **FCFS:** jo pehle aaya. Simple, par lamba job baaki ko rok deta hai (convoy effect).',
      '- **SJF:** sabse chhota job pehle: average waiting minimum, par lambe job bhookhe reh sakte hain (starvation) aur burst time pehle se pata nahi hota.',
      '- **Round Robin:** har job ko ek **time quantum** (jaise 2 ms) mile, phir peeche line me. Fair aur interactive systems ke liye; quantum bahut chhota to context switch overhead, bahut bada to FCFS jaisa.',
      '- **Priority / MLFQ:** priority queues; MLFQ jobs ki behaviour dekhkar priority badalta hai (asli OS isi family ke hain).',
      'Example: teen processes jo time 0 par aaye, burst 5, 3, 1 (P1, P2, P3). **SJF** order P3, P2, P1: waiting 0, 1, 4 to average 1.67. **Round Robin (quantum 2)**: P1 0-2, P2 2-4, P3 4-5, P1 5-7, P2 7-8, P1 8-9. Completion: P3=5, P2=8, P1=9; waiting (completion - burst): P1=4, P2=5, P3=4 to average 4.33. SJF average me behtar, RR response time me behtar (sabko jaldi pehla mauka).',
      '## IPC: processes aapas me kaise baat karte hain',
      '- **Pipe** (`ls | grep x`), **named pipe (FIFO)**, **message queue**, **shared memory** (sabse tez, par synchronization khud karni padti hai), **sockets** (same machine ya network par), **signals** (SIGTERM, SIGKILL, SIGINT).',
      '- Zombie process: khatam ho gaya par parent ne exit status `wait()` se nahi padha. Orphan: parent mar gaya (init/systemd adopt karta hai).',
    ],
    '2.': [
      '## Layers: OSI vs TCP/IP',
      'Network ko layers me baanta gaya hai taaki har layer ek kaam kare aur neeche wali ki detail ki chinta na ho. Practical model **TCP/IP (4-5 layers)** hai; OSI (7 layers) interviews me poochha jata hai.',
      g({ title: 'Layers aur kaun sa protocol kahan', t: 'bar', i: [['7 Application', 7, '#10b981', 'HTTP, DNS, SMTP, SSH'], ['6 Presentation', 6, '#14b8a6', 'TLS, encoding'], ['5 Session', 5, '#06b6d4', 'sessions'], ['4 Transport', 4, '#f59e0b', 'TCP, UDP (ports)'], ['3 Network', 3, '#f97316', 'IP, routing'], ['2 Data link', 2, '#ef4444', 'Ethernet, Wi-Fi, MAC'], ['1 Physical', 1, '#a855f7', 'cable, radio']] }),
      'Data upar se neeche jaate hue har layer ek **header** jodti hai (**encapsulation**): HTTP data -> TCP segment (ports) -> IP packet (IP addresses) -> Ethernet frame (MAC). Receiver par ulta (**decapsulation**).',
      '## IP address, subnet aur CIDR',
      '**IPv4** address 32 bit (`192.168.1.10`). **CIDR notation** `192.168.1.0/24` ka matlab pehle 24 bit network ke aur baaki 8 bit host ke: 2^8 = 256 addresses (254 usable, ek network aur ek broadcast). `/16` = 65,536, `/8` = 1.6 crore. **IPv6** 128 bit hai (address khatam hone ki wajah se). **Private ranges:** `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (internet par route nahi hote).',
      c(`
import ipaddress
net = ipaddress.ip_network("192.168.1.0/24")
print(net.num_addresses, net.netmask, ipaddress.ip_address("192.168.1.77") in net)
print(ipaddress.ip_network("10.0.0.0/22").num_addresses)`),
      o('256 255.255.255.0 True\n1024'),
      '**NAT** ek public IP ke peeche ghar/office ke saare private IPs ko chhupata hai (router ports ka table rakhta hai). **Port** (0-65535) batata hai ki machine par kaun si application: 80 HTTP, 443 HTTPS, 22 SSH, 5432 PostgreSQL. **Socket** = IP + port ka jodi.',
      '## TCP vs UDP',
      '- **TCP:** connection-oriented, **reliable**, ordered, flow aur congestion control. Web, email, file transfer, DB. Overhead zyada.',
      '- **UDP:** connectionless, bina guarantee ke (loss/reorder ho sakta hai), kam overhead aur latency. DNS, video calls, gaming, streaming, QUIC/HTTP3 ke neeche.',
      '## TCP handshake aur close',
      'Data bhejne se pehle **3-way handshake** hota hai: dono taraf sequence numbers sync. Isme 1 round trip lagta hai, isliye door ke server (150 ms RTT) par har naya connection mehnga hai; isi liye **keep-alive / connection pooling** zaroori hai.',
      g({ title: 'TCP 3-way handshake', t: 'seq', a: ['Client', 'Server'], m: [['Client', 'Server', 'SYN (seq=x)'], ['Server', 'Client', 'SYN-ACK (seq=y, ack=x+1)', 'r'], ['Client', 'Server', 'ACK (ack=y+1)'], ['#', 'Connection established, ab data'], ['Client', 'Server', 'data'], ['Server', 'Client', 'ACK', 'r']] }),
      '## Reliability kaise milti hai',
      '- **Sequence number + ACK:** receiver batata hai kya mila; na mile to sender **retransmit** karta hai (timeout ya 3 duplicate ACK par).',
      '- **Flow control (sliding window):** receiver apni buffer ki jagah (window size) batata hai taaki sender use bhar na de.',
      '- **Congestion control:** network ko bharne se roko: **slow start** (window dheere-dheere double), phir congestion avoidance; packet loss par window aadha. Isi se TCP "fair" rehta hai.',
      '- Close: **FIN/ACK** (4-way), phir `TIME_WAIT` state kuch der (lambe time ke connections ke baad port exhaustion ki wajah).',
      '## Routing, ARP aur debugging tools',
      '- **Router** packets ko routing table dekhkar agle hop par bhejta hai. **ARP:** local network par IP se MAC address dhoondhna. **DHCP:** device ko IP automatically dena. **Gateway:** network se bahar ka darwaza.',
      '- Tools: `ping` (reachable? RTT), `traceroute` (raste ke hops), `dig/nslookup` (DNS), `curl -v` (HTTP + TLS detail), `netstat/ss` (open ports aur connections), `tcpdump/Wireshark` (packets).',
      '## Latency ke numbers (sense banane ke liye)',
      'RAM access ~100 ns, SSD read ~100 microsecond, same datacenter round trip ~0.5 ms, disk seek ~10 ms, India-US round trip ~200 ms. Isliye ek page ke liye 20 sequential network calls bahut dheema, aur **CDN/edge** user ke paas content rakhkar RTT kam karta hai.',
    ],
    '3.': [
      '## HTTP versions: 1.1 se 3',
      '- **HTTP/1.1:** text protocol, ek connection par ek time me ek request (head-of-line blocking). Browser isliye ek domain par ~6 connections kholta hai. Keep-alive se connection reuse.',
      '- **HTTP/2:** binary, **multiplexing** (ek TCP connection par kai requests saath), header compression (HPACK), server push. Par TCP level ka head-of-line blocking baaki (ek packet loss sab ko rokta hai).',
      '- **HTTP/3:** **QUIC** (UDP par) me chalta hai: har stream independent (packet loss sirf ek stream ko rokta hai), TLS 1.3 built-in, connection setup tez (0-1 RTT), connection migration (Wi-Fi se mobile data par switch).',
      '## Methods, idempotency aur status codes',
      '- **Safe:** GET, HEAD (data nahi badalte). **Idempotent:** GET, PUT, DELETE (kai baar karne ka asar ek baar jaisa). **POST** na safe na idempotent (retry par duplicate ban sakta hai: idempotency key).',
      '- **2xx** success (200 OK, 201 Created, 204 No Content), **3xx** redirect (301 permanent, 302/307 temporary, 304 Not Modified), **4xx** client galti (400, 401 login nahi, 403 permission nahi, 404, 409 conflict, 429 rate limit), **5xx** server galti (500, 502 bad gateway, 503 unavailable, 504 gateway timeout).',
      '## Caching headers',
      '`Cache-Control: max-age=3600` (1 ghante tak bina poochhe reuse), `no-store` (cache mat karo), `private` (sirf browser) vs `public` (CDN bhi). **Validation:** server `ETag: "abc"` bhejta hai, browser agli baar `If-None-Match: "abc"` bhejta hai; badla nahi to server `304 Not Modified` (body nahi) deta hai: bandwidth bachti hai.',
      '## Cookies aur security headers',
      '- Cookie flags: `HttpOnly` (JavaScript nahi padh sakta, XSS se bachav), `Secure` (sirf HTTPS), `SameSite=Lax/Strict` (CSRF se bachav).',
      '- **CORS:** browser ka rule hai ki ek origin ki page doosre origin ke API ko tabhi padhe jab server `Access-Control-Allow-Origin` bheje. Complex requests se pehle browser ek **preflight (OPTIONS)** bhejta hai. CORS server ko nahi, browser ko rokta hai; curl par kuch nahi hota.',
      '- `Content-Security-Policy`, `Strict-Transport-Security (HSTS)`, `X-Content-Type-Options` jaise headers browser ko sakht rakhte hain.',
      '## TLS (HTTPS) handshake ka saar',
      '1. Client `ClientHello` (supported ciphers, random). 2. Server `ServerHello` + **certificate** (public key, CA ke signature ke saath). 3. Client certificate verify karta hai (trusted CA chain, domain, expiry). 4. Key exchange (ECDHE) se dono ek **shared session key** banate hain (server ki private key se nahi, isliye **forward secrecy**). 5. Aage ka data us symmetric key (AES) se encrypted. TLS 1.3 me ye 1 round trip me hota hai.',
      'Asymmetric crypto (RSA/ECDSA) sirf identity aur key exchange ke liye (dheema), asli data symmetric (tez) se.',
      '## DNS ki poori yatra',
      '`shop.example.com` ke liye: browser cache -> OS cache -> **recursive resolver** (ISP ya 8.8.8.8) -> **root server** (`.com` kahan?) -> **TLD server** (`example.com` ka nameserver?) -> **authoritative server** (asli IP). Answer cache me **TTL** tak rehta hai.',
      '- Records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail), **TXT** (verification, SPF), **NS** (nameserver). DNS aam taur par UDP 53 par.',
      '- Deploy ke time TTL pehle kam karo agar IP badalna ho. Load balancing/failover DNS se bhi hota hai (GeoDNS), par caching ki wajah se turant nahi badalta.',
      c(`
dig shop.example.com +short          # A record
curl -I https://example.com          # sirf response headers
curl -v https://example.com          # TLS + HTTP ki poori baat`),
    ],
    '4.': [
      '## Race condition ko pakadna (code se)',
      'Do threads ek hi counter ko badhate hain. `counter += 1` ek step nahi, teen hai: padho, jodo, likho. Do threads beech me aa jayein to ek ka update kho jata hai.',
      c(`
import threading
counter = 0
lock = threading.Lock()

def work(use_lock):
    global counter
    for _ in range(100000):
        if use_lock:
            with lock:                 # critical section
                counter += 1
        else:
            counter += 1               # race: result har baar alag ho sakta hai

counter = 0
ts = [threading.Thread(target=work, args=(True,)) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
print(counter)`),
      o('200000'),
      'Lock ke saath result hamesha 200000. Bina lock ke aksar kam aata hai (aur har run me alag). **Critical section** jitna chhota rakho utna achha, kyunki lock threads ko serial kar deta hai.',
      '## Mutex, semaphore, condition variable',
      '- **Mutex (lock):** ek time par sirf ek thread. Jisne liya wahi chhodta hai.',
      '- **Semaphore:** counter jo N threads tak ko ek saath allow karta hai (jaise connection pool me max 10).',
      '- **Condition variable:** thread kisi condition ke liye soye (`wait`) aur doosra jagaye (`notify`): producer-consumer me.',
      '- **Read-write lock:** kai readers ya ek writer. **Atomic variables** (compare-and-swap): lock ke bina chhote counters ke liye.',
      '## Deadlock ki 4 sharten (Coffman)',
      'Deadlock tabhi hota hai jab chaaron ek saath sach hon: **mutual exclusion** (resource ek ko), **hold and wait** (ek lekar doosre ka intezaar), **no preemption** (zabardasti nahi cheen sakte), **circular wait** (A, B ka intezaar, B, A ka). Inme se **ek** todo to deadlock nahi: sabse practical **lock ordering** (hamesha same order me locks lo) aur `tryLock` with timeout. Alag cheezein: **livelock** (dono lagatar peeche hat rahe, kaam nahi) aur **starvation** (ek thread ko mauka hi nahi milta).',
      '## Producer-consumer (thread-safe queue)',
      c(`
import threading, queue
q = queue.Queue(maxsize=3)           # bhar jaye to producer ruk jata hai (backpressure)
out = []

def producer():
    for i in range(5): q.put(i)
    q.put(None)                       # khatam ka sanket
def consumer():
    while (x := q.get()) is not None:
        out.append(x * x)

t1, t2 = threading.Thread(target=producer), threading.Thread(target=consumer)
t1.start(); t2.start(); t1.join(); t2.join()
print(out)`),
      o('[0, 1, 4, 9, 16]'),
      '`queue.Queue` andar se locks sambhalta hai, isliye shared list ki jagah ye use karo. Bounded queue **backpressure** deti hai: producer tez ho to wo rukta hai, memory nahi bharti.',
      '## Python ka GIL aur sahi tool chunna',
      'CPython me **GIL** (Global Interpreter Lock) ek time par sirf ek thread ko Python bytecode chalane deta hai. Isliye: **I/O-bound** kaam (network, disk) me threads kaam karte hain (wait ke dauran GIL chhut jata hai). **CPU-bound** kaam (heavy computation) me threads tez nahi karte; **multiprocessing** (alag processes) ya C extensions (NumPy) use karo. Java/Go/C++ me aisa GIL nahi, threads asli parallel chalte hain.',
      c(`
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
def cpu(n): return sum(i * i for i in range(n))
if __name__ == "__main__":
    with ProcessPoolExecutor() as ex:          # CPU kaam: processes
        print(list(ex.map(cpu, [1000, 2000, 3000])))
    with ThreadPoolExecutor(max_workers=8) as ex:   # I/O kaam: threads (yaha demo ke liye)
        print(list(ex.map(cpu, [10, 20])))`),
      o('[332833500, 2664667000, 8995500500]\n[285, 2470]'),
      '(`sum of squares 0..n-1`: n=1000 -> 332833500, 2000 -> 2664667000, 3000 -> 8995500500; n=10 -> 285, n=20 -> 2470.)',
      '## Concurrency vs parallelism',
      '**Concurrency:** kai kaam ek saath *handle* karna (interleave), ek core par bhi. **Parallelism:** kai kaam *ek hi waqt par* alag cores par. Async/threads concurrency dete hain; multiprocessing asli parallelism. **Thread pool** (fixed workers) thread-per-request se behtar hai: resource limit aur creation cost.',
    ],
    '5.': [
      '## Event loop kaise chalta hai',
      'Async programming me **ek thread** ek **event loop** chalata hai: tasks ki line. Jab koi task I/O (network, file, timer) ka intezaar kare to wo `await` par loop ko control wapas deta hai aur loop doosra ready task chala deta hai. I/O khatam hone par pehla task dobara ready ho jata hai. Isse ek thread hazaaron connections sambhal leta hai (**C10K problem** ka hal), kyunki intezaar ke waqt thread khali nahi baithta.',
      '## Python asyncio',
      c(`
import asyncio, time
async def fetch(n):
    await asyncio.sleep(1)          # non-blocking wait (I/O ka naqal)
    return n * 2

async def main():
    t = time.perf_counter()
    res = await asyncio.gather(fetch(1), fetch(2), fetch(3))   # teeno ek saath
    print(res, round(time.perf_counter() - t))
asyncio.run(main())`),
      o('[2, 4, 6] 1'),
      'Teen alag-alag 1 second ke kaam ek saath hue, kul 1 second (sequential me 3 seconds lagte). `gather` saare results order me deta hai.',
      '## Sabse badi galti: async me blocking call',
      'Event loop ek hi thread hai. Agar `async def` ke andar `time.sleep(5)`, `requests.get()` ya heavy CPU loop chala diya to **poora loop ruk jata hai** aur sab tasks atak jate hain. Fix: `await asyncio.sleep`, async libraries (`httpx`, `aiohttp`, `asyncpg`), aur blocking/CPU kaam ke liye `await loop.run_in_executor(...)` (thread/process pool).',
      '## JavaScript event loop: microtasks vs macrotasks',
      'JS me ek call stack aur do queues: **microtask queue** (Promises `.then`, `await`, `queueMicrotask`) aur **macrotask queue** (`setTimeout`, I/O, UI events). Ek task khatam hone par **saare microtasks** pehle chalte hain, phir agla macrotask.',
      c(`
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`),
      o('1\n4\n3\n2'),
      'Sync code pehle (1, 4), phir microtask (3), phir macrotask `setTimeout` (2), chahe delay 0 ho. Ye interview ka sabse mashhoor sawal hai.',
      '## async/await asal me kya hai',
      '`async` function ek **Promise/coroutine** return karta hai. `await` us function ko tab tak **pause** karta hai jab tak result na aaye, aur beech me loop doosra kaam karta hai. Ye syntax sugar hai Promises/callbacks par: code sync jaisa dikhta hai par non-blocking hai. Errors `try/except` (try/catch) se pakde jate hain.',
      '## Kab kya: async vs threads vs processes',
      '- **Bahut saare I/O-bound connections** (web server, scraper, chat): **async** (kam memory, ek thread).',
      '- **Kuch I/O + blocking libraries**: **threads** (thread pool).',
      '- **CPU-bound** (image/video, ML, compression): **processes** (multiprocessing) ya GPU/C extension.',
      '- Async ka cost: poora code stack async hona chahiye ("function coloring"), debugging aur blocking galtiyan mushkil.',
      '## Timeouts, cancellation aur backpressure',
      'Har network call par **timeout** lagao (warna tasks hamesha ke liye latak jate hain). `asyncio.wait_for(coro, timeout=2)`. Concurrency limit ke liye `asyncio.Semaphore(10)` taaki ek saath 10,000 requests server par na girein. Cancel karne par `CancelledError` handle karo aur resources saaf karo.',
    ],
    '6.': [
      '## Handshake aur frames',
      'WebSocket ek **full-duplex** (dono taraf, kabhi bhi) persistent connection hai ek TCP connection par. Shuruat ek normal HTTP request se hoti hai jisme `Upgrade: websocket` aur `Sec-WebSocket-Key` hota hai; server `101 Switching Protocols` se jawab deta hai, aur uske baad HTTP khatam, chhote **frames** (text/binary/ping/pong/close) ka seedha channel chalta hai. Har message ke saath HTTP headers ka overhead nahi.',
      g({ title: 'WebSocket connection ki zindagi', t: 'seq', a: ['Client', 'Server'], m: [['Client', 'Server', 'GET /chat, Upgrade: websocket'], ['Server', 'Client', '101 Switching Protocols', 'r'], ['#', 'Ab dono taraf se kabhi bhi message'], ['Client', 'Server', 'frame: hello'], ['Server', 'Client', 'frame: hi (server-initiated)', 'r'], ['Server', 'Client', 'ping', 'r'], ['Client', 'Server', 'pong'], ['Client', 'Server', 'close frame']] }),
      '## Polling, Long polling, SSE, WebSocket',
      '- **Short polling:** client har kuch second me poochta hai. Simple par bekaar requests aur delay.',
      '- **Long polling:** request server rok leta hai jab tak naya data na ho. Real-time jaisa, par har baar naya request.',
      '- **SSE (Server-Sent Events):** ek taraf (server -> client) stream HTTP par, auto-reconnect built-in. Notifications, live scores, progress bars ke liye simple aur kaafi.',
      '- **WebSocket:** dono taraf. Chat, multiplayer games, collaborative editing, live trading.',
      'Rule: sirf server se updates chahiye to **SSE**; client bhi bar-bar bhejta hai to **WebSocket**.',
      '## Code: chhota server aur client',
      c(`
# server.py  (pip install websockets)
import asyncio, websockets
async def echo(ws):
    async for msg in ws:
        await ws.send("echo: " + msg)
async def main():
    async with websockets.serve(echo, "localhost", 8765):
        await asyncio.Future()           # hamesha chalta rahe
asyncio.run(main())`),
      c(`
// client.js (browser)
const ws = new WebSocket("ws://localhost:8765");
ws.onopen    = () => ws.send("hello");
ws.onmessage = (e) => console.log(e.data);   // "echo: hello"
ws.onclose   = () => console.log("closed");`),
      '## Production me kya sambhalna padta hai',
      '- **Heartbeat (ping/pong):** dead connections pakadne ke liye (NAT/proxies idle connections kaat dete hain).',
      '- **Reconnect with exponential backoff + jitter:** network toote to client khud wapas jude, par sab ek saath na jude (thundering herd).',
      '- **Authentication:** handshake ke waqt token (query param ya cookie) verify karo; baad me har message par permission.',
      '- **Message ordering aur missed messages:** reconnect par "last seen id" bhejo taaki server chhooti hui messages wapas bheje.',
      '## WebSocket scale karna',
      'Connection **stateful** hai: ek user ek server se juda hai. 100 servers ho to user A (server 1) ko jo message user B (server 7) ko bhejna hai wo kaise pahunche? Jawab: **pub/sub backbone** (Redis Pub/Sub, Kafka, NATS). Har server apne connected users ke channels subscribe karta hai; message publish hota hai aur sahi server use deliver karta hai. Load balancer par **sticky sessions** ya connection-aware routing, aur har server par connection limit (file descriptors, memory) dekho. Ye hi chat/notification system design ka core hai.',
    ],
  },
  add: [
    {
      title: '7. I/O models, epoll aur performance ka sense',
      def: 'I/O models describe how a program waits for I/O: blocking calls stop the thread, non-blocking calls return immediately, and multiplexing with select/poll/epoll lets one thread watch thousands of sockets, which is how event-loop servers such as Nginx, Node and asyncio scale.',
      lines: [
        '## I/O ke tareeke',
        '- **Blocking:** `read()` data aane tak thread ko soya rakhta hai. Simple par har connection ke liye ek thread chahiye (thread-per-connection): 10,000 connections = 10,000 threads (memory aur context switch bhaari).',
        '- **Non-blocking:** `read()` turant return (data nahi to error "try again"). Baar-baar poochna (busy loop) CPU khata hai.',
        '- **I/O multiplexing** (`select`, `poll`, `epoll` Linux, `kqueue` BSD/Mac): ek thread kernel se kehta hai "in 10,000 sockets me se jinme data aaya ho wo batao". Kernel sirf ready sockets deta hai: **O(ready)**, na ki sab par loop. Yahi Nginx, Redis, Node.js, asyncio ka engine hai.',
        '- **Async I/O (`io_uring`, Windows IOCP):** kernel khud kaam poora karke bata deta hai. Linux me `io_uring` naya aur bahut tez.',
        g({ title: 'Thread-per-connection vs event loop', n: [['a', 'Thread-per-conn|1000 conn = 1000 threads', 0, 0, 'ext'], ['b', 'Event loop + epoll|1000 conn = 1 thread', 0, 1, 'svc'], ['c', 'Zyada memory,|context switches', 1, 0, 'client'], ['d', 'Kam memory,|CPU par dhyan', 1, 1, 'hl']], e: [['a', 'c', ''], ['b', 'd', '']] }),
        '## Memory aur disk ke tareeke jo speed dete hain',
        '- **Page cache:** OS file ka data RAM me cache rakhta hai; doosri baar read lagbhag RAM speed par.',
        '- **Sequential vs random I/O:** disk par sequential bahut tez (isliye WAL, Kafka log append-only).',
        '- **Zero-copy (`sendfile`):** file ko kernel se seedha socket par bhejna, user space me copy kiye bina (static files, Kafka).',
        '- **mmap:** file ko virtual memory me map karna, access ko normal memory jaisa banana.',
        '- **Buffering aur batching:** chhote writes ko jodkar ek bada write (syscall aur network round trips kam).',
        '## Bottleneck pehchanna',
        'Slow system me pehle batao kaunsi cheez bhari hai: **CPU** (top me 100%), **memory** (swap, OOM), **disk I/O** (iowait), **network** (bandwidth/latency), ya **lock contention** (threads wait kar rahe). Phir fix: CPU to algorithm/parallelism, memory to leak/caching, disk to SSD/batching/index, network to compression/CDN/fewer round trips, locks to critical section chhota ya lock-free.',
        '- Tools: `top/htop`, `vmstat`, `iostat`, `ss`, `strace`, `perf`, language profilers.',
        '- **Amdahl ka niyam:** agar program ka 20% hissa serial hai to kitne bhi cores lagao speedup max 5x. Parallelism ki limit serial hissa hai.',
        '> Little ka niyam: concurrent requests = throughput x latency. 1000 req/s aur 200 ms latency = ~200 requests ek saath. Isse thread/connection pool ka size nikalte hain.',
      ],
    },
    {
      title: '8. Interview Q&A bank: OS, Networks, Concurrency',
      def: 'Core OS, networking and concurrency interview answers are short and mechanism-first: explain what happens, why it exists, the trade-off, and a concrete example.',
      lines: [
        '## Operating System',
        '- **Process vs thread?** Process ka alag memory space aur isolation; thread process ke andar, heap share karta hai, sasta par race conditions ka risk.',
        '- **Context switch kya hai aur costly kyu?** Registers save/restore, scheduler ka kaam, aur CPU cache/TLB ka cold ho jana.',
        '- **Virtual memory kyu?** Isolation, RAM se bada address space, simple programming; page table + TLB se map.',
        '- **Page fault aur thrashing?** Page RAM me nahi to disk se lana; thrashing me bar-bar in/out se system ghisat jata hai (RAM kam ya zyada processes).',
        '- **Deadlock ki sharten aur bachav?** Mutual exclusion, hold-and-wait, no preemption, circular wait; lock ordering, timeouts.',
        '- **System call kya hai?** User mode se kernel services (file, network, memory) ka entry point.',
        '- **Zombie aur orphan process?** Zombie: khatam par parent ne status nahi padha; orphan: parent mar gaya, init adopt karta hai.',
        '## Networks',
        '- **TCP vs UDP?** Reliable ordered connection vs fast best-effort; kab kaun sa (web vs video/DNS).',
        '- **3-way handshake kyu?** Dono taraf ke sequence numbers sync aur dono ki reachability confirm karna.',
        '- **Browser me URL dalne par kya hota hai?** DNS -> TCP handshake -> TLS handshake -> HTTP request -> server response -> render (HTML, CSS, JS, images).',
        '- **HTTP/1.1, 2, 3 me farak?** Head-of-line blocking, multiplexing, QUIC over UDP.',
        '- **HTTPS kaise safe hai?** Certificate se server ki pehchan, key exchange se session key, AES se data encryption, forward secrecy.',
        '- **GET vs POST, idempotent kya?** GET safe aur idempotent, POST nahi; PUT/DELETE idempotent.',
        '- **CORS kya aur kyu?** Browser ki same-origin policy ke upar server ki permission headers; preflight OPTIONS.',
        '- **DNS resolution?** Resolver -> root -> TLD -> authoritative; TTL se cache.',
        '- **Latency vs bandwidth?** Ek packet ko pahunchne me lagta waqt vs kitna data per second; chhoti requests me latency matter karti hai.',
        '## Concurrency',
        '- **Race condition kya hai aur kaise roken?** Shared data par unsynchronised access; lock, atomic, immutable data, message passing.',
        '- **Mutex vs semaphore?** Mutex ek owner; semaphore N permits ka counter.',
        '- **Python GIL?** Ek time par ek thread bytecode; I/O ke liye threads/async, CPU ke liye multiprocessing.',
        '- **Async vs multithreading?** Async: ek thread, cooperative, I/O-bound ke liye kam memory; threads: preemptive, blocking libraries ke saath, par race conditions.',
        '- **Event loop microtask vs macrotask?** Promise callbacks (microtask) setTimeout (macrotask) se pehle chalte hain.',
        '- **Backpressure kya hai?** Tez producer ko dheeme consumer ke hisaab se rokna (bounded queue), warna memory bhar jati hai.',
        '- **WebSocket kab, SSE kab?** Dono taraf real-time to WS; sirf server push to SSE.',
        '## Chhote scenarios jo poochhe jate hain',
        '- "Server par 10,000 connections kaise sambhalenge?" Event loop + epoll (async), connection limits, load balancer, horizontal scale.',
        '- "Do threads ek counter badhate hain, answer galat aa raha hai." Race: lock ya atomic, ya per-thread counters ko merge.',
        '- "API ek baar me 3 services call karti hai, slow hai." Independent calls ko concurrently (gather/thread pool), timeouts aur caching.',
        '> Har jawab ka format: **kya hai -> kyu hai -> trade-off -> ek example**. Ratne se behtar mechanism samjhao.',
      ],
    },
  ],
};
