import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm20',
  title: 'Heap sort, matrix traversal aur Bellman-Ford',
  blurb: 'In-place heap sort, grid par DFS/BFS aur negative weights wala shortest path.',
  lessons: [
    {
      id: 'm20l1', title: 'Heap Sort: heap se in-place sorting', mins: 14,
      def: 'Heap sort builds a max-heap inside the array in O(n), then repeatedly swaps the root (the maximum) with the last unsorted element and sifts the new root down, producing a sorted array in O(n log n) time and O(1) extra space, but it is not stable.',
      lines: [
        '## Heap ko array me kaise rakhte hain',
        'Binary heap ek **complete binary tree** hai, aur use pointer ki jagah seedha array me rakh sakte hain. Index se rishte nikalte hain:',
        d(`
node i ke liye:
  left child   = 2*i + 1
  right child  = 2*i + 2
  parent       = (i - 1) // 2

Max-heap: har parent >= apne dono children
Array  [10, 5, 3, 4, 1]   tree me:
            10
           /  \\
          5    3
         / \\
        4   1
`),
        'Max-heap me **sabse bada element hamesha index 0 par** hota hai. Heap sort isi ka faayda uthata hai.',
        '## Idea: 2 phase',
        '1. **Build heap:** poore array ko max-heap bana lo.',
        '2. **Bar bar sabse bada nikalo:** root (sabse bada) ko array ke **aakhri unsorted jagah** par bhej do, heap ka size 1 chhota karo, aur naye root ko neeche **sift down** karo. n baar karne par array sorted ho jata hai.',
        g({ title: 'Heap sort ke 2 phase', n: [['a', 'Unsorted array', 0, 0, 'client'], ['b', '1. Build max-heap|O(n)', 1, 0, 'svc'], ['c', '2. root <-> last swap', 2, 0, 'hl'], ['d', 'Heap size - 1|sift down root', 3, 0, 'db'], ['e', 'Sorted array', 4, 0, 'ext']], e: [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', ''], ['d', 'c', 'n baar'], ['d', 'e', '']] }),
        '## Sift down: heap theek karne ka kaam',
        'Agar parent apne bade child se chhota hai to usse swap karo, aur wahan se phir neeche dekho. Rukte hain jab parent dono children se bada ho ya children hi na ho.',
        c(`
def sift_down(a, i, n):
    while True:
        l, r, big = 2 * i + 1, 2 * i + 2, i
        if l < n and a[l] > a[big]:
            big = l
        if r < n and a[r] > a[big]:
            big = r
        if big == i:
            return
        a[i], a[big] = a[big], a[i]
        i = big

def heap_sort(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):      # build heap
        sift_down(a, i, n)
    for end in range(n - 1, 0, -1):          # root ko end par bhejo
        a[0], a[end] = a[end], a[0]
        sift_down(a, 0, end)
    return a
print(heap_sort([4, 10, 3, 5, 1]))`),
        o('[1, 3, 4, 5, 10]'),
        d(`
Dry run a = [4, 10, 3, 5, 1], n = 5

Build heap (i = 1, 0):
  i=1: 10 ke bachche 5, 1 -> 10 sabse bada, kuch nahi
  i=0: 4 ke bachche 10, 3 -> 10 bada, swap -> [10, 4, 3, 5, 1]
       4 ke bachche (idx3)=5, (idx4)=1 -> 5 bada, swap -> [10, 5, 3, 4, 1]
Max-heap ready: [10, 5, 3, 4, 1]

Extract:
  end=4: swap(10,1)  [1, 5, 3, 4 | 10]  sift -> [5, 4, 3, 1 | 10]
  end=3: swap(5,1)   [1, 4, 3 | 5, 10]  sift -> [4, 1, 3 | 5, 10]
  end=2: swap(4,3)   [3, 1 | 4, 5, 10]  sift -> [3, 1 | 4, 5, 10]
  end=1: swap(3,1)   [1 | 3, 4, 5, 10]
Sorted: [1, 3, 4, 5, 10]
`),
        '## Build heap O(n) kaise (n log n nahi)',
        'Hum **neeche (aakhri parent) se upar** ki taraf sift down karte hain. Aadhe nodes leaves hain jinhe kuch nahi karna. Ek level upar wale nodes ko sirf 1 step neeche jaana, uske upar 2 step, aur aise. Sab ka sum lagbhag `n` hota hai, `n log n` nahi. Ye bahut poochha jaane wala fact hai.',
        '## Complexity aur properties',
        d(`
Time         O(n log n)  best, average, worst teeno me (data kaisa bhi ho)
Extra space  O(1)        in-place (heapq wale tareeke me O(n))
Stable?      Nahi        barabar elements ka order badal sakta hai
Cache        kamzor      parent-child door door index par, quick sort se slow practice me
`),
        '## Quick sort, merge sort ke mukable',
        d(`
Sort         Worst case   Space   Stable   Kab
-----------  -----------  ------  -------  -----------------------------------
Quick sort   O(n^2)       O(log n) nahi    practice me sabse tez, average O(n log n)
Merge sort   O(n log n)   O(n)     haan    stable chahiye, linked list, external sort
Heap sort    O(n log n)   O(1)     nahi    worst case guarantee + kam memory
`),
        'Heap sort ki guaranteed O(n log n) aur O(1) memory khoobi hai, par practical speed me aksar quick sort jeetta hai. Real libraries me **introsort** hota hai: quick sort chalao, aur gehrai bahut badh jaye to heap sort par switch kar do.',
        '## Python me heapq se kaisa dikhega',
        'Interview me aksar `heapq` se hi kaam chalate hain. Ye heap sort ka hi idea hai, par alag list banti hai (O(n) extra space).',
        c(`
import heapq
def heap_sort_pq(a):
    h = list(a)
    heapq.heapify(h)                    # O(n) me min-heap
    return [heapq.heappop(h) for _ in range(len(h))]
print(heap_sort_pq([4, 10, 3, 5, 1]))`),
        o('[1, 3, 4, 5, 10]'),
        '`heapq` **min-heap** deta hai, isliye pop karne par chhota pehle nikalta hai. In-place sorted array chahiye to upar wala `heap_sort` likhna padta hai. Descending ke liye max-heap ya negative values.',
        '## Interview me kya poochhte hain',
        '- "Heap sort ki complexity aur kyun?" -> build O(n) + n baar sift down O(log n).',
        '- "Stable hai?" -> nahi, kyunki root ko end me swap karte waqt barabar elements ka order bigad sakta hai.',
        '- "k largest elements chahiye, poora sort kyun?" -> size k ka heap, O(n log k).',
        '## Common galtiyan',
        '- Heap size (`n`) ko extract ke baad chhota na karna: sorted hissa dobara heap me aa jata hai.',
        '- Build heap `0` se shuru karna. Aakhri parent `n // 2 - 1` se **ulte** chalo.',
        '- `l < n` ya `r < n` check bhoolna (IndexError).',
        '- Min-heap bana ke ascending sort ki ummeed. In-place ke liye max-heap chahiye.',
      ],
      quiz: [
        ['Heap sort ki time complexity?', 'O(n log n) sabhi cases me', 'O(n^2)', 'O(n)', 'O(log n)', 'Build O(n) aur n baar sift down O(log n).'],
        ['Max-heap me root par kya hota hai?', 'Sabse bada element', 'Sabse chhota element', 'Median', 'Random element', 'Har parent apne children se bada ya barabar hota hai.'],
        ['Array me index i ka left child?', '2*i + 1', '2*i', 'i + 1', 'i // 2', '0-indexed heap me left = 2i+1, right = 2i+2.'],
        ['Build heap kitne time me ho sakta hai?', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)', 'Zyadatar nodes leaves ke paas hain, unhe kam sift down karna padta hai.'],
        ['Heap sort stable hai?', 'Nahi', 'Haan', 'Sirf sorted input par', 'Sirf unique elements par', 'Root ko end par swap karne se barabar elements ka order badal sakta hai.'],
        ['Heap sort ki extra space (in-place)?', 'O(1)', 'O(n)', 'O(log n)', 'O(n log n)', 'Sort array ke andar hi hota hai.'],
        ['Python ka heapq kaisa heap deta hai?', 'Min-heap', 'Max-heap', 'BST', 'Hash heap', 'Isliye max chahiye to negative values rakhte hain.'],
      ],
    },
    {
      id: 'm20l2', title: 'Matrix Traversal: grid par DFS aur BFS', mins: 15,
      def: 'A grid is an implicit graph where every cell connects to its 4 (or 8) neighbours, so matrix traversal means running DFS for connected regions and area and BFS for shortest distance, tracking visited cells and checking bounds, in O(rows x cols) time.',
      lines: [
        '## Grid = graph (bina edges likhe)',
        'Matrix me har cell ek **node** hai aur uske upar, neeche, left, right wale cells **neighbours**. Alag se adjacency list banane ki zaroorat nahi, neighbours index se nikal lete hain. Isliye graph ke saare tareeke (DFS, BFS) grid par seedhe lagte hain. (Direction array aur bounds check Matrix basics me hain.)',
        d(`
Cell (r, c) ke 4 neighbours:  (r-1,c) (r+1,c) (r,c-1) (r,c+1)
8 neighbours (diagonal bhi):  upar ke saath (r-1,c-1) (r-1,c+1) (r+1,c-1) (r+1,c+1)
Sawal me "adjacent" ya "connected" kitni direction ko kehte hain, ye pehle pucho.
`),
        '## Visited kaise rakhein (3 tareeke)',
        '- **Set:** `seen = set()` aur `(r, c)` daalo. Input nahi badalta.',
        '- **Alag matrix:** `seen = [[False]*C for _ in range(R)]`. Tez, par O(R x C) memory.',
        '- **Input me hi mark:** `g[r][c] = "0"`. Memory bachti hai, par original badal jata hai (interview me puchh lo).',
        '## Pattern 1: Flood fill (DFS)',
        'Ek cell se shuru karke us jaise sab connected cells ka rang badlo.',
        c(`
def flood_fill(img, sr, sc, color):
    old = img[sr][sc]
    if old == color:
        return img
    R, C = len(img), len(img[0])
    stack = [(sr, sc)]
    while stack:
        r, c = stack.pop()
        if r < 0 or c < 0 or r >= R or c >= C or img[r][c] != old:
            continue
        img[r][c] = color
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            stack.append((r + dr, c + dc))
    return img
print(flood_fill([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2))`),
        o('[[2, 2, 2], [2, 2, 0], [2, 0, 1]]'),
        'Neeche-right ka `1` badla nahi, kyunki wo sirf diagonal par juda hai aur hum 4 directions le rahe hain. `old == color` ka early return zaroori hai, warna cell dobara dobara push hote rahenge.',
        '## Pattern 2: Region ka area (DFS)',
        'Number of Islands me ginti thi, yahan har island ka **size** nikalte hain aur sabse bada lete hain.',
        c(`
def max_area(g):
    R, C = len(g), len(g[0])
    best = 0
    def area(r, c):
        if r < 0 or c < 0 or r >= R or c >= C or g[r][c] != 1:
            return 0
        g[r][c] = 0
        return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)
    for r in range(R):
        for c in range(C):
            best = max(best, area(r, c))
    return best
print(max_area([[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1], [0, 0, 1, 1]]))`),
        o('5'),
        'Do islands hain: ek me 3 cells, doosre me 5. Sabse bada 5. Time O(R x C), kyunki har cell `g[r][c] = 0` karke ek hi baar count hota hai.',
        '## Pattern 3: Shortest path (BFS)',
        'Maze me start se goal tak **kam se kam kadam**. Har edge ka weight barabar (1) hai, to **BFS** use karo: wo level-by-level (doori ke hisaab se) chalta hai, isliye goal pehli baar milte hi doori sabse chhoti hoti hai.',
        c(`
from collections import deque
def shortest(grid, start, goal):
    R, C = len(grid), len(grid[0])
    q = deque([(start[0], start[1], 0)])
    seen = {start}
    while q:
        r, c, d = q.popleft()
        if (r, c) == goal:
            return d
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 0 and (nr, nc) not in seen:
                seen.add((nr, nc))
                q.append((nr, nc, d + 1))
    return -1
maze = [[0, 0, 0], [1, 1, 0], [0, 0, 0]]
print(shortest(maze, (0, 0), (2, 0)), shortest([[0, 1], [1, 0]], (0, 0), (1, 1)))`),
        o('6 -1'),
        d(`
maze (0 = khula, 1 = deewar):      Raasta (6 kadam):
 0 0 0                             (0,0)->(0,1)->(0,2)
 1 1 0                                          ->(1,2)->(2,2)
 0 0 0                                                   ->(2,1)->(2,0)
Doosra grid me dono raaste deewar se band hain -> -1.
Seen me node queue me daalte hi dalo (nikalte waqt nahi), warna same cell baar baar queue me aata hai.
`),
        '## Pattern 4: Border se shuru karo (reverse thinking)',
        'Kuch sawalon me har cell se dekhne ki jagah **border cells se andar ki taraf** DFS/BFS chalate hain. Jaise "Surrounded Regions" (jo `O` border se juda hai wo safe hai, baaki `X` ban jayenge) aur "Pacific Atlantic Water Flow" (har ocean se ulta chadho). Ek hi baar border se mark karne se O(R x C) me kaam ho jata hai, har cell se alag search nahi karni padti.',
        g({ title: 'Grid sawal: kya chalaun', n: [['q', 'Grid ka sawal', 0, 1, 'client'], ['a', 'Connected region / count / area', 1, 0, 'svc'], ['b', 'Shortest steps (equal weight)', 1, 1, 'svc'], ['c', 'Border se related', 1, 2, 'svc'], ['da', 'DFS (ya BFS)|visited mark', 2, 0, 'hl'], ['db', 'BFS|queue + distance', 2, 1, 'hl'], ['dc', 'Border se multi-source|ulta chalo', 2, 2, 'hl']], e: [['q', 'a', ''], ['q', 'b', ''], ['q', 'c', ''], ['a', 'da', ''], ['b', 'db', ''], ['c', 'dc', '']] }),
        '## Complexity',
        '- **Time O(R x C):** har cell max ek baar queue/stack me, har cell ke 4 neighbours check (constant).',
        '- **Space:** BFS queue worst case O(R x C); DFS recursion ki gehrai worst case O(R x C) (poora snake jaisa grid).',
        '## DFS ya BFS kab',
        '- Region ka count, area, flood fill: dono chalte hain, DFS code chhota.',
        '- Shortest path ya minimum steps: **BFS hi**.',
        '- Bahut bada grid par recursion: Python ki limit (lagbhag 1000) toot sakti hai, **iterative** likho.',
        '## Common galtiyan',
        '- Bounds check me `r >= R` ki jagah `r > R` likhna.',
        '- `grid[nr][nc]` padhne ke **baad** bounds check karna.',
        '- BFS me visited nikalte waqt mark karna (queue duplicates se bhar jati hai).',
        '- Rows (R) aur columns (C) ulta likhna non-square grid par.',
        '- Diagonal connection maan lena jab sawal me sirf 4 directions hain.',
      ],
      quiz: [
        ['Grid me ek cell ke 4 neighbours?', 'Upar, neeche, left, right', 'Sirf diagonal', 'Poori row', 'Poora column', 'Standard adjacency 4 directions hoti hai jab tak sawal 8 na bataye.'],
        ['Shortest path (barabar weights) ke liye?', 'BFS', 'DFS', 'Heap sort', 'Binary search', 'BFS level by level chalta hai, pehli baar goal milte hi doori chhoti hoti hai.'],
        ['Flood fill me `old == color` par early return kyun?', 'Warna infinite loop (cells baar baar push)', 'Speed ke liye', 'Memory ke liye', 'Python ka rule', 'Color nahi badla to cell visited nahi lagta aur loop chalta rehta hai.'],
        ['BFS me visited kab mark karte hain?', 'Queue me daalte waqt', 'Queue se nikalte waqt', 'Kabhi nahi', 'End me', 'Nikalte waqt mark karne se duplicate entries bahut badh jati hain.'],
        ['Grid traversal ki time complexity?', 'O(R x C)', 'O(R + C)', 'O(R^2 x C)', 'O(log(R x C))', 'Har cell ek baar.'],
        ['Surrounded Regions jaise sawal par shuruaat kahan se?', 'Border cells se andar', 'Center se bahar', 'Random cell se', 'Last row se hi', 'Border se juda region safe hota hai, ek baar mark karne se kaam ho jata hai.'],
        ['Island ka area nikalne me cell ko kya karte hain?', 'Visited mark (jaise 0 kar dena)', 'Delete', 'Sort', 'Copy', 'Warna wahi cell dobara count hoga.'],
      ],
    },
    {
      id: 'm20l3', title: 'Bellman-Ford: negative weights ke saath shortest path', mins: 15,
      def: 'Bellman-Ford finds shortest paths from one source in a graph that may contain negative edge weights by relaxing every edge up to V-1 times in O(V x E); if any edge can still be relaxed on the V-th pass, a negative cycle is reachable and no shortest path exists.',
      lines: [
        '## Dijkstra ko kya dikkat hai',
        'Dijkstra maanta hai ki edge ka weight **negative nahi** hota, isliye ek baar kisi node ka distance final ho gaya to wo kabhi sudharta nahi. Negative edge aate hi ye manyata toot jati hai. Bellman-Ford **negative weights** sambhalta hai, aur negative cycle bhi pehchan leta hai.',
        '## Relaxation: ek edge ko try karna',
        'Edge `u -> v` (weight w) ko relax karne ka matlab: dekho kya `u` se hokar `v` tak ka raasta ab tak ke best se chhota hai?',
        d(`
if dist[u] + w < dist[v]:
    dist[v] = dist[u] + w
`),
        '**Bellman-Ford ka idea:** saare edges ko relax karte jao, **V - 1 round** tak. Kyun V - 1? Kisi bhi shortest path me max **V - 1 edges** hote hain (cycle ke bina). Round `k` ke baad wo saare nodes sahi ho jate hain jinka shortest path `k` edges ka hai.',
        c(`
def bellman_ford(n, edges, src):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break                       # kuch nahi badla, jaldi ruk jao
    for u, v, w in edges:               # V-th pass: negative cycle check
        if dist[u] != INF and dist[u] + w < dist[v]:
            return None
    return dist
edges = [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 4), (1, 3, 6)]
print(bellman_ford(4, edges, 0))`),
        o('[0, 4, 1, 5]'),
        d(`
Edges: 0->1 (4), 0->2 (5), 1->2 (-3), 2->3 (4), 1->3 (6)      src = 0
dist shuru: [0, INF, INF, INF]

Round 1 (edges isi order me):
  0->1: 0+4=4  < INF -> dist[1]=4
  0->2: 0+5=5  < INF -> dist[2]=5
  1->2: 4-3=1  < 5   -> dist[2]=1  (negative edge)
  2->3: 1+4=5  < INF -> dist[3]=5
  1->3: 4+6=10 < 5?  nahi
  dist = [0, 4, 1, 5]
Round 2: koi edge relax nahi hua -> changed=False -> break
Jawab: [0, 4, 1, 5]
(0 se 2: raasta 0->1->2 cost 1, seedha edge (5) se kam)
`),
        '## Negative cycle',
        'Agar koi cycle ho jiska total weight **negative** ho, to us par baar baar ghumne se distance hamesha kam hota hi jayega: **shortest path define hi nahi hota.** V - 1 rounds ke baad agar koi edge abhi bhi relax ho sake, matlab negative cycle hai.',
        c(`
edges2 = [(0, 1, 1), (1, 2, -1), (2, 0, -1)]      # cycle total = -1
print(bellman_ford(3, edges2, 0))`),
        o('None'),
        d(`
Cycle 0 -> 1 -> 2 -> 0: 1 + (-1) + (-1) = -1  (negative)
Har chakkar me distance 1 aur kam. 2 round ke baad bhi
(0->1): dist[0] + 1 < dist[1] still true -> negative cycle -> None.
Dhyan: cycle tabhi maayne rakhta hai jab source se reachable ho.
`),
        g({ title: 'Bellman-Ford ka flow', n: [['i', 'dist = INF, dist[src] = 0', 0, 0, 'client'], ['r', 'V-1 baar: saare edges relax', 1, 0, 'hl'], ['c', 'Koi change nahi?|jaldi break', 2, 0, 'svc'], ['v', 'V-th pass: aur relax hua?', 3, 0, 'db'], ['n', 'Haan: negative cycle', 4, 0, 'ext'], ['d', 'Nahi: dist sahi', 3, 1, 'svc']], e: [['i', 'r', ''], ['r', 'c', ''], ['c', 'v', ''], ['v', 'n', 'haan'], ['v', 'd', 'nahi']] }),
        '## Complexity',
        '- **Time O(V x E):** V - 1 rounds, har round me E edges.',
        '- **Space O(V):** dist array (parent array bhi O(V)).',
        '- Dijkstra (heap ke saath) O((V + E) log V) hai, bahut tez, par sirf non-negative weights par.',
        d(`
Algorithm        Negative weights   Negative cycle   Time
---------------  -----------------  ---------------  -------------------
BFS              nahi (unweighted)  -                O(V + E)
Dijkstra         NAHI               -                O((V + E) log V)
Bellman-Ford     haan               pehchan leta     O(V x E)
Floyd-Warshall   haan               pehchan leta     O(V^3), sab jodiyon ke liye
`),
        '## Raasta (path) bhi chahiye to',
        'Jab `dist[v]` update karo to saath me `parent[v] = u` bhi likho. End me `dst` se parent follow karke wapas `src` tak jao aur list ulti kar do.',
        '## K stops tak shortest: Cheapest Flights',
        'Interview ka famous sawal: sasti flight jisme **maximum k stops** ho. Bellman-Ford ki khoobi: **round ginti = edges ki ginti**. To sirf `k + 1` round chalao. Zaroori baat: har round me **purani copy se** relax karo, warna ek hi round me ek se zyada edges chal jati hain.',
        c(`
def cheapest(n, flights, src, dst, k):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        nd = dist[:]                      # is round ki nayi copy
        for u, v, w in flights:
            if dist[u] != INF and dist[u] + w < nd[v]:
                nd[v] = dist[u] + w
        dist = nd
    return -1 if dist[dst] == INF else dist[dst]
flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]
print(cheapest(4, flights, 0, 3, 1))`),
        o('700'),
        'k = 1 me ek hi beech ka stop allowed hai, to raasta `0->1->3` (100 + 600 = 700). Sasta raasta `0->1->2->3` (400) me do stops lagte, isliye allowed nahi.',
        '## Kab Bellman-Ford, kab nahi',
        '- Negative weights hain ya negative cycle check chahiye: Bellman-Ford.',
        '- "Exactly/at most k edges" wala shortest path: Bellman-Ford ke rounds.',
        '- Sab weights non-negative hain: Dijkstra (tez).',
        '- Sab pairs ka shortest path: Floyd-Warshall.',
        '## Common galtiyan',
        '- `dist[u] != INF` check na karna: INF + negative weight se galat chhota value ban jata hai.',
        '- V - 1 ki jagah V rounds chalana aur negative cycle check bhool jana.',
        '- Cheapest Flights me purani copy ke bajay wahi `dist` update karna.',
        '- Undirected graph me negative edge ko do-taraf edge maan lena. Wo seedha negative cycle ban jata hai.',
        '- Soch lena ki negative cycle har case me dikhega. Sirf wahi dikhta hai jo source se reachable ho.',
      ],
      quiz: [
        ['Bellman-Ford kis graph par kaam karta hai jahan Dijkstra nahi?', 'Negative edge weights wale', 'Unweighted graph', 'Bahut bade graph', 'Tree', 'Dijkstra non-negative weights maanta hai.'],
        ['Bellman-Ford ki time complexity?', 'O(V x E)', 'O(V + E)', 'O((V + E) log V)', 'O(V^3)', 'V - 1 rounds, har round me E edges.'],
        ['Rounds V - 1 kyun?', 'Shortest path me max V - 1 edges hote hain', 'Python ka rule', 'Zyada rounds slow hain', 'Graph me V - 1 nodes hote hain', 'Cycle ke bina simple path me V - 1 edges hi ho sakte hain.'],
        ['Negative cycle kaise pata chalta hai?', 'V - 1 rounds ke baad bhi koi edge relax ho', 'dist negative aaye', 'Graph me cycle ho', 'Koi edge zero ho', 'Sahi dist me aur sudhar nahi aana chahiye.'],
        ['Relaxation ka matlab?', 'Dekhna ki u se hokar v ka raasta chhota hai ya nahi', 'Edge delete karna', 'Node sort karna', 'Graph ko tree banana', 'dist[u] + w < dist[v] hone par dist[v] update.'],
        ['Cheapest Flights Within K Stops me kitne rounds?', 'k + 1', 'k', 'V - 1', 'E', 'k stops ka matlab maximum k + 1 edges (flights).'],
        ['`dist[u] != INF` check kyun?', 'INF + w se galat value banne se bachne ke liye', 'Speed ke liye', 'Memory ke liye', 'Negative edge hatane ke liye', 'Unreached node se relax karna galat hai.'],
      ],
    },
  ],
};
