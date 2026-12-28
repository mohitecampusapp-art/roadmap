import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm28',
  title: 'Graphs III: Euler, Hamiltonian, SCC, Floyd-Warshall, A*',
  blurb: 'Advanced graph algorithms: har edge ya har vertex ka path, strongly connected components, all-pairs shortest path aur heuristic search.',
  lessons: [
    {
      id: 'm28l1', title: 'Euler aur Hamiltonian Paths', mins: 18,
      def: 'An Euler path uses every edge of a graph exactly once and exists (undirected, connected) when zero or two vertices have odd degree, and Hierholzer algorithm builds it in O(V + E); a Hamiltonian path visits every vertex exactly once, has no simple degree test, is NP-complete, and is found for small graphs with a bitmask DP in O(2^n x n^2).',
      lines: [
        '## Do milte-julte par bahut alag sawal',
        d(`
Euler path/circuit        har EDGE ek baar         aasaan   O(V + E)
Hamiltonian path/cycle    har VERTEX ek baar       mushkil  NP-complete
`),
        'Naam milte hain isliye confuse hote hain. **Euler = edges, Hamiltonian = vertices.** Pehla seedhe degree ginke pata chal jata hai, doosre ke liye koi shortcut nahi, sirf search (chhote `n` ke liye bitmask DP).',
        '## Euler: kab exist karta hai',
        d(`
Undirected, connected graph:
  Euler circuit (shuru = end)   har vertex ki degree EVEN
  Euler path (shuru != end)     sirf 2 vertices ki degree ODD (wahi shuru aur end)
  baaki sab case -> nahi hota

Directed graph (edges wale hisse connected):
  Circuit   har vertex par in-degree == out-degree
  Path      ek vertex par out - in = 1 (start), ek par in - out = 1 (end), baaki barabar
`),
        'Yaad rakhne ka tareeka: kisi bhi beech ke vertex par aao to jaana bhi padta hai, isliye edges **jodi me** chahiye. Sirf shuru aur end wale vertex par ek edge akeli reh sakti hai (odd).',
        d(`
Konigsberg ke 7 pul: char jagah, har ki degree odd (3, 3, 3, 5)
Chaar odd degree (> 2) -> Euler path nahi hota. Euler ne yahi saabit kiya (1736).
`),
        '## Hierholzer ka algorithm (path banana)',
        'Stack se chalo. Current vertex `u` par agar koi **unused** edge hai to use lo, use "used" mark karo, aur doosre vertex ko stack par daalo. Agar koi edge nahi bachi (stuck), to `u` ko stack se nikaal ke **path me** daalo. Aakhir me path ko ulta kar do.',
        c(`
def euler_circuit(n, edges, start=0):
    adj = [[] for _ in range(n)]
    for i, (u, v) in enumerate(edges):
        adj[u].append((v, i))
        adj[v].append((u, i))
    used = [False] * len(edges)
    stack, path = [start], []
    while stack:
        u = stack[-1]
        while adj[u] and used[adj[u][-1][1]]:
            adj[u].pop()
        if not adj[u]:
            path.append(stack.pop())
        else:
            v, i = adj[u].pop()
            used[i] = True
            stack.append(v)
    return path[::-1]
edges = [(0, 1), (1, 2), (2, 0), (2, 3), (3, 4), (4, 2)]
print(euler_circuit(5, edges))`),
        o('[0, 2, 4, 3, 2, 1, 0]'),
        d(`
Graph: do triangles jude hain vertex 2 par (0-1-2) aur (2-3-4)
Degrees: 0:2  1:2  2:4  3:2  4:2  -> sab even -> circuit hai

Path [0, 2, 4, 3, 2, 1, 0] ke edges:
0-2, 2-4, 4-3, 3-2, 2-1, 1-0  -> chheo edges ek-ek baar, shuru = end = 0
`),
        'Sach me kaam ka kyun? Jab beech me stuck hote ho to wo ek **closed loop** poora ho chuka hota hai. Baaki loops us loop me baad me **splice** ho jaate hain, aur stack-pop order ye apne aap karta hai. Time `O(V + E)`, har edge ek baar.',
        '## Directed Euler path: Reconstruct Itinerary',
        'Wahi idea: directed edges, `adj[u]` ko aise sort karo ki chhota neighbour pehle nikle (Reconstruct Itinerary me lexical smallest chahiye).',
        c(`
def euler_directed(n, edges, start=0):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
    for a in adj:
        a.sort(reverse=True)
    stack, path = [start], []
    while stack:
        u = stack[-1]
        if adj[u]:
            stack.append(adj[u].pop())
        else:
            path.append(stack.pop())
    return path[::-1]
print(euler_directed(4, [(0, 1), (1, 2), (2, 0), (0, 3)]))`),
        o('[0, 1, 2, 0, 3]'),
        '## Hamiltonian path: bitmask DP',
        'Koi seedha test nahi. Chhote `n` (<= 20) ke liye state: `dp[mask][v]` = kya hum vertices ka set `mask` visit karke `v` par khatam kar sakte hain. Shuruat me har akela vertex ek valid state. Transition: `v` se uske padosi `w` par jao jo `mask` me nahi.',
        c(`
def has_hamiltonian_path(n, edges):
    adj = [0] * n
    for u, v in edges:
        adj[u] |= 1 << v
        adj[v] |= 1 << u
    dp = [[False] * n for _ in range(1 << n)]
    for i in range(n):
        dp[1 << i][i] = True
    for mask in range(1, 1 << n):
        for v in range(n):
            if not dp[mask][v]:
                continue
            for w in range(n):
                if not (mask >> w) & 1 and (adj[v] >> w) & 1:
                    dp[mask | (1 << w)][w] = True
    return any(dp[(1 << n) - 1])
print(has_hamiltonian_path(4, [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)]))
print(has_hamiltonian_path(4, [(0, 1), (0, 2), (0, 3)]))`),
        o('True'),
        o('False'),
        d(`
Pehla graph: square 0-1-2-3-0 + diagonal 0-2   -> path 0-1-2-3 sab 4 vertices
Doosra: star (0 beech me)   -> 1 se 0 par aake 2 par, phir 3 par jaane ke liye 0 dobara -> nahi
Time O(2^n x n^2), space O(2^n x n)
`),
        g({ title: 'Euler vs Hamiltonian', n: [['g', 'Graph', 1, 0, 'client'], ['e', 'Euler|har EDGE ek baar', 0, 1, 'svc'], ['h', 'Hamiltonian|har VERTEX ek baar', 2, 1, 'hl'], ['e2', 'Degree test + Hierholzer|O(V + E)', 0, 2, 'db'], ['h2', 'NP-complete|bitmask DP O(2^n n^2)', 2, 2, 'ext']], e: [['g', 'e', ''], ['g', 'h', ''], ['e', 'e2', ''], ['h', 'h2', '']] }),
        '## Aage kahan milta hai',
        '- **Reconstruct Itinerary**, **Valid Arrangement of Pairs** (directed Euler path, Hierholzer).',
        '- **Cracking the Safe** (de Bruijn sequence: Euler circuit of a de Bruijn graph).',
        '- **Shortest Path Visiting All Nodes** aur Travelling Salesman: Hamiltonian-type bitmask DP.',
        '- Hamiltonian cycle ka weighted version = TSP, jiska bitmask DP `O(2^n n^2)` hai.',
        '## Common galtiyan',
        '- Euler aur Hamiltonian ko ulta-sidha karna.',
        '- Degree check karna par graph ke **connected** hone ko bhool jana (isolated edges wale hisse bhi hon to nahi chalega).',
        '- Hierholzer me edge ko dono taraf se hata na pana (undirected me `used[i]` se hi karo).',
        '- Directed Euler me start vertex galat (out - in = 1 wala chuno, nahi to koi bhi).',
        '- Hamiltonian ke liye bahut bade `n` par bitmask DP chalana.',
      ],
      quiz: [
        ['Euler path kya hai?', 'Har edge ek baar use hota hai', 'Har vertex ek baar', 'Sabse chhota path', 'Cycle hi', 'Edges par focus, vertices baar-baar aa sakte hain.'],
        ['Undirected connected graph me Euler circuit kab?', 'Har vertex ki degree even', 'Sirf 2 vertices odd', 'Graph tree ho', 'Sab degree odd', 'Beech me aana-jaana edges jodi me chahta hai.'],
        ['Euler path ke liye odd degree wale vertices?', 'Exactly 2 (ya 0)', 'Exactly 1', 'Koi bhi ginti', 'Exactly 4', 'Wahi shuru aur end hote hain.'],
        ['Hamiltonian path ki problem?', 'NP-complete', 'O(V + E)', 'O(V log V)', 'Hamesha exist karta hai', 'Koi polynomial algorithm nahi pata.'],
        ['Hierholzer ki complexity?', 'O(V + E)', 'O(2^n)', 'O(V^3)', 'O(E^2)', 'Har edge ek baar use hoti hai.'],
        ['Hamiltonian bitmask DP ka state?', 'dp[mask][v]: mask visit kiye, v par khatam', 'dp[v]', 'dp[i][j] distance', 'dp[edge]', 'Visited set aur current vertex.'],
        ['Reconstruct Itinerary kaun sa problem hai?', 'Directed Euler path', 'Hamiltonian path', 'Shortest path', 'MST', 'Har ticket (edge) exactly ek baar use hota hai.'],
      ],
    },
    {
      id: 'm28l2', title: "Tarjan's Algorithm: SCC aur bridges", mins: 18,
      def: "Tarjan's algorithm runs a single DFS that assigns each vertex a discovery index and a low-link value (the smallest index reachable through the DFS subtree plus at most one back edge to a vertex still on the stack); a vertex whose low-link equals its own index is the root of a strongly connected component, which is then popped off the stack, in O(V + E), and the same low-link idea finds bridges and articulation points in undirected graphs.",
      lines: [
        '## SCC (Strongly Connected Component)',
        'Directed graph me wo vertices ka sabse bada group jahan **har vertex se har doosre vertex tak path** hai. Har graph ke SCCs ko compress karo to ek **DAG** milta hai (SCC graph), isliye SCC nikalna "cycles ko ek node bana do" jaisa hai.',
        d(`
0 -> 1 -> 2 -> 0     (cycle: {0, 1, 2} ek SCC)
1 -> 3
3 -> 4 -> 5 -> 3     (cycle: {3, 4, 5} ek SCC)
5 -> 6               ({6} akela SCC)

SCC DAG:   {0,1,2}  ->  {3,4,5}  ->  {6}
`),
        g({ title: 'Is graph ke SCC', n: [['a', 'SCC A|0, 1, 2', 0, 0, 'client'], ['b', 'SCC B|3, 4, 5', 1, 0, 'svc'], ['c', 'SCC C|6', 2, 0, 'db']], e: [['a', 'b', '1 -> 3'], ['b', 'c', '5 -> 6']], note: 'Har SCC ke andar cycle hai, SCCs ke beech koi cycle nahi (DAG).' }),
        '## Tarjan ka idea',
        'DFS karo. Har vertex `u` ke do numbers:',
        '- `idx[u]` = DFS me kab pehli baar mila (0, 1, 2, ...).',
        '- `low[u]` = `u` ke DFS subtree se, **stack par maujood** kisi vertex tak jaane wala sabse chhota `idx`.',
        'Agar DFS khatam karne par `low[u] == idx[u]` hai, to `u` se upar koi **peeche nahi jaa sakta**, matlab `u` ek SCC ka **root** hai. Stack se `u` tak ke saare vertices nikaal lo, wahi SCC hai.',
        c(`
def tarjan_scc(graph):
    n = len(graph)
    idx, low = [-1] * n, [0] * n
    on, stack, comps = [False] * n, [], []
    timer = [0]
    def dfs(u):
        idx[u] = low[u] = timer[0]
        timer[0] += 1
        stack.append(u)
        on[u] = True
        for v in graph[u]:
            if idx[v] == -1:
                dfs(v)
                low[u] = min(low[u], low[v])
            elif on[v]:
                low[u] = min(low[u], idx[v])
        if low[u] == idx[u]:
            comp = []
            while True:
                w = stack.pop()
                on[w] = False
                comp.append(w)
                if w == u:
                    break
            comps.append(sorted(comp))
    for i in range(n):
        if idx[i] == -1:
            dfs(i)
    return comps
G = [[1], [2, 3], [0], [4], [5], [3, 6], []]
print(tarjan_scc(G))`),
        o('[[6], [3, 4, 5], [0, 1, 2]]'),
        d(`
DFS order: 0 -> 1 -> 2 (2 se 0 par back edge) , 1 -> 3 -> 4 -> 5 (5 se 3 par back edge) , 5 -> 6
idx : 0 1 2 3 4 5 6
low : 0 0 0 3 3 3 6
   2: back edge 2->0, 0 abhi stack par -> low[2] = idx[0] = 0
   1: bachche 2 se low[2] = 0 mila -> low[1] = 0
   5: back edge 5->3 -> low[5] = idx[3] = 3, 4 aur 3 ko bhi 3 mil gaya
   6: koi back edge nahi -> low[6] = idx[6] = 6

low == idx wale: 6 (pehle), 3, 0
Pop karte waqt: {6}, phir {3, 4, 5}, phir {0, 1, 2}
`),
        'Dhyan do: `low[u] = min(low[u], idx[v])` sirf tab jab `v` abhi **stack par** ho (`on[v]`). Agar `v` kisi pichhle SCC ka hai jo pop ho chuka, to usse jud kar `low` ghatana galat hai (wo alag SCC hai).',
        '## Output ka order',
        'Tarjan SCCs ko **reverse topological order** me deta hai: jo SCC pehle complete hota hai wo graph me "sabse neeche" (sink) hota hai. Upar ke output me `[6]` sabse pehle aaya. Isse DAG par DP ya condensation graph banana aasaan hota hai.',
        '## Complexity',
        d(`
Time   O(V + E)   ek DFS
Space  O(V)       idx, low, stack, recursion
Recursion depth bada ho to Python me recursion limit badhao ya iterative likho.
`),
        '## Bonus: Bridges (undirected)',
        'Bridge = wo edge jise hata do to graph ke components badh jaate hain. Same low-link idea: DFS me edge `u -> v` (tree edge) bridge hai agar `low[v] > tin[u]`, yaani `v` ka subtree `u` ya usse upar kisi bhi vertex tak back edge se nahi pahunch sakta.',
        c(`
def find_bridges(n, edges):
    adj = [[] for _ in range(n)]
    for i, (u, v) in enumerate(edges):
        adj[u].append((v, i))
        adj[v].append((u, i))
    tin, low, res = [-1] * n, [0] * n, []
    timer = [0]
    def dfs(u, pe):
        tin[u] = low[u] = timer[0]
        timer[0] += 1
        for v, i in adj[u]:
            if i == pe:
                continue
            if tin[v] != -1:
                low[u] = min(low[u], tin[v])
            else:
                dfs(v, i)
                low[u] = min(low[u], low[v])
                if low[v] > tin[u]:
                    res.append((u, v))
    dfs(0, -1)
    return res
print(find_bridges(6, [(0, 1), (1, 2), (2, 0), (1, 3), (3, 4), (4, 5), (5, 3)]))`),
        o('[(1, 3)]'),
        d(`
Triangle 0-1-2 aur triangle 3-4-5 ko ek hi edge 1-3 jodti hai.
1-3 hatao to graph do hisson me toot jata hai -> bridge.
Triangle ke andar koi edge bridge nahi (do raste hain).
`),
        '**Articulation point** (cut vertex) ke liye shart thodi alag: `low[v] >= tin[u]` (aur root ke liye do ya zyada bachche). Wahi DFS.',
        '## Interview me aate hain',
        '- **Critical Connections in a Network** (bridges).',
        '- SCC condensation + DP (e.g. "kitne nodes se reachable").',
        '- **2-SAT** problems (SCC par based).',
        '## Common galtiyan',
        '- `on[v]` check bhoolna aur har back/cross edge par `low` ghatana.',
        '- Bridges me parent ko wapas jaane wali edge ko skip na karna (undirected me parent hi bridge ban jata). Multi-edges ke liye vertex ki jagah **edge id** skip karo.',
        '- `low[u]` ko `low[v]` aur `idx[v]` ka mix samajh ke ulta likhna (tree edge par `low[v]`, back edge par `idx[v]`).',
        '- Bahut gehre graph par recursion limit.',
        '- SCC ka output order samajhne me galti (reverse topological).',
      ],
      quiz: [
        ['SCC kya hota hai?', 'Directed graph ka maximal group jahan har vertex se har vertex tak path ho', 'Koi bhi connected component', 'Sirf cycle ka ek edge', 'Tree', 'Andar cycles, beech me DAG.'],
        ['Tarjan me SCC ka root kab milta hai?', 'low[u] == idx[u]', 'low[u] < idx[u]', 'low[u] > idx[u]', 'Jab stack khaali ho', 'u se upar koi peeche nahi jaa sakta.'],
        ['Back edge par low kaise update hota hai (v stack par)?', 'low[u] = min(low[u], idx[v])', 'low[u] = low[v]', 'low[u] += 1', 'low[u] = idx[u]', 'Stack par maujood vertex ke discovery index se.'],
        ["Tarjan's algorithm ki complexity?", 'O(V + E)', 'O(V^2)', 'O(V^3)', 'O(E log V)', 'Ek hi DFS pass.'],
        ['Bridge ki shart (tree edge u->v)?', 'low[v] > tin[u]', 'low[v] < tin[u]', 'low[v] == 0', 'tin[v] > 5', 'v ka subtree upar nahi pahunch sakta.'],
        ['Tarjan SCCs kis order me deta hai?', 'Reverse topological order', 'Topological order', 'Size ke hisaab se', 'Random', 'Sink SCC pehle complete hota hai.'],
        ['Undirected bridges me parent edge ko skip kyun?', 'Warna parent hi back edge samajh ke bridge chhup jaata', 'Memory bachane ko', 'Tez karne ko', 'Rule hai', 'Wapas jaane wali edge se low galat ghatta.'],
      ],
    },
    {
      id: 'm28l3', title: "Kosaraju's Algorithm: do DFS se SCC", mins: 14,
      def: "Kosaraju's algorithm finds strongly connected components with two depth-first passes: the first on the original graph records vertices by finishing time, the second runs on the transposed (reversed-edge) graph in decreasing finishing time, and each DFS tree of the second pass is exactly one SCC, in O(V + E).",
      lines: [
        '## Tarjan ka saral dost',
        'Tarjan ek DFS me low-link ke saath kaam karta hai, thoda tricky. **Kosaraju** do simple DFS me wahi SCC deta hai, bina `low` ke. Samajhna aasaan hai, par graph ka **transpose** banana padta hai.',
        '## Teen step',
        d(`
1. Original graph par DFS, har vertex ko FINISH hone ke order me ek list me daalo (order)
2. Graph ke saare edges ULTE kar do (transpose)
3. order ko ulta padho; har bina-dekhe vertex se transpose graph par DFS -> ek SCC
`),
        '## Ye kyun chalta hai',
        'Maano SCC A se SCC B ki taraf ek edge hai (A -> B). Original DFS me **A ka koi vertex B ke sab vertices se baad me finish hota hai** (A ka sabse late finishing vertex pura B ke baad khatam hota hai). Isliye order ulta padhne par **source SCC** ka vertex pehle milta hai. Transpose me A -> B ki edge ulti ho jati (B -> A), to A se DFS B me ghus nahi sakta, sirf A ke apne vertices tak rukta hai. Yahi ek SCC hai.',
        c(`
def kosaraju(graph):
    n = len(graph)
    seen, order = [False] * n, []
    def dfs1(u):
        seen[u] = True
        for v in graph[u]:
            if not seen[v]:
                dfs1(v)
        order.append(u)
    for i in range(n):
        if not seen[i]:
            dfs1(i)
    rev = [[] for _ in range(n)]
    for u in range(n):
        for v in graph[u]:
            rev[v].append(u)
    seen2, comps = [False] * n, []
    def dfs2(u, comp):
        seen2[u] = True
        comp.append(u)
        for v in rev[u]:
            if not seen2[v]:
                dfs2(v, comp)
    for u in reversed(order):
        if not seen2[u]:
            comp = []
            dfs2(u, comp)
            comps.append(sorted(comp))
    return comps
G = [[1], [2, 3], [0], [4], [5], [3, 6], []]
print(kosaraju(G))`),
        o('[[0, 1, 2], [3, 4, 5], [6]]'),
        d(`
Graph (pichhle lesson jaisa): 0->1, 1->2, 1->3, 2->0, 3->4, 4->5, 5->3, 5->6

Step 1 finish order (DFS 0 se): 2, 6, 5, 4, 3, 1, 0
   (2 sabse pehle finish: 2 ke aage 0 pehle se dekha hua)

Step 2 transpose: 1->0, 2->1, 3->1, 0->2, 4->3, 5->4, 3->5, 6->5

Step 3 order ulta: 0, 1, 3, 4, 5, 6, 2
   0 se transpose DFS: 0 -> 2 -> 1   => SCC {0, 1, 2}
   (1 aur 2 ab seen). Agla unseen 3: 3 -> 1 (seen), 3 -> 5 -> 4  => SCC {3, 4, 5}
   Agla unseen 6: 6 -> 5 (seen)  => SCC {6}
`),
        g({ title: 'Kosaraju ke do DFS', n: [['g', 'Graph', 0, 0, 'client'], ['d1', 'DFS 1: finish order', 1, 0, 'svc'], ['t', 'Transpose (edges ulte)', 2, 0, 'hl'], ['d2', 'DFS 2: reverse finish order|har tree = ek SCC', 3, 0, 'db']], e: [['g', 'd1', ''], ['d1', 't', 'order'], ['t', 'd2', '']] }),
        '## Kosaraju vs Tarjan',
        d(`
                    Kosaraju                    Tarjan
DFS passes          2 (+ transpose banana)      1
Extra memory        transpose graph (O(E))      low, idx, stack
Samajhna            aasaan                      thoda tricky
Output order        topological (source pehle)  reverse topological
Time                O(V + E)                    O(V + E)
Interview           dono chalte hain, jo aaye wahi likho
`),
        '## SCC ka istemal: condensation graph',
        'SCC nikal ke har vertex ko uske component id se map karo, phir original edges me jahan `comp[u] != comp[v]` wahan DAG edge banao. DAG par topological sort / DP chalta hai.',
        c(`
def condensation(graph, comps):
    cid = {}
    for i, comp in enumerate(comps):
        for v in comp:
            cid[v] = i
    dag = {i: set() for i in range(len(comps))}
    for u in range(len(graph)):
        for v in graph[u]:
            if cid[u] != cid[v]:
                dag[cid[u]].add(cid[v])
    return {k: sorted(v) for k, v in dag.items()}
G = [[1], [2, 3], [0], [4], [5], [3, 6], []]
comps = [[0, 1, 2], [3, 4, 5], [6]]
print(condensation(G, comps))`),
        o('{0: [1], 1: [2], 2: []}'),
        'Ye saaf dikhata hai: `A -> B -> C` ek seedhi chain, bina cycle ke.',
        '## Use cases',
        '- **Is graph strongly connected?** (SCCs ki ginti 1 hai).',
        '- **Minimum edges jodna taaki graph strongly connected ho:** source aur sink SCC ginke `max(sources, sinks)`.',
        '- **Deadlock/cyclic dependency** dhundhna (size > 1 ka SCC).',
        '- **2-SAT** aur kuch DP-on-DAG sawal.',
        '## Common galtiyan',
        '- Transpose banana bhool jana (do DFS same graph par).',
        '- Step 3 me order seedha padhna (ulta padhna hai).',
        '- Finish order me node ko pehli visit par daalna (aakhri me daalo, jab uska DFS khatam ho).',
        '- Dono DFS ke liye ek hi `seen` array.',
        '- Bahut gehre graph par recursion (iterative stack lagao).',
      ],
      quiz: [
        ['Kosaraju me kitne DFS passes?', 'Do', 'Ek', 'Teen', 'V', 'Pehla finish order ke liye, doosra transpose par.'],
        ['Doosra DFS kis graph par?', 'Transpose (ulte edges)', 'Original', 'Complement', 'Tree', 'Taaki ek SCC se dusre SCC me ghus na sake.'],
        ['Doosre DFS me vertices kis order me lete hain?', 'Finish order ulta', 'Index order', 'Finish order seedha', 'Random', 'Source SCC ka vertex pehle milta hai.'],
        ['Kosaraju ki complexity?', 'O(V + E)', 'O(V^2)', 'O(V log V)', 'O(2^V)', 'Do DFS, ek transpose.'],
        ['Transpose graph kya hai?', 'Sab edges ulte', 'Sab edges hata do', 'Undirected banao', 'Weights double', 'u->v ki jagah v->u.'],
        ['Graph strongly connected kab?', 'SCC ki ginti 1', 'SCC ki ginti V', 'Koi cycle nahi', 'Tree ho', 'Sab vertices ek hi component me.'],
        ['Condensation graph kaisa hota hai?', 'DAG', 'Cycle wala', 'Undirected', 'Complete graph', 'SCCs ko ek node banane par cycles khatam.'],
      ],
    },
    {
      id: 'm28l4', title: 'Floyd-Warshall: sab jodiyon ka shortest path', mins: 16,
      def: 'Floyd-Warshall computes the shortest distance between every pair of vertices by dynamic programming over allowed intermediate vertices: dist[i][j] is improved through k whenever dist[i][k] + dist[k][j] is smaller, with k as the outermost loop, in O(V^3) time and O(V^2) space, handling negative edges and detecting negative cycles when some dist[i][i] becomes negative.',
      lines: [
        '## All-pairs shortest path',
        'Dijkstra aur Bellman-Ford **ek source** se shortest path dete hain. Agar **har jodi (i, j)** ka chahiye to Dijkstra `V` baar chalao (`V * E log V`), ya **Floyd-Warshall** (`O(V^3)`, bahut chhota code). Dense graph aur `V <= 400` ke liye ye behtareen hai.',
        '## DP idea',
        '`dist[i][j]` = `i` se `j` tak ka sabse chhota raasta jisme beech me **sirf pehle k vertices** (0..k-1) allowed hain. Ek naya vertex `k` allowed karo to do options: raasta `k` se **nahi** guzarta (purana answer), ya guzarta hai: `i -> k` aur `k -> j`.',
        d(`
dist[i][j] = min( dist[i][j],  dist[i][k] + dist[k][j] )

k = beech ka (intermediate) vertex, SABSE BAAHARI loop me
`),
        c(`
INF = float("inf")
def floyd_warshall(dist):
    n = len(dist)
    d = [row[:] for row in dist]
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d
graph = [
    [0, 3, INF, 7],
    [8, 0, 2, INF],
    [5, INF, 0, 1],
    [2, INF, INF, 0],
]
for row in floyd_warshall(graph):
    print(row)`),
        o('[0, 3, 5, 6]'),
        o('[5, 0, 2, 3]'),
        o('[3, 6, 0, 1]'),
        o('[2, 5, 7, 0]'),
        d(`
Edges: 0->1 (3), 0->3 (7), 1->0 (8), 1->2 (2), 2->0 (5), 2->3 (1), 3->0 (2)

Shuruat me 0 se 2 ka seedha raasta nahi (INF). Baad me:
   0 -> 1 -> 2 = 3 + 2 = 5          (k = 1 se mila)
   0 -> 3 ki seedhi edge 7, par 0 -> 1 -> 2 -> 3 = 3 + 2 + 1 = 6   (7 se behtar)
   1 -> 0: seedhi 8, par 1 -> 2 -> 3 -> 0 = 2 + 1 + 2 = 5          (8 se behtar)
`),
        g({ title: 'k ke through improvement', n: [['i', 'i', 0, 0, 'client'], ['k', 'k (beech ka)', 1, 0, 'hl'], ['j', 'j', 2, 0, 'db']], e: [['i', 'k', 'dist[i][k]'], ['k', 'j', 'dist[k][j]'], ['i', 'j', 'purana dist[i][j]']], note: 'Agar i -> k -> j chhota nikle to dist[i][j] update.' }),
        '## k sabse bahar kyun',
        'Jab hum `k` par pahunchte hain, to `dist[i][k]` aur `dist[k][j]` me abhi tak sirf `0..k-1` ke vertices ka istemal hua hota hai (jo hume chahiye). Agar `k` ko andar rakhoge to ye DP order toot jata hai aur sahi answer nahi aata. **Galti yahi sabse zyada hoti hai.**',
        '## Path nikalna (sirf distance nahi)',
        '`nxt[i][j]` = `i` se `j` jaate waqt **pehla agla vertex**. Update par `nxt[i][j] = nxt[i][k]`.',
        c(`
def fw_with_path(dist):
    n = len(dist)
    d = [row[:] for row in dist]
    nxt = [[j if dist[i][j] != INF and i != j else None for j in range(n)] for i in range(n)]
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
                    nxt[i][j] = nxt[i][k]
    return d, nxt
def get_path(nxt, i, j):
    if nxt[i][j] is None:
        return []
    path = [i]
    while i != j:
        i = nxt[i][j]
        path.append(i)
    return path
d2, nxt = fw_with_path(graph)
print(get_path(nxt, 1, 0), d2[1][0])`),
        o('[1, 2, 3, 0] 5'),
        '## Negative edges aur negative cycle',
        '- **Negative edges** theek hain (Dijkstra me nahi chalte).',
        '- **Negative cycle**: algorithm chalane ke baad agar kisi `i` ke liye `d[i][i] < 0` ho, to graph me negative cycle hai, aur wahan se jaane wale distances **meaningless** (kam hote hi jayenge).',
        c(`
g2 = [
    [0, 1, INF],
    [INF, 0, -3],
    [1, INF, 0],
]
r = floyd_warshall(g2)
print([r[i][i] for i in range(3)], any(r[i][i] < 0 for i in range(3)))`),
        o('[-1, -1, -2] True'),
        'Cycle `0 -> 1 -> 2 -> 0` ka weight `1 - 3 + 1 = -1`, yaani negative, isliye diagonal par negative values aati hain (cycle ko baar-baar ghumne se values aur ghat-ti jaati hain, isliye `-2` bhi dikha). Matlab sirf `< 0` check karna hai.',
        '## Complexity',
        d(`
Time    O(V^3)   teen nested loops
Space   O(V^2)   distance matrix (input me hi in-place bhi ho sakta hai)
Kab     V <= ~400, dense graph, all-pairs chahiye, negative edges ho sakte hain
Kab nahi V bahut bada: V x Dijkstra (sparse) ya Johnson algorithm behtar
`),
        '## Use cases (interview)',
        '- **Find the City With the Smallest Number of Neighbors at a Threshold Distance.**',
        '- **Network Delay Time** (single source, par Floyd bhi chalta hai chhote `n` par).',
        '- **Transitive closure:** `reach[i][j] = reach[i][j] or (reach[i][k] and reach[k][j])` (Warshall).',
        '- Currency arbitrage detection (negative cycle on `-log` rates).',
        '## Common galtiyan',
        '- `k` ko andar rakhna.',
        '- INF + INF ya INF + negative weight se bug. `float("inf")` use karo (ya bada number aur check).',
        '- `dist[i][i]` ko 0 initialise karna bhool jana.',
        '- Negative cycle check kiye bina negative weights par answer maan lena.',
        '- Undirected graph me dono direction ki edge na daalna.',
      ],
      quiz: [
        ['Floyd-Warshall kya nikalta hai?', 'Har jodi ka shortest distance', 'Ek source se shortest', 'MST', 'SCC', 'All-pairs shortest path.'],
        ['Complexity?', 'O(V^3)', 'O(V^2)', 'O(V + E)', 'O(E log V)', 'Teen nested loops.'],
        ['Kaun sa loop sabse bahar hona chahiye?', 'k (intermediate vertex)', 'i', 'j', 'Koi bhi', 'DP order ke liye k outermost.'],
        ['Negative cycle ka pata kaise?', 'Koi d[i][i] < 0', 'd[i][j] > INF', 'd[0][0] == 0', 'Kabhi nahi', 'Cycle ka total weight negative.'],
        ['Update formula?', 'd[i][j] = min(d[i][j], d[i][k] + d[k][j])', 'd[i][j] = d[i][k]', 'd[i][j] += 1', 'd[i][j] = max(...)', 'k se guzarne wala raasta behtar hai?'],
        ['Negative edge weights ke saath Floyd-Warshall?', 'Chalta hai (negative cycle na ho)', 'Nahi chalta', 'Sirf undirected me', 'Sirf DAG me', 'Dijkstra ki tarah restriction nahi.'],
        ['Path nikalne ke liye kya store karte hain?', 'nxt[i][j] (agla vertex)', 'Poora distance matrix dobara', 'Sirf visited', 'Parent array of DFS', 'Update par nxt[i][j] = nxt[i][k].'],
      ],
    },
    {
      id: 'm28l5', title: 'A* Search Algorithm: heuristic se guided shortest path', mins: 16,
      def: 'A* finds a shortest path from a start to a goal by always expanding the node with the smallest f = g + h, where g is the exact cost from the start and h is a heuristic estimate of the remaining cost to the goal; it is optimal when h never overestimates the true cost (admissible) and, for graph search with a closed set, also consistent, and it expands far fewer nodes than Dijkstra when the heuristic is informative.',
      lines: [
        '## Dijkstra ki problem',
        'Dijkstra **har direction me barabar** phailta hai (ek gol dayra), chahe goal kisi ek side par ho. A* me ek **andaaza (heuristic)** hota hai ki goal kitna door hai, aur search us taraf zyada jhukti hai. Result: wahi shortest path, par kam nodes dekhne padte hain.',
        '## f = g + h',
        d(`
g(n)  start se n tak ka ASLI cost (jo ab tak mila)
h(n)  n se goal tak ka ANDAZA (heuristic)
f(n)  = g(n) + h(n)   "start se n ke raaste goal tak ka andazan kul cost"

A* hamesha sabse chhote f wala node pehle nikalta hai (min-heap / priority queue)
`),
        '## Heuristic ki shartein',
        d(`
Admissible   h(n) kabhi ASLI cost se zyada nahi (overestimate nahi karta)
             -> A* ko shortest path milta hai
Consistent   h(n) <= cost(n, m) + h(m)  har edge (n, m) ke liye
             -> ek baar nikala hua node ka g final (closed set safe)
h = 0        A* = Dijkstra
Jitna h asli cost ke paas (par upar nahi), utna kam kaam
`),
        d(`
Grid par 4 directions me chalo, har step cost 1:
   Manhattan distance  |r1 - r2| + |c1 - c2|       admissible aur consistent
8 directions (diagonal cost 1): Chebyshev  max(|dr|, |dc|)
Diagonal cost sqrt(2): octile / Euclidean
Heuristic ko kabhi bhi asli cost se bada mat banao, warna A* galat (lamba) raasta de sakta hai.
`),
        c(`
import heapq
def astar(grid, use_h=True):
    R, C = len(grid), len(grid[0])
    for i in range(R):
        for j in range(C):
            if grid[i][j] == "S":
                s = (i, j)
            elif grid[i][j] == "G":
                e = (i, j)
    h = (lambda i, j: abs(i - e[0]) + abs(j - e[1])) if use_h else (lambda i, j: 0)
    best = {s: 0}
    heap = [(h(*s), 0, s[0], s[1])]
    closed = set()
    expanded = 0
    while heap:
        f, g, i, j = heapq.heappop(heap)
        if (i, j) in closed:
            continue
        closed.add((i, j))
        expanded += 1
        if (i, j) == e:
            return g, expanded
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = i + di, j + dj
            if 0 <= a < R and 0 <= b < C and grid[a][b] != "#":
                ng = g + 1
                if ng < best.get((a, b), float("inf")):
                    best[(a, b)] = ng
                    heapq.heappush(heap, (ng + h(a, b), ng, a, b))
    return -1, expanded
grid = ["S....", ".###.", ".#...", ".#.#.", "...#G"]
print(astar(grid, True), astar(grid, False))`),
        o('(8, 15) (8, 18)'),
        d(`
Grid (S = start, G = goal, # = deewar)
  S . . . .
  . # # # .
  . # . . .
  . # . # .
  . . . # G

Dono ko shortest path 8 mila. Par A* (Manhattan heuristic) ne 15 nodes expand kiye,
jabki heuristic ke bina (h = 0, yaani Dijkstra) 18 nodes. Jitna bada aur khula grid,
utna bada fark.
`),
        g({ title: 'A* ka loop', n: [['o', 'Open set|min-heap by f', 0, 0, 'client'], ['p', 'Sabse chhota f nikalo', 1, 0, 'svc'], ['gl', 'Goal hai? Return g', 2, 0, 'db'], ['n', 'Padosi: g = g + cost|h jodo, heap me daalo', 1, 1, 'hl'], ['c', 'Closed set me daalo', 2, 1, 'ext']], e: [['o', 'p', ''], ['p', 'gl', 'haan'], ['p', 'n', 'nahi'], ['n', 'o', ''], ['p', 'c', '']] }),
        '## A* vs baaki',
        d(`
Algorithm   Kya use karta hai          Optimal?                    Kab
----------  --------------------------  --------------------------  -------------------------
BFS         level order                 haan (unweighted)           sab edges ka cost 1
Dijkstra    g(n)                        haan (no negative)          koi heuristic nahi pata
Greedy BFS  h(n) sirf                   NAHI                        tez par galat ho sakta hai
A*          g(n) + h(n)                 haan (admissible h)         goal pata ho, heuristic bana sakte ho
`),
        '## Complexity',
        d(`
Worst case   Dijkstra jaisa: O((V + E) log V)  (agar heuristic bekaar)
Practice me  heuristic achha ho to bahut kam nodes
Space        O(V)  (open + closed + best map). Memory hi aksar bottleneck hai.
Variants     IDA* (kam memory), Weighted A* (tez par thoda suboptimal), Bidirectional A*
`),
        '## Real jagah',
        '- Game pathfinding (NPC, map navigation).',
        '- Robotics aur GPS routing (heuristic = seedhi doori).',
        '- Puzzles: **8-puzzle / sliding puzzle** (heuristic = misplaced tiles ya Manhattan sum).',
        '## Interview me kaise aata hai',
        'Seedha A* kam poocha jata hai. **Shortest Path in Binary Matrix** jaise sawal BFS se ho jaate hain (A* optional bonus). Agar interviewer "goal ki taraf efficient" bole to A*, admissible heuristic, aur Dijkstra se fark (g vs g + h) batao. **Sliding Puzzle** me A* ya BFS dono chalte hain.',
        '## Common galtiyan',
        '- Heuristic ko overestimate karna (jaise 8 directions ke grid par Manhattan).',
        '- Closed set me check kiye bina duplicate nodes bar-bar expand karna.',
        '- Goal ko push karte hi return kar dena (pop karte waqt return karo, tabhi f sabse chhota hota hai).',
        '- `g` aur `f` mix kar dena (heap me `f` se, par update me `g` ka istemal).',
        '- Heap me `(f, node)` rakhna jab node comparable na ho. Tie-break ke liye `g` aur coordinates rakho.',
      ],
      quiz: [
        ['A* kis cost se node chunta hai?', 'f = g + h', 'Sirf g', 'Sirf h', 'f = g x h', 'Ab tak ka cost plus baaki ka andaaza.'],
        ['Admissible heuristic kya hai?', 'Jo asli cost ko kabhi overestimate na kare', 'Jo hamesha 0 de', 'Jo asli cost se bada ho', 'Jo random ho', 'Tabhi A* optimal path deta hai.'],
        ['h = 0 par A* kya ban jata hai?', 'Dijkstra', 'BFS only', 'DFS', 'Greedy', 'Sirf g se chalta hai.'],
        ['Grid (4 directions) ke liye achha heuristic?', 'Manhattan distance', 'Squared Euclidean', 'Hamesha 100', 'Random', 'Admissible aur consistent.'],
        ['Greedy Best-First vs A*?', 'Greedy sirf h dekhta hai aur optimal nahi hota', 'Dono optimal', 'Greedy g dekhta hai', 'Koi fark nahi', 'A* me g bhi jodte hain isliye optimal.'],
        ['Goal ko kab return karte hain?', 'Jab heap se pop ho', 'Jab push ho', 'Jab dekha jaaye', 'Beech me kabhi', 'Pop par f sabse chhota hota hai, isliye path shortest.'],
        ['A* ki worst case complexity?', 'Dijkstra jaisi (heuristic bekaar ho to)', 'O(1)', 'O(V)', 'O(log V)', 'Achha heuristic ho to kam, bura ho to wahi.'],
      ],
    },
  ],
};
