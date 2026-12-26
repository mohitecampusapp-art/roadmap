import { d, g } from '../../../deep/h.js';

// Module 9-11: trees, heaps, graphs
const TREE = g({ title: 'Example tree (is lesson ke saare dry run isi par)', n: [['n1', '1', 1, 0, 'client'], ['n2', '2', 0, 1, 'svc'], ['n3', '3', 2, 1, 'svc'], ['n4', '4', 0, 2, 'db'], ['n5', '5', 1, 2, 'db']], e: [['n1', 'n2', 'left', ''], ['n1', 'n3', 'right', ''], ['n2', 'n4', '', ''], ['n2', 'n5', '', '']] });

export default {
  m9l1: {
    top: [
      '## Pakki definition',
      '- **Tree:** nodes aur edges ka **connected, acyclic** structure; ek **root**, har doosre node ka ek hi **parent**.',
      '- **Binary tree:** har node ke **zyada se zyada 2 bachche** (left, right).',
      '- **Height:** root se sabse door leaf tak ke edges (ya nodes; problem me dekho). **Depth:** root se us node tak. **Leaf:** jiske bachche nahi.',
      '- Balanced tree me height ~ `log n`; skewed (ek taraf jhuka) me `n`.',
    ],
    add: [
      TREE,
      '## Dry run: height recursion (nodes ginkar)',
      d(`
height(None) = 0
height(4) = 1 + max(0, 0) = 1        height(5) = 1
height(2) = 1 + max(h(4), h(5)) = 2
height(3) = 1
height(1) = 1 + max(h(2)=2, h(3)=1) = 3
`),
      '## Common galtiyan',
      '- Height ko edges ya nodes me ginna: problem ki definition dekho.',
      '- Skewed tree par recursion depth `n` ho sakti hai (stack overflow).',
    ],
  },
  m9l2: {
    top: [
      '## Pakki definition',
      '- **DFS traversal:** ek shakha me jitna gehra ja sako jao, phir wapas. Teen order (root ko kab visit karte ho):',
      '- **Preorder:** root, left, right.   **Inorder:** left, root, right.   **Postorder:** left, right, root.',
      '- **BST ka inorder = sorted order.** Time O(n), space O(h) (recursion stack).',
    ],
    add: [
      TREE,
      '## Dry run: teeno traversals',
      d(`
Preorder  (root pehle):  1 -> 2 -> 4 -> 5 -> 3
Inorder   (root beech):  4 -> 2 -> 5 -> 1 -> 3
Postorder (root last):   4 -> 5 -> 2 -> 3 -> 1

Inorder ka call flow:
inorder(1): inorder(2): inorder(4): -  visit 4  -
                         visit 2
                         inorder(5): visit 5
            visit 1
            inorder(3): visit 3
`),
      '## Common galtiyan',
      '- `None` par turant return (base case) bhoolna.',
      '- Iterative inorder me stack: left ki taraf jitna ja sako push, pop karke visit, phir right.',
    ],
  },
  m9l3: {
    top: [
      '## Pakki definition',
      '- **BFS / level-order:** tree ko **level by level** (upar se neeche, har level left se right) visit karna, **queue** ke saath.',
      '- **Trick:** har level ke shuru me `size = len(queue)`, utne hi nodes nikalo; wahi ek level.',
    ],
    add: [
      TREE,
      '## Dry run: level order',
      d(`
queue = [1]
Level 1: size=1  pop 1 -> bachche 2,3 queue me    level=[1]       queue=[2,3]
Level 2: size=2  pop 2 -> 4,5 add | pop 3 -> -    level=[2,3]     queue=[4,5]
Level 3: size=2  pop 4 | pop 5                    level=[4,5]     queue=[]
Jawab [[1], [2,3], [4,5]]      Time O(n), space O(w) (w = sabse chauda level)
`),
      '## Common galtiyan',
      '- Level size loop shuru hone se **pehle** nikalo (loop ke andar queue badalti rehti hai).',
      '- Right side view = har level ka aakhri node; zigzag = alternate level reverse.',
    ],
  },
  m9l4: {
    top: [
      '## Pakki definition',
      '- **BST (Binary Search Tree):** har node ke liye **left subtree ke sab values < node < right subtree ke sab values**.',
      '- Search/insert/delete **O(h)**: balanced me O(log n), skewed (sorted insert) me O(n).',
      '- **Validate BST:** sirf bachchon se compare karna kaafi nahi; har node ke liye `(low, high)` range pass karo.',
    ],
    add: [
      '## Dry run: insert 5, 3, 7, 2, 4 aur search 4',
      d(`
insert 5          5
insert 3          5          3 < 5 -> left
                 /
                3
insert 7          5          7 > 5 -> right
                 / \\
                3   7
insert 2, 4         5        2 < 5, 2 < 3 -> 3 ka left
                  /   \\      4 < 5, 4 > 3 -> 3 ka right
                 3     7
                / \\
               2   4

search 4:  5 (4 < 5 left) -> 3 (4 > 3 right) -> 4 mil gaya   (3 steps)
Inorder = 2 3 4 5 7  (sorted)
`),
      '## Dry run: delete ke teen case',
      d(`
leaf (2):           seedha hata do
ek bachcha wala:    node ko uske bachche se replace karo
do bachche (5):     right subtree ka minimum (inorder successor) ya left ka max se value badlo,
                    phir wo successor delete karo
`),
      '## Common galtiyan',
      '- Validate me `left.val < node.val` kaafi nahi: neeche ke levels par bhi range tootni nahi chahiye.',
      '- Duplicates ka niyam pehle tay karo (left, right ya count).',
    ],
  },
  m9l5: {
    top: [
      '## Pakki definition',
      '- **Recursive tree thinking:** har node par socho "mere left aur right se kya aa raha hai, main kya return karun?". Zyadatar sawal ek `dfs(node)` me khatam.',
      '- **LCA (lowest common ancestor):** do nodes ka sabse neeche ka common ancestor.',
      '- **Diameter:** tree me sabse lamba raasta (edges). Har node par `left_height + right_height` ka max.',
    ],
    add: [
      TREE,
      '## Dry run: LCA(4, 5)',
      d(`
lca(1): left = lca(2), right = lca(3)
  lca(2): left = lca(4) -> 4 mila,  right = lca(5) -> 5 mila
          dono taraf mile => 2 hi LCA   (return 2)
  lca(3): kuch nahi -> None
lca(1): left = 2, right = None => jo mila wahi return -> 2
Jawab 2
`),
      '## Dry run: diameter',
      d(`
node 4: h=1   node 5: h=1   node 3: h=1
node 2: left=1 right=1  -> raasta 2 edges (4-2-5)   h = 2
node 1: left=2 right=1  -> raasta 3 edges (4-2-1-3) best = 3   h = 3
Jawab 3
(Diameter root se hokar nahi bhi guzar sakta; isliye har node par best update.)
`),
      '## Dry run: invert tree',
      d(`
invert(1): swap(left, right) -> 1 ke bachche (3, 2)
  invert(3) , invert(2) (2 ke bachche 4,5 -> 5,4)
Mirror: 1 / (3, 2) / 2 ke neeche (5, 4)
`),
      '## Common galtiyan',
      '- Diameter me return `height` karo, par answer ko alag variable me update karo.',
      '- LCA me "node mila to return node" pehle likho, phir left/right combine.',
    ],
  },
  m10l1: {
    top: [
      '## Pakki definition',
      '- **Heap:** **complete binary tree** (array me bina gap) jisme har node parent se **bada (max-heap)** ya **chhota (min-heap)** hota hai. Sirf **root** (min/max) turant milta hai, poora sorted nahi.',
      '- **Array index:** parent `(i-1)//2`, bachche `2i+1`, `2i+2`.',
      '- **Operations:** peek O(1), push O(log n) (sift up), pop O(log n) (sift down), build-heap O(n).',
    ],
    add: [
      '## Dry run: min-heap [1, 3, 2, 7, 4] me push(0) aur pop()',
      d(`
Tree:        1
           /   \\
          3     2
         / \\
        7   4

push(0):  array [1,3,2,7,4,0], 0 ka index 5, parent index 2 (value 2): 0 < 2 swap
          [1,3,0,7,4,2]   0 ka index 2, parent index 0 (value 1): 0 < 1 swap
          [0,3,1,7,4,2]   root ban gaya. Sift up khatam.

pop():    root 0 nikalo. Aakhri (2) ko root par: [2,3,1,7,4]
          sift down: bachche 3, 1 -> chhota 1; 2 > 1 swap -> [1,3,2,7,4]
          2 ke bachche nahi bache -> ruk.   Min-heap [1,3,2,7,4]
`),
      '## Common galtiyan',
      '- Python `heapq` sirf **min-heap**; max-heap ke liye values ko negative (`-x`) karke daalo.',
      '- Heap me search O(n) hai; sorted order chahiye to repeated pop (heap sort O(n log n)).',
    ],
  },
  m10l2: {
    top: [
      '## Pakki definition',
      '- **Top K largest:** size-`k` ka **min-heap** rakho. Naya element heap ke min se bada ho to min hata kar daalo. End me heap me top K; root = K-th largest. **O(n log k)**.',
      '- **Merge K sorted lists:** har list ka current head heap me; sabse chhota nikalo, usi list ka agla daalo. **O(N log k)**.',
    ],
    add: [
      '## Dry run: K-th largest, a = [3,2,1,5,6,4], k = 2',
      d(`
x=3  push           heap [3]
x=2  push           heap [2,3]
x=1  push, size 3 > 2 -> chhota 1 pop      heap [2,3]
x=5  push, pop 2                           heap [3,5]
x=6  push, pop 3                           heap [5,6]
x=4  push, pop 4                           heap [5,6]
K-th largest = heap[0] = 5     (top 2 = 6, 5)
`),
      '## Dry run: merge [1,4], [2,5], [3]',
      d(`
heap shuru: (1, L0) (2, L1) (3, L2)
pop 1 -> out [1]          L0 ka agla 4 push
pop 2 -> out [1,2]        L1 ka agla 5 push
pop 3 -> out [1,2,3]      L2 khatam
pop 4 -> out [1,2,3,4]    L0 khatam
pop 5 -> out [1,2,3,4,5]
`),
      '## Common galtiyan',
      '- Tuples me tie hone par next field compare hoti hai (ListNode comparable nahi): `(val, index, node)` rakho.',
      '- Top K smallest ke liye max-heap (negative values).',
    ],
  },
  m10l3: {
    top: [
      '## Pakki definition',
      '- **Two heaps:** chhoti aadhi values ka **max-heap (low)** aur badi aadhi ka **min-heap (high)**. Sizes barabar ya ek ka farak. Median hamesha dono ke roots se milta hai.',
      '- `addNum` O(log n), `findMedian` O(1).',
    ],
  },
  m11l1: {
    top: [
      '## Pakki definition',
      '- **Graph `G = (V, E)`:** vertices (nodes) aur edges. **Directed** (edge ek taraf) ya **undirected**; **weighted** ya unweighted.',
      '- **Adjacency list:** `graph[u] = [neighbors]`. Space O(V + E), neighbors dhundhna tez. Zyadatar problems ke liye default.',
      '- **Adjacency matrix:** `V x V` table; edge check O(1), space O(V^2) (dense graph ke liye).',
      '- **Tree = connected graph jisme cycle nahi.**',
    ],
    add: [
      '## Dry run: edges (0-1) (0-2) (1-2) (2-3) se adjacency list',
      g({ title: 'Undirected graph', n: [['a', '0', 0, 0, 'client'], ['b', '1', 1, 0, 'svc'], ['c', '2', 1, 1, 'svc'], ['e', '3', 2, 1, 'db']], e: [['a', 'b', '', ''], ['a', 'c', '', ''], ['b', 'c', '', ''], ['c', 'e', '', '']] }),
      d(`
edge (0,1): g[0] = [1]            g[1] = [0]
edge (0,2): g[0] = [1,2]          g[2] = [0]
edge (1,2): g[1] = [0,2]          g[2] = [0,1]
edge (2,3): g[2] = [0,1,3]        g[3] = [2]

g = {0:[1,2], 1:[0,2], 2:[0,1,3], 3:[2]}
Undirected me har edge dono taraf jodna zaroori (directed me sirf u -> v).
`),
      '## Common galtiyan',
      '- Undirected edge sirf ek taraf jodna.',
      '- Disconnected graph me ek hi source se BFS/DFS sab nodes nahi dekhta; sab nodes par loop.',
    ],
  },
  m11l2: {
    top: [
      '## Pakki definition',
      '- **BFS:** source se **level by level** (pehle sab 1-step door, phir 2-step...). Queue + `visited`.',
      '- **Unweighted graph me BFS pehli baar jis node ko dekhta hai wahi shortest path (edges ki ginti me)** hota hai.',
      '- Time O(V + E).',
    ],
    add: [
      '## Dry run: 0 se 3 tak shortest path  (g = {0:[1,2], 1:[0,2], 2:[0,1,3], 3:[2]})',
      d(`
queue=[0]  dist={0:0}
pop 0: neighbors 1,2 naye   dist 1:1, 2:1     queue=[1,2]
pop 1: neighbors 0,2 dono visited             queue=[2]
pop 2: neighbors 0,1 visited, 3 naya  dist 3:2  queue=[3]
pop 3: mil gaya
Shortest = 2 edges  (0 -> 2 -> 3)
`),
      '## Grid ko graph samjho',
      d(`
Har cell ek node; neighbors = up, down, left, right (agar grid ke andar aur deewar nahi).
dirs = [(1,0), (-1,0), (0,1), (0,-1)]
Shortest path in maze = isi grid par BFS, dist[r][c] = dist[parent] + 1
`),
      '## Common galtiyan',
      '- `visited` ko **queue me daalte waqt** mark karo (pop par nahi), warna ek node kai baar queue me.',
      '- Weighted edges par BFS galat; wahan Dijkstra.',
    ],
  },
  m11l3: {
    top: [
      '## Pakki definition',
      '- **DFS:** ek raaste par jitna gehra ja sako jao, phir backtrack. Recursion ya explicit stack. Time O(V + E).',
      '- **Connected components / islands:** har unvisited node se DFS karo aur count badhao.',
      '- **Cycle detection:** undirected me visited neighbor jo parent nahi hai; directed me "abhi recursion stack me" wala node.',
    ],
    add: [
      '## Dry run: Number of Islands',
      d(`
grid:
1 1 0
0 1 0
0 0 1

scan (0,0): land (1) -> count = 1, DFS se connected land "sink" (0 kar do):
  (0,0) -> (0,1) -> (1,1)      ab grid:  0 0 0 / 0 0 0 / 0 0 1
scan baaki cells: 0 hi 0 ... (2,2) land -> count = 2, DFS: sirf (2,2)
Jawab 2 islands
`),
      '## Dry run: directed cycle (colors)',
      d(`
A -> B -> C -> A
DFS(A): A = grey (processing)
  DFS(B): B grey
    DFS(C): C grey, neighbor A grey ho chuka => CYCLE mila
Agar neighbor black (poora process ho chuka) hota to cycle nahi.
`),
      '## Common galtiyan',
      '- Grid DFS me boundary check (`0 <= r < R`) pehle, phir value check.',
      '- Badi grid par recursion depth ki dikkat: iterative stack ya BFS.',
    ],
  },
  m11l4: {
    top: [
      '## Pakki definition',
      '- **Topological sort:** **DAG** (directed acyclic graph) ke nodes ka aisa order jisme har edge `u -> v` me `u`, `v` se pehle aata hai. Cycle ho to mumkin nahi.',
      '- **Kahn ka algorithm:** indegree 0 wale nodes queue me; nikalte jao aur unke bachchon ki indegree ghatao. Agar sab nodes nikle to order sahi, warna cycle.',
    ],
    add: [
      '## Dry run: edges 0->1, 0->2, 1->3, 2->3',
      g({ title: 'Course dependencies (DAG)', n: [['c0', '0', 0, 1, 'client'], ['c1', '1', 1, 0, 'svc'], ['c2', '2', 1, 2, 'svc'], ['c3', '3', 2, 1, 'db']], e: [['c0', 'c1', ''], ['c0', 'c2', ''], ['c1', 'c3', ''], ['c2', 'c3', '']] }),
      d(`
indegree: 0:0  1:1  2:1  3:2         queue=[0]
pop 0 -> order [0]       1: 1->0 push, 2: 1->0 push        queue=[1,2]
pop 1 -> order [0,1]     3: 2->1                           queue=[2]
pop 2 -> order [0,1,2]   3: 1->0 push                      queue=[3]
pop 3 -> order [0,1,2,3]
Saare 4 nodes nikle => valid order, cycle nahi.
Agar 3 -> 0 bhi hota to 0 ki indegree kabhi 0 na hoti; order me sirf < 4 nodes => cycle.
`),
      '## Common galtiyan',
      '- Order ek se zyada ho sakte hain (0,2,1,3 bhi sahi).',
      '- Output size `V` se kam ho to cycle: "can finish courses?" yahi check.',
    ],
  },
  m11l5: {
    top: [
      '## Pakki definition',
      '- **Dijkstra:** **non-negative** weights ke graph me ek source se sabke liye shortest distance. Greedy: sabse chhoti known distance wala node finalize karo, uske neighbors **relax** karo (`dist[v] = min(dist[v], dist[u] + w)`).',
      '- Min-heap ke saath O((V + E) log V). Negative edges par galat (wahan Bellman-Ford).',
    ],
    add: [
      '## Dry run: A-B 4, A-C 1, C-B 2, B-D 1, C-D 5 (source A)',
      g({ title: 'Weighted graph', n: [['A', 'A', 0, 1, 'client'], ['B', 'B', 1, 0, 'svc'], ['C', 'C', 1, 2, 'svc'], ['D', 'D', 2, 1, 'db']], e: [['A', 'B', '4', ''], ['A', 'C', '1', ''], ['C', 'B', '2', ''], ['B', 'D', '1', ''], ['C', 'D', '5', '']] }),
      d(`
dist: A=0, B=inf, C=inf, D=inf        heap=[(0,A)]
pop A(0):  B = 0+4 = 4,  C = 0+1 = 1                       heap=[(1,C),(4,B)]
pop C(1):  B: 1+2 = 3 < 4 -> 3 (sudhar),  D: 1+5 = 6      heap=[(3,B),(4,B),(6,D)]
pop B(3):  D: 3+1 = 4 < 6 -> 4                             heap=[(4,B),(4,D),(6,D)]
pop B(4):  purana entry (4 > dist[B]=3) -> skip
pop D(4):  final
Jawab: A=0, C=1, B=3, D=4   (A -> C -> B -> D)
`),
      '## Common galtiyan',
      '- Heap me purane (stale) entries aate hain: pop par `if d > dist[u]: continue`.',
      '- Visited par node ko "pehli baar dekhte hi" final maanna galat; **pop hone par** final hota hai.',
    ],
  },
};
