import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm21',
  title: 'Cycle detection aur minimum spanning tree',
  blurb: 'Undirected aur directed graph me cycle, Kruskal aur Prim ke MST algorithms.',
  lessons: [
    {
      id: 'm21l1', title: 'Cycle Detection in Undirected Graphs', mins: 13,
      def: 'An undirected graph has a cycle if a DFS reaches an already visited node that is not the parent of the current node, or if union-find finds an edge whose endpoints are already in the same set; both run in O(V + E) time (union-find nearly so).',
      lines: [
        '## Cycle ka matlab',
        'Cycle matlab ek node se chalna shuru karke **bina ek hi edge dobara use kiye** wapas usi node par pahunch jana. Undirected graph me `A - B` ek edge hai jo dono taraf jaati hai, isliye `A - B - A` ko cycle **nahi** maante (wahi edge dobara use hua). Ye sabse bada confusion hai.',
        d(`
Cycle hai:               Cycle nahi (tree/forest):
   0 --- 1                  0 --- 1 --- 2
    \\   /                         |
      2 --- 3                     3
edges: 0-1, 1-2, 2-0, 2-3   edges: 0-1, 1-2, 1-3
`),
        'Cycle detection kai sawalon me chhupa hota hai: "kya ye graph tree hai?", "redundant connection", "valid tree". **Tree = connected + no cycle** (V - 1 edges).',
        '## Tareeka 1: DFS + parent',
        'DFS me jis node se aaye usse **parent** kehte hain. Neighbour agar pehle se visited hai **aur parent nahi** hai, to cycle mil gayi, kyunki hum kisi aur raaste se us tak pahunche the.',
        c(`
def has_cycle_undirected(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    seen = [False] * n
    def dfs(u, parent):
        seen[u] = True
        for v in adj[u]:
            if not seen[v]:
                if dfs(v, u):
                    return True
            elif v != parent:
                return True
        return False
    for s in range(n):
        if not seen[s] and dfs(s, -1):
            return True
    return False
print(has_cycle_undirected(4, [(0, 1), (1, 2), (2, 0), (2, 3)]),
      has_cycle_undirected(4, [(0, 1), (1, 2), (2, 3)]))`),
        o('True False'),
        d(`
Dry run edges 0-1, 1-2, 2-0, 2-3:
dfs(0, parent=-1): visit 0 -> neighbour 1 (naya)
 dfs(1, parent=0): visit 1 -> neighbour 0 (parent, skip), neighbour 2 (naya)
  dfs(2, parent=1): visit 2 -> neighbour 1 (parent, skip)
                              neighbour 0: visited aur parent nahi!
                              -> CYCLE (0-1-2-0)
Doosra graph (line 0-1-2-3): har visited neighbour parent hi tha -> False
`),
        '`for s in range(n)` isliye ki graph **disconnected** ho sakta hai: har component alag check karna padta hai.',
        '## Tareeka 2: Union-Find',
        'Har edge `(a, b)` ke liye dekho ki dono pehle se **ek hi group** me to nahi. Agar haan, to ye edge ek aur raasta bana rahi hai, yaani cycle. Nahi to dono groups ko jod do.',
        c(`
def has_cycle_uf(n, edges):
    p = list(range(n))
    def find(x):
        while p[x] != x:
            p[x] = p[p[x]]          # path compression
            x = p[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return True
        p[ra] = rb
    return False
print(has_cycle_uf(4, [(0, 1), (1, 2), (2, 0), (2, 3)]), has_cycle_uf(4, [(0, 1), (1, 2), (2, 3)]))`),
        o('True False'),
        'Edge list milti ho (Redundant Connection jaisa sawal, jisme "wo edge batao jo cycle banati hai") to union-find sabse seedha hai: jo edge pehli baar `ra == rb` de, wahi answer. DFS tab achha hai jab adjacency list pehle se ho.',
        g({ title: 'Undirected cycle: kaun sa tareeka', n: [['q', 'Undirected graph me cycle?', 0, 1, 'client'], ['a', 'Edge list di hai?', 1, 0, 'svc'], ['b', 'Adjacency list/grid hai?', 1, 2, 'svc'], ['u', 'Union-Find|same set to cycle', 2, 0, 'hl'], ['d', 'DFS + parent|visited, parent nahi', 2, 2, 'hl']], e: [['q', 'a', ''], ['q', 'b', ''], ['a', 'u', ''], ['b', 'd', '']] }),
        '## Complexity',
        d(`
DFS + parent    time O(V + E)       space O(V)  (visited + recursion)
Union-Find      time O(E x alpha)   space O(V)  (alpha ~ inverse Ackermann, lagbhag constant)
Tree check      edges == V-1 aur koi cycle nahi (aur connected)
`),
        'Tip: `V` nodes ke undirected graph me agar edges **V se zyada ya barabar** hain to cycle pakki hai (tree me V - 1 edges hi hote hain), koi search ki zaroorat nahi, sirf connected components ke hisaab se dekho.',
        '## Parallel edges ka dhyan',
        'Agar do nodes ke beech **do alag edges** ho sakte hain (multigraph), to `A - B` do baar hone par ye bhi cycle hai. Parent node ki jagah **parent edge ka id** track karo, warna "v != parent" is cycle ko miss kar dega.',
        '## Common galtiyan',
        '- Directed graph par yahi parent wala tareeka lagana. Directed me ye galat result dega (agla lesson).',
        '- Parent ka dhyan na rakhna: har edge `A - B` ko cycle bata dega.',
        '- Sirf node 0 se DFS chalana aur disconnected hissa chhod dena.',
        '- Union-find me `find` ke bina seedha `p[a] == p[b]` compare karna.',
        '- Self-loop (`a - a`) ko bhool jana: ye bhi cycle hai.',
      ],
      quiz: [
        ['Undirected graph me DFS se cycle kab milti hai?', 'Visited neighbour jo parent nahi hai', 'Koi bhi visited neighbour', 'Koi neighbour nahi mila', 'Graph connected hai', 'Parent ko skip karna zaroori hai, warna har edge cycle dikhegi.'],
        ['`A - B` ek hi edge se A->B->A cycle hai?', 'Nahi, wahi edge dobara use hui', 'Haan', 'Sirf directed me', 'Sirf weighted me', 'Cycle me edge dobara nahi aani chahiye.'],
        ['Tree me kitne edges hote hain (V nodes)?', 'V - 1', 'V', 'V + 1', '2V', 'Connected aur cycle-free graph me V - 1 edges.'],
        ['Edge list di ho to cycle ka sabse seedha tareeka?', 'Union-Find', 'Heap', 'Binary search', 'Sorting', 'Jo edge pehle se jude nodes ko jode wahi cycle hai.'],
        ['Disconnected graph me kya karna padta hai?', 'Har unvisited node se DFS chalana', 'Sirf node 0 se', 'Graph ko hata dena', 'Sort karna', 'Alag components me alag cycle ho sakti hai.'],
        ['DFS cycle detection ki time complexity?', 'O(V + E)', 'O(V x E)', 'O(V^2) hamesha', 'O(log V)', 'Har node aur edge ek baar dekhte hain.'],
        ['Multigraph (parallel edges) me kya badalna padta hai?', 'Parent node ki jagah parent edge id', 'Kuch nahi', 'BFS lena', 'Graph ko tree maan lena', 'Do alag edges A-B bhi cycle banati hain.'],
      ],
    },
    {
      id: 'm21l2', title: 'Cycle Detection in Directed Graphs', mins: 14,
      def: 'A directed graph has a cycle if a DFS finds an edge to a node that is still on the current recursion path (state "in progress"), or equivalently if Kahn\'s topological sort cannot process all nodes; a visited-and-parent check is not enough because edges have direction.',
      lines: [
        '## Directed me alag kahani',
        'Directed graph me `A -> B` sirf ek taraf jaata hai. Yahan **do alag raaste jo ek hi node par milte hain** (diamond) cycle **nahi** hote, par undirected wala "visited aur parent nahi" check unhe galat tarah se cycle bata deta. Isliye directed me alag tareeka chahiye.',
        d(`
Diamond (cycle NAHI, ek DAG):      Cycle hai:
      0                               0 -> 1 -> 2
     / \\                                   ^    |
    v   v                                  |    v
    1   2                                  +--- 3
     \\ /                            edges: 0->1, 1->2, 2->3, 3->1
      v
      3
edges: 0->1, 0->2, 1->3, 2->3
`),
        '## Tareeka 1: DFS ke 3 colours (state)',
        'Har node ke 3 state: **0 = abhi tak nahi dekha, 1 = abhi current raaste (recursion path) par hai, 2 = poora khatam**. Agar DFS me kisi aise neighbour par pahunche jiska state **1** hai, to hum apne hi raaste par wapas aa gaye, yaani cycle.',
        c(`
def has_cycle_directed(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
    state = [0] * n           # 0 unvisited, 1 on current path, 2 done
    def dfs(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1:
                return True
            if state[v] == 0 and dfs(v):
                return True
        state[u] = 2
        return False
    return any(state[s] == 0 and dfs(s) for s in range(n))
print(has_cycle_directed(4, [(0, 1), (1, 2), (2, 3), (3, 1)]),
      has_cycle_directed(4, [(0, 1), (0, 2), (1, 3), (2, 3)]))`),
        o('True False'),
        d(`
Dry run (cycle wala): edges 0->1, 1->2, 2->3, 3->1
dfs(0): state[0]=1 -> dfs(1): state[1]=1 -> dfs(2): state[2]=1 -> dfs(3): state[3]=1
  3 ka neighbour 1: state[1] == 1 (abhi path par)  -> CYCLE (1->2->3->1)

Diamond: 0->1, 0->2, 1->3, 2->3
dfs(0) -> dfs(1) -> dfs(3): 3 khatam, state[3]=2, state[1]=2
        -> dfs(2): neighbour 3 ka state 2 (khatam, path par nahi) -> theek
Koi neighbour state 1 nahi mila -> False
`),
        'Fark yaad rakhne ka: **state 1 = abhi raaste par** (cycle), **state 2 = pehle dekh liya aur khatam** (cycle nahi). Sirf "visited" ek boolean se ye farak nahi pata chalta.',
        g({ title: 'Teen state ka flow', n: [['w', 'State 0|abhi nahi dekha', 0, 0, 'client'], ['p', 'State 1|current path par', 1, 0, 'hl'], ['dn', 'State 2|poora khatam', 2, 0, 'db'], ['c', 'State 1 wale par pahunche|CYCLE', 1, 1, 'ext']], e: [['w', 'p', 'dfs shuru'], ['p', 'dn', 'sab neighbour nipte'], ['p', 'c', 'neighbour state 1']] }),
        '## Tareeka 2: Kahn ka algorithm (topological sort)',
        'Jin nodes ki **in-degree 0** hai (koi unke upar aata nahi), unhe nikalte jao aur unke neighbours ki in-degree 1 kam karo. Cycle ke nodes ki in-degree kabhi 0 nahi hoti, isliye wo kabhi nikalte hi nahi. Agar saare nodes nikal gaye to **cycle nahi**, warna hai.',
        c(`
from collections import deque
def can_finish(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in edges:
        adj[a].append(b)
        indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    done = 0
    while q:
        u = q.popleft()
        done += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return done == n
print(can_finish(4, [(0, 1), (1, 2), (2, 3), (3, 1)]), can_finish(4, [(0, 1), (0, 2), (1, 3), (2, 3)]))`),
        o('False True'),
        'Ye "Course Schedule" ka jawab hai: prerequisites me cycle ho to saare course pure nahi ho sakte. `can_finish` True matlab cycle nahi, aur nikalne ka order ek valid topological order hai ("Course Schedule II").',
        '## DFS ya Kahn',
        d(`
                    DFS (3 colours)            Kahn (in-degree)
Order milta hai?    reverse postorder se        seedha queue ka order
Cycle ke nodes?     path se nikal sakte hain    nahi nikalte (baaki bachte hain)
Code                recursive, chhota           iterative, recursion limit nahi
Time / Space        O(V + E) / O(V)             O(V + E) / O(V)
`),
        '## Complexity',
        '- **Time O(V + E)** dono me. **Space O(V)** (state/indegree array + recursion ya queue).',
        '## Common galtiyan',
        '- Undirected wala "parent" check directed par lagana. Diamond jaise DAG ko cycle bata dega.',
        '- Sirf do state (visited/unvisited) rakhna. Path par hone aur khatam hone ka farak khatam.',
        '- `state[u] = 2` karna bhool jana: baad me wahi node phir "path par" lagta rahega.',
        '- Sirf node 0 se DFS chalana jab graph ke kai disconnected hisse hon.',
        '- Kahn me `done == n` ki jagah queue khali hone ko hi answer maan lena.',
      ],
      quiz: [
        ['Directed graph me DFS se cycle kab milti hai?', 'Neighbour jiska state "current path par" ho', 'Koi bhi visited neighbour', 'Neighbour parent ho', 'Neighbour na ho', 'Apne hi raaste par wapas aana cycle hai.'],
        ['Diamond (0->1, 0->2, 1->3, 2->3) me cycle hai?', 'Nahi, ye DAG hai', 'Haan', 'Sirf undirected me', 'Depends on weights', 'Do alag raaste ek node par milna cycle nahi hai.'],
        ['State 2 ka matlab?', 'Node poora khatam, path par nahi', 'Node abhi path par', 'Node nahi dekha', 'Node hata diya', 'Khatam hua node dobara milne par cycle nahi.'],
        ['Kahn ka algorithm cycle kaise batata hai?', 'Saare nodes nikal nahi paate (done < n)', 'Queue bhar jaati hai', 'In-degree negative hoti hai', 'Recursion limit', 'Cycle ke nodes ki in-degree kabhi 0 nahi hoti.'],
        ['Directed graph par undirected wala "visited, parent nahi" check kyun galat?', 'DAG ke diamond ko cycle bata deta hai', 'Wo tez hai', 'Wo slow hai', 'Wo directed ko support nahi karta hai', 'Do raaste ek node par milne par visited neighbour milta hai par cycle nahi.'],
        ['Course Schedule kis cheez ka sawal hai?', 'Directed graph me cycle detection', 'Sorting', 'Shortest path', 'Minimum spanning tree', 'Prerequisite cycle ho to course pure nahi ho sakte.'],
        ['Directed cycle detection ki complexity?', 'O(V + E)', 'O(V x E)', 'O(V^3)', 'O(E log V)', 'Har node aur edge ek baar.'],
      ],
    },
    {
      id: 'm21l3', title: "Kruskal's Algorithm: edges chunkar Minimum Spanning Tree", mins: 14,
      def: "Kruskal's algorithm builds a minimum spanning tree by sorting all edges by weight and adding each edge that connects two different components (checked with union-find), stopping after V-1 edges; it runs in O(E log E) time and produces a spanning forest if the graph is disconnected.",
      lines: [
        '## Spanning Tree aur MST kya hai',
        'Weighted undirected connected graph me **spanning tree** wo subgraph hai jo **saare V nodes ko jode, bina cycle ke**, yaani exactly **V - 1 edges**. Aise kai tree ban sakte hain. **Minimum Spanning Tree (MST)** unme se wo hai jiske edges ke weights ka **total sabse kam** ho.',
        'Real use: shehron ko sabse sasti sadak/cable se jodna, network design, clustering.',
        d(`
Graph (5 nodes, 7 edges):
 0-1 (4)   0-2 (3)   1-2 (1)   1-3 (2)
 2-3 (4)   3-4 (2)   2-4 (5)

MST (4 edges, total 8):  1-2 (1), 1-3 (2), 3-4 (2), 0-2 (3)
`),
        '## Kruskal ka idea (greedy)',
        '1. Saare edges ko **weight ke hisaab se chhote se bade** sort karo.',
        '2. Har edge ke liye dekho: kya uske dono node **alag components** me hain? (Union-Find se.)',
        '3. Haan to edge le lo aur dono components jod do. Nahi to chhod do (cycle banegi).',
        '4. `V - 1` edges ho jayein to ruk jao.',
        c(`
def kruskal(n, edges):
    p = list(range(n))
    def find(x):
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x
    total, used = 0, []
    for w, a, b in sorted((w, a, b) for a, b, w in edges):
        ra, rb = find(a), find(b)
        if ra != rb:
            p[ra] = rb
            total += w
            used.append((a, b, w))
            if len(used) == n - 1:
                break
    return total, used
edges = [(0, 1, 4), (0, 2, 3), (1, 2, 1), (1, 3, 2), (2, 3, 4), (3, 4, 2), (2, 4, 5)]
print(kruskal(5, edges))`),
        o('(8, [(1, 2, 1), (1, 3, 2), (3, 4, 2), (0, 2, 3)])'),
        d(`
Sorted edges: 1-2(1)  1-3(2)  3-4(2)  0-2(3)  0-1(4)  2-3(4)  2-4(5)

1-2 (1): alag components      -> LE LO   total=1   {1,2}
1-3 (2): 3 alag               -> LE LO   total=3   {1,2,3}
3-4 (2): 4 alag               -> LE LO   total=5   {1,2,3,4}
0-2 (3): 0 alag               -> LE LO   total=8   {0,1,2,3,4}
4 edges = V - 1  -> STOP
(agla 0-1 (4) lete to cycle 0-2-1-0 banti, isliye skip hota)
MST total = 8
`),
        g({ title: 'Kruskal ka flow', n: [['s', 'Edges sort karo|weight se', 0, 0, 'client'], ['e', 'Agla sabse chhota edge', 1, 0, 'svc'], ['q', 'Dono alag component?|find(a) != find(b)', 2, 0, 'hl'], ['a', 'Haan: lo + union', 3, 0, 'db'], ['k', 'Nahi: skip|cycle banegi', 2, 1, 'ext'], ['f', 'V-1 edges: ruko', 4, 0, 'svc']], e: [['s', 'e', ''], ['e', 'q', ''], ['q', 'a', 'haan'], ['q', 'k', 'nahi'], ['a', 'f', ''], ['a', 'e', 'agla'], ['k', 'e', 'agla']] }),
        '## Ye sahi kyun hai (cut property, short me)',
        'Maan lo tumne graph ke nodes ko do hisson me baant diya. In dono hisson ko jodne wale edges me se **sabse chhota edge** hamesha kisi na kisi MST me hota hai. Kruskal har baar aisa hi safe edge chunta hai (jo do alag components ko jodta hai aur sabse sasta bacha hai), isliye answer optimal rehta hai.',
        '## Complexity',
        '- **Sorting O(E log E)** sabse bada hissa. `E <= V^2`, to `log E = O(log V)`, isliye ise **O(E log V)** bhi likhte hain.',
        '- **Union-Find** ke E operations lagbhag constant (alpha) me.',
        '- **Space O(V + E)** (parent array + sorted edges).',
        '## Kab Kruskal',
        '- Edge list di ho ya graph **sparse** ho (E kam): Kruskal simple.',
        '- Dense graph (E ~ V^2) me Prim (adjacency matrix ke saath) sochna.',
        '## Disconnected graph aur duplicates',
        'Agar graph connected nahi hai to `V - 1` edges kabhi nahi milenge. Loop khatam hone par `len(used) < n - 1` ho to **MST nahi, spanning forest** hai (har component ka apna MST). Sawal me "-1 return karo" jaise condition ho to yahi check lagana. Barabar weights ke edges hon to **MST alag-alag ho sakte hain**, par total weight hamesha same.',
        c(`
total, used = kruskal(4, [(0, 1, 1), (2, 3, 1)])   # 2 hisse, jude nahi
print(total, len(used), "connected" if len(used) == 4 - 1 else "forest, MST nahi")`),
        o('2 2 forest, MST nahi'),
        '## Common galtiyan',
        '- Sort na karna ya galat key se sort karna (weight pehle hona chahiye).',
        '- Union-Find ke bina cycle check karna (har edge par DFS, bahut slow).',
        '- `find` me path compression bhoolna: bade graph par slow.',
        '- Directed graph par Kruskal lagana. MST sirf undirected graph ke liye hai.',
        '- Disconnected graph ko connected maan lena aur `n - 1` edges ki ummeed.',
      ],
      quiz: [
        ['Spanning tree me kitne edges hote hain (V nodes)?', 'V - 1', 'V', 'V + 1', 'E', 'Saare nodes ko bina cycle ke jodne ke liye V - 1 edges.'],
        ['Kruskal ka pehla step?', 'Edges ko weight se sort karna', 'Node chunna', 'DFS chalana', 'Heap banana', 'Sabse chhota edge pehle dekhna greedy hai.'],
        ['Kruskal cycle kaise rokta hai?', 'Union-Find se dono nodes alag component me hone par hi edge lena', 'Visited array se', 'BFS se', 'Sorting se', 'Same component ke do nodes jodne se cycle banti hai.'],
        ['Kruskal ki complexity?', 'O(E log E)', 'O(V^3)', 'O(E x V)', 'O(V)', 'Sorting dominate karti hai.'],
        ['Disconnected graph par Kruskal kya deta hai?', 'Spanning forest (V - 1 se kam edges)', 'Error', 'Sahi MST', 'Cycle', 'Components jude nahi hote, isliye V - 1 edges nahi milte.'],
        ['MST kis graph ke liye hota hai?', 'Undirected weighted', 'Directed', 'Unweighted directed', 'Sirf tree', 'Directed ke liye alag cheez (arborescence) hoti hai.'],
        ['Barabar weights ke edges ho to?', 'MST alag ho sakte hain, total same', 'MST nahi banta', 'Hamesha cycle', 'Algorithm fail', 'Optimal total weight hamesha ek hi hota hai.'],
      ],
    },
    {
      id: 'm21l4', title: "Prim's Algorithm: ek node se MST ugaana", mins: 14,
      def: "Prim's algorithm grows a minimum spanning tree from a start node, repeatedly using a min-heap to add the cheapest edge that connects a visited node to an unvisited one, in O(E log V) time; it suits dense graphs and adjacency lists, while Kruskal suits edge lists.",
      lines: [
        '## Kruskal se alag idea',
        'Kruskal **edges** ko dekhta hai (poore graph me sabse chhota edge, alag components jodta hai). Prim **ek tree ko dheere dheere bada karta hai**: ek node se shuru, aur har baar tree se bahar jaane wale edges me se **sabse sasta** chuno jo ek **naya node** tree me laaye.',
        d(`
Prim: ek "bubble" bada hota hai
  Tree me abhi: {0}
  Bubble ke bahar jaane wale edges me min lo -> naya node andar
  Jab tak saare V nodes andar na aa jayein
Kruskal: kai chhote components alag alag banke baad me jude
`),
        '## Algorithm',
        '1. Kisi bhi node (jaise 0) se shuru. Uske saare edges **min-heap** me daalo (weight, neighbour).',
        '2. Heap se sabse chhota edge nikalo. Agar uska node **pehle se tree me** hai to skip.',
        '3. Warna node ko tree me le lo, edge ka weight total me jodo, aur naye node ke saare edges heap me daalo (jinka dusra sira abhi tree me nahi).',
        '4. `V` nodes aa jayein to ruko.',
        c(`
import heapq
def prim(n, edges):
    adj = [[] for _ in range(n)]
    for a, b, w in edges:
        adj[a].append((w, b))
        adj[b].append((w, a))
    seen = [False] * n
    heap = [(0, 0)]                  # (edge weight, node), start = 0
    total, count = 0, 0
    while heap and count < n:
        w, u = heapq.heappop(heap)
        if seen[u]:
            continue
        seen[u] = True
        total += w
        count += 1
        for nw, v in adj[u]:
            if not seen[v]:
                heapq.heappush(heap, (nw, v))
    return total if count == n else -1
edges = [(0, 1, 4), (0, 2, 3), (1, 2, 1), (1, 3, 2), (2, 3, 4), (3, 4, 2), (2, 4, 5)]
print(prim(5, edges))`),
        o('8'),
        d(`
Same graph, start = 0
pop (0, node0): total=0     tree {0}        heap me: (4,1) (3,2)
pop (3, node2): total=3     tree {0,2}      heap me: (4,1) (1,1) (4,3) (5,4)
pop (1, node1): total=4     tree {0,1,2}    heap me: (4,1) (4,3) (5,4) (2,3)
pop (2, node3): total=6     tree {0,1,2,3}  heap me: (4,1) (4,3) (5,4) (2,4)
pop (2, node4): total=8     tree: sab 5 nodes  -> STOP
Bache hue (4,1) (4,3) (5,4) skip ho jate (nodes pehle se tree me).
MST total = 8  (Kruskal wala hi answer)
Edges: 0-2(3), 2-1(1), 1-3(2), 3-4(2)
`),
        g({ title: "Prim's ka flow", n: [['s', 'Start node|heap me (0, start)', 0, 0, 'client'], ['p', 'Heap se min edge pop', 1, 0, 'svc'], ['q', 'Node tree me hai?', 2, 0, 'hl'], ['k', 'Haan: skip', 3, 0, 'ext'], ['a', 'Nahi: tree me lo, total += w|neighbours heap me', 2, 1, 'db'], ['e', 'V nodes ho gaye: ruko', 3, 1, 'svc']], e: [['s', 'p', ''], ['p', 'q', ''], ['q', 'k', 'haan'], ['q', 'a', 'nahi'], ['k', 'p', ''], ['a', 'p', 'agla'], ['a', 'e', '']] }),
        '## Complexity',
        d(`
Heap + adjacency list      O(E log V)     sparse graph ke liye achha
Adjacency matrix + array   O(V^2)         dense graph me (heap ki zaroorat nahi)
Space                      O(V + E)
`),
        'Har edge heap me max 1-2 baar push hota hai (O(E) pushes), har push/pop O(log E) = O(log V). Isliye total O(E log V).',
        '## Kruskal vs Prim',
        d(`
                  Kruskal                       Prim
Idea              sabse chhota edge, global     tree ke bahar jaata sabse chhota edge
Data structure    sort + Union-Find             min-heap + visited
Input form        edge list                     adjacency list / matrix
Achha kab         sparse graph (E kam)          dense graph (E zyada)
Disconnected      forest milta hai              ek hi component ka MST milta hai
Time              O(E log E)                    O(E log V)
`),
        'Dono ka **total weight hamesha same** hota hai. Interview me jo asaan lage wo likho, par ek line me dono ka farak bol sakna chahiye.',
        '## Interview ke famous sawal',
        '- **Min Cost to Connect All Points:** points ke beech Manhattan distance edge weight, MST ka total. Dense graph (har pair ek edge), isliye Prim O(V^2) achha.',
        '- **Connecting Cities With Minimum Cost:** edge list milti hai, Kruskal seedha. `count < n` ho to `-1`.',
        '- **Critical/pseudo-critical edges in MST** (hard): MST ko kai baar badal ke dekhna.',
        '## Common galtiyan',
        '- Seen check heap se nikalte waqt na karna: purane, mehnge edges se total badh jata hai.',
        '- Seen ko push karte waqt mark karna (Dijkstra jaisa). Prim me node ke liye sabse sasta edge baad me bhi aa sakta hai, isliye pop par mark karo.',
        '- Disconnected graph me `count == n` check bhool jana.',
        '- Directed graph par Prim lagana. Ye sirf undirected ke liye hai.',
        '- Dijkstra se confuse: Dijkstra me heap key **start se total doori** hoti hai, Prim me sirf **ek edge ka weight**.',
      ],
      quiz: [
        ['Prim kis se shuru karta hai?', 'Ek node se jo tree me aata hai', 'Saare edges sort karke', 'Union-Find se', 'Topological sort se', 'Tree ko ek node se dheere dheere bada karta hai.'],
        ['Prim me heap me kya rakhte hain?', 'Tree se bahar jaane wale edges (weight, node)', 'Saare nodes ki doori', 'Visited nodes', 'Components', 'Sabse chhota edge nikal ke naya node tree me laate hain.'],
        ['Heap se nikla node pehle se tree me ho to?', 'Skip karo', 'Total me jodo', 'Algorithm roko', 'Edge hata do', 'Warna cycle banti aur total galat hota.'],
        ['Prim (heap ke saath) ki complexity?', 'O(E log V)', 'O(V^3)', 'O(E^2)', 'O(V + E)', 'Har edge heap me push/pop hota hai.'],
        ['Dense graph me kaun sa achha?', 'Prim (matrix par O(V^2))', 'Kruskal hamesha', 'BFS', 'DFS', 'Dense me E ~ V^2, sorting bhaari padti hai.'],
        ['Kruskal aur Prim ka total weight?', 'Hamesha same', 'Alag ho sakta hai', 'Prim ka kam', 'Kruskal ka kam', 'Dono MST dete hain, jiska minimum total unique hai.'],
        ['Prim aur Dijkstra me farak?', 'Prim edge weight par, Dijkstra start se total doori par chalta hai', 'Koi farak nahi', 'Prim directed me chalta hai', 'Dijkstra tree banata hai', 'Heap ki key alag hoti hai.'],
      ],
    },
  ],
};
