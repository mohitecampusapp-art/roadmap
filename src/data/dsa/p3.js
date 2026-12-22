import { c, o } from './h.js';

export default [
  {
    title: 'Tree data structures',
    topics: ['Tree Data Structures', 'Binary Trees', 'Binary Search Trees', 'AVL Trees', 'B-Trees', 'Heap', 'Tree Traversal', 'In-Order Traversal', 'Pre-Order Traversal', 'Post-Order Traversal', 'Breadth First Search', 'Depth First Search'],
    def: 'A tree is a hierarchical structure of nodes with one root and no cycles. A binary search tree keeps left < node < right, giving O(log n) search when balanced.',
    lines: [
      '## Tree ke terms',
      '- **Root** (upar ka node), **parent/child**, **leaf** (bina child), **height** (root se sabse door leaf tak edges), **depth**. n nodes ke tree mein n-1 edges.',
      c(`
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

#        4
#      /   \\
#     2     6
#    / \\   / \\
#   1   3 5   7
root = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(6, TreeNode(5), TreeNode(7)))`),
      '## Binary tree',
      '- Har node ke max 2 children (left, right). Types: **full**, **complete** (heap mein), **perfect**, **balanced** (height ~ log n).',
      '## Tree traversal: In / Pre / Post-order (DFS)',
      '- **In-order (L, root, R):** BST mein sorted order. **Pre-order (root, L, R):** tree copy/serialize. **Post-order (L, R, root):** delete/evaluate (pehle children).',
      c(`
def inorder(n):   return inorder(n.left) + [n.val] + inorder(n.right) if n else []
def preorder(n):  return [n.val] + preorder(n.left) + preorder(n.right) if n else []
def postorder(n): return postorder(n.left) + postorder(n.right) + [n.val] if n else []

print(inorder(root)); print(preorder(root)); print(postorder(root))`),
      o('[1, 2, 3, 4, 5, 6, 7]'), o('[4, 2, 1, 3, 6, 5, 7]'), o('[1, 3, 2, 5, 7, 6, 4]'),
      '## BFS (level order) aur DFS',
      '- **BFS:** level by level, queue se. **DFS:** gehrai mein pehle, recursion/stack se. Dono O(n).',
      c(`
from collections import deque
def level_order(root):
    out, q = [], deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):
            n = q.popleft(); level.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        out.append(level)
    return out

def height(n): return 0 if not n else 1 + max(height(n.left), height(n.right))
print(level_order(root), height(root))`),
      o('[[4], [2, 6], [1, 3, 5, 7]] 3'),
      '## Binary Search Tree (BST)',
      '- Rule: left subtree < node < right subtree. Search/insert/delete **O(h)**; balanced ho to O(log n), sorted input se insert karne par tree line ban jata hai, O(n).',
      c(`
def insert(n, v):
    if not n: return TreeNode(v)
    if v < n.val: n.left = insert(n.left, v)
    else:         n.right = insert(n.right, v)
    return n

def search(n, v):
    while n and n.val != v:
        n = n.left if v < n.val else n.right
    return n is not None

def is_bst(n, lo=float("-inf"), hi=float("inf")):
    return not n or (lo < n.val < hi and is_bst(n.left, lo, n.val) and is_bst(n.right, n.val, hi))

print(search(root, 5), search(root, 9), is_bst(root))`),
      o('True False True'),
      '- Delete: leaf hatao; ek child ho to usse replace; do children ho to in-order successor (right ka minimum) se replace.',
      '## AVL tree (self-balancing BST)',
      '- Har node par **balance factor = height(L) - height(R)** hamesha -1, 0, 1. Bigadne par **rotations** (LL, RR, LR, RL). Isse height hamesha O(log n), to search/insert/delete guaranteed O(log n).',
      c(`
def rotate_right(y):          # LL case
    x = y.left
    y.left, x.right = x.right, y
    return x                  # x naya root

def rotate_left(x):           # RR case
    y = x.right
    x.right, y.left = y.left, x
    return y`),
      '- LR case: pehle left child par rotate_left, phir node par rotate_right. RL case ulta. (Red-black tree bhi balanced hai, kam rotations; Java TreeMap, C++ map.)',
      '## B-Tree',
      '- Multi-way balanced tree: ek node mein kai keys aur bacche. Height bahut kam, isliye **disk/database** mein kam reads. Detail "Complex data structures" chapter mein.',
      '## Heap',
      '- **Complete binary tree** jisme parent <= children (min-heap) ya >= (max-heap). Array mein store: node i ke children 2i+1 aur 2i+2. push/pop **O(log n)**, min/max dekhna O(1), heapify O(n).',
      c(`
import heapq
h = []
for x in [5, 3, 8, 1]: heapq.heappush(h, x)
print(h[0], heapq.heappop(h), heapq.nsmallest(2, h))

# max-heap: negative values daalo
mh = []; [heapq.heappush(mh, -x) for x in [5, 3, 8]]; print(-mh[0])`),
      o('1 1 [3, 5]'), o('8'),
      '> Tip: tree ke zyadatar problems recursion se hote hain: "left se kya milega, right se kya milega, mujhe kya return karna hai?"',
    ],
    practice: [['Maximum Depth of Binary Tree', 'Easy'], ['Binary Tree Level Order Traversal', 'Medium'], ['Validate Binary Search Tree', 'Medium'], ['Lowest Common Ancestor of a Binary Tree', 'Medium'], ['Kth Smallest Element in a BST', 'Medium']],
  },
  {
    title: 'Graph data structures',
    topics: ['Graph Data Structures', 'Directed Graph', 'Undirected Graph', 'Breadth First Search', 'Depth First Search', 'Shortest Path Algorithms', "Dijkstra's Algorithm", 'Bellman-Ford Algorithm', 'A* Algorithm', 'Minimum Spanning Tree', "Prim's Algorithm", "Kruskal's Algorithm"],
    def: 'A graph is a set of vertices connected by edges. It can be directed or undirected, weighted or unweighted. BFS and DFS traverse it in O(V + E), and algorithms like Dijkstra and Kruskal solve shortest-path and spanning-tree problems.',
    lines: [
      '## Graph kya hai',
      '- **Vertex (node)** aur **edge** ka set. **Undirected:** edge dono taraf (dosti). **Directed:** ek taraf (follow). **Weighted:** edge par cost (distance). Social network, maps, dependencies sab graphs hain.',
      '- Store: **adjacency list** (har node ke neighbours, space O(V + E), common) ya **adjacency matrix** (V x V, dense graph ke liye).',
      c(`
from collections import defaultdict
undirected = defaultdict(list)
for a, b in [(0, 1), (0, 2), (1, 3), (2, 3)]:
    undirected[a].append(b); undirected[b].append(a)

directed = defaultdict(list)
for a, b in [(0, 1), (1, 2), (0, 2)]:
    directed[a].append(b)                    # sirf a -> b
print(dict(undirected))`),
      o('{0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2]}'),
      '## Breadth First Search (BFS)',
      '- Queue se level by level. Unweighted graph mein **shortest path** deta hai.',
      c(`
from collections import deque
def bfs(g, start):
    seen, order, q = {start}, [], deque([start])
    while q:
        u = q.popleft(); order.append(u)
        for v in g[u]:
            if v not in seen: seen.add(v); q.append(v)
    return order

print(bfs(undirected, 0))`),
      o('[0, 1, 2, 3]'),
      '## Depth First Search (DFS)',
      c(`
def dfs(g, u, seen=None):
    seen = seen if seen is not None else set()
    seen.add(u)
    for v in g[u]:
        if v not in seen: dfs(g, v, seen)
    return seen

print(sorted(dfs(undirected, 0)))`),
      o('[0, 1, 2, 3]'),
      '- DFS ke use: cycle detect, connected components, topological sort, path exist. Dono O(V + E).',
      '## Topological sort (directed acyclic graph)',
      c(`
from collections import deque
def topo(n, edges):                    # Kahn algorithm
    g, indeg = [[] for _ in range(n)], [0] * n
    for a, b in edges: g[a].append(b); indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    out = []
    while q:
        u = q.popleft(); out.append(u)
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return out if len(out) == n else []        # [] matlab cycle

print(topo(4, [(0, 1), (0, 2), (1, 3), (2, 3)]))`),
      o('[0, 1, 2, 3]'),
      '## Shortest path: Dijkstra',
      '- **Non-negative weights** ke liye. Min-heap se hamesha sabse paas ka node nikalo. **O((V + E) log V)**.',
      c(`
import heapq
def dijkstra(g, src):                      # g[u] = [(v, w), ...]
    dist = {src: 0}
    h = [(0, src)]
    while h:
        d, u = heapq.heappop(h)
        if d > dist.get(u, float("inf")): continue
        for v, w in g[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd; heapq.heappush(h, (nd, v))
    return dist

g = {"A": [("B", 1), ("C", 4)], "B": [("C", 2), ("D", 5)], "C": [("D", 1)], "D": []}
print(dijkstra(g, "A"))`),
      o("{'A': 0, 'B': 1, 'C': 3, 'D': 4}"),
      '## Bellman-Ford',
      '- **Negative weights** chalte hain, aur negative cycle detect karta hai. V-1 baar saare edges relax karo. **O(V * E)**.',
      c(`
def bellman_ford(n, edges, src):             # edges = (u, v, w)
    dist = [float("inf")] * n; dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]: dist[v] = dist[u] + w
    for u, v, w in edges:
        if dist[u] + w < dist[v]: return None    # negative cycle
    return dist

print(bellman_ford(3, [(0, 1, 4), (0, 2, 5), (1, 2, -2)], 0))`),
      o('[0, 4, 2]'),
      '## A* algorithm',
      '- Dijkstra jaisa, par priority = **g (ab tak ka cost) + h (target tak ka andaaza, heuristic)**. Heuristic kabhi zyada nahi hona chahiye (admissible), jaise grid mein Manhattan distance. Maps/games mein fast.',
      c(`
import heapq
def astar(grid, s, t):                       # 0 = khula, 1 = deewar
    h = lambda p: abs(p[0] - t[0]) + abs(p[1] - t[1])
    pq, best = [(h(s), 0, s)], {s: 0}
    while pq:
        f, g, u = heapq.heappop(pq)
        if u == t: return g
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            v = (u[0] + dr, u[1] + dc)
            if 0 <= v[0] < len(grid) and 0 <= v[1] < len(grid[0]) and not grid[v[0]][v[1]]:
                if g + 1 < best.get(v, 1e9):
                    best[v] = g + 1; heapq.heappush(pq, (g + 1 + h(v), g + 1, v))
    return -1

print(astar([[0, 0, 0], [1, 1, 0], [0, 0, 0]], (0, 0), (2, 0)))`),
      o('6'),
      '## Minimum Spanning Tree (MST)',
      '- Connected weighted graph ke saare nodes ko jodne wala subset jisme **cycle na ho aur total weight minimum** ho (V-1 edges). Use: network/cable design.',
      '- **Kruskal:** edges ko weight se sort karo, jo cycle na banaye wo lo (Union-Find se check). O(E log E).',
      c(`
def kruskal(n, edges):                      # edges = (w, u, v)
    parent = list(range(n))
    def find(x):
        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
        return x
    total = 0
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru != rv: parent[ru] = rv; total += w
    return total

print(kruskal(4, [(1, 0, 1), (3, 1, 2), (4, 0, 2), (2, 2, 3)]))`),
      o('6   # edges 1 + 2 + 3'),
      '- **Prim:** ek node se shuru, har baar tree se judne wali sabse sasti edge (min-heap) lo. O(E log V). Dense graph mein Prim, sparse mein Kruskal.',
      c(`
import heapq
def prim(g, start=0):                        # g[u] = [(v, w)]
    seen, h, total = set(), [(0, start)], 0
    while h and len(seen) < len(g):
        w, u = heapq.heappop(h)
        if u in seen: continue
        seen.add(u); total += w
        for v, wt in g[u]:
            if v not in seen: heapq.heappush(h, (wt, v))
    return total

g = {0: [(1, 1), (2, 4)], 1: [(0, 1), (2, 3)], 2: [(0, 4), (1, 3), (3, 2)], 3: [(2, 2)]}
print(prim(g))`),
      o('6'),
      '> Tip: unweighted shortest path -> BFS. Non-negative weights -> Dijkstra. Negative weights -> Bellman-Ford. Grid + target -> A*. Sab nodes sasta jodna -> MST. Dependencies order -> topological sort.',
    ],
    practice: [['Number of Islands', 'Medium'], ['Clone Graph', 'Medium'], ['Course Schedule', 'Medium'], ['Network Delay Time', 'Medium'], ['Min Cost to Connect All Points', 'Medium']],
  },
];
