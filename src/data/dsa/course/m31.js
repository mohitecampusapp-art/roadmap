import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm31',
  title: 'Bipartite graphs',
  blurb: 'Graph ko do colors me baantna: detection, odd cycle ka rishta aur matching.',
  lessons: [
    {
      id: 'm31l1', title: 'Bipartite Graph Detection: 2-coloring', mins: 15,
      def: 'A graph is bipartite if its vertices can be split into two sets so that every edge joins a vertex of one set to a vertex of the other, which is equivalent to being 2-colorable and to containing no odd-length cycle; it is tested by BFS or DFS coloring that gives each neighbor the opposite color and reports failure on an edge whose endpoints share a color, in O(V + E).',
      lines: [
        '## Bipartite kya hota hai',
        'Graph ke vertices ko **do group (A aur B)** me baant sako is tarah ki **har edge ek group se doosre group tak** jaaye (group ke andar koi edge nahi). Isi ko "2-coloring" kehte hain: do colors se rang do aur kisi edge ke dono sire same color ke na ho.',
        d(`
Bipartite (square, 4 nodes):             Bipartite nahi (triangle):

  0 ---- 1                                  0
  |      |                                 / \\
  3 ---- 2                                1---2

Group A = {0, 2}   Group B = {1, 3}       Teen nodes, har ek ek-dusre se jude.
Har edge A se B tak.                       0 ko A, 1 ko B, to 2 ko dono se alag chahiye -> nahi ho sakta.
`),
        '## Bada fact: odd cycle ka rishta',
        d(`
Graph bipartite  <=>  2-colorable  <=>  koi ODD length ka cycle nahi

Even cycle (4, 6, ...)  rang badalte chalo to wapas wahi color aata hai -> theek
Odd cycle  (3, 5, ...)  rang badalte hue shuru wale node par aakar jhagda -> nahi ho sakta
Trees hamesha bipartite (cycle hi nahi). Self-loop wala graph kabhi bipartite nahi.
`),
        g({ title: 'Do group, edges sirf beech me', n: [['a0', 'A: node 0', 0, 0, 'client'], ['a2', 'A: node 2', 0, 1, 'client'], ['b1', 'B: node 1', 2, 0, 'svc'], ['b3', 'B: node 3', 2, 1, 'svc']], e: [['a0', 'b1', ''], ['a0', 'b3', ''], ['a2', 'b1', ''], ['a2', 'b3', '']] }),
        '## Algorithm: BFS coloring',
        'Kisi bhi unvisited node ko color `0` do. BFS me har neighbor ko **ulta color** do. Agar neighbor pehle se **same color** ka mila to **odd cycle** hai, to bipartite nahi. Graph **disconnected** ho sakta hai, isliye har component ke liye alag se shuru karo.',
        c(`
from collections import deque
def is_bipartite(graph):
    n = len(graph)
    color = [-1] * n
    for start in range(n):
        if color[start] != -1:
            continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for v in graph[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False, color
    return True, color
print(is_bipartite([[1, 3], [0, 2], [1, 3], [0, 2]]))
print(is_bipartite([[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]])[0])
print(is_bipartite([[], [2], [1], [4], [3]]))`),
        o('(True, [0, 1, 0, 1])'),
        o('False'),
        o('(True, [0, 0, 1, 0, 1])'),
        d(`
Pehla graph: 0-1, 0-3, 1-2, 2-3 (square)
  0 -> color 0 ;   padosi 1, 3 -> color 1 ;   1 ke padosi 0 (ulta, theek), 2 -> color 0 ;
  3 ke padosi 0 (theek), 2 (pehle se 0, ulta hai 1 se, theek)  -> bipartite, [0, 1, 0, 1]

Doosra graph: 0-1, 0-2, 0-3, 1-2, 2-3
  0 -> 0 ; 1, 2, 3 -> 1 ; ab 1 aur 2 jude hain par dono 1 -> jhagda -> False  (0-1-2 triangle)

Teesra: node 0 akela, 1-2 ek component, 3-4 doosra component. Har component alag colour.
`),
        'Aakhri example me node `0` akela hai (edges nahi), wo bhi bipartite hai (kisi bhi color me).',
        '## DFS se bhi wahi',
        c(`
def is_bipartite_dfs(graph):
    n = len(graph)
    color = [-1] * n
    def dfs(u, c):
        color[u] = c
        for v in graph[u]:
            if color[v] == c:
                return False
            if color[v] == -1 and not dfs(v, 1 - c):
                return False
        return True
    for i in range(n):
        if color[i] == -1 and not dfs(i, 0):
            return False
    return True
print(is_bipartite_dfs([[1, 3], [0, 2], [1, 3], [0, 2]]), is_bipartite_dfs([[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]))`),
        o('True False'),
        'Deep graph par DFS recursion limit tod sakta hai; waha BFS ya iterative stack behtar hai.',
        '## Union-Find se bhi hota hai',
        'Idea: ek node ke **saare padosi ek hi group me** hone chahiye (kyunki wo sab uske ulte group me hain). Isliye har `u` ke padosiyon ko aapas me `union` karo, aur agar kabhi `u` aur uska koi padosi same set me mile to bipartite nahi.',
        c(`
def bipartite_dsu(graph):
    n = len(graph)
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for u in range(n):
        for v in graph[u]:
            if find(u) == find(v):
                return False
        for i in range(1, len(graph[u])):
            parent[find(graph[u][i])] = find(graph[u][0])
    return True
print(bipartite_dsu([[1, 3], [0, 2], [1, 3], [0, 2]]), bipartite_dsu([[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]))`),
        o('True False'),
        '## Complexity aur kitni colorings',
        d(`
Time    O(V + E)    BFS/DFS (Union-Find me ~O(V + E) alpha)
Space   O(V)        color array + queue/stack
Agar graph bipartite hai aur c components hain -> valid 2-colorings ki ginti = 2^c
   (har component me ek color choose karke baaki fix): upar ke teesre graph me c = 3, to 8
`),
        '## Kab kaam aata hai (pehchaan)',
        '- "Do teams me baanto taaki dushman alag-alag hon" (**Possible Bipartition**).',
        '- "Kya graph ko do hisson me rang sakte hain?" (**Is Graph Bipartite?**).',
        '- "Odd length ka cycle hai?" (bipartite check ka ulta).',
        '- Matching, scheduling (log aur kaam), do tarah ke objects ke beech relations.',
        '## Common galtiyan',
        '- Sirf node `0` se shuru karke baaki components bhool jana (disconnected graph).',
        '- "same color" check me `color[v] == -1` wale node ko bhi galat mismatch maan lena.',
        '- Undirected graph ki edge dono taraf adjacency me daalna bhool jana (sirf ek taraf daalne se check adhoora rehta hai).',
        '- Directed graph par bhi yahi chala dena. Bipartite undirected ka concept hai, directed me edge direction ko andekha karke check karo.',
        '- Self-loop ko theek maan lena (wo kabhi bipartite nahi hota).',
      ],
      quiz: [
        ['Bipartite graph kya hai?', 'Vertices ko 2 groups me baant sako, har edge groups ke beech', 'Graph me koi cycle na ho', 'Graph tree ho', 'Sab nodes ki degree barabar', '2-colorable graph.'],
        ['Bipartite ka cycle se rishta?', 'Koi odd length cycle nahi', 'Koi cycle nahi', 'Sirf even degree', 'Sirf triangles', 'Odd cycle 2-coloring ko tod deta hai.'],
        ['BFS coloring me failure kab?', 'Padosi ka color same mile', 'Queue khaali ho', 'Padosi unvisited mile', 'Node ki degree 0', 'Edge ke dono sire same color.'],
        ['Disconnected graph par kya karte hain?', 'Har component ke liye alag se coloring shuru', 'Sirf node 0 se', 'Graph reject', 'Random', 'Warna kuch components check hi nahi hote.'],
        ['Triangle bipartite hai?', 'Nahi (odd cycle)', 'Haan', 'Sirf directed me', 'Depends on weights', 'Cycle length 3, odd.'],
        ['Bipartite check ki complexity?', 'O(V + E)', 'O(V^2)', 'O(2^V)', 'O(E log V)', 'Ek BFS/DFS pass.'],
        ['Tree bipartite hota hai?', 'Haan hamesha', 'Kabhi nahi', 'Sirf binary tree', 'Sirf chain', 'Tree me cycle hi nahi hota.'],
      ],
    },
    {
      id: 'm31l2', title: 'Bipartite ke use: Possible Bipartition aur Matching', mins: 16,
      def: 'Bipartite structure turns conflict problems into a 2-coloring test (Possible Bipartition) and assignment problems into maximum bipartite matching, solved by Kuhn augmenting paths in O(V x E), where by Konig theorem the size of a maximum matching equals the size of a minimum vertex cover.',
      lines: [
        '## Use 1: Possible Bipartition (conflict graph)',
        'Sawal: `n` log hain, kuch jodiyon me aapas me **nahi banti** (`dislikes`). Kya sabko do groups me baant sakte hain taaki kisi group me koi nafrat wali jodi na ho? Har insaan ek node, har dislike ek edge. Jawab = **graph bipartite hai ya nahi**.',
        c(`
def possible_bipartition(n, dislikes):
    graph = [[] for _ in range(n + 1)]
    for a, b in dislikes:
        graph[a].append(b)
        graph[b].append(a)
    color = [-1] * (n + 1)
    def dfs(u, c):
        color[u] = c
        for v in graph[u]:
            if color[v] == c:
                return False
            if color[v] == -1 and not dfs(v, 1 - c):
                return False
        return True
    for i in range(1, n + 1):
        if color[i] == -1 and not dfs(i, 0):
            return False
    return True
print(possible_bipartition(4, [[1, 2], [1, 3], [2, 4]]))
print(possible_bipartition(3, [[1, 2], [1, 3], [2, 3]]))`),
        o('True'),
        o('False'),
        d(`
Pehla: 1-2, 1-3, 2-4 -> groups {1, 4} aur {2, 3}  (1 ki dushmani 2 aur 3 se, 2 ki 4 se)
Doosra: 1-2, 1-3, 2-3 -> triangle (odd cycle) -> nahi ho sakta
Dhyan: yaha nodes 1..n hain, isliye array size n + 1.
`),
        '## Use 2: Maximum bipartite matching',
        'Maano **applicants** (left) aur **jobs** (right) hain, har applicant kuch jobs ke liye theek hai. **Matching** = kuch (applicant, job) jodiyan jahan koi applicant ya job do baar na aaye. **Maximum matching** = sabse zyada jodiyan.',
        g({ title: 'Applicants aur jobs', n: [['a0', 'Applicant 0', 0, 0, 'client'], ['a1', 'Applicant 1', 0, 1, 'client'], ['a2', 'Applicant 2', 0, 2, 'client'], ['j0', 'Job 0', 2, 0, 'svc'], ['j1', 'Job 1', 2, 1, 'svc'], ['j2', 'Job 2', 2, 2, 'svc']], e: [['a0', 'j0', ''], ['a0', 'j1', ''], ['a1', 'j0', ''], ['a2', 'j1', ''], ['a2', 'j2', '']] }),
        '## Kuhn ka algorithm (augmenting path)',
        'Har left node ke liye koi **free right node** dhundo. Agar jo right node pasand hai wo kisi aur ne le rakha hai, to us **purane owner ko koi aur job** dilane ki koshish karo (recursion). Is "badalne ki chain" ko **augmenting path** kehte hain, jo matching ko ek se badha deta hai.',
        c(`
def max_matching(adj, right_size):
    match_r = [-1] * right_size
    def try_assign(u, seen):
        for v in adj[u]:
            if seen[v]:
                continue
            seen[v] = True
            if match_r[v] == -1 or try_assign(match_r[v], seen):
                match_r[v] = u
                return True
        return False
    count = 0
    for u in range(len(adj)):
        if try_assign(u, [False] * right_size):
            count += 1
    return count, match_r
print(max_matching([[0, 1], [0], [1, 2]], 3))
print(max_matching([[0], [0], [0]], 1))`),
        o('(3, [1, 0, 2])'),
        o('(1, [0])'),
        d(`
adj: applicant0 -> jobs {0, 1}   applicant1 -> {0}   applicant2 -> {1, 2}

u=0: job 0 free -> 0 ko job 0
u=1: job 0 par 0 hai. 0 ko dusri job dilao: 0 -> job 1 free -> 0 ko job 1, 1 ko job 0
u=2: pehle job 1 try: us par 0 hai, 0 ko badalna padega. 0 ka job 0 par 1 hai aur 1 ke paas koi aur job nahi -> ye raasta fail.
     phir job 2 try: free hai -> 2 ko job 2
Matching: job0 <- 1, job1 <- 0, job2 <- 2  => size 3, match_r = [1, 0, 2]

Doosra: teeno applicants sirf job 0 chahte hain -> max matching 1.
`),
        'Har `u` ke liye naya `seen` array banta hai (ek hi chakkar me ek right node ko dobara na dekho). Time `O(V x E)`; bade graphs ke liye **Hopcroft-Karp** `O(E sqrt V)`.',
        '## Konig ka theorem (bonus idea)',
        d(`
Bipartite graph me:
  Maximum matching ka size  ==  Minimum vertex cover ka size
  Maximum independent set   =  V - maximum matching

Matlab: "kam se kam kitne nodes chunon taaki har edge ka koi ek sira chuna ho" ka jawab
bhi matching se mil jata hai (general graph me ye NP-hard hota hai).
`),
        '## Aur kahan milta hai',
        '- **Is Graph Bipartite?**, **Possible Bipartition** (coloring).',
        '- **Maximum Students Taking Exam**, **Assign Tasks/Workers** (matching).',
        '- Domino tiling / chessboard (do colors me board, matching).',
        '- Network flow ka ek special case (source -> left -> right -> sink).',
        '## Interview me kaise bolo',
        '"Relations ko graph banaya. Conflict edges hain to bipartite check se groups ban gaye. Assignment ho to matching, Kuhn se `O(V x E)`." Itna kaafi hai; Hopcroft-Karp ka naam batao.',
        '## Common galtiyan',
        '- `seen` array ko global rakh dena aur har applicant par reset na karna.',
        '- Right side ke index ko left jaisa 0..n-1 samajh lena (alag sizes ho sakte hain).',
        '- Pehle se match hue applicant ko dobara process karna (yahan har left node ek hi baar try hota hai).',
        '- Matching ko "shortest path" ya "independent set" se confuse karna.',
        '- Bipartite check kiye bina matching algorithm chalana.',
      ],
      quiz: [
        ['Possible Bipartition ka matlab graph me?', 'Dislike graph bipartite hai ya nahi', 'Graph connected hai', 'Graph tree hai', 'Shortest path', 'Do groups = 2-coloring.'],
        ['Matching kya hai?', 'Aisi edges ka set jisme koi vertex do baar na aaye', 'Sab edges', 'Cycle', 'Sabse chhota path', 'Har vertex ek hi pair me.'],
        ['Kuhn algorithm kis par based hai?', 'Augmenting paths', 'Dijkstra', 'Topological sort', 'Union-Find', 'Purane match ko badalne wali chain se matching badhti hai.'],
        ['Kuhn ki complexity?', 'O(V x E)', 'O(V + E)', 'O(2^V)', 'O(log V)', 'Har left node par ek DFS.'],
        ['Konig ke theorem me?', 'Max matching = min vertex cover (bipartite)', 'Max matching = shortest path', 'Cycles = matching', 'Sab edges = vertex cover', 'Sirf bipartite graphs ke liye.'],
        ['Bipartition me nodes 1..n ho to array size?', 'n + 1', 'n', 'n - 1', '2n', 'Index 0 bekaar jaata hai.'],
        ['Faster bipartite matching algorithm?', 'Hopcroft-Karp', 'Bellman-Ford', 'Prim', 'Kruskal', 'O(E sqrt V).'],
      ],
    },
  ],
};
