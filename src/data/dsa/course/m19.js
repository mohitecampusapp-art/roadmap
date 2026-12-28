import { c, o } from '../h.js';
import { d, g } from '../../deep/h.js';

export default {
  id: 'm19',
  title: 'Roadmap, logarithm aur DFS',
  blurb: 'DSA ka study roadmap, O(log n) ki asli samajh aur Depth-First Search.',
  lessons: [
    {
      id: 'm19l1', title: 'DSA roadmap: kya, kis order me aur kitne time me', mins: 12,
      def: 'A good DSA roadmap goes from complexity and arrays or hashing, through linear structures and recursion, to trees, heaps, graphs and dynamic programming, with each topic followed by pattern problems and a timed revision; the order matters because later topics reuse earlier ones.',
      lines: [
        '## Order kyun zaroori hai',
        'DSA ke topics ek doosre par tike hain. Trees samajhne ke liye recursion chahiye, graphs ke liye trees aur queue/stack, DP ke liye recursion aur arrays. Isliye random order me padhoge to baar baar atkoge. Neeche ka roadmap **is course ke phases ke saath same order** me hai.',
        d(`
Phase 0   Start here          DSA kya hai, Big-O, recursion basics
Phase 0.5 Programming basics  ek language me comfortable ho jao (Python)
Phase 1   Array + String      arrays, hashing, sorting, two pointers,
                              sliding window, prefix sum, Kadane, binary search,
                              cyclic sort, bits, matrix
Phase 2   Linear structures   linked list, stack, queue
Phase 3   Recursion + Trees   backtracking, divide and conquer, binary tree/BST, trie
Phase 4   Heaps, Greedy       heap/top-k, intervals, greedy, design
Phase 5   Graphs              DFS, BFS, topological sort, union-find, shortest path
Phase 6   Dynamic Programming 1D, knapsack, string DP, grid DP
Phase 7   Extras              math, string matching, advanced structures
Phase 8   Interview readiness communication, time, edge cases, mocks
`),
        g({ title: 'Kaun kiske baad', n: [['a', 'Big-O + Recursion', 0, 1, 'client'], ['b', 'Arrays, Hashing|patterns', 1, 0, 'svc'], ['c', 'Linked list, Stack, Queue', 1, 2, 'svc'], ['t', 'Trees', 2, 1, 'hl'], ['gr', 'Graphs', 3, 0, 'db'], ['dp', 'DP', 3, 2, 'db'], ['i', 'Mocks + revision', 4, 1, 'ext']], e: [['a', 'b', ''], ['a', 'c', ''], ['b', 't', ''], ['c', 't', ''], ['t', 'gr', ''], ['t', 'dp', ''], ['gr', 'i', ''], ['dp', 'i', '']] }),
        '## Teen pace (apne time ke hisaab se chuno)',
        d(`
Plan        Roz ka time    Kul time      Kiske liye
----------  -------------  ------------  -----------------------------------
Fast        3-4 ghante     8-10 hafte    interview 2-3 mahine me, thoda DSA aata hai
Steady      1.5-2 ghante   14-18 hafte   college/job ke saath, naya shuru kar rahe ho
Relaxed     45-60 min      6 mahine      concept pakka karna hai, koi jaldi nahi
`),
        'Ye andaze hain, rule nahi. Asli pace tumhari problem-solving speed se tay hota hai. Apna hisaab khud nikalne ke liye ek chhota calculator:',
        c(`
import math
def weeks_needed(total_lessons, lessons_per_week):
    return math.ceil(total_lessons / lessons_per_week)
# example: 70 lessons, hafte me 5 lessons
print(weeks_needed(70, 5), weeks_needed(70, 10))`),
        o('14 7'),
        'Dhyan rahe: ye sirf **lessons** ka hisaab hai. Har lesson ke baad practice problems aur revision ka time alag se jodna padta hai, isliye time ko lagbhag **2 guna** maano.',
        '## Har topic ke liye 5 step ka cycle',
        '1. **Concept:** lesson padho aur chhota code khud likho.',
        '2. **Easy problems (2-3):** concept check.',
        '3. **Medium problems (3-5):** pattern pakka.',
        '4. **Dobara solve:** 3 din baad bina dekhe wahi problems.',
        '5. **Notes:** ek line me pattern aur ek line me galti likho.',
        '## Weekly rhythm ka ek example',
        d(`
Mon-Thu   naya topic: lesson + easy/medium problems
Fri       purane topics ke 3-4 problems (revision, timer ke saath)
Sat       1 mock (45 min), phir galtiyon ka review
Sun       aaram ya halka revision, notes padho
`),
        '## Kaise pata chale ki aage badh sakte ho',
        '- Topic ke easy problems **bina solution dekhe** hone lage.',
        '- Medium problem par **kam se kam approach** bata sakte ho.',
        '- Complexity bina soche bol dete ho.',
        '- Is course me: lesson ka quiz 60%+ aur practice list ke zyadatar problems tick.',
        '## Kab kya chhodein (priority)',
        '- **Zaroor:** array, string, hashing, two pointers, sliding window, linked list, stack, tree, binary search, BFS/DFS, basic DP.',
        '- **Baad me:** union-find, topological sort, heap patterns, backtracking.',
        '- **Optional:** segment tree, suffix array, AVL/Red-Black, string matching. Zyadatar interviews me nahi aate.',
        '## Common galtiyan',
        '- Roadmap ko bar bar badalna (aaj ye course, kal wo).',
        '- Hard problems se shuru karna. Pehle easy aur medium.',
        '- Sirf naye topics, revision zero. Do hafte baad sab bhool jata hai.',
        '- Sirf padhna, likhna nahi. DSA code likhne se aata hai.',
      ],
      quiz: [
        ['DSA roadmap me order kyun zaroori hai?', 'Naye topics purane topics par tike hote hain', 'Sab topics alag hain', 'Sirf yaad rakhne ke liye', 'Koi zaroorat nahi', 'Trees ke liye recursion, graphs ke liye trees, DP ke liye recursion chahiye.'],
        ['Is roadmap me Big-O pehle kyun?', 'Har algorithm ko complexity se napte hain', 'Wo sabse mushkil hai', 'Wo optional hai', 'Wo language hai', 'Baaki topics me tradeoff isi se samajh aate hain.'],
        ['Har topic ke baad kya karna chahiye?', 'Easy/medium problems aur dobara solve', 'Naya topic turant', 'Sirf notes padhna', 'Sirf video', 'Practice aur revision se yaadasht pakki hoti hai.'],
        ['Revision kaise karein?', '3 din baad wahi problems bina dekhe', 'Kabhi nahi', 'Sirf solution padhna', 'Naya topic seekhna', 'Bina dekhe likhna asli test hai.'],
        ['Kaun sa topic zyadatar interviews me optional hai?', 'Segment tree / suffix array', 'Arrays', 'Hash map', 'Binary search', 'Ye bahut kam poochhe jaate hain.'],
        ['Lessons ka time kitna maanein?', 'Practice aur revision ke liye lagbhag 2 guna', 'Bas utna hi', 'Aadha', '10 guna', 'Sirf padhne me poora time nahi lagta, problems me zyada lagta hai.'],
        ['Kab aage badhna chahiye?', 'Easy problems bina solution dekhe hone lagein', 'Jab video khatam ho', 'Jab bore ho jao', 'Jab dost aage badhe', 'Self-solving hi asli progress ka signal hai.'],
      ],
    },
    {
      id: 'm19l2', title: 'Logarithmic complexity: O(log n) kaise banti hai', mins: 12,
      def: 'An algorithm is O(log n) when each step cuts the remaining work by a constant factor, such as halving the range, so the number of steps is how many times n can be divided by 2 before reaching 1; it grows extremely slowly (about 20 steps for a million items).',
      lines: [
        '## Logarithm ka seedha matlab',
        '`log2(n)` ka matlab: **n ko kitni baar 2 se bhaag karein ki 1 reh jaye.** Ya ulta: 2 ko kitni baar apne se guna karein ki n ban jaye. `2^10 = 1024`, to `log2(1024) = 10`.',
        d(`
n               log2(n)    matlab
-------------   --------   ----------------------------------
8               3          8 -> 4 -> 2 -> 1   (3 baar aadha)
1,024           10
1,000,000       ~20        10 lakh me bhi sirf 20 step
1,000,000,000   ~30        100 crore me bhi 30 step
`),
        'Isliye O(log n) ko **bahut tez** maante hain. Input 1000 guna ho jaye to steps sirf 10 badhte hain.',
        c(`
def halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps
print(halvings(8), halvings(1000), halvings(1_000_000))`),
        o('3 9 19'),
        'Yahan `1000` par 9 aur `10 lakh` par 19 aaya (poora `log2` 9.97 aur 19.93, hum niche ki integer tak ginte hain). Big-O me ye farak chhota hai, ginti **lagbhag log n** hoti hai.',
        '## O(log n) kab banti hai: pehchaan',
        '- Loop me variable **guna ya bhaag** hota hai, jodna ya ghatana nahi: `i *= 2`, `n //= 2`.',
        '- Har step me **search ka daayra aadha** (ya constant hissa) ho jata hai: binary search, BST (balanced) me search.',
        '- Recursion me ek hi bacha hua aadha hissa chalta hai: `T(n) = T(n/2) + O(1)`.',
        d(`
for i in range(0, n, 2)   -> O(n)      (2 ka step, par ghat hi raha hai, aadha nahi)
i = 1; while i < n: i *= 2 -> O(log n) (har baar double)
while n > 0: n //= 10     -> O(log10 n) = digits ki ginti, yaani O(log n)
`),
        '## Base kyun nahi likhte (log2, log10)',
        '`log10(n) = log2(n) / 3.32`. Dono me sirf ek **constant** ka farak hai, aur Big-O constant ko gira deta hai. Isliye O(log n) likhna kaafi hai, base likhne ki zaroorat nahi.',
        c(`
def digits(n):
    c = 0
    while n > 0:
        n //= 10
        c += 1
    return c
print(digits(9), digits(12345), digits(10**9))`),
        o('1 5 10'),
        'Number ke digits ginna O(log10 n) hai: 10^9 jaise bade number me sirf 10 step.',
        '## Binary search aur fast power',
        'Binary search me har comparison array ka aadha kaat deta hai, isliye O(log n). Doosra famous example **fast exponentiation** hai: `x^n` ko n baar guna karne ki jagah `x^(n/2)` ek baar nikalo aur square karo.',
        c(`
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x
print(power(2, 10), power(3, 5))`),
        o('1024 243'),
        d(`
power(2, 10): calls = n: 10 -> 5 -> 2 -> 1 -> 0   (5 calls, log n ke barabar)
power(2, 10) = power(2,5)^2 = (power(2,2)^2 * 2)^2 = ((power(2,1)^2)^2 * 2)^2 ...
Seedha loop me 10 multiplications lagte, yahan sirf ~5.
`),
        '## Jab log doosre cheez ke saath jud jata hai',
        '- **O(n log n):** n kaam, har ek par log n. Merge sort, heap sort, "sort karke ek pass" wale solutions.',
        '- **O(log n) per query, q queries:** O(q log n). Jaise heap push/pop, TreeMap, segment tree.',
        c(`
def count_ops(n):
    ops = 0
    for i in range(n):          # n baar
        j = 1
        while j < n:            # har baar log n
            j *= 2
            ops += 1
    return ops
print(count_ops(16), count_ops(1024))`),
        o('64 10240'),
        'n = 16 par 16 x 4 = 64 aur n = 1024 par 1024 x 10 = 10240. Ye O(n log n) ka ghar jaisa namoona hai.',
        '## O(sqrt n) bhi dekho',
        'Prime check me `i * i <= n` tak loop chalate hain, yaani lagbhag `sqrt(n)` steps. Ye O(n) se bahut tez par O(log n) se slow hai. Order yaad rakho: `O(1) < O(log n) < O(sqrt n) < O(n) < O(n log n) < O(n^2)`.',
        '## Common galtiyan',
        '- `i += 2` ya `i += 10` ko O(log n) samajhna. Ye O(n) hai kyunki jodna linear hai.',
        '- Sorted na hone par binary search lagana (log n tabhi kaam karta hai jab daayra sach me aadha ho sake).',
        '- Recursion me dono aadhe chala dena (`T(n) = 2T(n/2) + O(1)` O(n) hota hai, log n nahi).',
        '- `log` ke base me atakna. Big-O me wo matter nahi karta.',
      ],
      quiz: [
        ['log2(1024) kitna hai?', '10', '1024', '512', '2', '2 ki 10 ghaat 1024 hoti hai.'],
        ['10 lakh sorted elements me binary search lagbhag kitne steps?', 'Lagbhag 20', '10 lakh', '1000', '5 lakh', 'Har step aadha karta hai, log2(10^6) ~ 20.'],
        ['Kaun sa loop O(log n) hai?', 'i = 1; while i < n: i *= 2', 'for i in range(0, n, 2)', 'for i in range(n)', 'while i < n: i += 1', 'Guna karne se i tezi se n tak pahunchta hai.'],
        ['`for i in range(0, n, 2)` ki complexity?', 'O(n)', 'O(log n)', 'O(1)', 'O(n^2)', 'Step 2 ka hai par steps n/2 hain, jo constant factor hai.'],
        ['O(log2 n) aur O(log10 n) me kya farak hai?', 'Sirf ek constant', 'Bahut bada', 'Koi relation nahi', 'Ek exponential hai', 'Constant Big-O me gir jata hai.'],
        ['fast power x^n ki complexity?', 'O(log n)', 'O(n)', 'O(n^2)', 'O(1)', 'Har call me n aadha ho jata hai.'],
        ['Merge sort ki complexity O(n log n) kyun hai?', 'n kaam har level par aur log n levels', 'n^2 kaam', 'Sirf ek loop', 'Hash map ki wajah se', 'Array baar baar aadha hota hai (log n levels), har level par merge O(n).'],
      ],
    },
    {
      id: 'm19l3', title: 'Depth-First Search (DFS): gehrai me pehle jaana', mins: 15,
      def: 'Depth-first search explores a graph by going as deep as possible along one path before backtracking, using recursion or an explicit stack and a visited set; it runs in O(V + E) time and underlies connected components, flood fill, cycle detection and path finding.',
      lines: [
        '## Idea: ek raasta poora chalo, phir wapas aao',
        'Maze me chalte hue ek raaste par aage jaate hain jab tak deewar na mile, phir peeche aakar doosra raasta lete hain. Yahi DFS hai: **ek neighbour chuno, uske neighbour, aur aage... jab koi naya bacha na ho tabhi peeche lauto.** Data structure me ye **stack** hai (recursion ka call stack ya apna stack).',
        '## Graph ko code me kaise rakhein',
        'Sabse common: **adjacency list**, har node ke saath uske neighbours ki list.',
        d(`
  0 --> 1 --> 3 --> 5
  |           ^     ^
  v           |     |
  2 ----------+     |
  |                 |
  v                 |
  4 ----------------+

graph = {0:[1,2], 1:[3], 2:[3,4], 3:[5], 4:[5], 5:[]}
(directed edges: 0->1, 0->2, 1->3, 2->3, 2->4, 3->5, 4->5)
`),
        '## Recursive DFS',
        c(`
graph = {0: [1, 2], 1: [3], 2: [3, 4], 3: [5], 4: [5], 5: []}
def dfs(node, seen, order):
    seen.add(node)
    order.append(node)
    for nb in graph[node]:
        if nb not in seen:
            dfs(nb, seen, order)
    return order
print(dfs(0, set(), []))`),
        o('[0, 1, 3, 5, 2, 4]'),
        d(`
Dry run:
dfs(0): visit 0   -> pehla neighbour 1
 dfs(1): visit 1  -> neighbour 3
  dfs(3): visit 3 -> neighbour 5
   dfs(5): visit 5 -> koi neighbour nahi, wapas
  3 khatam, 1 khatam, wapas 0
 0 ka doosra neighbour 2
 dfs(2): visit 2  -> neighbour 3 (seen), neighbour 4
  dfs(4): visit 4 -> neighbour 5 (seen), wapas
Order: 0, 1, 3, 5, 2, 4
`),
        g({ title: 'DFS ka flow', n: [['s', 'Start node|seen me daalo', 0, 0, 'client'], ['n', 'Har neighbour par', 1, 0, 'svc'], ['q', 'Seen hai?', 2, 0, 'hl'], ['r', 'Nahi: dfs(neighbour)', 2, 1, 'db'], ['b', 'Haan: skip', 3, 0, 'ext']], e: [['s', 'n', ''], ['n', 'q', ''], ['q', 'r', 'nahi'], ['q', 'b', 'haan'], ['r', 'n', 'wapas aake']] }),
        '**visited set zaroori kyun?** Graph me cycle ho sakti hai. Bina visited ke DFS ek hi node par baar baar ghoomta rahega aur kabhi khatam nahi hoga (infinite recursion). Tree me cycle nahi hoti, isliye wahan sirf `parent` ka dhyan rakhna padta hai.',
        '## Iterative DFS (explicit stack)',
        'Bahut gehra graph ho to Python ka recursion limit (lagbhag 1000) toot sakta hai. Tab apna stack use karo.',
        c(`
def dfs_iter(start):
    seen, order, stack = set(), [], [start]
    while stack:
        node = stack.pop()
        if node in seen:
            continue
        seen.add(node)
        order.append(node)
        for nb in reversed(graph[node]):
            if nb not in seen:
                stack.append(nb)
    return order
print(dfs_iter(0))`),
        o('[0, 1, 3, 5, 2, 4]'),
        '`reversed` isliye kiya ki stack LIFO hai: aakhri push hua neighbour pehle nikalta hai. Reverse karne se order recursive DFS jaisa hi aata hai.',
        '## Complexity',
        '- **Time O(V + E):** har node ek baar, har edge ek baar (ya do baar undirected me).',
        '- **Space O(V):** visited set aur recursion/stack ki gehrai (worst case sab nodes ek line me).',
        '## Use 1: Connected components ginna',
        'Undirected graph me kitne alag-alag "tukde" hain? Har node par jao, agar visited nahi to **naya component**, aur DFS se us tukde ke saare nodes mark kar do.',
        c(`
def components(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    seen = [False] * n
    def go(u):
        seen[u] = True
        for v in adj[u]:
            if not seen[v]:
                go(v)
    count = 0
    for u in range(n):
        if not seen[u]:
            go(u)
            count += 1
    return count
print(components(6, [(0, 1), (1, 2), (3, 4)]))`),
        o('3'),
        'Tukde: {0,1,2}, {3,4}, {5}. Node 5 akela hai, wo bhi ek component hai.',
        '## Use 2: Grid par DFS (Number of Islands)',
        'Grid ek graph hai: har cell ke 4 neighbours (upar, neeche, left, right). "1" = zameen, "0" = paani. Har naye "1" par island +1 karo aur DFS se us island ke saare "1" ko "0" me badal do (sink).',
        c(`
def islands(g):
    R, C = len(g), len(g[0])
    n = 0
    def sink(r, c):
        if r < 0 or c < 0 or r >= R or c >= C or g[r][c] != "1":
            return
        g[r][c] = "0"
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)
    for r in range(R):
        for c in range(C):
            if g[r][c] == "1":
                n += 1
                sink(r, c)
    return n
print(islands([list("11000"), list("11000"), list("00100"), list("00011")]))`),
        o('3'),
        d(`
11000
11000     -> 3 islands: upar-left (4 cell), beech ka ek cell, neeche-right (2 cell)
00100
00011
Time O(R x C): har cell max ek baar. "sink" ne visited set ka kaam kiya.
`),
        '## DFS kab, BFS kab',
        d(`
Kaam                                   DFS         BFS
-------------------------------------  ----------  ----------
Path hai ya nahi, components, islands  achha        achha
Shortest path (unweighted)             nahi        haan
Cycle detection, topological sort      haan        (Kahn)
Saare combinations (backtracking)      DFS hi      nahi
Memory                                 gehrai       poora level
`),
        '## Tree par DFS = traversals',
        'Binary tree par DFS hi preorder, inorder aur postorder traversal hain (tree me cycle nahi, isliye visited ki zaroorat nahi). Recursion ke andar node ko kab process karte ho, usi se naam badalta hai: aane par (preorder), beech me (inorder), laut-te hue (postorder).',
        '## Common galtiyan',
        '- visited bhoolna (graph me infinite recursion).',
        '- Node ko visited **pop karne ke baad** mark karna iterative me, jisse stack me duplicates bharte hain (upar wale code me `if node in seen: continue` isi ke liye hai).',
        '- Grid me bounds check pehle na karna.',
        '- Bahut gehre grid/graph par Python recursion limit se crash. Tab iterative stack.',
        '- DFS se unweighted shortest path nikalne ki koshish (wo BFS ka kaam hai).',
      ],
      quiz: [
        ['DFS kis data structure par chalta hai?', 'Stack (ya recursion)', 'Queue', 'Heap', 'Hash map', 'Last pushed neighbour pehle explore hota hai.'],
        ['DFS ki time complexity?', 'O(V + E)', 'O(V x E)', 'O(V^2) hamesha', 'O(log V)', 'Har node aur har edge ek baar.'],
        ['Visited set kyun zaroori hai?', 'Cycle me infinite loop se bachne ke liye', 'Speed ke liye', 'Sorting ke liye', 'Memory bachane ke liye', 'Warna ek node baar baar visit hota rahega.'],
        ['Number of Islands me DFS kya karta hai?', 'Ek island ke saare connected 1 ko mark karta hai', 'Shortest path nikalta hai', 'Grid sort karta hai', 'Cycle dhundta hai', 'Har island ko ek baar ginne ke liye poora island sink hota hai.'],
        ['Unweighted shortest path ke liye?', 'BFS', 'DFS', 'Heap sort', 'Binary search', 'BFS level by level jaata hai, pehla pahunchna sabse chhota hota hai.'],
        ['Recursive DFS ka space kya hai (worst case)?', 'O(V)', 'O(1)', 'O(E^2)', 'O(log E)', 'Call stack ki gehrai aur visited set.'],
        ['Tree par DFS se kaun se traversals milte hain?', 'Preorder, inorder, postorder', 'Level order', 'Zigzag', 'Diagonal', 'Level order BFS se aata hai.'],
      ],
    },
  ],
};
