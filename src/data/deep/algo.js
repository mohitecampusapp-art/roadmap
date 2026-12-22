import { c, d, o } from './h.js';

export default {
  title: 'Algorithms Deep Dive (A to Z)',
  intro: 'DSA ka overview, phir recursion/backtracking, dynamic programming aur graph algorithms ko step-by-step, diagrams aur examples ke saath. Poora DSA roadmap alag "DSA" page par bhi hai.',
  chapters: [
    { title: '1. DSA overview: kya aur kaise', def: 'Data structures and algorithms are ways to organise data and the steps to process it efficiently. They are the core of coding interviews and of writing scalable software.',
      lines: [
        '## Roadmap',
        d(`
 Complexity -> Arrays/Strings -> Hashing -> Two pointers/Window
      |
      v
 Stack/Queue -> Linked List -> Recursion -> Sorting/Searching
      |
      v
 Trees -> Heap -> Graphs -> DP/Greedy -> Patterns
`),
        '- Is app mein **DSA page** (home par DSA button) mein 16 chapters hain, aur **DSA (A to Z)** guide mein 14. Pehle wahan se basics, phir is guide ke deep chapters.',
        '## Data structure chunne ka cheat sheet',
        '- Index se access -> array. Pehle aaya? / count -> hash map/set. Latest pehle -> stack. Line mein -> queue. Min/max baar baar -> heap. Sorted + range -> BST/sorted array. Hierarchy -> tree. Network -> graph. Prefix -> trie. Groups -> union-find.',
        '## Study plan (8 hafte)',
        '- Hafte 1-2: arrays, hashing, two pointers. 3-4: stack/queue, linked list, binary search. 5-6: trees, heap, recursion. 7: graphs. 8: DP + mock interviews.',
        '> Roz 1-2 problems, pattern ke hisaab se; mistakes ki copy rakho.',
      ] },
    { title: '2. Recursion aur Backtracking', def: 'Recursion solves a problem by calling itself on smaller inputs with a base case. Backtracking explores choices recursively and undoes (backtracks) those that lead to dead ends.',
      lines: [
        '## Recursion ke 3 sawal',
        '- 1) **Base case** kya hai? 2) Chhota problem kya hai? 3) Chhote ke answer se bada kaise banega?',
        d(`
 factorial(4)
   -> 4 * factorial(3)
          -> 3 * factorial(2)
                 -> 2 * factorial(1) = 2 * 1
 stack: 4 calls gehre, phir wapas multiply hote hue`),
        c(`
def fact(n): return 1 if n <= 1 else n * fact(n - 1)
def sum_digits(n): return n if n < 10 else n % 10 + sum_digits(n // 10)
def reverse(s): return s if len(s) <= 1 else reverse(s[1:]) + s[0]
print(fact(5), sum_digits(1234), reverse("abc"))`),
        o('120 10 cba'),
        '## Recursion tree aur complexity',
        '- Ek call mein 2 calls aur depth n -> O(2^n). Memoisation se wahi subproblem dobara nahi -> DP. Depth zyada ho to Python recursion limit (~1000) dhyan rakho.',
        '## Backtracking template',
        d(`
 choose  ->  explore  ->  un-choose
   |            |            |
 path.add    recurse      path.pop
 (pruning: galat dikhe to wahin ruk jao)`),
        c(`
def solve(choices, path, out):
    if is_complete(path): out.append(path[:]); return
    for ch in choices:
        if not valid(ch, path): continue      # prune
        path.append(ch)                        # choose
        solve(choices, path, out)              # explore
        path.pop()                             # un-choose`),
        '## Example 1: Subsets / Permutations',
        c(`
def subsets(a):
    res = []
    def go(i, path):
        if i == len(a): res.append(path[:]); return
        go(i + 1, path)                 # chhodo
        path.append(a[i]); go(i + 1, path); path.pop()    # lo
    go(0, []); return res
print(subsets([1, 2]))`),
        o('[[], [2], [1], [1, 2]]'),
        '## Example 2: N-Queens (n = 4)',
        c(`
def n_queens(n):
    cols, d1, d2, res = set(), set(), set(), []
    board = []
    def go(r):
        if r == n: res.append(board[:]); return
        for col in range(n):
            if col in cols or r - col in d1 or r + col in d2: continue
            cols.add(col); d1.add(r - col); d2.add(r + col); board.append(col)
            go(r + 1)
            cols.remove(col); d1.remove(r - col); d2.remove(r + col); board.pop()
    go(0); return res
print(len(n_queens(4)), n_queens(4)[0])`),
        o('2 [1, 3, 0, 2]'),
        '## Example 3: Combination Sum aur Word Search',
        c(`
def combo_sum(c, t):
    res = []
    def go(i, left, path):
        if left == 0: res.append(path[:]); return
        if left < 0 or i == len(c): return
        path.append(c[i]); go(i, left - c[i], path); path.pop()   # same element dobara
        go(i + 1, left, path)
    go(0, t, []); return res
print(combo_sum([2, 3, 6, 7], 7))`),
        o('[[2, 2, 3], [7]]'),
        '> Pehchan: "saare combinations/permutations/arrangements" -> backtracking. Pruning se bahut speed milti hai.',
      ] },
    { title: '3. Dynamic Programming', def: 'Dynamic programming solves problems with overlapping subproblems and optimal substructure by storing the answers of subproblems, either top-down with memoisation or bottom-up with a table.',
      lines: [
        '## Kab DP',
        '- Sawal "kitne tareeke", "min/max", "possible hai?" aur har step par choice. Recursion mein wahi subproblem baar baar aaye.',
        d(`
 fib(5)
 /     \\
fib(4)  fib(3)   <- fib(3) do baar, fib(2) teen baar...
 / \\     / \\      memoise karo: har n sirf ek baar`),
        '## 5 step recipe',
        '- 1) **State** (dp[i] ka matlab), 2) **Transition** (formula), 3) **Base case**, 4) **Order** (kis ke baad kaun), 5) **Answer** kahan. Phir space optimise.',
        '## Top-down vs bottom-up',
        c(`
from functools import lru_cache
@lru_cache(None)
def climb(n):                         # top-down
    return 1 if n <= 1 else climb(n - 1) + climb(n - 2)

def climb2(n):                        # bottom-up O(1) space
    a, b = 1, 1
    for _ in range(n - 1): a, b = b, a + b
    return b
print(climb(10), climb2(10))`),
        o('89 89'),
        '## 1D DP: House Robber, Coin Change, LIS',
        c(`
def coin_change(coins, amt):
    dp = [0] + [float("inf")] * amt
    for a in range(1, amt + 1):
        for c in coins:
            if c <= a: dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amt] == float("inf") else dp[amt]

import bisect
def lis(a):                                   # O(n log n)
    t = []
    for x in a:
        i = bisect.bisect_left(t, x)
        if i == len(t): t.append(x)
        else: t[i] = x
    return len(t)
print(coin_change([1, 2, 5], 11), lis([10, 9, 2, 5, 3, 7, 101, 18]))`),
        o('3 4'),
        '## 2D DP: LCS, Edit distance, Grid paths',
        c(`
def edit_distance(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1): dp[i][0] = i
    for j in range(len(b) + 1): dp[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1]
            else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
    return dp[-1][-1]

def grid_paths(m, n):
    dp = [[1] * n for _ in range(m)]
    for i in range(1, m):
        for j in range(1, n): dp[i][j] = dp[i-1][j] + dp[i][j-1]
    return dp[-1][-1]
print(edit_distance("kitten", "sitting"), grid_paths(3, 7))`),
        o('3 28'),
        '## Knapsack family',
        c(`
def knapsack(w, v, cap):                 # 0/1
    dp = [0] * (cap + 1)
    for wi, vi in zip(w, v):
        for c in range(cap, wi - 1, -1): dp[c] = max(dp[c], dp[c - wi] + vi)
    return dp[cap]
print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))`),
        o('9'),
        '- Subset sum, partition equal subset, target sum sab knapsack ki family hain.',
        '> Tip: pehle recursion likho, phir memoise, phir table. State kam karna (rolling array) last step.',
      ] },
    { title: '4. Graph Algorithms', def: 'Graph algorithms solve problems on nodes and edges: BFS and DFS traverse, Dijkstra and Bellman-Ford find shortest paths, topological sort orders dependencies, and Union-Find and MST connect components cheaply.',
      lines: [
        '## Graph banana',
        d(`
 Undirected:        Directed + weights:
   A --- B            A --2--> B
   |     |            |        |3
   C --- D            v        v
                      C --1--> D

 adjacency list: A:[B,C]  B:[A,D] ...`),
        c(`
from collections import defaultdict, deque
g = defaultdict(list)
for u, v in [(0, 1), (0, 2), (1, 3), (2, 3)]:
    g[u].append(v); g[v].append(u)`),
        '## BFS: shortest path (unweighted)',
        c(`
def shortest(g, s, t):
    dist, q = {s: 0}, deque([s])
    while q:
        u = q.popleft()
        if u == t: return dist[u]
        for v in g[u]:
            if v not in dist: dist[v] = dist[u] + 1; q.append(v)
    return -1
print(shortest(g, 0, 3))`),
        o('2'),
        '## DFS: components, cycle, paths',
        c(`
def components(n, g):
    seen, count = set(), 0
    for s in range(n):
        if s in seen: continue
        count += 1; stack = [s]
        while stack:
            u = stack.pop()
            if u in seen: continue
            seen.add(u); stack.extend(g[u])
    return count
print(components(5, g))`),
        o('2'),
        '## Topological sort (course schedule)',
        c(`
def can_finish(n, pre):
    g, indeg = [[] for _ in range(n)], [0] * n
    for a, b in pre: g[b].append(a); indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0); seen = 0
    while q:
        u = q.popleft(); seen += 1
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return seen == n
print(can_finish(2, [[1, 0]]), can_finish(2, [[1, 0], [0, 1]]))`),
        o('True False'),
        '## Dijkstra (weights >= 0)',
        c(`
import heapq
def dijkstra(g, s):
    dist, h = {s: 0}, [(0, s)]
    while h:
        d0, u = heapq.heappop(h)
        if d0 > dist[u]: continue
        for v, w in g[u]:
            if d0 + w < dist.get(v, 1e18): dist[v] = d0 + w; heapq.heappush(h, (d0 + w, v))
    return dist
G = {"A": [("B", 2), ("C", 1)], "B": [("D", 3)], "C": [("B", 1), ("D", 5)], "D": []}
print(dijkstra(G, "A"))`),
        o("{'A': 0, 'B': 2, 'C': 1, 'D': 5}"),
        '## Union-Find aur MST (Kruskal)',
        c(`
class DSU:
    def __init__(s, n): s.p = list(range(n))
    def find(s, x):
        while s.p[x] != x: s.p[x] = s.p[s.p[x]]; x = s.p[x]
        return x
    def union(s, a, b):
        a, b = s.find(a), s.find(b)
        if a == b: return False
        s.p[a] = b; return True

def kruskal(n, edges):
    dsu, total = DSU(n), 0
    for w, u, v in sorted(edges):
        if dsu.union(u, v): total += w
    return total
print(kruskal(4, [(1, 0, 1), (3, 1, 2), (4, 0, 2), (2, 2, 3)]))`),
        o('6'),
        '## Kab kaunsa',
        '- Unweighted shortest -> BFS. Weighted >=0 -> Dijkstra. Negative weights -> Bellman-Ford. Order/dependency -> topological sort. Connectivity -> DSU. Minimum cost network -> MST. Grid -> BFS/DFS (islands).',
        '> Number of Islands, Clone Graph, Course Schedule, Network Delay Time interview ke classic hain.',
      ] },
  ],
};
