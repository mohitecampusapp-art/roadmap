import { c, d, g, o } from './h.js';

export default {
  title: 'OS, Networks and Concurrency (A to Z)',
  intro: 'Operating systems, computer networks, HTTP/HTTPS/DNS, multithreading, async programming aur WebSockets: backend aur system design ki base.',
  chapters: [
    { title: '1. Operating Systems', def: 'An operating system manages hardware and gives programs a safe, shared way to use the CPU, memory, storage and devices through processes, scheduling, memory management and file systems.',
      lines: [
        '## OS ka kaam',
        '- Hardware aur programs ke beech ka manager: **process management, memory management, file system, device/I-O, security**.',
        d(`
 +--------------------------------+
 |  Apps (browser, IDE, server)   |
 +--------------------------------+
 |  System calls (open, read...)  |
 +--------------------------------+
 |  Kernel: scheduler | memory |   |
 |          FS | drivers | network  |
 +--------------------------------+
 |  Hardware: CPU, RAM, Disk, NIC |
 +--------------------------------+`),
        '## Process vs thread',
        '- **Process:** chalta hua program, apni memory. **Thread:** process ke andar halka kaam, memory share. Context switch process mein mehenga, thread mein sasta.',
        d(`
 Process states:
 New -> Ready <-> Running -> Terminated
              \\     |
               Waiting (I/O)`),
        '## CPU scheduling',
        '- **FCFS**, **SJF** (shortest job), **Round Robin** (time slice, fair), **Priority**. Goal: throughput, kam waiting time, fairness. Starvation ka risk -> aging.',
        '## Memory: paging aur virtual memory',
        '- Memory chhote **pages** mein; **page table** virtual -> physical address badalti hai. RAM kam ho to pages disk (swap) par; **page fault** par OS page laata hai. Page replacement: LRU, FIFO.',
        '## Synchronisation, deadlock',
        '- **Race condition:** shared data par ek saath kaam. **Mutex/semaphore** se bachav. **Deadlock** ki 4 shartein: mutual exclusion, hold & wait, no preemption, circular wait. Fix: lock ordering, timeout.',
        '## File system aur I/O',
        '- Files, directories, inodes, permissions. System calls: `open, read, write, fork, exec`.',
        c(`
import os
pid = os.getpid()
print("process id:", pid, "cpu cores:", os.cpu_count())`),
        '> Interview: process vs thread, deadlock + conditions, paging, context switch, user vs kernel mode.',
      ] },
    { title: '2. Computer Networks', def: 'A computer network lets devices exchange data using layered protocols. The TCP/IP model has link, internet (IP), transport (TCP/UDP) and application layers.',
      lines: [
        '## Layers (OSI vs TCP/IP)',
        g({"title":"OSI: 7 layers (upar se neeche)","n":[["l7","7 Application|= HTTP, DNS, SSH",0,0,"client"],["l6","6 Presentation|= encode/encrypt",0,1,"svc"],["l5","5 Session|= session sambhalna",0,2,"svc"],["l4","4 Transport|= TCP/UDP, ports",0,3,"hl"],["l3","3 Network|= IP, routing",0,4,"hl"],["l2","2 Data link|= MAC, Ethernet",0,5,"svc"],["l1","1 Physical|= cable, radio, bits",0,6,"db"]],"e":[["l7","l6","header",""],["l6","l5","",""],["l5","l4","segment",""],["l4","l3","packet",""],["l3","l2","frame",""],["l2","l1","bits",""]]}),
        d(`
 OSI (7)              TCP/IP (4)        Examples
 7 Application   \\
 6 Presentation   >   Application       HTTP, DNS, SMTP, SSH
 5 Session       /
 4 Transport          Transport         TCP, UDP
 3 Network            Internet          IP, ICMP
 2 Data link     \\    Link              Ethernet, Wi-Fi
 1 Physical      /`),
        '## IP address, subnet, ports',
        '- **IP** device ka address (IPv4 `192.168.1.5`, IPv6 lamba). **Subnet mask/CIDR** (`/24`) network batata hai. **Port** ek machine par service (80 HTTP, 443 HTTPS, 22 SSH, 5432 Postgres).',
        '## TCP vs UDP',
        g({"t":"seq","title":"TCP 3-way handshake aur connection band karna","a":["Client","Server"],"m":[["#","1. Connection kholna"],[0,1,"SYN (seq=x)"],[1,0,"SYN+ACK (seq=y, ack=x+1)","r"],[0,1,"ACK (ack=y+1)"],["#","connection ESTABLISHED: ab data"],[0,1,"HTTP GET /"],[1,0,"200 OK + data","r"],["#","2. Band karna (4-way)"],[0,1,"FIN"],[1,0,"ACK","r"],[1,0,"FIN","r"],[0,1,"ACK (TIME_WAIT)"]]}),
        '- **TCP:** reliable, order, handshake, slow-ish (web, email). **UDP:** bina guarantee, tez (video call, gaming, DNS).',
        d(`
 TCP 3-way handshake
 Client            Server
   | ---- SYN ----> |
   | <-- SYN+ACK -- |
   | ---- ACK ----> |
   |   data flows   |`),
        '## Devices',
        '- **Router** (networks jodta), **switch** (LAN mein), **modem**, **firewall**, **load balancer**, **NAT** (private IP -> public IP).',
        '## Useful commands',
        c(`
ping google.com           # reachable? latency
traceroute google.com     # raste ke hops
nslookup google.com       # DNS
curl -I https://example.com
netstat -tulpn            # kaun sa port khula`),
        '## Socket programming (chhota example)',
        c(`
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.connect(("example.com", 80))
s.send(b"GET / HTTP/1.0" + bytes([13, 10, 13, 10]))   # request + khali line
print(s.recv(100))
s.close()`),
        '> Interview: "Browser mein URL daalne par kya hota hai?" (DNS -> TCP -> TLS -> HTTP -> render).',
      ] },
    { title: '3. HTTP, HTTPS aur DNS', def: 'HTTP is the request-response protocol of the web, HTTPS is HTTP over TLS encryption, and DNS translates domain names into IP addresses.',
      lines: [
        '## URL aur request ka safar',
        d(`
 Browser  --1 DNS-->  DNS server   (google.com -> 142.250.x.x)
 Browser  --2 TCP-->  Server       (handshake)
 Browser  --3 TLS-->  Server       (certificate, encryption keys)
 Browser  --4 HTTP->  Server       (GET /)
 Server   --5------>  HTML/JSON response
 Browser  renders page`),
        '## HTTP request / response',
        c(`
GET /users/42 HTTP/1.1
Host: api.example.com
Authorization: Bearer <token>
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: max-age=60

{"id": 42, "name": "Asha"}`),
        '- **Methods:** GET (padho), POST (banao), PUT/PATCH (badlo), DELETE. **Status:** 2xx ok, 3xx redirect, 4xx client galti (401/403/404/429), 5xx server galti.',
        '## HTTP versions',
        '- **1.1:** keep-alive. **2:** multiplexing (ek connection par kai requests), header compression. **3:** QUIC/UDP, tez connection.',
        '## HTTPS aur TLS',
        g({"t":"seq","title":"TLS 1.3 handshake (HTTPS shuru hone se pehle)","a":["Client","Server"],"m":[[0,1,"ClientHello (ciphers, key share)"],[1,0,"ServerHello + key share","r"],[1,0,"Certificate + signature","r"],[0,0,"certificate CA se verify"],["#","dono ke paas same session key"],[0,1,"Finished (encrypted)"],[1,0,"Finished (encrypted)","r"],["#","ab HTTP data encrypted jaata hai"],[0,1,"GET / (encrypted)"]]}),
        '- HTTPS = HTTP + **TLS**: data encrypted, server ki pehchan certificate (CA) se, tamper nahi. Handshake mein keys ban jati hain.',
        '## DNS',
        g({"t":"seq","title":"DNS: example.com ka IP kaise milta hai","a":["Browser","Resolver (ISP)","Root",".com TLD","example.com NS"],"m":[[0,0,"cache check (browser/OS)"],[0,1,"example.com ka IP?"],[1,2,"example.com?"],[2,1,".com TLD ko poochho","r"],[1,3,"example.com?"],[3,1,"example.com NS ko poochho","r"],[1,4,"example.com?"],[4,1,"A record: 93.184.216.34","r"],[1,0,"IP (TTL tak cache)","r"]]}),
        '- Domain -> IP. Records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail), **TXT**, **NS**. Resolver chain: browser cache -> OS -> recursive resolver -> root -> TLD (.com) -> authoritative. **TTL** cache ka time.',
        c(`
nslookup openai.com
dig +short A example.com`),
        '## Cookies, caching, CORS',
        '- **Cookie** browser mein, har request ke saath. **Cache-Control/ETag** se repeat download bachta hai. **CORS** browser rule: dusre origin ke API ko server ki permission chahiye.',
        '> Interview: HTTP vs HTTPS, GET vs POST, 401 vs 403, DNS kaise resolve hota hai, cookie vs token.',
      ] },
    { title: '4. Multithreading aur Concurrency', def: 'Concurrency lets a program make progress on multiple tasks at once. Threads share memory, so shared mutable state needs locks, and mistakes cause race conditions and deadlocks.',
      lines: [
        '## Concurrency vs parallelism',
        '- **Concurrency:** kai kaam ek saath handle (interleave). **Parallelism:** sach mein ek saath (multi core). Threads I/O wait ke liye, processes CPU kaam ke liye (Python GIL).',
        '## Race condition',
        c(`
import threading
count = 0
def work():
    global count
    for _ in range(100000): count += 1        # read-modify-write: atomic nahi
ts = [threading.Thread(target=work) for _ in range(4)]
[t.start() for t in ts]; [t.join() for t in ts]
print(count)      # 400000 se kam aa sakta hai!`),
        '## Lock se fix',
        c(`
lock = threading.Lock()
def work():
    global count
    for _ in range(100000):
        with lock: count += 1`),
        '## Thread pool aur queue',
        c(`
from concurrent.futures import ThreadPoolExecutor
import urllib.request
def fetch(u): return len(urllib.request.urlopen(u).read())
with ThreadPoolExecutor(5) as ex:
    print(list(ex.map(fetch, ["https://example.com"] * 3)))`),
        '- **Producer-consumer:** `queue.Queue` thread-safe hai, locks ki zarurat kam.',
        '## Deadlock',
        d(`
 Thread A: lock(X) -> wants Y      Thread B: lock(Y) -> wants X
        \\______ ek dusre ka intezaar, hamesha ______/`),
        '- Bachav: hamesha locks ka **same order**, timeout, kam locking, immutable data.',
        '## Tools: atomic, semaphore, condition variable, read-write lock',
        '- **Semaphore** N threads tak allow. **Condition variable** wait/notify. **Atomic** variables (Java AtomicInteger). **Thread-local** storage.',
        '## Java mein',
        c(`
ExecutorService ex = Executors.newFixedThreadPool(4);
Future<Integer> f = ex.submit(() -> 21 * 2);
System.out.println(f.get());
ex.shutdown();`),
        o('42'),
        '> Interview: race condition, deadlock conditions, mutex vs semaphore, thread vs process, GIL.',
      ] },
    { title: '5. Asynchronous Programming', def: 'Asynchronous programming lets a program start a slow operation, such as network or disk I/O, and keep doing other work until the result is ready, using callbacks, promises or async/await on an event loop.',
      lines: [
        '## Sync vs async',
        d(`
 Sync :  [call API ......wait......][next]   (thread atka rehta hai)
 Async:  [call API] -> [other work] -> [API result aaya -> handle]`),
        '- Async I/O-bound kaam (API, DB, file) mein bahut scalable: ek thread hazaron connections sambhalta hai.',
        '## Event loop',
        '- Ek loop queue se ready tasks uthata hai. **await** par task ruk jata hai aur loop dusra chalata hai.',
        '## JavaScript: callback -> Promise -> async/await',
        c(`
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function main() {
  console.log("start");
  const [a, b] = await Promise.all([wait(100).then(() => 1), wait(100).then(() => 2)]);
  console.log("done", a + b);
}
main();`),
        o('start'), o('done 3'),
        '## Python asyncio',
        c(`
import asyncio, time
async def job(n):
    await asyncio.sleep(1)          # I/O ka naqal
    return n * n
async def main():
    t = time.time()
    print(await asyncio.gather(*(job(i) for i in range(5))))
    print(round(time.time() - t))   # ~1 second, 5 nahi
asyncio.run(main())`),
        o('[0, 1, 4, 9, 16]'), o('1'),
        '## Error handling aur timeouts',
        c(`
async def safe():
    try:
        return await asyncio.wait_for(job(1), timeout=0.5)
    except asyncio.TimeoutError:
        return "timeout"`),
        '## Galtiyan',
        '- CPU-heavy kaam async mein mat daalo (loop block hota hai). `await` bhoolna. Unhandled rejections. Bahut zyada parallel requests (rate limit) -> semaphore.',
        '> Interview: event loop kaise chalta hai, microtask vs macrotask (JS), asyncio vs threading.',
      ] },
    { title: '6. WebSockets', def: 'WebSockets provide a persistent, full-duplex connection between client and server over a single TCP connection, so either side can send messages at any time without repeated HTTP requests.',
      lines: [
        '## HTTP vs WebSocket',
        d(`
 HTTP polling:  C --req--> S   C --req--> S   (baar baar poochna)
 WebSocket:     C <=========== open pipe ===========> S
                    dono taraf se kabhi bhi message`),
        '- Real-time ke liye: chat, live score, trading, collaborative editing, notifications, multiplayer games.',
        '## Handshake',
        '- Client HTTP `Upgrade: websocket` bhejta hai, server `101 Switching Protocols` deta hai, phir connection WebSocket ban jata hai (`ws://`, secure `wss://`).',
        '## Browser client',
        c(`
const ws = new WebSocket("wss://example.com/chat");
ws.onopen = () => ws.send(JSON.stringify({ type: "join", room: "general" }));
ws.onmessage = (e) => console.log("msg:", JSON.parse(e.data));
ws.onclose = () => console.log("closed");`),
        '## Server (Python)',
        c(`
import asyncio, websockets
clients = set()
async def handler(ws):
    clients.add(ws)
    try:
        async for msg in ws:
            websockets.broadcast(clients, msg)       # sabko bhejo
    finally:
        clients.discard(ws)
async def main():
    async with websockets.serve(handler, "0.0.0.0", 8765):
        await asyncio.Future()
asyncio.run(main())`),
        '## Real-world dhyan',
        '- **Reconnect + backoff**, heartbeat (ping/pong), authentication (token), scale: kai servers par ho to **Redis pub/sub** se messages sync, sticky sessions/load balancer.',
        '## Alternatives',
        '- **Server-Sent Events (SSE):** sirf server -> client, simple. **Long polling:** purana. **Socket.IO:** fallback ke saath library. **gRPC streaming**.',
        '> Interview: WebSocket vs polling vs SSE, chat app design, scaling websockets.',
      ] },
  ],
};
