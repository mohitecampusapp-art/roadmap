import { c, d, g } from '../../../deep/h.js';

// English version of module m11. Positional: order = tools/en-dump.mjs m11. null = keep original.
export default [
  /* 0 */ 'Representation, BFS, DFS, islands, components, cycle detection, topological sort and Dijkstra.',
  /* 1 */ 'What a graph is and how to store it in code',
  /* 2 */ '## Precise definition',
  /* 3 */ '- **Graph `G = (V, E)`:** vertices (nodes) and edges. **Directed** (an edge goes one way) or **undirected**; **weighted** or unweighted.',
  /* 4 */ '- **Adjacency list:** `graph[u] = [neighbors]`. Space O(V + E), finding neighbours is fast. The default for most problems.',
  /* 5 */ '- **Adjacency matrix:** a `V x V` table; edge check O(1), space O(V^2) (for dense graphs).',
  /* 6 */ '- **Tree = a connected graph with no cycle.**',
  /* 7 */ 'A tree is a special graph (no cycle, one root). In a graph any node can be connected to any other, and cycles can exist. A social network (people = nodes, friendship = edges), maps (places = nodes, roads = edges), web pages, dependencies: all are graphs.',
  /* 8 */ '- **Weighted:** an edge carries a cost (distance, price). **Unweighted:** all edges are equal.',
  /* 9 */ '- **Degree:** the edges attached to a node. **Path:** a route of nodes. **Cycle:** it ends where it started.',
  /* 10 */ g({ title: 'A small undirected graph', n: [['a', '0', 0, 1, 'hl'], ['b', '1', 1, 0, 'svc'], ['d', '2', 1, 2, 'svc'], ['e', '3', 2, 1, 'svc']], e: [['a', 'b', '', 'b'], ['a', 'd', '', 'b'], ['b', 'e', '', 'b'], ['d', 'e', '', 'b']] }),
  /* 11 */ '- **Adjacency list:** each node comes with the list of its neighbours. Space **O(V + E)**. Used in most problems (sparse graphs).',
  /* 12 */ '- **Adjacency matrix:** a V x V table, `m[u][v] = 1` if there is an edge. Space **O(V^2)**; edge check O(1), but fine only for dense graphs.',
  /* 13 */ c(`
from collections import defaultdict
edges = [(0, 1), (0, 2), (1, 3), (2, 3)]
adj = defaultdict(list)
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)            # undirected: both ways
print(dict(adj))

d = defaultdict(list)           # for directed, only one way
for u, v in edges: d[u].append(v)
print(dict(d))
`),
  /* 14 */ 'When a problem has words like "connected", "network", "islands", "dependencies", "shortest path", "in how many steps can we reach", "friends", think graph. Treat a grid as a graph too: every cell is a node, and its 4 adjacent cells are its neighbours.',
  /* 15 */ '## Two traversals, everything else builds on them',
  /* 16 */ '**BFS** (queue, level by level) and **DFS** (stack/recursion, deep first). All later algorithms are built on these. A graph can have cycles, so always keep a **visited set** or you loop forever.',
  /* 17 */ d(`
edge (0,1): g[0] = [1]            g[1] = [0]
edge (0,2): g[0] = [1,2]          g[2] = [0]
edge (1,2): g[1] = [0,2]          g[2] = [0,1]
edge (2,3): g[2] = [0,1,3]        g[3] = [2]

g = {0:[1,2], 1:[0,2], 2:[0,1,3], 3:[2]}
In an undirected graph you must add every edge both ways (in a directed one only u -> v).
`),
  /* 18 */ '## Common mistakes',
  /* 19 */ '- Adding an undirected edge in only one direction.',
  /* 20 */ '- In a disconnected graph BFS/DFS from one source does not see every node; loop over all nodes.',
  /* 21 */ 'The best representation for a sparse graph?',
  /* 22 */ 'Only a set',
  /* 23 */ 'How do you store an undirected edge (u, v) in the list?',
  /* 24 */ 'Only in u',
  /* 25 */ 'Only in v',
  /* 26 */ 'v in adj[u] and u in adj[v].',
  /* 27 */ 'Why a visited set in graph traversal?',
  /* 28 */ 'To avoid an infinite loop on cycles',
  /* 29 */ 'Only to increase speed',
  /* 30 */ 'For sorting',
  /* 31 */ 'To save memory',
  /* 32 */ 'BFS: shortest path (unweighted) and grids',
  /* 33 */ '## Precise definition',
  /* 34 */ '- **BFS:** from the source **level by level** (first everything 1 step away, then 2 steps...). Queue + `visited`.',
  /* 35 */ '- **In an unweighted graph, the first time BFS sees a node is the shortest path to it (in number of edges).**',
  /* 36 */ '## Why BFS gives the shortest path',
  /* 37 */ 'BFS first visits the nodes 1 step from the source, then 2 steps, then 3... So when a node is first found, it was found in the **fewest steps** (if all edges have the same weight). Template: queue + visited, and keep the distance along.',
  /* 38 */ 'Time **O(V + E)**, space O(V). Never push a visited node into the queue again (mark it when you push, not when you pop).',
  /* 39 */ 'Do the bounds check **first** (`0 <= nr < R`), then access the grid, otherwise you get an index error.',
  /* 40 */ 'In problems like rotting oranges, "nearest 0", fire spread, **put all the sources into the queue together at the start** (distance 0). BFS itself makes every cell reached from its nearest source.',
  /* 41 */ '## When BFS',
  /* 42 */ 'Minimum steps / shortest path (unweighted), level-wise work, "nearest" things. BFS is wrong on a **weighted** graph; use Dijkstra there (lesson 5).',
  /* 43 */ d(`
queue=[0]  dist={0:0}
pop 0: neighbors 1,2 new   dist 1:1, 2:1     queue=[1,2]
pop 1: neighbors 0,2 both visited             queue=[2]
pop 2: neighbors 0,1 visited, 3 new  dist 3:2  queue=[3]
pop 3: found
Shortest = 2 edges  (0 -> 2 -> 3)
`),
  /* 44 */ '## See the grid as a graph',
  /* 45 */ d(`
Every cell is a node; neighbors = up, down, left, right (if inside the grid and not a wall).
dirs = [(1,0), (-1,0), (0,1), (0,-1)]
Shortest path in a maze = BFS on this grid, dist[r][c] = dist[parent] + 1
`),
  /* 46 */ '## Common mistakes',
  /* 47 */ '- Mark `visited` **when pushing into the queue** (not on pop), or one node enters the queue many times.',
  /* 48 */ '- BFS is wrong on weighted edges; use Dijkstra there.',
  /* 49 */ 'When does BFS give the shortest path?',
  /* 50 */ 'When all edges have the same weight',
  /* 51 */ 'Always',
  /* 52 */ 'Layer-by-layer exploration is shortest in the number of steps.',
  /* 53 */ 'Always O(V^2)',
  /* 54 */ 'Each node and edge once.',
  /* 55 */ 'What do you do in multi-source BFS?',
  /* 56 */ 'Put all the sources into the queue at the start',
  /* 57 */ 'A separate BFS from each source',
  /* 58 */ 'Apply DFS',
  /* 59 */ 'Sort',
  /* 60 */ 'This way every cell is reached from its nearest source.',
  /* 61 */ 'When should visited be marked?',
  /* 62 */ 'Never',
  /* 63 */ 'Otherwise the same node can enter the queue many times.',
  /* 64 */ 'DFS: islands, components and cycle detection',
  /* 65 */ '## Precise definition',
  /* 66 */ '- **DFS:** go as deep as you can along one path, then backtrack. Recursion or an explicit stack. Time O(V + E).',
  /* 67 */ '- **Connected components / islands:** run DFS from every unvisited node and increase the count.',
  /* 68 */ '- **Cycle detection:** in an undirected graph, a visited neighbour that is not the parent; in a directed graph, a node that is "currently on the recursion stack".',
  /* 69 */ 'Start at a node; if you find an unvisited neighbour go to it (recursion), otherwise go back. A visited set is necessary. Time O(V + E).',
  /* 70 */ 'In a grid `"1"` is land and `"0"` is water. Count the connected pieces of land (islands). Run DFS on every unvisited `1` and turn the whole island into "0" (flood fill); every time a DFS starts, count +1.',
  /* 71 */ 'Time O(R*C), space O(R*C) for recursion in the worst case. If you may not modify the input, use a separate visited set.',
  /* 72 */ 'How many separate connected groups there are in an undirected graph. DFS from every unvisited node, increase the count.',
  /* 73 */ 'In DFS, if you meet an already visited neighbour that is **not my parent**, there is a cycle (going back to the parent is reusing the same edge, not a cycle).',
  /* 74 */ '## BFS vs DFS: when',
  /* 75 */ '- Components, islands, cycle, "is it reachable", path exists: both work, DFS code is shorter.',
  /* 76 */ '- Shortest path (steps): BFS. All paths / backtracking: DFS.',
  /* 77 */ '- On a very deep graph (10^5) recursion can fail: use an iterative stack.',
  /* 78 */ d(`
grid:
1 1 0
0 1 0
0 0 1

scan (0,0): land (1) -> count = 1, DFS "sinks" the connected land (sets it to 0):
  (0,0) -> (0,1) -> (1,1)      grid now:  0 0 0 / 0 0 0 / 0 0 1
scan the other cells: all 0 ... (2,2) is land -> count = 2, DFS: only (2,2)
Answer 2 islands
`),
  /* 79 */ d(`
A -> B -> C -> A
DFS(A): A = grey (processing)
  DFS(B): B grey
    DFS(C): C grey, neighbor A is already grey => CYCLE found
If the neighbor were black (fully processed) there would be no cycle.
`),
  /* 80 */ '## Common mistakes',
  /* 81 */ '- In grid DFS do the boundary check (`0 <= r < R`) first, then the value check.',
  /* 82 */ '- Recursion depth problems on a big grid: use an iterative stack or BFS.',
  /* 83 */ 'What does each DFS represent in number of islands?',
  /* 84 */ 'One whole island',
  /* 85 */ 'One DFS finishes off the whole connected land.',
  /* 86 */ 'Why do we skip the parent in undirected cycle detection?',
  /* 87 */ 'Going back to the parent is the same edge, not a cycle',
  /* 88 */ 'For speed',
  /* 89 */ 'For memory',
  /* 90 */ 'No reason',
  /* 91 */ 'Otherwise every edge would look like a cycle.',
  /* 92 */ 'How do you count components?',
  /* 93 */ 'DFS from every unvisited node and count++',
  /* 94 */ 'Sorting',
  /* 95 */ 'BFS only',
  /* 96 */ 'Every DFS covers one component completely.',
  /* 97 */ 'Always O(V^2)',
  /* 98 */ 'Each node and edge once.',
  /* 99 */ '## Precise definition',
  /* 100 */ '- **Topological sort:** an order of the nodes of a **DAG** (directed acyclic graph) such that for every edge `u -> v`, `u` comes before `v`. Impossible if there is a cycle.',
  /* 101 */ '- **Kahn\'s algorithm:** put the nodes with indegree 0 in a queue; keep popping and reduce the indegree of their children. If every node comes out the order is valid, otherwise there is a cycle.',
  /* 102 */ 'Courses have prerequisites: courses 1 and 2 before course 3, and 0 before those. You need an order where every course comes after its prerequisites. This is **topological sort** on a **directed graph**. If there is a cycle (A needed for B and B needed for A) no order is possible.',
  /* 103 */ '**In-degree** = the edges coming into a node. A node with in-degree 0 depends on nothing, so start with it. Put it in the output and reduce the in-degree of its neighbours by 1; those that reach 0 go into the queue. If at the end the output has fewer nodes than the total, there is a cycle.',
  /* 104 */ 'Time **O(V + E)**. This is the solution to **Course Schedule I/II**.',
  /* 105 */ '## With DFS too',
  /* 106 */ 'In DFS, after all descendants of a node are finished, add the node to a list (postorder), then reverse the list. To detect a cycle in a directed graph each node needs 3 states (unvisited, in-progress, done).',
  /* 107 */ '- Build systems (make, Gradle): compile the dependencies first.',
  /* 108 */ '> More than one valid order can exist; as long as the problem says "any valid order", giving one is enough.',
  /* 109 */ d(`
indegree: 0:0  1:1  2:1  3:2         queue=[0]
pop 0 -> order [0]       1: 1->0 push, 2: 1->0 push        queue=[1,2]
pop 1 -> order [0,1]     3: 2->1                           queue=[2]
pop 2 -> order [0,1,2]   3: 1->0 push                      queue=[3]
pop 3 -> order [0,1,2,3]
All 4 nodes came out => valid order, no cycle.
If 3 -> 0 also existed, the indegree of 0 would never be 0; the order would have < 4 nodes => cycle.
`),
  /* 110 */ '## Common mistakes',
  /* 111 */ '- There can be more than one order (0,2,1,3 is also correct).',
  /* 112 */ '- If the output size is less than `V` there is a cycle: that is the "can finish courses?" check.',
  /* 113 */ 'On which graph is topological sort possible?',
  /* 114 */ 'Any graph',
  /* 115 */ 'Only undirected',
  /* 116 */ 'Only weighted',
  /* 117 */ 'If there is a cycle no order can be made.',
  /* 118 */ 'Which nodes go into the queue first in Kahn?',
  /* 119 */ 'Those with in-degree 0',
  /* 120 */ 'Those with max degree',
  /* 121 */ 'Those with no dependency.',
  /* 122 */ 'How do you detect a cycle?',
  /* 123 */ 'The output has fewer nodes than the total',
  /* 124 */ 'The queue is never empty',
  /* 125 */ 'The nodes of a cycle never reach in-degree 0.',
  /* 126 */ 'Each node and edge once.',
  /* 127 */ '## Precise definition',
  /* 128 */ '- **Dijkstra:** shortest distance from one source to all others in a graph with **non-negative** weights. Greedy: finalize the node with the smallest known distance and **relax** its neighbours (`dist[v] = min(dist[v], dist[u] + w)`).',
  /* 129 */ '- With a min-heap O((V + E) log V). Wrong for negative edges (use Bellman-Ford there).',
  /* 130 */ '## Why BFS fails on a weighted graph',
  /* 131 */ 'BFS counts steps, not cost. If the A-B edge costs 100 and A-C-B costs (1 + 1), BFS thinks the direct A-B is shortest. With weights use **Dijkstra**.',
  /* 132 */ 'Distance of the source is 0, the rest infinity. Keep (distance, node) in a min-heap. Pop the node with the smallest distance: its distance is now final (because weights are non-negative). For its neighbours ask "does going through this node make the distance smaller?" (**relaxation**); if yes update it and push to the heap.',
  /* 133 */ c(`
import heapq
def dijkstra(graph, src):
    dist = {src: 0}
    h = [(0, src)]
    while h:
        d, u = heapq.heappop(h)
        if d > dist.get(u, float("inf")):
            continue                          # old (stale) entry
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(h, (nd, v))
    return dist

graph = {"A": [("B", 4), ("C", 1)], "C": [("B", 2), ("D", 5)], "B": [("D", 1)], "D": []}
print(sorted(dijkstra(graph, "A").items()))
`),
  /* 134 */ 'With a heap **O((V + E) log V)**. Dijkstra is **wrong** with negative edges (treating a node as "final" breaks). For negative edges use **Bellman-Ford** (O(V*E), relax all edges V-1 times), which also catches a negative cycle.',
  /* 135 */ '## If you also need the path',
  /* 136 */ 'Keep `parent[v] = u` whenever a distance is updated; build the path by walking back from the end to the source.',
  /* 137 */ 'Connect all nodes with the **lowest total weight** (no cycle). **Kruskal:** sort the edges by weight and take each that does not form a cycle (Union-Find, module 14). **Prim:** start from one node, each time take the cheapest edge that brings in a new node (heap, like Dijkstra).',
  /* 138 */ '- Unweighted: BFS. Non-negative weights: Dijkstra. Negative weights: Bellman-Ford. All pairs: Floyd-Warshall (O(V^3)).',
  /* 139 */ '- Different costs in a grid: Dijkstra with (cost, r, c).',
  /* 140 */ '> Dijkstra = BFS + min-heap. Remember it, and do not forget the "skip the stale entry" line.',
  /* 141 */ d(`
dist: A=0, B=inf, C=inf, D=inf        heap=[(0,A)]
pop A(0):  B = 0+4 = 4,  C = 0+1 = 1                       heap=[(1,C),(4,B)]
pop C(1):  B: 1+2 = 3 < 4 -> 3 (improved),  D: 1+5 = 6     heap=[(3,B),(4,B),(6,D)]
pop B(3):  D: 3+1 = 4 < 6 -> 4                             heap=[(4,B),(4,D),(6,D)]
pop B(4):  old entry (4 > dist[B]=3) -> skip
pop D(4):  final
Answer: A=0, C=1, B=3, D=4   (A -> C -> B -> D)
`),
  /* 142 */ '## Common mistakes',
  /* 143 */ '- The heap gets old (stale) entries: on pop use `if d > dist[u]: continue`.',
  /* 144 */ '- Treating a node as final "the first time it is seen" is wrong; it is final **when popped**.',
  /* 145 */ 'On which graph is Dijkstra correct?',
  /* 146 */ 'Only unweighted',
  /* 147 */ 'Only directed',
  /* 148 */ 'Negative edges break the greedy assumption.',
  /* 149 */ 'What does the heap hold in Dijkstra?',
  /* 150 */ 'Only the node',
  /* 151 */ 'The node with the smallest distance is settled next.',
  /* 152 */ 'What about negative edges?',
  /* 153 */ 'Bellman-Ford handles negative weights and negative cycles.',
  /* 154 */ 'Each edge relaxation costs a heap push O(log V).',
  /* 155 */ 'Which structure does the cycle check in Kruskal MST?',
];
