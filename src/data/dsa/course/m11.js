import { c, o } from '../h.js';
import { g } from '../../deep/h.js';

export default {
  id: 'm11',
  title: 'Graphs',
  blurb: 'Representation, BFS, DFS, islands, components, cycle detection, topological sort aur Dijkstra.',
  lessons: [
    {
      id: 'm11l1', title: 'Graph kya hai aur code me kaise rakhte hain', mins: 12,
      def: 'A graph is a set of vertices connected by edges (directed or undirected, weighted or not); it is usually stored as an adjacency list for O(V + E) space.',
      lines: [
        '## Graph = nodes + connections',
        'Tree ek special graph hai (cycle nahi, ek root). Graph me koi bhi node kisi se bhi juda ho sakta hai, cycle ho sakti hai. Social network (log = nodes, dosti = edges), maps (jagah = nodes, sadak = edges), internet pages, dependencies, sab graphs hain.',
        '- **Undirected:** edge dono taraf (A - B). **Directed:** ek taraf (A -> B).',
        '- **Weighted:** edge par kimat (doori, cost). **Unweighted:** sab barabar.',
        '- **Degree:** node se judi edges. **Path:** nodes ka raasta. **Cycle:** shuru wahin khatam.',
        g({ title: 'Ek chhota undirected graph', n: [['a', '0', 0, 1, 'hl'], ['b', '1', 1, 0, 'svc'], ['d', '2', 1, 2, 'svc'], ['e', '3', 2, 1, 'svc']], e: [['a', 'b', '', 'b'], ['a', 'd', '', 'b'], ['b', 'e', '', 'b'], ['d', 'e', '', 'b']] }),
        '## Adjacency list vs matrix',
        '- **Adjacency list:** har node ke saath uske neighbours ki list. Space **O(V + E)**. Zyada tar sawaalon me yahi use hota hai (sparse graphs).',
        '- **Adjacency matrix:** V x V table, `m[u][v] = 1` agar edge ho. Space **O(V^2)**; edge check O(1), par dense graph ke liye hi theek.',
        c(`
from collections import defaultdict
edges = [(0, 1), (0, 2), (1, 3), (2, 3)]
adj = defaultdict(list)
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)            # undirected: dono taraf
print(dict(adj))

d = defaultdict(list)           # directed ke liye sirf ek taraf
for u, v in edges: d[u].append(v)
print(dict(d))`),
        o('{0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2]}\n{0: [1, 2], 1: [3], 2: [3]}'),
        '## Interview me graph pehchanno',
        'Jab sawal me "connected", "network", "islands", "dependencies", "shortest path", "kitne steps me pahunch sakte hain", "friends" jaise shabd aayen to graph socho. Grid ko bhi graph maano: har cell ek node, aas-paas ke 4 cells uske neighbours.',
        '## Do traversal, baaki sab inse',
        '**BFS** (queue, level by level) aur **DFS** (stack/recursion, gehra pehle). Aage ke saare algorithms inhi ke upar bane hain. Graph me cycle ho sakti hai, isliye **visited set** hamesha rakhna hai warna infinite loop.',
      ],
      quiz: [
        ['Sparse graph ke liye best representation?', 'Adjacency list', 'Adjacency matrix', 'Array of arrays V x V', 'Sirf set', 'Space O(V + E).'],
        ['Adjacency matrix ki space?', 'O(V^2)', 'O(V + E)', 'O(E)', 'O(V)', 'V x V table.'],
        ['Undirected edge (u, v) list me kaise rakhte hain?', 'Dono taraf', 'Sirf u me', 'Sirf v me', 'Weight ke saath hi', 'adj[u] me v aur adj[v] me u.'],
        ['Graph traversal me visited set kyu?', 'Cycle me infinite loop se bachne ke liye', 'Speed badhane ke liye sirf', 'Sorting ke liye', 'Memory bachane ke liye', 'Warna cycle me ghoomte rahenge.'],
      ],
    },
    {
      id: 'm11l2', title: 'BFS: shortest path (unweighted) aur grid', mins: 14,
      def: 'Breadth-first search explores a graph layer by layer with a queue, so the first time it reaches a node is along a shortest path measured in number of edges.',
      lines: [
        '## BFS kyu shortest path deta hai',
        'BFS pehle source se 1 step wale nodes, phir 2 step wale, phir 3... dekhta hai. Isliye jab pehli baar koi node milta hai to wo **sabse kam steps** me mila hai (agar edges ka weight same ho). Template: queue + visited, aur distance saath rakho.',
        c(`
from collections import deque, defaultdict
def bfs(adj, s):
    dist = {s: 0}
    q = deque([s])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in dist:           # visited ki jagah dist hi check
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

adj = defaultdict(list)
for u, v in [(0, 1), (0, 2), (1, 3), (2, 3)]:
    adj[u].append(v); adj[v].append(u)
print(bfs(adj, 0))`),
        o('{0: 0, 1: 1, 2: 1, 3: 2}'),
        'Time **O(V + E)**, space O(V). Visited node ko dobara queue me nahi daalte (queue me daalte waqt hi mark karo, nikalte waqt nahi).',
        '## Grid par BFS',
        'Maze me start se end tak minimum steps. 0 = khula, 1 = deewar. 4 directions (up/down/left/right).',
        c(`
from collections import deque
def shortest(grid):
    R, C = len(grid), len(grid[0])
    if grid[0][0] or grid[R-1][C-1]: return -1
    q = deque([(0, 0, 0)])                # row, col, steps
    seen = {(0, 0)}
    while q:
        r, c, d = q.popleft()
        if (r, c) == (R - 1, C - 1): return d
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and not grid[nr][nc] and (nr, nc) not in seen:
                seen.add((nr, nc)); q.append((nr, nc, d + 1))
    return -1
print(shortest([[0, 0, 0], [1, 1, 0], [0, 0, 0]]), shortest([[0, 1], [1, 0]]))`),
        o('4 -1'),
        'Bounds check **pehle** (`0 <= nr < R`), phir grid access, nahi to index error.',
        '## Multi-source BFS',
        'Rotting oranges, "nearest 0", fire spread jaise sawal me **saare sources ko shuru me ek saath queue me daal do** (distance 0). BFS khud har cell ko uske nearest source se reach karwa dega.',
        c(`
from collections import deque
def nearest_zero(m):
    R, C = len(m), len(m[0])
    dist = [[-1] * C for _ in range(R)]
    q = deque()
    for r in range(R):
        for c in range(C):
            if m[r][c] == 0:
                dist[r][c] = 0; q.append((r, c))
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1; q.append((nr, nc))
    return dist
print(nearest_zero([[0, 0, 0], [0, 1, 0], [1, 1, 1]]))`),
        o('[[0, 0, 0], [0, 1, 0], [1, 2, 1]]'),
        '## Kab BFS',
        'Minimum steps / shortest path (unweighted), level-wise kaam, "nearest" cheez. **Weighted** graph me BFS galat hota hai, wahan Dijkstra (lesson 5).',
      ],
      quiz: [
        ['BFS shortest path kab deta hai?', 'Jab saari edges ka weight same ho', 'Weighted graph me', 'Negative weights me', 'Hamesha', 'Layer by layer exploration steps ki ginti par shortest hota hai.'],
        ['BFS ki complexity?', 'O(V + E)', 'O(V^2) hamesha', 'O(E^2)', 'O(log V)', 'Har node aur edge ek baar.'],
        ['Multi-source BFS me kya karte hain?', 'Saare sources ko shuru me queue me daalte hain', 'Har source se alag BFS', 'DFS lagate hain', 'Sort karte hain', 'Isse har cell nearest source se reach hoti hai.'],
        ['Visited mark kab karna chahiye?', 'Queue me daalte waqt', 'Queue se nikalte waqt', 'Kabhi nahi', 'End me', 'Warna wahi node queue me kai baar aa sakta hai.'],
      ],
    },
    {
      id: 'm11l3', title: 'DFS: islands, components aur cycle detection', mins: 14,
      def: 'Depth-first search follows one path as far as possible before backtracking; it counts connected components, flood-fills grids and detects cycles by tracking visited nodes and the parent.',
      lines: [
        '## DFS template',
        'Ek node se shuru, uska koi unvisited neighbour mile to uspar jao (recursion), warna wapas. Visited set zaroori. Time O(V + E).',
        '## Number of Islands (grid)',
        'Grid me `"1"` zameen, `"0"` paani. Connected zameen ke hisse (islands) ginno. Har unvisited `1` par DFS chalao aur poore island ko "0" bana do (flood fill); har baar DFS shuru hone par count +1.',
        c(`
def num_islands(grid):
    R, C = len(grid), len(grid[0])
    def dfs(r, c):
        if r < 0 or c < 0 or r >= R or c >= C or grid[r][c] != "1":
            return
        grid[r][c] = "0"                 # visited mark (flood)
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                dfs(r, c)
    return count
print(num_islands([list("110"), list("100"), list("001")]))`),
        o('2'),
        'Time O(R*C), space O(R*C) recursion worst case. Input badalna allowed na ho to alag visited set use karo.',
        '## Connected components',
        'Undirected graph me kitne alag-alag judi hui groups. Har unvisited node par DFS, count badhao.',
        c(`
def components(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v); adj[v].append(u)
    seen = set()
    def dfs(u):
        seen.add(u)
        for v in adj[u]:
            if v not in seen: dfs(v)
    cnt = 0
    for u in range(n):
        if u not in seen:
            cnt += 1; dfs(u)
    return cnt
print(components(5, [(0, 1), (1, 2), (3, 4)]))`),
        o('2'),
        '## Cycle detection (undirected)',
        'DFS me agar koi neighbour pehle se visited mile jo mera **parent nahi** hai, to cycle hai (parent par wapas jana edge ka dobara use hai, cycle nahi).',
        c(`
def has_cycle(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v); adj[v].append(u)
    seen = set()
    def dfs(u, parent):
        seen.add(u)
        for v in adj[u]:
            if v == parent: continue
            if v in seen or dfs(v, u): return True
        return False
    return any(dfs(u, -1) for u in range(n) if u not in seen)
print(has_cycle(3, [(0, 1), (1, 2), (2, 0)]), has_cycle(3, [(0, 1), (1, 2)]))`),
        o('True False'),
        '## BFS vs DFS kab',
        '- Components, islands, cycle, "kya reachable hai", path exist: dono chalte hain, DFS code chhota.',
        '- Shortest path (steps): BFS. Saare paths / backtracking: DFS.',
        '- Bahut gehra graph (10^5) me recursion fail ho sakti hai: iterative stack use karo.',
      ],
      quiz: [
        ['Number of islands me har DFS kya darshata hai?', 'Ek poora island', 'Ek cell', 'Ek row', 'Shortest path', 'Ek DFS connected zameen ko poora khatam kar deta hai.'],
        ['Undirected cycle detection me parent kyu skip karte hain?', 'Parent par wapas jana wahi edge hai, cycle nahi', 'Speed ke liye', 'Memory ke liye', 'Koi reason nahi', 'Warna har edge cycle jaisi dikhegi.'],
        ['Components ginne ka tareeka?', 'Har unvisited node par DFS aur count++', 'Sort karna', 'Edges ginna', 'BFS sirf', 'Har DFS ek component poora cover karta hai.'],
        ['DFS ki complexity?', 'O(V + E)', 'O(V * E)', 'O(log V)', 'O(V^2) hamesha', 'Har node aur edge ek baar.'],
      ],
    },
    {
      id: 'm11l4', title: 'Topological sort: dependencies ka order', mins: 12,
      def: 'A topological order lists the nodes of a directed acyclic graph so every edge goes from earlier to later; Kahn\'s algorithm builds it with in-degrees and a queue and detects cycles when not all nodes are output.',
      lines: [
        '## Problem',
        'Courses me prerequisites hote hain: course 3 karne se pehle 1 aur 2, aur unse pehle 0. Aisa order chahiye jisme har course apne prerequisites ke baad aaye. Ye **directed graph** par **topological sort** hai. Cycle ho (A chahiye B ke liye aur B chahiye A ke liye) to order possible nahi.',
        g({ title: 'Dependencies: 0 -> 1, 0 -> 2, 1 -> 3, 2 -> 3', n: [['a', '0', 0, 1, 'hl'], ['b', '1', 1, 0, 'svc'], ['d', '2', 1, 2, 'svc'], ['e', '3', 2, 1, 'svc']], e: [['a', 'b', ''], ['a', 'd', ''], ['b', 'e', ''], ['d', 'e', '']] }),
        '## Kahn\'s algorithm (BFS)',
        '**In-degree** = node par aane wali edges. In-degree 0 wala node kisi par nirbhar nahi, usse shuru karo. Use output me daalo aur uske neighbours ka in-degree 1 ghatao; jinka 0 ho jaye unhe queue me daalo. Agar end me output ke nodes < total, to cycle hai.',
        c(`
from collections import deque
def topo(n, prereq):                     # [course, pehle_chahiye]
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in prereq:
        adj[b].append(a); indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return order if len(order) == n else []     # khali = cycle

print(topo(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))
print(topo(2, [[1, 0], [0, 1]]))`),
        o('[0, 1, 2, 3]\n[]'),
        'Time **O(V + E)**. Ye **Course Schedule I/II** ka solution hai.',
        '## DFS se bhi',
        'DFS me har node ke saare descendants khatam hone ke baad usse ek list me daalo (postorder), phir list ko reverse karo. Directed graph me cycle detect karne ke liye node ke 3 states (unvisited, in-progress, done) chahiye.',
        '## Real use',
        '- Build systems (make, Gradle): pehle dependencies compile.',
        '- Package managers, task schedulers, spreadsheet cell formulas ka evaluation order, course planning.',
        '> Ek se zyada valid order ho sakte hain; sawal jab tak "koi bhi valid order" kahe, koi ek dena kaafi hai.',
      ],
      quiz: [
        ['Topological sort kis graph par possible hai?', 'Directed acyclic graph (DAG)', 'Kisi bhi graph par', 'Sirf undirected', 'Sirf weighted', 'Cycle ho to order nahi ban sakta.'],
        ['Kahn me pehle kaun se nodes queue me jate hain?', 'In-degree 0 wale', 'Max degree wale', 'Leaf nodes', 'Random', 'Jinpar koi dependency nahi.'],
        ['Cycle ka pata kaise chalta hai?', 'Output me nodes total se kam', 'Queue kabhi khali nahi hoti', 'In-degree negative', 'Sort fail', 'Cycle ke nodes ka in-degree kabhi 0 nahi hota.'],
        ['Kahn ki complexity?', 'O(V + E)', 'O(V^2)', 'O(E log V)', 'O(2^V)', 'Har node aur edge ek baar.'],
      ],
    },
    {
      id: 'm11l5', title: 'Shortest path with weights: Dijkstra', mins: 15,
      def: 'Dijkstra\'s algorithm finds the shortest distances from a source in a graph with non-negative edge weights by repeatedly settling the closest unvisited node using a min-heap, in O((V + E) log V).',
      lines: [
        '## Weighted graph me BFS kyu fail',
        'BFS steps ginta hai, kimat nahi. Agar A-B edge 100 ki ho aur A-C-B (1 + 1) ho to BFS ko seedha A-B shortest lagega. Weights ho to **Dijkstra**.',
        '## Idea (greedy)',
        'Source ki doori 0, baaki infinity. Min-heap me (doori, node) rakho. Sabse kam doori wala node nikalo: uski doori ab final hai (non-negative weights ki wajah se). Uske neighbours ke liye "iske through jaane se doori kam hoti hai kya?" dekho (**relaxation**), kam ho to update karke heap me daalo.',
        g({ title: 'A se shortest: A->C (1), C->B (2) = 3, B->D (1) = 4', n: [['a', 'A', 0, 1, 'hl'], ['b', 'B', 2, 0, 'svc'], ['c', 'C', 1, 2, 'svc'], ['d', 'D', 3, 1, 'svc']], e: [['a', 'b', '4'], ['a', 'c', '1'], ['c', 'b', '2'], ['c', 'd', '5'], ['b', 'd', '1']] }),
        c(`
import heapq
def dijkstra(graph, src):
    dist = {src: 0}
    h = [(0, src)]
    while h:
        d, u = heapq.heappop(h)
        if d > dist.get(u, float("inf")):
            continue                          # purani (stale) entry
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(h, (nd, v))
    return dist

graph = {"A": [("B", 4), ("C", 1)], "C": [("B", 2), ("D", 5)], "B": [("D", 1)], "D": []}
print(sorted(dijkstra(graph, "A").items()))`),
        o("[('A', 0), ('B', 3), ('C', 1), ('D', 4)]"),
        '## Complexity',
        'Heap ke saath **O((V + E) log V)**. Negative edges par Dijkstra **galat** hai (kisi node ko "final" maanna toot jata hai). Negative edges ke liye **Bellman-Ford** (O(V*E), saari edges ko V-1 baar relax) jo negative cycle bhi pakadta hai.',
        '## Path bhi chahiye to',
        'Har node ke saath `parent[v] = u` rakho jab doori update ho; end se source tak peeche chalkar path banao.',
        '## Bonus: MST (Minimum Spanning Tree)',
        'Saare nodes ko **sabse kam total weight** se jodna (cycle nahi). **Kruskal:** edges ko weight se sort karo, jo cycle na banaye use lo (Union-Find, module 14). **Prim:** ek node se shuru, har baar sabse sasti edge jo naya node laye (heap, Dijkstra jaisa).',
        '## Algorithm chunna',
        '- Unweighted: BFS. Non-negative weights: Dijkstra. Negative weights: Bellman-Ford. Saare pairs: Floyd-Warshall (O(V^3)).',
        '- Grid me alag cost: Dijkstra with (cost, r, c).',
        '> Dijkstra = BFS + min-heap. Yaad rakho aur "stale entry skip" wali line mat bhoolo.',
      ],
      quiz: [
        ['Dijkstra kis graph par sahi hai?', 'Non-negative weights', 'Negative weights', 'Sirf unweighted', 'Sirf directed', 'Negative edges greedy assumption tod dete hain.'],
        ['Dijkstra me heap me kya rakhte hain?', '(doori, node)', 'Sirf node', 'Edges', 'Weights sorted', 'Sabse kam doori wala node agla settle hota hai.'],
        ['Negative edges ke liye?', 'Bellman-Ford', 'BFS', 'DFS', 'Kruskal', 'Bellman-Ford negative weights aur negative cycle handle karta hai.'],
        ['Dijkstra ki complexity heap ke saath?', 'O((V + E) log V)', 'O(V + E)', 'O(V^3)', 'O(E^2)', 'Har edge relaxation par heap push O(log V).'],
        ['Kruskal MST me cycle check kaun sa structure karta hai?', 'Union-Find', 'Heap', 'Stack', 'Queue', 'Dono nodes ek hi set me hon to edge cycle banayega.'],
      ],
    },
  ],
};
